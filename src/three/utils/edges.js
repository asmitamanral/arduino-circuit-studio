import * as THREE from 'three';

/**
 * Adds crisp technical-illustration ink outlines to 3D meshes
 * matching a clean isometric hardware diagram aesthetic.
 */
export function addInkOutline(mesh, thresholdAngle = 24, color = 0x16202b, opacity = 0.82) {
  if (!mesh || !mesh.geometry) return null;
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity
  });
  const line = new THREE.LineSegments(edges, lineMat);
  line.renderOrder = 1;
  mesh.add(line);
  return line;
}
