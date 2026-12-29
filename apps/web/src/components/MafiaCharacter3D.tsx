import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type CharacterRole = 'don' | 'mafia' | 'doctor' | 'detective' | 'sheriff' | 'bully' | 'citizen';
type Props = { compact?: boolean; role?: CharacterRole };

// Role-specific realistic GLB models; each source asset is CC0.
const ROLE_MODELS: Record<CharacterRole, string> = {
  don: 'https://mint.gg/free-3d-models/download/old-man-in-suit.glb',
  mafia: 'https://mint.gg/free-3d-models/download/gangster-in-pinstripe-suit.glb',
  doctor: 'https://mint.gg/free-3d-models/download/male-doctor-character.glb',
  detective: 'https://mint.gg/free-3d-models/download/detective.glb',
  sheriff: 'https://mint.gg/free-3d-models/download/police-officer-character.glb',
  bully: 'https://mint.gg/free-3d-models/download/security-guard-character.glb',
  citizen: 'https://mint.gg/free-3d-models/download/man-in-business-suit.glb',
};

export default function MafiaCharacter3D({ compact = false, role = 'don' }: Props) {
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

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    // Keep the full character large enough to read on narrow mobile screens.
    camera.position.set(0, 1.58, compact ? 5.9 : 5.55);
    camera.lookAt(0, compact ? 1.55 : 1.48, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (error) {
      // Some Telegram/older mobile WebViews block WebGL entirely.
      console.error('WebGL is unavailable for the 3D character:', error);
      root.dataset.modelState = 'webgl-unavailable';
      root.innerHTML = '<div class="mafia-webgl-fallback" aria-hidden="true"><div class="mafia-webgl-halo"></div><div class="mafia-webgl-head"><i></i></div><div class="mafia-webgl-body"><b></b><i></i></div></div>';
      return () => { root.innerHTML = ''; };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(Math.max(root.clientWidth, 1), Math.max(root.clientHeight, 1));
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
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

    // Cinematic private-club set: walnut walls, brass trim, panoramic night window and city skyline.
    const room = new THREE.Group();
    stage.add(room);
    const walnut = new THREE.MeshStandardMaterial({ color: 0x211711, roughness: 0.72, metalness: 0.08 });
    const darkWalnut = new THREE.MeshStandardMaterial({ color: 0x100e10, roughness: 0.82 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xb78a4c, metalness: 0.82, roughness: 0.24 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x101a2a, emissive: 0x15243b, emissiveIntensity: 0.75, roughness: 0.18, metalness: 0.3 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(15, 13), new THREE.MeshStandardMaterial({ color: 0x171315, roughness: 0.3, metalness: 0.35 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.015, 0.4); floor.receiveShadow = true; room.add(floor);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 0.22), walnut);
    backWall.position.set(0, 2.8, -3.3); room.add(backWall);
    const windowPane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.15), glass);
    windowPane.position.set(0, 2.75, -3.17); room.add(windowPane);
    const frameParts = [
      [0, 1.12, -3.08, 6.05, 0.09, 0.12], [0, 4.38, -3.08, 6.05, 0.09, 0.12],
      [-3, 2.75, -3.08, 0.09, 3.35, 0.12], [3, 2.75, -3.08, 0.09, 3.35, 0.12],
      [0, 2.75, -3.06, 0.07, 3.2, 0.12], [-1.48, 2.75, -3.06, 0.055, 3.2, 0.12],
      [1.48, 2.75, -3.06, 0.055, 3.2, 0.12],
    ];
    frameParts.forEach(([x,y,z,w,h,d]) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), brass); bar.position.set(x,y,z); room.add(bar); });
    // Distant skyline silhouettes and lit windows create depth without external image dependencies.
    const skyline = new THREE.Group(); skyline.position.set(0, 1.18, -3.12); room.add(skyline);
    for (let i = 0; i < 17; i += 1) {
      const height = 0.35 + ((i * 37) % 13) * 0.105;
      const width = 0.22 + ((i * 11) % 5) * 0.055;
      const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.12), new THREE.MeshStandardMaterial({ color: 0x101522, emissive: 0x17243a, emissiveIntensity: 0.32, roughness: 0.9 }));
      building.position.set(-2.75 + i * 0.34, height / 2 - 0.03, -0.05); skyline.add(building);
      for (let row = 0; row < 3; row += 1) {
        const lit = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 0.012), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xc99c60 : 0x607b9e }));
        lit.position.set(-2.75 + i * 0.34, 0.08 + row * 0.11, 0.025); skyline.add(lit);
      }
    }
    // Vertical wall panels and brass sconces frame the character like a private club portrait.
    for (const x of [-4.15, 4.15]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.8, 0.08), darkWalnut);
      panel.position.set(x, 2.45, -3.13); room.add(panel);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.52, 4.55, 0.035), brass);
      trim.position.set(x, 2.45, -3.07); room.add(trim);
      const lamp = new THREE.PointLight(0xffbd72, 7, 5, 2);
      lamp.position.set(x, 3.45, -2.25); room.add(lamp);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.34, 12), brass);
      shade.position.set(x, 3.35, -2.55); room.add(shade);
    }
    const ceilingGlow = new THREE.PointLight(0xffd49a, 18, 9, 2);
    ceilingGlow.position.set(0, 5.2, -0.4); room.add(ceilingGlow);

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

    // Always render a locally generated character first. The remote GLB is optional,
    // so a blocked CDN/CORS request never leaves the stage empty.
    const fallback = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x17191f, roughness: 0.58 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c8, roughness: 0.72 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x9b6d54, roughness: 0.82 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x171313, roughness: 0.9 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xb88a4a, metalness: 0.72, roughness: 0.3 });
    const makeMesh = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, parent = fallback) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    // Legs and polished shoes
    for (const x of [-0.23, 0.23]) {
      makeMesh(new THREE.CylinderGeometry(0.13, 0.15, 0.92, 16), suitMat, x, 0.63, 0);
      makeMesh(new THREE.BoxGeometry(0.25, 0.13, 0.43), hairMat, x, 0.13, 0.12);
    }
    // Tailored jacket, shirt, tie and shoulders
    makeMesh(new THREE.CylinderGeometry(0.43, 0.34, 1.08, 24), suitMat, 0, 1.72, 0);
    makeMesh(new THREE.BoxGeometry(0.38, 0.75, 0.08), shirtMat, 0, 1.78, 0.32);
    const tie = makeMesh(new THREE.ConeGeometry(0.085, 0.57, 4), new THREE.MeshStandardMaterial({ color: 0x6d202b, roughness: 0.5 }), 0, 1.73, 0.39);
    tie.rotation.z = Math.PI;
    for (const side of [-1, 1]) {
      const arm = makeMesh(new THREE.CylinderGeometry(0.12, 0.105, 0.92, 16), suitMat, side * 0.49, 1.78, 0.01);
      arm.rotation.z = side * -0.16;
      makeMesh(new THREE.SphereGeometry(0.12, 16, 12), skinMat, side * 0.54, 1.25, 0.02);
      const lapel = makeMesh(new THREE.ConeGeometry(0.13, 0.48, 3), shirtMat, side * 0.15, 2.04, 0.34);
      lapel.rotation.z = side * -0.42;
    }
    makeMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 16), skinMat, 0, 2.31, 0);
    makeMesh(new THREE.SphereGeometry(0.31, 24, 20), skinMat, 0, 2.66, 0);
    makeMesh(new THREE.SphereGeometry(0.315, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, 0, 2.76, -0.025);
    // Brow, eyes and moustache give the fallback a clear noir character silhouette.
    for (const x of [-0.105, 0.105]) {
      makeMesh(new THREE.SphereGeometry(0.025, 10, 8), hairMat, x, 2.68, 0.275);
      const brow = makeMesh(new THREE.BoxGeometry(0.09, 0.025, 0.025), hairMat, x, 2.735, 0.27);
      brow.rotation.z = x < 0 ? 0.12 : -0.12;
    }
    makeMesh(new THREE.BoxGeometry(0.2, 0.045, 0.06), hairMat, 0, 2.55, 0.28);
    // Small gold pocket square and jacket buttons
    makeMesh(new THREE.BoxGeometry(0.12, 0.07, 0.025), goldMat, -0.25, 1.98, 0.31);
    for (const y of [1.7, 1.48]) makeMesh(new THREE.SphereGeometry(0.025, 8, 8), goldMat, 0.1, y, 0.365);
    fallback.position.y = 0.16;
    stage.add(fallback);
    root.dataset.modelState = 'fallback';

    const loader = new GLTFLoader();
    loader.load(
      ROLE_MODELS[role],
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

        stage.remove(fallback);
        model = gltf.scene;
        const bounds = new THREE.Box3().setFromObject(model);
        const size = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const targetHeight = compact ? 2.9 : 3.15;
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
        root.dataset.modelState = 'fallback';
      },
    );

    const resize = () => {
      const width = Math.max(root.clientWidth, 1);
      const height = Math.max(root.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : undefined;
    observer?.observe(root);
    // Some mobile browsers report a zero-sized parent during the first layout pass.
    requestAnimationFrame(resize);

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
      observer?.disconnect();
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
  }, [compact, role]);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="3D mafiya personaji" role="img" />;
}
