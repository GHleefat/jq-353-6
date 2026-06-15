import * as THREE from 'three';
import { ArtMode } from '@/types';
import { drawFractalTree } from '@/generators/fractalTree';
import { drawRecursiveCircles } from '@/generators/recursiveCircles';
import { drawFlowField } from '@/generators/flowField';
import { drawRandomParticles } from '@/generators/randomParticles';

const drawFunctions: Record<ArtMode, (ctx: GeneratorContext) => void> = {
  fractal: drawFractalTree,
  circles: drawRecursiveCircles,
  flowfield: drawFlowField,
  particles: drawRandomParticles,
};

interface GeneratorContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
}

export interface DepthMapOptions {
  width: number;
  height: number;
  invert: boolean;
  depthScale: number;
}

export interface STLExportOptions {
  width: number;
  height: number;
  baseThickness: number;
  maxHeight: number;
  invert: boolean;
  smoothness: number;
}

export interface ProductType {
  id: string;
  name: string;
  icon: string;
}

export const productTypes: ProductType[] = [
  { id: 'mug', name: '马克杯', icon: '☕' },
  { id: 'tshirt', name: 'T恤', icon: '👕' },
  { id: 'phonecase', name: '手机壳', icon: '📱' },
];

export function generateDepthMap(
  mode: ArtMode,
  params: Record<string, number>,
  colors: string[],
  backgroundColor: string,
  options: DepthMapOptions
): ImageData {
  const { width, height, invert, depthScale } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('无法创建画布上下文');
  }

  const drawFn = drawFunctions[mode];
  drawFn({
    ctx,
    width,
    height,
    params,
    colors,
    backgroundColor,
  });

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  const depthData = new Uint8ClampedArray(width * height);

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let luminance = 0.299 * r + 0.587 * g + 0.114 * b;

    if (invert) {
      luminance = 255 - luminance;
    }

    luminance = Math.pow(luminance / 255, depthScale) * 255;

    depthData[i / 4] = Math.round(luminance);
  }

  return new ImageData(
    new Uint8ClampedArray(depthData),
    width,
    height
  );
}

export function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建画布上下文');

  const data = new Uint8ClampedArray(imageData.width * imageData.height * 4);
  for (let i = 0; i < imageData.data.length; i++) {
    const v = imageData.data[i];
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }

  ctx.putImageData(new ImageData(data, imageData.width, imageData.height), 0, 0);
  return canvas;
}

export function generateArtCanvas(
  mode: ArtMode,
  params: Record<string, number>,
  colors: string[],
  backgroundColor: string,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('无法创建画布上下文');
  }

  const drawFn = drawFunctions[mode];
  drawFn({
    ctx,
    width,
    height,
    params,
    colors,
    backgroundColor,
  });

  return canvas;
}

export function exportDepthMapPNG(
  mode: ArtMode,
  params: Record<string, number>,
  colors: string[],
  backgroundColor: string,
  options: DepthMapOptions,
  filename: string = 'depth-map'
) {
  const imageData = generateDepthMap(mode, params, colors, backgroundColor, options);
  const canvas = imageDataToCanvas(imageData);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${filename}-${options.width}x${options.height}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 'image/png');
}

export function createReliefGeometry(
  depthMap: ImageData,
  options: STLExportOptions
): THREE.BufferGeometry {
  const { width, height, baseThickness, maxHeight, smoothness } = options;
  const depthData = depthMap.data;
  const mapWidth = depthMap.width;
  const mapHeight = depthMap.height;

  const geometry = new THREE.PlaneGeometry(width, height, mapWidth - 1, mapHeight - 1);
  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = Math.floor(i % mapWidth);
    const y = Math.floor(i / mapWidth);
    const depthIndex = y * mapWidth + x;

    let depthValue = depthData[depthIndex] / 255;

    if (smoothness > 0) {
      let sum = 0;
      let count = 0;
      const radius = Math.ceil(smoothness * 2);
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < mapWidth && ny >= 0 && ny < mapHeight) {
            sum += depthData[ny * mapWidth + nx] / 255;
            count++;
          }
        }
      }
      depthValue = sum / count;
    }

    const z = baseThickness + depthValue * maxHeight;
    positions.setZ(i, z);
  }

  geometry.computeVertexNormals();
  return geometry;
}

