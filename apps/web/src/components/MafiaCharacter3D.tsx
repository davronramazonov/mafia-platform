import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type Props = { compact?: boolean };

// CC0 human character model; the model and embedded PBR textures are served as a GLB.
const HUMAN_MODEL = 'https://mint.gg/free-3d-models/download/man-in-black-suit.glb';

export default function MafiaCharacter3D({ compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.55, 4.25);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xcbd8ef, 0x1b1018, 2.1));
    const key = new THREE.DirectionalLight(0xffe2c7, 3.4);
    key.position.set(2.8, 5, 5);
    key.castShadow = true;
    scene.add(key);
    const rim = new THREE.PointLight(0xa83c5b, 24, 11);
    rim.position.set(-2.5, 1.2, -2);
    scene.add(rim);
    const blue = new THREE.PointLight(0x547bdb, 13, 10);
    blue.position.set(2, -0.5, 1);
    scene.add(blue);

    const stage = new THREE.Group();
    scene.add(stage);

    // A restrained gold fedora accessory gives the realistic model its mafia identity.
    const hatMaterial = new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: 0.42, metalness: 0.18 });
    const bandMaterial = new THREE.MeshStandardMaterial({ color: 0xc69b58, roughness: 0.3, metalness: 0.7 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.045, 48), hatMaterial);
    brim.scale.z = 0.76;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.27, 40), hatMaterial);
    crown.position.y = 0.14;
    crown.scale.z = 0.78;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.302, 0.302, 0.035, 40), bandMaterial);
    band.position.y = 0.045;
    band.scale.z = 0.78;
    const hat = new THREE.Group();
    hat.add(brim, crown, band);
    hat.visible = false;
    stage.add(hat);

    const loader = new GLTFLoader();
    let model: THREE.Group | null = null;
    let disposed = false;
    loader.load(
      HUMAN_MODEL,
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
        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const scale = 2.55 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.y = -1.18 - bounds.min.y * scale;
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
              if ('envMapIntensity' in mat) (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.8;
            });
          }
        });
        stage.add(model);
        // Model is scaled to a 2.55-unit height; place the fedora above the head.
        hat.position.set(0, 1.39, 0.015);
        hat.visible = true;
      },
      undefined,
      () => {
        if (!disposed) root.dataset.modelState = 'unavailable';
      },
    );

    // Soft atmospheric halo behind the real human model.
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.009, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xc69b58, transparent: true, opacity: 0.52 }),
    );
    halo.position.set(0, 0.35, -0.75);
    halo.rotation.x = Math.PI * 0.22;
    stage.add(halo);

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
      stage.position.y = Math.sin(t * 0.8) * 0.018;
      stage.rotation.y = Math.sin(t * 0.28) * 0.055;
      hat.rotation.y = Math.sin(t * 0.28) * 0.055;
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
  }, []);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="Realistik 3D mafiya personaji" role="img" />;
}
