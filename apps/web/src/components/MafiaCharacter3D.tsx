import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type Props = { compact?: boolean };

// External GLB is loaded at runtime; the surrounding scene is generated locally.
const MODEL_URL = 'https://mint.gg/free-3d-models/download/gangster-in-pinstripe-suit.glb';

export default function MafiaCharacter3D({ compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    let disposed = false;
    let frame = 0;
    let model: THREE.Object3D | undefined;
    let mixer: THREE.AnimationMixer | undefined;
    const clock = new THREE.Clock();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090b12, 0.045);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
    camera.position.set(0, 1.55, compact ? 7.1 : 6.2);
    camera.lookAt(0, compact ? 1.65 : 1.48, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.max(root.clientWidth, 1), Math.max(root.clientHeight, 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xb9c9ed, 0x160d13, 1.8));

    const key = new THREE.SpotLight(0xffdfbd, 105, 18, Math.PI / 5, 0.55, 1.5);
    key.position.set(3.5, 7, 5);
    key.target.position.set(0, 1.1, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.00015;
    scene.add(key, key.target);

    const rim = new THREE.SpotLight(0xb34d6c, 75, 14, Math.PI / 4, 0.7, 1.3);
    rim.position.set(-4, 3.2, -2.5);
    rim.target.position.set(0, 1.4, 0);
    scene.add(rim, rim.target);

    const fill = new THREE.PointLight(0x647fbb, 22, 9);
    fill.position.set(3, 1.8, -2);
    scene.add(fill);

    const stage = new THREE.Group();
    scene.add(stage);

    // Dark polished plinth and concentric brass inlays ground the character in the scene.
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.32, 0.16, 72),
      new THREE.MeshStandardMaterial({ color: 0x17151a, metalness: 0.78, roughness: 0.28 }),
    );
    plinth.position.y = 0.08;
    plinth.receiveShadow = true;
    stage.add(plinth);

    const brassRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.17, 0.018, 8, 96),
      new THREE.MeshStandardMaterial({ color: 0xc69a52, metalness: 0.86, roughness: 0.24 }),
    );
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0.17;
    stage.add(brassRing);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.28, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xc69a52, transparent: true, opacity: 0.56 }),
    );
    halo.position.set(0, 1.75, -0.9);
    halo.rotation.x = Math.PI * 0.12;
    stage.add(halo);

    // Subtle dust motes catch the rim light; low count keeps mobile rendering practical.
    const dustCount = compact ? 42 : 72;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 4.2;
      dustPositions[i * 3 + 1] = Math.random() * 3.4;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 2.4 - 0.8;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({ color: 0xd7b77d, size: 0.025, transparent: true, opacity: 0.55, depthWrite: false }),
    );
    stage.add(dust);

    const loader = new GLTFLoader();
    loader.load(
      MODEL_URL,
      (gltf) => {
        if (disposed) {
          gltf.scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry.dispose();
              const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
              materials.forEach((material) => material.dispose());
            }
          });
          return;
        }

        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const targetHeight = compact ? 3.05 : 3.55;
        const scale = targetHeight / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, 0.16 - bounds.min.y * scale, -center.z * scale);

        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach((material) => {
              if (material instanceof THREE.MeshStandardMaterial) {
                material.envMapIntensity = 1.25;
                material.roughness = Math.max(0.28, material.roughness);
              }
            });
          }
        });
        stage.add(model);
        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => mixer?.clipAction(clip).play());
        }
        root.dataset.modelState = 'ready';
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

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      mixer?.update(delta);
      stage.position.y = Math.sin(elapsed * 0.72) * 0.018;
      stage.rotation.y = Math.sin(elapsed * 0.22) * 0.025;
      halo.rotation.z = elapsed * 0.055;
      dust.rotation.y = elapsed * 0.018;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      mixer?.stopAllAction();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [compact]);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="3D mafiya personaji" role="img" />;
}
