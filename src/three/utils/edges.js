import * as THREE from 'three';

/**
 * Adds crisp technical illustration ink outlines to 3D meshes
 * Creates the signature isometric editorial look from Dilum Sanjaya's reel.
 */
export function addInkOutline(mesh, thresholdAngle = 22, color = 0x162024, opacity = 0.88) {
  if (!mesh || !mesh.geometry) return null;
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    linewidth: 2,
    transparent: true,
    opacity
  });
  const line = new THREE.LineSegments(edges, lineMat);
  line.renderOrder = 1;
  mesh.add(line);
  return line;
}
