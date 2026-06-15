import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { generateArtCanvas } from '@/utils/threeDUtils';
import { ArtMode } from '@/types';

interface ProductPreviewProps {
  productType: 'mug' | 'tshirt' | 'phonecase';
  mode: ArtMode;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
}

export default function ProductPreview({
  productType,
  mode,
  params,
  colors,
  backgroundColor,
}: ProductPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const productMeshRef = useRef<THREE.Mesh | null>(null);

  const createMug = useCallback((texture: THREE.Texture): THREE.Mesh => {
    const mugGroup = new THREE.Group();

    const cylinderGeometry = new THREE.CylinderGeometry(1, 0.9, 2.5, 64, 32, true);
    const cylinderMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: 0.3,
      metalness: 0.1,
    });
    const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
    mugGroup.add(cylinder);

    const bottomGeometry = new THREE.CircleGeometry(0.9, 64);
    const bottomMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.1,
    });
    const bottom = new THREE.Mesh(bottomGeometry, bottomMaterial);
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = -1.25;
    mugGroup.add(bottom);

    const handleShape = new THREE.Shape();
    handleShape.absarc(0, 0, 0.4, 0, Math.PI * 2);
    const holePath = new THREE.Path();
    holePath.absarc(0, 0, 0.2, 0, Math.PI * 2);
    handleShape.holes.push(holePath);

    const handleGeometry = new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    const handleMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.1,
    });
    const handle = new THREE.Mesh(handleGeometry, handleMaterial);
    handle.position.set(1, 0, 0);
    handle.rotation.y = Math.PI / 2;
    mugGroup.add(handle);

    return mugGroup as unknown as THREE.Mesh;
  }, []);

  const createTShirt = useCallback((texture: THREE.Texture): THREE.Mesh => {
    const shirtGroup = new THREE.Group();

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    texture.flipY = false;

    const frontShape = new THREE.Shape();
    frontShape.moveTo(-0.8, -1.2);
    frontShape.lineTo(-0.8, 0.2);
    frontShape.quadraticCurveTo(-1.2, 0.4, -1.4, 0.6);
    frontShape.lineTo(-1.4, 1);
    frontShape.lineTo(-0.6, 0.7);
    frontShape.lineTo(-0.3, 1.2);
    frontShape.quadraticCurveTo(0, 1.4, 0.3, 1.2);
    frontShape.lineTo(0.6, 0.7);
    frontShape.lineTo(1.4, 1);
    frontShape.lineTo(1.4, 0.6);
    frontShape.quadraticCurveTo(1.2, 0.4, 0.8, 0.2);
    frontShape.lineTo(0.8, -1.2);
    frontShape.closePath();

    const frontGeometry = new THREE.ShapeGeometry(frontShape, 32);
    const frontMaterial = new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: 0.8,
      metalness: 0,
    });
    const front = new THREE.Mesh(frontGeometry, frontMaterial);
    front.position.z = 0.05;
    shirtGroup.add(front);

    const backMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0,
    });
    const back = new THREE.Mesh(frontGeometry, backMaterial);
    back.position.z = -0.05;
    back.rotation.y = Math.PI;
    shirtGroup.add(back);

    const sideGeometry = new THREE.PlaneGeometry(0.1, 2.4, 1, 32);
    const sideMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0,
    });
    const leftSide = new THREE.Mesh(sideGeometry, sideMaterial);
    leftSide.position.set(-0.8, 0, 0);
    leftSide.rotation.y = -Math.PI / 2;
    shirtGroup.add(leftSide);

    const rightSide = new THREE.Mesh(sideGeometry, sideMaterial);
    rightSide.position.set(0.8, 0, 0);
    rightSide.rotation.y = Math.PI / 2;
    shirtGroup.add(rightSide);

    return shirtGroup as unknown as THREE.Mesh;
  }, []);

  const createPhoneCase = useCallback((texture: THREE.Texture): THREE.Mesh => {
    const caseGroup = new THREE.Group();

    const caseGeometry = new THREE.BoxGeometry(1.6, 3, 0.15, 32, 32, 1);
    const caseMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.5,
      metalness: 0.3,
    });
    const caseMesh = new THREE.Mesh(caseGeometry, caseMaterial);
    caseGroup.add(caseMesh);

    const frontTexture = texture.clone();
    frontTexture.needsUpdate = true;
    const frontGeometry = new THREE.PlaneGeometry(1.45, 2.85, 32, 32);
    const frontMaterial = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.3,
      metalness: 0.1,
    });
    const front = new THREE.Mesh(frontGeometry, frontMaterial);
    front.position.z = 0.076;
    caseGroup.add(front);

    const cameraHoleGeometry = new THREE.CircleGeometry(0.2, 32);
    const cameraHoleMaterial = new THREE.MeshStandardMaterial({
      color: 0x0a0a0a,
      roughness: 0.2,
      metalness: 0.5,
    });
    const cameraHole = new THREE.Mesh(cameraHoleGeometry, cameraHoleMaterial);
    cameraHole.position.set(-0.5, 1.15, 0.077);
    caseGroup.add(cameraHole);

    const lensGeometry = new THREE.CircleGeometry(0.08, 32);
    const lensMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      roughness: 0.1,
      metalness: 0.8,
    });
    const lens1 = new THREE.Mesh(lensGeometry, lensMaterial);
    lens1.position.set(-0.58, 1.23, 0.078);
    caseGroup.add(lens1);

    const lens2 = new THREE.Mesh(lensGeometry, lensMaterial);
    lens2.position.set(-0.42, 1.23, 0.078);
    caseGroup.add(lens2);

    const lens3 = new THREE.Mesh(lensGeometry, lensMaterial);
    lens3.position.set(-0.58, 1.07, 0.078);
    caseGroup.add(lens3);

    return caseGroup as unknown as THREE.Mesh;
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
    camera.position.set(0, 0, 6);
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
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 5, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0x88aaff, 0.4);
    fillLight.position.set(-5, 3, -5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffaa88, 0.3);
    rimLight.position.set(0, -3, -5);
    scene.add(rimLight);

    const canvas = generateArtCanvas(mode, params, colors, backgroundColor, 1024, 1024);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    let productMesh: THREE.Mesh;
    switch (productType) {
      case 'mug':
        productMesh = createMug(texture);
        break;
      case 'tshirt':
        productMesh = createTShirt(texture);
        break;
      case 'phonecase':
        productMesh = createPhoneCase(texture);
        break;
      default:
        productMesh = createMug(texture);
    }

    scene.add(productMesh);
    productMeshRef.current = productMesh;

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      if (productMesh) {
        productMesh.rotation.y += 0.005;
      }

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
  }, [productType, mode, params, colors, backgroundColor, createMug, createTShirt, createPhoneCase]);

  return (
    <div ref={containerRef} className="w-full h-full rounded-lg overflow-hidden" />
  );
}
