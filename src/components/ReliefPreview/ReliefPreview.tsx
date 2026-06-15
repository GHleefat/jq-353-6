import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { generateDepthMap, imageDataToCanvas, STLExportOptions } from '@/utils/threeDUtils';
import { ArtMode } from '@/types';

interface ReliefPreviewProps {
  mode: ArtMode;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
  options: STLExportOptions;
}

export default function ReliefPreview({
  mode,
  params,
  colors,
  backgroundColor,
  options,
}: ReliefPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const reliefMeshRef = useRef<THREE.Mesh | null>(null);

  const createReliefMesh = useCallback((
    depthMap: ImageData,
    texture: THREE.Texture,
    opts: STLExportOptions
  ): THREE.Mesh => {
    const { width, height, baseThickness, maxHeight, smoothness } = opts;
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

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.4,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);

    const edgeGeometry = new THREE.EdgesGeometry(geometry, 20);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.1,
    });
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    mesh.add(edges);

    return mesh;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, -3, 5);
    camera.lookAt(0, 0, 1);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 15;
    controls.target.set(0, 0, 1);
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(5, 5, 10);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x88aaff, 0.5);
    fillLight.position.set(-5, 3, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffaa88, 0.4);
    rimLight.position.set(0, -5, 8);
    scene.add(rimLight);

    const gridHelper = new THREE.GridHelper(10, 20, 0x444444, 0x333333);
    gridHelper.position.z = 0;
    gridHelper.rotation.x = Math.PI / 2;
    scene.add(gridHelper);

    const depthMap = generateDepthMap(mode, params, colors, backgroundColor, {
      width: Math.min(128, options.width),
      height: Math.min(128, options.height),
      invert: options.invert,
      depthScale: 1,
    });

    const artCanvas = imageDataToCanvas(depthMap);
    const texture = new THREE.CanvasTexture(artCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    const reliefMesh = createReliefMesh(depthMap, texture, options);
    reliefMesh.rotation.x = -Math.PI / 2.5;
    scene.add(reliefMesh);
    reliefMeshRef.current = reliefMesh;

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
      texture.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        }
      });
    };
  }, [mode, params, colors, backgroundColor, options, createReliefMesh]);

  return (
    <div ref={containerRef} className="w-full h-full rounded-lg overflow-hidden" />
  );
}
