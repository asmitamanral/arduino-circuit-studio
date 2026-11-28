import * as THREE from 'three';

/**
 * Adds crisp technical-illustration ink outlines to 3D meshes
 * matching Dilum Sanjaya's clean isometric hardware diagram aesthetic.
 */
export function addInkOutline(mesh, thresholdAngle = 24, color = 0x241c16, opacity = 0.8) {
  if (!mesh || !mesh.geometry || mesh.userData?.hasInkOutline) return null;
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity
  });
  const line = new THREE.LineSegments(edges, lineMat);
  line.renderOrder = 1;
  line.raycast = () => {};
  mesh.add(line);
  mesh.userData.hasInkOutline = true;
  return line;
}

export function applyInkOutlinesToGroup(group, options = {}) {
  const {
    thresholdAngle = 25,
    color = 0x241c16,
    opacity = 0.78,
    skipNames = ['steam', 'glow', 'halo', 'spark']
  } = options;

  group.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || obj.userData?.hasInkOutline || obj.userData?.noOutline) return;
    const name = (obj.name || '').toLowerCase();
    if (skipNames.some((s) => name.includes(s))) return;
    addInkOutline(obj, thresholdAngle, color, opacity);
  });
}
