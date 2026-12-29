import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { compact?: boolean };

export default function MafiaCharacter3D({ compact = false }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.25, 8.6);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xd9e5ff, 0x211018, 2.2));
    const key = new THREE.DirectionalLight(0xffdfc5, 3.7);
    key.position.set(3.5, 5, 6);
    key.castShadow = true;
    scene.add(key);
    const fill = new THREE.PointLight(0x9c3158, 25, 13);
    fill.position.set(-3.5, 1.8, -2);
    scene.add(fill);
    const rim = new THREE.PointLight(0x668bff, 18, 12);
    rim.position.set(3, -1, -1);
    scene.add(rim);

    const character = new THREE.Group();
    scene.add(character);

    const material = (color: number, roughness = 0.58, metalness = 0.02) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const skin = material(0xb9785f, 0.72);
    const skinLight = material(0xd09175, 0.67);
    const skinShadow = material(0x8d5144, 0.78);
    const hair = material(0x171318, 0.9);
    const suit = material(0x10131d, 0.48, 0.12);
    const suitLight = material(0x252b39, 0.5, 0.08);
    const shirt = material(0xe5e0d7, 0.8);
    const tie = material(0x701d32, 0.48, 0.12);
    const gold = material(0xc79a54, 0.28, 0.72);
    const iris = material(0x593c2e, 0.35);
    const black = material(0x090a0e, 0.35);
    const white = material(0xf2eee8, 0.38);

    const mesh = (
      geometry: THREE.BufferGeometry,
      mat: THREE.Material,
      parent: THREE.Object3D = character,
      x = 0, y = 0, z = 0,
    ) => {
      const object = new THREE.Mesh(geometry, mat);
      object.position.set(x, y, z);
      object.castShadow = true;
      object.receiveShadow = true;
      parent.add(object);
      return object;
    };

    const ellipsoid = (
      parent: THREE.Object3D, mat: THREE.Material,
      x: number, y: number, z: number,
      sx: number, sy: number, sz: number,
    ) => {
      const object = mesh(new THREE.SphereGeometry(1, 40, 32), mat, parent, x, y, z);
      object.scale.set(sx, sy, sz);
      return object;
    };

    // Tailored upper body, shirt, lapels and tie.
    ellipsoid(character, suit, 0, -1.2, 0, 1.18, 1.18, 0.62);
    ellipsoid(character, suitLight, -0.72, -0.63, 0.02, 0.48, 0.62, 0.55);
    ellipsoid(character, suitLight, 0.72, -0.63, 0.02, 0.48, 0.62, 0.55);
    mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.52, 32), skin, character, 0, 0.05, 0);
    mesh(new THREE.ConeGeometry(0.28, 0.52, 4), shirt, character, 0, -0.34, 0.49).rotation.y = Math.PI / 4;
    mesh(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.27, 0.56),
      new THREE.Vector3(-0.12, -0.48, 0.58),
      new THREE.Vector3(0, -1.02, 0.61),
      new THREE.Vector3(0.12, -0.48, 0.58),
      new THREE.Vector3(0, -0.27, 0.56),
    ]), gold);
    const tieMesh = mesh(new THREE.BoxGeometry(0.12, 0.62, 0.045), tie, character, 0, -0.68, 0.62);
    tieMesh.rotation.z = 0.015;
    mesh(new THREE.ConeGeometry(0.1, 0.22, 4), tie, character, 0, -1.08, 0.62);

    // Anatomical head silhouette with jaw and cheeks.
    const head = new THREE.Group();
    head.position.set(0, 1.03, 0.02);
    character.add(head);
    ellipsoid(head, skin, 0, 0.12, 0, 0.61, 0.79, 0.52);
    ellipsoid(head, skinLight, 0, -0.24, 0.18, 0.48, 0.42, 0.42);
    ellipsoid(head, skin, -0.38, -0.1, 0.18, 0.22, 0.27, 0.24);
    ellipsoid(head, skin, 0.38, -0.1, 0.18, 0.22, 0.27, 0.24);

    // Ears with inner folds.
    for (const side of [-1, 1]) {
      ellipsoid(head, skin, side * 0.61, 0.08, -0.015, 0.14, 0.22, 0.12);
      ellipsoid(head, skinShadow, side * 0.65, 0.08, 0.085, 0.055, 0.12, 0.025);
      ellipsoid(head, skinLight, side * 0.64, 0.08, 0.105, 0.027, 0.07, 0.018);
    }

    // Nose bridge, tip, nostrils and natural mouth.
    ellipsoid(head, skinLight, 0, -0.015, 0.49, 0.105, 0.24, 0.12);
    ellipsoid(head, skinLight, 0, -0.16, 0.56, 0.14, 0.105, 0.13);
    ellipsoid(head, skinShadow, -0.085, -0.19, 0.59, 0.045, 0.027, 0.022);
    ellipsoid(head, skinShadow, 0.085, -0.19, 0.59, 0.045, 0.027, 0.022);
    ellipsoid(head, skinShadow, 0, -0.37, 0.535, 0.17, 0.035, 0.025);
    ellipsoid(head, skinLight, 0, -0.405, 0.535, 0.15, 0.035, 0.03);

    // Eyes: sockets, whites, irises, pupils, eyelids and brows.
    for (const side of [-1, 1]) {
      ellipsoid(head, skinShadow, side * 0.235, 0.19, 0.435, 0.17, 0.105, 0.055);
      ellipsoid(head, white, side * 0.235, 0.185, 0.474, 0.125, 0.065, 0.035);
      ellipsoid(head, iris, side * 0.235, 0.185, 0.505, 0.045, 0.052, 0.018);
      ellipsoid(head, black, side * 0.235, 0.185, 0.52, 0.022, 0.033, 0.012);
      ellipsoid(head, white, side * 0.22, 0.207, 0.532, 0.012, 0.012, 0.008);
      const brow = ellipsoid(head, hair, side * 0.235, 0.315, 0.455, 0.18, 0.045, 0.06);
      brow.rotation.z = side * -0.1;
    }

    // Hairline and swept-back hair visible under the hat.
    ellipsoid(head, hair, 0, 0.62, -0.04, 0.57, 0.27, 0.49);
    ellipsoid(head, hair, -0.52, 0.32, 0.02, 0.11, 0.3, 0.28);
    ellipsoid(head, hair, 0.52, 0.32, 0.02, 0.11, 0.3, 0.28);

    // Fedora with a curved crown and satin band.
    const brim = mesh(new THREE.CylinderGeometry(0.88, 0.82, 0.075, 64), black, head, 0, 0.79, -0.015);
    brim.scale.z = 0.78;
    const crown = mesh(new THREE.CylinderGeometry(0.49, 0.57, 0.49, 48), suit, head, 0, 1.04, -0.035);
    crown.scale.z = 0.8;
    const hatBand = mesh(new THREE.CylinderGeometry(0.535, 0.55, 0.075, 48), gold, head, 0, 0.87, -0.035);
    hatBand.scale.z = 0.81;
    const hatTop = ellipsoid(head, suit, 0, 1.285, -0.035, 0.47, 0.08, 0.38);
    hatTop.rotation.z = -0.04;

    // Shoulder line, sleeves and hands.
    for (const side of [-1, 1]) {
      const sleeve = ellipsoid(character, suit, side * 1.0, -1.02, 0, 0.28, 0.72, 0.34);
      sleeve.rotation.z = side * -0.18;
      ellipsoid(character, shirt, side * 1.13, -1.57, 0.04, 0.2, 0.12, 0.23);
      ellipsoid(character, skinLight, side * 1.14, -1.78, 0.08, 0.19, 0.25, 0.2);
      for (let finger = 0; finger < 4; finger += 1) {
        ellipsoid(character, skin, side * (1.02 + finger * 0.075), -1.96, 0.13, 0.045, 0.12, 0.055);
      }
    }

    // Subtle lapel geometry and gold pin.
    const lapelL = mesh(new THREE.ConeGeometry(0.3, 0.9, 3), suitLight, character, -0.34, -0.62, 0.54);
    lapelL.rotation.z = -0.35;
    lapelL.rotation.x = 0.15;
    const lapelR = mesh(new THREE.ConeGeometry(0.3, 0.9, 3), suitLight, character, 0.34, -0.62, 0.54);
    lapelR.rotation.z = 0.35;
    lapelR.rotation.x = -0.15;
    ellipsoid(character, gold, 0.52, -0.83, 0.59, 0.055, 0.055, 0.025);

    // Restrained atmospheric motes behind the character.
    const dust = new THREE.Group();
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xd7b77e, transparent: true, opacity: 0.62 });
    for (let i = 0; i < 18; i += 1) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 3) * 0.006, 8, 8), particleMat);
      const angle = (i / 18) * Math.PI * 2;
      dot.position.set(Math.cos(angle) * (1.7 + (i % 3) * 0.12), Math.sin(angle * 2) * 1.65, -0.8);
      dust.add(dot);
    }
    character.add(dust);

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
      character.position.y = Math.sin(t * 0.9) * 0.035;
      character.rotation.y = Math.sin(t * 0.32) * 0.11;
      head.rotation.y = Math.sin(t * 0.48) * 0.045;
      head.rotation.x = Math.sin(t * 0.55) * 0.018;
      dust.rotation.y = -t * 0.045;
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
          materials.forEach((mat) => mat.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className={compact ? 'mafia-3d mafia-3d-compact' : 'mafia-3d'} ref={host} aria-label="Anatomik detalli 3D mafiya personaji" role="img" />;
}
