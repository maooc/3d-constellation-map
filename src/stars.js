import * as THREE from 'three';

export function createStar(size, index, constellation) {
  const geometry = new THREE.SphereGeometry(size * 0.3, 16, 16);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x88aaff,
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.8
  });

  const star = new THREE.Mesh(geometry, material);

  const glowGeometry = new THREE.SphereGeometry(size * 0.5, 16, 16);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x88aaff,
    transparent: true,
    opacity: 0.2,
    side: THREE.BackSide
  });

  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  star.add(glow);

  return star;
}

export function createConstellationLines(stars, lineIndices) {
  const group = new THREE.Group();
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x4488ff,
    transparent: true,
    opacity: 0.6
  });

  lineIndices.forEach(([startIdx, endIdx]) => {
    const startStar = stars[startIdx];
    const endStar = stars[endIdx];

    if (startStar && endStar) {
      const points = [];
      points.push(startStar.position.clone());
      points.push(endStar.position.clone());

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, lineMaterial);
      group.add(line);
    }
  });

  return group;
}

export function updateConstellationHighlight(allStars, highlightedIndices, constellationKey) {
  allStars.forEach(star => {
    if (star.userData.constellation === constellationKey) {
      const isHighlighted = highlightedIndices.includes(star.userData.index);
      if (isHighlighted) {
        star.material.emissive = new THREE.Color(0xffaa00);
        star.material.emissiveIntensity = 0.8;
        star.scale.setScalar(star.userData.originalSize * 1.5);
      } else {
        star.material.emissive = new THREE.Color(0x88aaff);
        star.material.emissiveIntensity = 0.3;
        star.scale.setScalar(star.userData.originalSize);
      }
    } else {
      star.material.emissive = new THREE.Color(0x88aaff);
      star.material.emissiveIntensity = 0.2;
      star.scale.setScalar(star.userData.originalSize * 0.8);
    }
  });
}

export function createNebula() {
  const nebulaGeometry = new THREE.PlaneGeometry(100, 100);
  const nebulaMaterial = new THREE.MeshBasicMaterial({
    color: 0x4400aa,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide
  });

  const nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial);
  nebula.position.z = -150;
  nebula.rotation.x = Math.PI / 4;

  return nebula;
}