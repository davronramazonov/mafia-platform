import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type Props = { compact?: boolean };

// CC0 1.0 model: Mint, "Gangster in Pinstripe Suit" (18,724 triangles).
const MODEL_URL = 'https://mint.gg/free-3d-models/download/gangster-in-pinstripe-suit.glb';

export default function MafiaCharacter3D({ compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
    camera.position.set(0, 1.48, 6.1);
    camera.lookAt(0, 1.25, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = true;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdce5ff, 0x21131a, 2.25));
    const key = new THREE.DirectionalLight(0xffe1c6, 3.6);
    key.position.set(3.5, 5, 6);
    key.castShadow = true;
    scene.add(key);
    const warmRim = new THREE.PointLight(0xb44d69, 26, 12);
    warmRim.position.set(-3, 1.8, -2);
    scene.add(warmRim);
    const coolRim = new THREE.PointLight(0x668bff, 18, 10);
    coolRim.position.set(3, 0, -1);
    scene.add(coolRim);

    const stage = new THREE.Group();
    scene.add(stage);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xc69a52, transparent: true, opacity: 0.62 }),
    );
    halo.position.set(0, 1.65, -0.75);
    halo.rotation.x = Math.PI * 0.12;
    stage.add(halo);

    let disposed = false;
    let model: THREE.Object3D | undefined;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose();
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((mat) => mat.dispose());
            }
          });
          return;
        }
        root.dataset.modelState = 'ready';
        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const targetHeight = compact ? 3.65 : 4.1;
        const scale = targetHeight / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -bounds.min.y * scale - 0.12, -center.z * scale);
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              if ('envMapIntensity' in mat) (mat as THREE.MeshStandardMaterial).envMapIntensity = 1.1;
            });
          }
        });
        stage.add(model);
      },
      undefined,
      (error) => {
        console.error('Mafia 3D model could not be loaded:', error);
        root.dataset.modelState = 'unavailable';
      },
    );

    const resize = () => {
      const width = Math.max(root.clientWidth, 1);
      const height = Math.max(root.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    let frame = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      stage.position.y = Math.sin(t * 0.8) * 0.025;
      stage.rotation.y = Math.sin(t * 0.25) * 0.045;
      halo.rotation.z = t * 0.08;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => mat.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [compact]);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="Realistik 3D mafiya personaji" role="img" />;
}