export function exportSTL(
  mode: ArtMode,
  params: Record<string, number>,
  colors: string[],
  backgroundColor: string,
  options: STLExportOptions,
  filename: string = 'relief-model'
) {
  const depthMap = generateDepthMap(mode, params, colors, backgroundColor, {
    width: Math.min(256, options.width),
    height: Math.min(256, options.height),
    invert: options.invert,
    depthScale: 1,
  });

  const geometry = createReliefGeometry(depthMap, options);
  const material = new THREE.MeshStandardMaterial({ color: 0xcccccc });
  const mesh = new THREE.Mesh(geometry, material);

  const exporter = new STLExporter();
  const stlString = exporter.parse(mesh, { binary: true });

  const blob = new Blob([stlString], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${filename}.stl`;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  geometry.dispose();
  material.dispose();
}

class STLExporter {
  parse(scene: THREE.Object3D, options: { binary?: boolean } = {}): string | ArrayBuffer {
    const binary = options.binary !== undefined ? options.binary : false;

    let objects: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 }[] = [];
    let triangles = 0;

    scene.traverse(function (object) {
      if (object instanceof THREE.Mesh) {
        const geometry = object.geometry;
        if (geometry instanceof THREE.BufferGeometry) {
          const index = geometry.index;
          const positionAttribute = geometry.getAttribute('position');
          if (positionAttribute) {
            triangles += index ? index.count / 3 : positionAttribute.count / 3;
            objects.push({
              geometry: geometry,
              matrix: object.matrixWorld,
            });
          }
        }
      }
    });

    if (binary) {
      const bufferLength = 84 + triangles * 50;
      const arrayBuffer = new ArrayBuffer(bufferLength);
      const dataView = new DataView(arrayBuffer);
      const offset = 80;
      dataView.setUint32(offset, triangles, true);

      let dataOffset = offset + 4;

      for (let i = 0, l = objects.length; i < l; i++) {
        const object = objects[i];
        const geometry = object.geometry;
        const matrix = object.matrix;
        const index = geometry.index;
        const positionAttribute = geometry.getAttribute('position');
        const normalAttribute = geometry.getAttribute('normal');

        const vA = new THREE.Vector3();
        const vB = new THREE.Vector3();
        const vC = new THREE.Vector3();
        const nA = new THREE.Vector3();
        const nB = new THREE.Vector3();
        const nC = new THREE.Vector3();
        const cb = new THREE.Vector3();
        const ab = new THREE.Vector3();
        const normal = new THREE.Vector3();

        if (index) {
          for (let j = 0; j < index.count; j += 3) {
            const a = index.getX(j + 0);
            const b = index.getX(j + 1);
            const c = index.getX(j + 2);

            vA.fromBufferAttribute(positionAttribute, a as number).applyMatrix4(matrix);
            vB.fromBufferAttribute(positionAttribute, b as number).applyMatrix4(matrix);
            vC.fromBufferAttribute(positionAttribute, c as number).applyMatrix4(matrix);

            if (normalAttribute) {
              nA.fromBufferAttribute(normalAttribute, a as number).transformDirection(matrix);
              nB.fromBufferAttribute(normalAttribute, b as number).transformDirection(matrix);
              nC.fromBufferAttribute(normalAttribute, c as number).transformDirection(matrix);
              normal.addVectors(nA, nB).add(nC).normalize();
            } else {
              cb.subVectors(vC, vB);
              ab.subVectors(vA, vB);
              cb.cross(ab).normalize();
              normal.copy(cb);
            }

            this.writeFace(dataView, dataOffset, normal, vA, vB, vC);
            dataOffset += 50;
          }
        } else if (positionAttribute) {
          for (let j = 0; j < positionAttribute.count; j += 3) {
            vA.fromBufferAttribute(positionAttribute, j + 0).applyMatrix4(matrix);
            vB.fromBufferAttribute(positionAttribute, j + 1).applyMatrix4(matrix);
            vC.fromBufferAttribute(positionAttribute, j + 2).applyMatrix4(matrix);

            if (normalAttribute) {
              nA.fromBufferAttribute(normalAttribute, j + 0).transformDirection(matrix);
              nB.fromBufferAttribute(normalAttribute, j + 1).transformDirection(matrix);
              nC.fromBufferAttribute(normalAttribute, j + 2).transformDirection(matrix);
              normal.addVectors(nA, nB).add(nC).normalize();
            } else {
              cb.subVectors(vC, vB);
              ab.subVectors(vA, vB);
              cb.cross(ab).normalize();
              normal.copy(cb);
            }

            this.writeFace(dataView, dataOffset, normal, vA, vB, vC);
            dataOffset += 50;
          }
        }
      }

      return arrayBuffer;
    }

    let output = '';
    output += 'solid exported\n';

    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const nA = new THREE.Vector3();
    const nB = new THREE.Vector3();
    const nC = new THREE.Vector3();
    const cb = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const normal = new THREE.Vector3();

    for (let i = 0, l = objects.length; i < l; i++) {
      const object = objects[i];
      const geometry = object.geometry;
      const matrix = object.matrix;
      const index = geometry.index;
      const positionAttribute = geometry.getAttribute('position');
      const normalAttribute = geometry.getAttribute('normal');

      if (index) {
        for (let j = 0; j < index.count; j += 3) {
          const a = index.getX(j + 0);
          const b = index.getX(j + 1);
          const c = index.getX(j + 2);

          vA.fromBufferAttribute(positionAttribute, a as number).applyMatrix4(matrix);
          vB.fromBufferAttribute(positionAttribute, b as number).applyMatrix4(matrix);
          vC.fromBufferAttribute(positionAttribute, c as number).applyMatrix4(matrix);

          if (normalAttribute) {
            nA.fromBufferAttribute(normalAttribute, a as number).transformDirection(matrix);
            nB.fromBufferAttribute(normalAttribute, b as number).transformDirection(matrix);
            nC.fromBufferAttribute(normalAttribute, c as number).transformDirection(matrix);
            normal.addVectors(nA, nB).add(nC).normalize();
          } else {
            cb.subVectors(vC, vB);
            ab.subVectors(vA, vB);
            cb.cross(ab).normalize();
            normal.copy(cb);
          }

          output += this.writeFaceASCII(normal, vA, vB, vC);
        }
      } else if (positionAttribute) {
        for (let j = 0; j < positionAttribute.count; j += 3) {
          vA.fromBufferAttribute(positionAttribute, j + 0).applyMatrix4(matrix);
          vB.fromBufferAttribute(positionAttribute, j + 1).applyMatrix4(matrix);
          vC.fromBufferAttribute(positionAttribute, j + 2).applyMatrix4(matrix);

          if (normalAttribute) {
            nA.fromBufferAttribute(normalAttribute, j + 0).transformDirection(matrix);
            nB.fromBufferAttribute(normalAttribute, j + 1).transformDirection(matrix);
            nC.fromBufferAttribute(normalAttribute, j + 2).transformDirection(matrix);
            normal.addVectors(nA, nB).add(nC).normalize();
          } else {
            cb.subVectors(vC, vB);
            ab.subVectors(vA, vB);
            cb.cross(ab).normalize();
            normal.copy(cb);
          }

          output += this.writeFaceASCII(normal, vA, vB, vC);
        }
      }
    }

    output += 'endsolid exported\n';
    return output;
  }

  writeFace(dataView: DataView, offset: number, normal: THREE.Vector3, vA: THREE.Vector3, vB: THREE.Vector3, vC: THREE.Vector3) {
    this.writeVector3(dataView, offset + 0, normal);
    this.writeVector3(dataView, offset + 12, vA);
    this.writeVector3(dataView, offset + 24, vB);
    this.writeVector3(dataView, offset + 36, vC);
    dataView.setUint16(offset + 48, 0, true);
  }

  writeVector3(dataView: DataView, offset: number, vector: THREE.Vector3) {
    dataView.setFloat32(offset + 0, vector.x, true);
    dataView.setFloat32(offset + 4, vector.y, true);
    dataView.setFloat32(offset + 8, vector.z, true);
  }

  writeFaceASCII(normal: THREE.Vector3, vA: THREE.Vector3, vB: THREE.Vector3, vC: THREE.Vector3): string {
    let output = '';
    output += `\tfacet normal ${normal.x.toExponential(9)} ${normal.y.toExponential(9)} ${normal.z.toExponential(9)}\n`;
    output += '\t\touter loop\n';
    output += `\t\t\tvertex ${vA.x.toExponential(9)} ${vA.y.toExponential(9)} ${vA.z.toExponential(9)}\n`;
    output += `\t\t\tvertex ${vB.x.toExponential(9)} ${vB.y.toExponential(9)} ${vB.z.toExponential(9)}\n`;
    output += `\t\t\tvertex ${vC.x.toExponential(9)} ${vC.y.toExponential(9)} ${vC.z.toExponential(9)}\n`;
    output += '\t\tendloop\n';
    output += '\tendfacet\n';
    return output;
  }
}
