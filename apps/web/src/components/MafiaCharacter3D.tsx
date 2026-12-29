import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { compact?: boolean };

export default function MafiaCharacter3D({ compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.15, 7.8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xc7d9ff, 0x24101b, 2.1));
    const key = new THREE.DirectionalLight(0xffe0bd, 3.3);
    key.position.set(3, 5, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x9c3158, 32, 12);
    rim.position.set(-3, 1.5, -2);
    scene.add(rim);
    const blue = new THREE.PointLight(0x3b7dff, 17, 10);
    blue.position.set(3, -1, 2);
    scene.add(blue);

    const character = new THREE.Group();
    scene.add(character);

    const mat = (color: number, metalness = 0.12, roughness = 0.5) =>
      new THREE.MeshStandardMaterial({ color, metalness, roughness });
    const coat = mat(0x171b28, 0.35, 0.32);
    const coatEdge = mat(0x343a4c, 0.5, 0.3);
    const skin = mat(0xc58d78, 0.05, 0.68);
    const mask = mat(0x10131d, 0.55, 0.28);
    const gold = mat(0xc69a52, 0.78, 0.23);
    const white = mat(0xe7e8ef, 0.15, 0.32);

    const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent = character, x = 0, y = 0, z = 0) => {
      const item = new THREE.Mesh(geometry, material);
      item.position.set(x, y, z);
      item.castShadow = true;
      item.receiveShadow = true;
      parent.add(item);
      return item;
    };

    // Tailored shoulders and torso.
    mesh(new THREE.CylinderGeometry(0.78, 0.48, 1.8, 9, 1), coat, character, 0, -1.15, 0);
    mesh(new THREE.SphereGeometry(0.79, 24, 16), coat, character, 0, -0.45, 0);
    mesh(new THREE.BoxGeometry(0.09, 1.35, 0.08), gold, character, 0, -1.15, 0.43);
    mesh(new THREE.SphereGeometry(0.11, 16, 12), gold, character, 0, -1.62, 0.48);

    // Neck and head.
    mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.38, 16), skin, character, 0, 0.45, 0);
    const head = new THREE.Group();
    head.position.y = 1.15;
    character.add(head);
    mesh(new THREE.SphereGeometry(0.68, 32, 24), skin, head, 0, 0.05, 0);
    mesh(new THREE.SphereGeometry(0.13, 16, 12), skin, head, -0.65, 0, 0);
    mesh(new THREE.SphereGeometry(0.13, 16, 12), skin, head, 0.65, 0, 0);

    // Black eye band, sculpted brows and small eye glints.
    mesh(new THREE.BoxGeometry(1.22, 0.25, 1.04), mask, head, 0, 0.12, 0.48);
    mesh(new THREE.BoxGeometry(0.37, 0.055, 0.055), coatEdge, head, -0.27, 0.24, 0.99);
    mesh(new THREE.BoxGeometry(0.37, 0.055, 0.055), coatEdge, head, 0.27, 0.24, 0.99);
    mesh(new THREE.SphereGeometry(0.055, 12, 10), white, head, -0.25, 0.12, 1.015);
    mesh(new THREE.SphereGeometry(0.055, 12, 10), white, head, 0.25, 0.12, 1.015);

    // Fedora: broad brim, crown and metallic band.
    mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.09, 48), coat, head, 0, 0.72, 0);
    mesh(new THREE.CylinderGeometry(0.48, 0.57, 0.55, 32), coatEdge, head, 0, 1.02, 0);
    mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.075, 32), gold, head, 0, 0.87, 0);

    // Arms and hands, angled slightly outward.
    const armL = new THREE.Group();
    armL.position.set(-0.72, -0.72, 0);
    armL.rotation.z = -0.28;
    character.add(armL);
    mesh(new THREE.CylinderGeometry(0.19, 0.25, 1.12, 12), coatEdge, armL, 0, -0.42, 0);
    mesh(new THREE.SphereGeometry(0.2, 16, 12), skin, armL, 0, -1.02, 0.02);
    const armR = armL.clone();
    armR.position.x = 0.72;
    armR.rotation.z = 0.28;
    character.add(armR);

    // Floating gold particles and a thin halo.
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.012, 8, 100),
      new THREE.MeshBasicMaterial({ color: 0xc69a52, transparent: true, opacity: 0.75 }),
    );
    halo.rotation.x = Math.PI * 0.28;
    halo.position.y = 0.25;
    character.add(halo);

    const dust = new THREE.Group();
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xe3bd78 });
    for (let i = 0; i < 24; i += 1) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.008, 8, 8), particleMat);
      const angle = (i / 24) * Math.PI * 2;
      dot.position.set(Math.cos(angle) * (1.65 + (i % 4) * 0.12), Math.sin(angle * 2) * 1.35, Math.sin(angle) * 0.55);
      dust.add(dot);
    }
    character.add(dust);

    const resize = () => {
      if (!root) return;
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
      character.position.y = Math.sin(t * 1.25) * 0.08;
      character.rotation.y = Math.sin(t * 0.48) * 0.2;
      head.rotation.y = Math.sin(t * 0.62) * 0.07;
      head.rotation.x = Math.sin(t * 0.8) * 0.025;
      halo.rotation.z = t * 0.12;
      dust.rotation.y = -t * 0.1;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="3D Mafia personaji" role="img" />;
}
