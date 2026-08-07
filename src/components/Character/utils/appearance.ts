import * as THREE from "three";

const COLORS = {
  hair: 0x0a0a0a,
  shirt: 0x228b3a,
  pants: 0x0a0a0a,
  shoe: 0xf4f4f4,
  sole: 0xe6e6e6,
  swoosh: 0x111111,
  glasses: 0x0a0a0a,
};

function disposeMaterial(mat: THREE.Material | THREE.Material[]) {
  if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
  else mat?.dispose();
}

/** Each mesh gets its own material so shared GLTF materials don't bleed. */
function paintMesh(mesh: THREE.Mesh, color: number, opts?: { metalness?: number; roughness?: number }) {
  disposeMaterial(mesh.material);
  mesh.material = new THREE.MeshStandardMaterial({
    color,
    metalness: opts?.metalness ?? 0.06,
    roughness: opts?.roughness ?? 0.72,
  });
}

function paintByParentName(character: THREE.Object3D, parentName: string, color: number) {
  character.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || mesh.parent?.name !== parentName) return;
    paintMesh(mesh, color);
  });
}

function addGlasses(character: THREE.Object3D) {
  const head =
    character.getObjectByName("EYEs.001") ||
    character.getObjectByName("spine.006") ||
    character.getObjectByName("spine006");

  if (!head || head.getObjectByName("portfolio-glasses")) return;

  const group = new THREE.Group();
  group.name = "portfolio-glasses";

  const frameMat = new THREE.MeshStandardMaterial({
    color: COLORS.glasses,
    metalness: 0.4,
    roughness: 0.45,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    metalness: 0.05,
    roughness: 0.2,
    transparent: true,
    opacity: 0.35,
  });

  const frameGeo = new THREE.TorusGeometry(0.045, 0.0055, 10, 28);
  const lensGeo = new THREE.CircleGeometry(0.038, 24);

  const leftFrame = new THREE.Mesh(frameGeo, frameMat);
  leftFrame.position.set(-0.052, 0, 0.055);
  const rightFrame = new THREE.Mesh(frameGeo, frameMat.clone());
  rightFrame.position.set(0.052, 0, 0.055);

  const leftLens = new THREE.Mesh(lensGeo, lensMat);
  leftLens.position.set(-0.052, 0, 0.056);
  const rightLens = new THREE.Mesh(lensGeo, lensMat.clone());
  rightLens.position.set(0.052, 0, 0.056);

  const bridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.045, 8),
    frameMat.clone()
  );
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0, 0.055);

  const templeGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.1, 8);
  const leftTemple = new THREE.Mesh(templeGeo, frameMat.clone());
  leftTemple.rotation.y = Math.PI / 2;
  leftTemple.position.set(-0.1, 0, 0.03);
  const rightTemple = new THREE.Mesh(templeGeo, frameMat.clone());
  rightTemple.rotation.y = Math.PI / 2;
  rightTemple.position.set(0.1, 0, 0.03);

  group.add(
    leftFrame,
    rightFrame,
    leftLens,
    rightLens,
    bridge,
    leftTemple,
    rightTemple
  );

  group.renderOrder = 10;
  group.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh) mesh.renderOrder = 10;
  });

  head.add(group);
}

function addNikeMark(foot: THREE.Object3D, side: "L" | "R") {
  const name = `nike-mark-${side}`;
  if (foot.getObjectByName(name)) return;

  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.07, 0.025),
    new THREE.MeshStandardMaterial({
      color: COLORS.swoosh,
      metalness: 0.1,
      roughness: 0.5,
      side: THREE.DoubleSide,
    })
  );
  mark.name = name;
  mark.rotation.y = side === "L" ? -Math.PI / 2 : Math.PI / 2;
  mark.rotation.z = -0.4;
  mark.position.set(side === "L" ? 0.05 : -0.05, 0.03, 0.07);
  foot.add(mark);
}

export function applyCharacterAppearance(character: THREE.Object3D) {
  paintByParentName(character, "hair", COLORS.hair);
  paintByParentName(character, "BODY.SHIRT", COLORS.shirt);
  paintByParentName(character, "Pant", COLORS.pants);
  paintByParentName(character, "Shoe", COLORS.shoe);
  paintByParentName(character, "Sole", COLORS.sole);

  addGlasses(character);

  const footL = character.getObjectByName("foot.L");
  const footR = character.getObjectByName("foot.R");
  if (footL) addNikeMark(footL, "L");
  if (footR) addNikeMark(footR, "R");
}
