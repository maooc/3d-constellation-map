import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createStar, createConstellationLines, updateConstellationHighlight } from './stars.js';

let scene, camera, renderer, controls;
let stars = [];
let constellationLines = {};
let currentConstellation = null;
let constellationGroup;

const CONSTELLATION_DATA = {
  orion: {
    name: '猎户座',
    description: '赤道带的著名星座，形似猎人轮廓',
    stars: [
      { name: '参宿四', position: [0, 5, 0], size: 1.5 },
      { name: '参宿七', position: [0, -8, 0], size: 1.3 },
      { name: '参宿一', position: [-4, -2, 2], size: 0.9 },
      { name: '参宿二', position: [0, -3, 2], size: 1.0 },
      { name: '参宿三', position: [4, -2, 2], size: 0.9 },
      { name: '参宿五', position: [6, 2, -2], size: 0.8 },
      { name: '参宿六', position: [-5, -5, -3], size: 0.7 }
    ],
    lines: [[0, 5], [0, 2], [2, 3], [3, 4], [2, 6], [4, 1], [6, 1], [5, 4]],
    highlightedIndices: [0, 1, 2, 3, 4, 5, 6]
  },
  ursa: {
    name: '大熊座',
    description: '北斗七星所在的星座，看起来像一把勺子',
    stars: [
      { name: '天枢', position: [-8, 3, 5], size: 1.2 },
      { name: '天璇', position: [-4, 4, 3], size: 1.1 },
      { name: '天玑', position: [0, 5, 2], size: 1.0 },
      { name: '天权', position: [3, 5, 0], size: 0.9 },
      { name: '玉衡', position: [6, 6, -2], size: 1.3 },
      { name: '开阳', position: [10, 7, -4], size: 1.2 },
      { name: '摇光', position: [13, 8, -5], size: 1.1 }
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
    highlightedIndices: [0, 1, 2, 3, 4, 5, 6]
  },
  cassiop: {
    name: '仙后座',
    description: '呈W形，是秋季北方星座的代表',
    stars: [
      { name: '王良一', position: [5, 2, 8], size: 1.1 },
      { name: '王良二', position: [2, 4, 6], size: 1.0 },
      { name: '王良三', position: [-1, 5, 4], size: 1.2 },
      { name: '王良四', position: [-4, 4, 2], size: 1.3 },
      { name: '阁道二', position: [-6, 2, 0], size: 0.9 }
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    highlightedIndices: [0, 1, 2, 3, 4]
  },
  leo: {
    name: '狮子座',
    description: '黄道十二星座之一，形似狮子',
    stars: [
      { name: '轩辕十四', position: [0, 0, 10], size: 1.4 },
      { name: '轩辕十二', position: [-3, 2, 7], size: 1.1 },
      { name: '轩辕十一', position: [-6, 4, 4], size: 1.0 },
      { name: '轩辕十', position: [-8, 5, 1], size: 0.9 },
      { name: '太微右垣一', position: [-7, 3, -2], size: 0.8 },
      { name: '五帝座一', position: [3, -1, 3], size: 1.0 },
      { name: '西上相', position: [7, -3, -4], size: 0.9 }
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6]],
    highlightedIndices: [0, 1, 2, 3, 4, 5, 6]
  }
};

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000010);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 15, 30);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.3;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
  scene.add(ambientLight);

  constellationGroup = new THREE.Group();
  scene.add(constellationGroup);

  createBackgroundStars();
  createAllConstellations();
  setupEventListeners();
  animate();
}

function createBackgroundStars() {
  const starCount = 1500;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const sizes = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    const radius = 100 + Math.random() * 200;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    const brightness = 0.3 + Math.random() * 0.7;
    const colorChoice = Math.random();
    let color;
    if (colorChoice < 0.7) {
      color = new THREE.Color(brightness, brightness, brightness);
    } else if (colorChoice < 0.85) {
      color = new THREE.Color(brightness, brightness * 0.8, brightness * 0.6);
    } else {
      color = new THREE.Color(brightness * 0.7, brightness * 0.8, brightness);
    }

    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    sizes[i] = 0.2 + Math.random() * 0.5;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.PointsMaterial({
    size: 0.3,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
  });

  const backgroundStars = new THREE.Points(geometry, material);
  scene.add(backgroundStars);
}

function createAllConstellations() {
  Object.keys(CONSTELLATION_DATA).forEach(key => {
    const data = CONSTELLATION_DATA[key];
    const constellationStars = [];
    const starMeshes = [];

    data.stars.forEach((starData, index) => {
      const star = createStar(starData.size, index, data.name);
      star.position.set(starData.position[0], starData.position[1], starData.position[2]);
      star.userData = {
        name: starData.name,
        constellation: key,
        index: index,
        originalSize: starData.size
      };
      constellationStars.push(star);
      starMeshes.push(star);
      constellationGroup.add(star);
    });

    stars.push(...constellationStars);

    const lines = createConstellationLines(constellationStars, data.lines);
    lines.visible = false;
    constellationLines[key] = lines;
    constellationGroup.add(lines);
  });
}

function highlightConstellation(constellationKey) {
  if (currentConstellation) {
    constellationLines[currentConstellation].visible = false;
  }

  currentConstellation = constellationKey;
  constellationLines[constellationKey].visible = true;

  const data = CONSTELLATION_DATA[constellationKey];
  updateConstellationHighlight(stars, data.highlightedIndices, constellationKey);

  document.getElementById('constellation-info').innerHTML = `
    <strong>${data.name}</strong><br>
    <span style="color: #88aaff">${data.description}</span><br>
    <span style="color: #666; font-size: 11px">包含 ${data.stars.length} 颗主要恒星</span>
  `;
}

function setupEventListeners() {
  document.querySelectorAll('.const-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.const-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      highlightConstellation(btn.dataset.name);
    });
  });

  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const time = Date.now() * 0.001;
  stars.forEach((star, index) => {
    if (star.userData.constellation !== currentConstellation) {
      const twinkle = Math.sin(time * 2 + index) * 0.1 + 1;
      star.scale.setScalar(star.userData.originalSize * twinkle);
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

init();