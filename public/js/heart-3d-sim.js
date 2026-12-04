/**
 * 3D 心臟搏動與脈動血液循環引擎（Three.js）
 *
 * 共用專案單一模型 public/models/heart.glb：
 * 1. 心臟真實兩段式搏動模擬（依 NHLBI 心跳節律）：
 *    - 階段 1（心房收縮）：左右心房先收縮，心室微幅擴張充盈
 *    - 階段 2（心室收縮）：心室壁、左右心室腔與表面冠狀動脈同步向心收縮並微幅上提扭轉；
 *      升主動脈、主動脈弓與肺動脈幹隨射血壓力波微幅擴張
 *    - 階段 3（舒張充盈）：平滑彈性回復
 * 2. 3D 脈動血流：
 *    - 藍色（含氧較少）與紅色（含氧較多）3D 透明導管＋發光血球粒子＋流向箭頭，
 *      隨心室收縮呈脈動加速流經腔室、肺部換氣區（+O₂ / -CO₂）與全身循環。
 * 3. 支援「心肌半透明透視」一鍵切換，可直視心臟內部的腔室與血流路徑。
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 依實測 heart.glb 各解剖節點座標設計之 3D 血流曲線（單位：公尺）
// 藍色（含氧較少的血）：全身 → 上、下腔靜脈 → 右心房 → 右心室 → 肺動脈 → 肺部換氣區
const BLUE_CURVE_POINTS = [
  new THREE.Vector3(0.0, -0.215, -0.02),
  new THREE.Vector3(-0.135, -0.155, -0.005),
  new THREE.Vector3(-0.145, -0.02, 0.015),
  new THREE.Vector3(-0.115, 0.095, 0.01),
  new THREE.Vector3(-0.074, 0.112, 0.006), // 上腔靜脈入口
  new THREE.Vector3(-0.072, -0.022, 0.034), // 右心房
  new THREE.Vector3(-0.015, -0.068, 0.064), // 右心室
  new THREE.Vector3(0.006, 0.035, 0.062), // 肺動脈幹
  new THREE.Vector3(0.012, 0.105, 0.045), // 肺動脈出口
  new THREE.Vector3(-0.035, 0.21, 0.012), // 進入肺部微血管（換氣開始）
];

// 下腔靜脈支流（補充呈現「上、下腔靜脈」同時匯入右心房）
const IVC_CURVE_POINTS = [
  new THREE.Vector3(0.0, -0.215, -0.02),
  new THREE.Vector3(-0.088, -0.165, 0.012),
  new THREE.Vector3(-0.076, -0.095, 0.028),
  new THREE.Vector3(-0.072, -0.022, 0.034), // 匯入右心房
];

// 紅色（含氧較多的血）：肺部換氣區 → 肺靜脈 → 左心房 → 左心室 → 升主動脈／主動脈弓 → 全身
const RED_CURVE_POINTS = [
  new THREE.Vector3(0.035, 0.21, -0.012), // 肺部換氣完成（藍轉紅）
  new THREE.Vector3(0.075, 0.095, -0.068), // 肺靜脈
  new THREE.Vector3(0.02, 0.01, -0.055),
  new THREE.Vector3(-0.003, -0.018, -0.024), // 左心房
  new THREE.Vector3(0.038, -0.062, 0.022), // 左心室
  new THREE.Vector3(-0.012, 0.028, 0.022), // 升主動脈
  new THREE.Vector3(-0.016, 0.125, -0.035), // 主動脈弓
  new THREE.Vector3(0.095, 0.085, -0.078), // 降主動脈
  new THREE.Vector3(0.145, -0.05, -0.058),
  new THREE.Vector3(0.125, -0.165, -0.035),
  new THREE.Vector3(0.0, -0.215, -0.02), // 抵達全身組織
];

/**
 * 將已載入的 glTF 場景中指定名稱的節點，原地重新掛載到新的局部軸心群組（不位移世界座標）。
 */
function reparentToPivot(nodes, pivotPos, parent) {
  const pivot = new THREE.Group();
  pivot.position.copy(pivotPos);
  parent.add(pivot);
  for (const n of nodes) {
    if (!n) continue;
    pivot.attach(n);
  }
  return pivot;
}

/**
 * 建立 3D 互動搏動心臟與脈動血流場景。
 *
 * @param {HTMLElement} mountEl - 畫布掛載容器
 * @param {object} config
 * @param {string} config.modelUrl - 共用模型路徑（./models/heart.glb）
 * @param {() => void} [config.onLoaded] - 模型載入完成回呼
 * @param {(err: unknown) => void} [config.onError] - 模型載入錯誤回呼
 */
export function createHeart3DSimulation(mountEl, config) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f1724);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.02, 20);
  camera.position.set(0, 0.04, 0.86);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  mountEl.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.34;
  controls.maxDistance = 1.8;
  controls.target.set(0, 0.01, 0);

  // 醫療工作室三點打光＋微弱背光輪廓
  scene.add(new THREE.AmbientLight(0xdce9f8, 0.78));
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.1);
  keyLight.position.set(-1.2, 2.0, 2.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc8e0ff, 1.15);
  fillLight.position.set(1.8, 0.8, -1.5);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffb4a2, 0.65, 3.0);
  rimLight.position.set(0, -0.5, 0.9);
  scene.add(rimLight);

  // 根容器
  const worldRoot = new THREE.Group();
  scene.add(worldRoot);

  // 解剖收縮分組軸心
  let atriaPivot = null;
  let ventriclesPivot = null;
  let vesselsPivot = null;
  const wallMaterials = [];
  const atrialMaterials = [];
  const ventricularMaterials = [];
  const meshesByNodeId = new Map();
  const pickableMeshes = [];
  let highlightedNodeId = null;

  // === 建立 3D 血流導管、方向粒子與肺部／全身交換區 ===
  const flowGroup = new THREE.Group();
  worldRoot.add(flowGroup);

  const blueCurve = new THREE.CatmullRomCurve3(BLUE_CURVE_POINTS, false, 'catmullrom', 0.45);
  const ivcCurve = new THREE.CatmullRomCurve3(IVC_CURVE_POINTS, false, 'catmullrom', 0.45);
  const redCurve = new THREE.CatmullRomCurve3(RED_CURVE_POINTS, false, 'catmullrom', 0.45);

  function addGuideTube(curve, colorHex, radius = 0.0052, opacity = 0.34) {
    const geo = new THREE.TubeGeometry(curve, 96, radius, 10, false);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    flowGroup.add(mesh);
    return mesh;
  }

  addGuideTube(blueCurve, 0x3b82f6, 0.0055, 0.32);
  addGuideTube(ivcCurve, 0x60a5fa, 0.0042, 0.28);
  addGuideTube(redCurve, 0xef4444, 0.0055, 0.34);

  // 肺部氣體交換光環與 O₂ / CO₂ 氣體微粒
  const lungRingGeo = new THREE.TorusGeometry(0.068, 0.0045, 14, 48);
  const lungRingMat = new THREE.MeshBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.72,
  });
  const lungRing = new THREE.Mesh(lungRingGeo, lungRingMat);
  lungRing.position.set(0, 0.212, 0);
  lungRing.rotation.x = Math.PI / 2;
  flowGroup.add(lungRing);

  // 肺部漸層圓盤（呈現藍 ➔ 紅換氣場）
  const lungDiscGeo = new THREE.CircleGeometry(0.064, 36);
  const lungDiscMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const lungDisc = new THREE.Mesh(lungDiscGeo, lungDiscMat);
  lungDisc.position.set(0, 0.212, 0);
  lungDisc.rotation.x = Math.PI / 2;
  flowGroup.add(lungDisc);

  // 全身微血管循環環
  const bodyRingGeo = new THREE.TorusGeometry(0.072, 0.0038, 12, 48);
  const bodyRingMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.52,
  });
  const bodyRing = new THREE.Mesh(bodyRingGeo, bodyRingMat);
  bodyRing.position.set(0, -0.215, -0.02);
  bodyRing.rotation.x = Math.PI / 2;
  flowGroup.add(bodyRing);

  // 建立 3D 血球＋錐形流向箭頭（讓方向一目了然）
  function createBloodDroplet(coreColor, haloColor) {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.0082, 0.022, 10),
      new THREE.MeshBasicMaterial({ color: coreColor })
    );
    cone.rotation.x = Math.PI / 2; // +Z 為前進方向，配合 lookAt
    g.add(cone);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.0115, 10, 10),
      new THREE.MeshBasicMaterial({
        color: haloColor,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    g.add(halo);
    flowGroup.add(g);
    return g;
  }

  const BLUE_COUNT = 16;
  const IVC_COUNT = 4;
  const RED_COUNT = 16;
  const blueDroplets = Array.from({ length: BLUE_COUNT }, () => createBloodDroplet(0x3b82f6, 0x93c5fd));
  const ivcDroplets = Array.from({ length: IVC_COUNT }, () => createBloodDroplet(0x60a5fa, 0xbfdbfe));
  const redDroplets = Array.from({ length: RED_COUNT }, () => createBloodDroplet(0xf87171, 0xfca5a5));

  // 肺部氣體交換微粒：綠色 O₂（下降進入血液）與銀灰色 CO₂（上升排出肺部）
  const o2Bubbles = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.0055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.9 })
    );
    flowGroup.add(m);
    return m;
  });
  const co2Bubbles = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.0055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.85 })
    );
    flowGroup.add(m);
    return m;
  });

  // 狀態旗標
  let xrayMode = true; // 預設半透明透視心肌，一打開就清楚看見內部腔室與血流！
  let flowVisible = true;
  let beatVisible = true;
  let pulsePhaseFlow = 0; // 隨心室收縮脈動累積的血流進度
  let targetCamPos = null;
  let lastBeatCycle = 0;

  function applyXrayOpacity() {
    for (const mat of wallMaterials) {
      mat.transparent = xrayMode;
      mat.opacity = xrayMode ? 0.36 : 1.0;
      mat.depthWrite = !xrayMode;
      mat.needsUpdate = true;
    }
  }

  // 載入共用 heart.glb
  const loader = new GLTFLoader();
  loader.load(
    config.modelUrl,
    (gltf) => {
      const heartScene = gltf.scene;
      worldRoot.add(heartScene);

      const byName = {};
      heartScene.traverse((obj) => {
        if (obj.name) byName[obj.name] = obj;
        if (obj.isMesh && obj.material) {
          // 獨立複製材質以個別調整透明度與發光
          obj.material = obj.material.clone();
          const n = obj.name || (obj.parent && obj.parent.name) || '';
          obj.userData.anatomyId = n;
          if (n) {
            if (!meshesByNodeId.has(n)) meshesByNodeId.set(n, []);
            meshesByNodeId.get(n).push(obj);
            pickableMeshes.push(obj);
          }
          if (n === 'ventricular-wall' || n === 'right-atrium' || n === 'left-atrium') {
            wallMaterials.push(obj.material);
          }
          if (n === 'right-atrium' || n === 'left-atrium') {
            atrialMaterials.push(obj.material);
          }
          if (n === 'ventricular-wall' || n === 'right-ventricle' || n === 'left-ventricle') {
            ventricularMaterials.push(obj.material);
          }
        }
      });

      // 依解剖功能建立三組收縮／脈動軸心（冠狀動脈跟隨心室壁一起收縮，絕不脫離表面）
      atriaPivot = reparentToPivot(
        [byName['right-atrium'], byName['left-atrium']],
        new THREE.Vector3(-0.032, -0.015, 0.012),
        heartScene
      );
      ventriclesPivot = reparentToPivot(
        [
          byName['ventricular-wall'],
          byName['right-ventricle'],
          byName['left-ventricle'],
          byName['left-coronary'],
          byName['right-coronary'],
        ],
        new THREE.Vector3(0.01, -0.012, 0.025),
        heartScene
      );
      vesselsPivot = reparentToPivot(
        [byName['ascending-aorta'], byName['aortic-arch'], byName['pulmonary-trunk']],
        new THREE.Vector3(-0.008, 0.055, 0.015),
        heartScene
      );

      applyXrayOpacity();
      if (typeof config.onLoaded === 'function') config.onLoaded();
    },
    undefined,
    (err) => {
      if (typeof config.onError === 'function') config.onError(err);
    }
  );

  // 擺放粒子到曲線位置並對準切線方向
  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();

  function positionDroplets(droplets, curve, baseOffset) {
    const n = droplets.length;
    for (let i = 0; i < n; i++) {
      const t = (baseOffset + i / n) % 1;
      const tNext = Math.min(0.999, t + 0.012);
      curve.getPointAt(t, tmpPos);
      curve.getPointAt(tNext, tmpNext);
      droplets[i].position.copy(tmpPos);
      droplets[i].lookAt(tmpNext);
    }
  }

  // RWD 畫布尺寸同步
  function resize() {
    const w = mountEl.clientWidth || 320;
    const h = mountEl.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(mountEl);
  resize();

  // 點擊 3D 心臟各部位時透過 Raycaster 辨識解剖構造（區分點擊與拖曳旋轉）
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!pointerDownPos || typeof config.onMeshPick !== 'function') return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    if (dx * dx + dy * dy > 36) return; // 拖曳超過 6px 視為旋轉而非點選

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0) {
      // 透視模式下若先點到外層心室壁，優先回報其內部的腔室或被點選部位
      const chosen =
        xrayMode && hits.length > 1 && hits[0].object.userData.anatomyId === 'ventricular-wall'
          ? hits[1].object.userData.anatomyId
          : hits[0].object.userData.anatomyId;
      if (chosen) config.onMeshPick(chosen);
    }
  });

  // 渲染主迴圈
  let rafId = null;
  function renderLoop() {
    if (targetCamPos) {
      camera.position.lerp(targetCamPos, 0.1);
      if (camera.position.distanceTo(targetCamPos) < 0.008) {
        targetCamPos = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderLoop);
  }
  rafId = requestAnimationFrame(renderLoop);

  return {
    /**
     * 接收來自 circulation-widget 的每幀狀態，驅動 3D 心臟搏動與脈動血流。
     */
    syncFromCirculation({ flowProgress, beat, playing, speed }) {
      // 計算脈動血流速度：心室收縮時血液瞬間加速向前推進（模擬真實收縮期脈動）
      const deltaBeat = (beat.cyclePos - lastBeatCycle + 1) % 1;
      lastBeatCycle = beat.cyclePos;
      if (playing && deltaBeat < 0.5) {
        const surge = 1 + beat.ventricularIntensity * 1.65 + beat.atrialIntensity * 0.45;
        pulsePhaseFlow = (pulsePhaseFlow + deltaBeat * 0.115 * surge) % 1;
      } else if (!playing) {
        // 暫停或點選特定步驟時對齊 flowProgress
        pulsePhaseFlow = flowProgress;
      }

      // 1. 驅動真實感兩段式心臟搏動
      const a = beatVisible ? beat.atrialIntensity : 0;
      const v = beatVisible ? beat.ventricularIntensity : 0;
      // 動脈射血擴張波（略延遲於心室收縮）
      const vesselPulse =
        beatVisible && beat.cyclePos > 0.3 && beat.cyclePos < 0.68
          ? Math.sin(((beat.cyclePos - 0.3) / 0.38) * Math.PI)
          : 0;

      if (atriaPivot) {
        atriaPivot.scale.set(1 - a * 0.085, 1 - a * 0.06, 1 - a * 0.085);
      }
      if (ventriclesPivot) {
        // 心房收縮時心室微幅擴張充盈（+2.2%）；心室收縮時向內向上有力擠壓並微幅生理扭轉
        const fillBoost = a * 0.022;
        const sx = 1 + fillBoost - v * 0.115;
        const sy = 1 + fillBoost * 0.6 - v * 0.072;
        const sz = 1 + fillBoost - v * 0.115;
        ventriclesPivot.scale.set(sx, sy, sz);
        ventriclesPivot.position.y = -0.012 + v * 0.008;
        ventriclesPivot.rotation.y = v * 0.045;
      }
      if (vesselsPivot) {
        const exp = 1 + vesselPulse * 0.065;
        vesselsPivot.scale.set(exp, 1 + vesselPulse * 0.025, exp);
      }

      // 溫和腔室生理發光（配合搏動一眼辨識哪一區正在收縮；若使用者鎖定特定解剖部位，該部位以金黃色高亮）
      for (const m of atrialMaterials) {
        if (m.emissive) {
          m.emissive.setHex(a > 0.02 ? 0x3b82f6 : 0x000000);
          m.emissiveIntensity = a * 0.34;
        }
      }
      for (const m of ventricularMaterials) {
        if (m.emissive) {
          m.emissive.setHex(v > 0.02 ? 0xef4444 : 0x000000);
          m.emissiveIntensity = v * 0.38;
        }
      }
      // 重置非腔室材質的發光，再套用使用者點選的單一部位聚焦高亮
      for (const [nodeId, meshList] of meshesByNodeId.entries()) {
        const isSelected = highlightedNodeId && nodeId === highlightedNodeId;
        for (const mesh of meshList) {
          const mat = mesh.material;
          if (!mat || !mat.emissive) continue;
          if (isSelected) {
            mat.emissive.setHex(0xf59e0b);
            mat.emissiveIntensity = 0.62;
          } else if (
            nodeId !== 'right-atrium' &&
            nodeId !== 'left-atrium' &&
            nodeId !== 'ventricular-wall' &&
            nodeId !== 'right-ventricle' &&
            nodeId !== 'left-ventricle'
          ) {
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0;
          }
        }
      }

      // 2. 更新 3D 藍色／紅色血球與箭頭位置
      if (flowVisible) {
        positionDroplets(blueDroplets, blueCurve, pulsePhaseFlow);
        positionDroplets(ivcDroplets, ivcCurve, pulsePhaseFlow);
        positionDroplets(redDroplets, redCurve, pulsePhaseFlow);

        // 肺部氣體交換微粒（綠 O₂ 由上吸入進入血液、灰 CO₂ 由血液呼出上升）
        for (let i = 0; i < o2Bubbles.length; i++) {
          const gt = (pulsePhaseFlow * 3 + i / o2Bubbles.length) % 1;
          const angle = (i / o2Bubbles.length) * Math.PI * 2;
          o2Bubbles[i].position.set(
            0.032 + Math.cos(angle) * 0.024,
            0.275 - gt * 0.068,
            Math.sin(angle) * 0.022
          );
          o2Bubbles[i].material.opacity = Math.sin(gt * Math.PI) * 0.92;

          co2Bubbles[i].position.set(
            -0.032 + Math.cos(angle) * 0.024,
            0.208 + gt * 0.072,
            Math.sin(angle) * 0.022
          );
          co2Bubbles[i].material.opacity = Math.sin(gt * Math.PI) * 0.85;
        }

        lungRingMat.opacity = 0.55 + Math.sin(pulsePhaseFlow * Math.PI * 6) * 0.2;
      }
    },

    setXrayMode(enabled) {
      xrayMode = Boolean(enabled);
      applyXrayOpacity();
    },

    setFlowVisible(visible) {
      flowVisible = Boolean(visible);
      flowGroup.visible = flowVisible;
    },

    setBeatVisible(visible) {
      beatVisible = Boolean(visible);
    },

    highlightAnatomy(nodeId) {
      highlightedNodeId = nodeId || null;
      // 觀察左右心室內部腔室時，自動開啟半透明心肌透視
      if (nodeId === 'right-ventricle' || nodeId === 'left-ventricle') {
        xrayMode = true;
        applyXrayOpacity();
      }
    },

    setCameraPreset(preset) {
      const presets = {
        front: new THREE.Vector3(0, 0.04, 0.86),
        back: new THREE.Vector3(0, 0.04, -0.86),
        right: new THREE.Vector3(-0.78, 0.08, 0.34),
        left: new THREE.Vector3(0.78, 0.06, 0.34),
        top: new THREE.Vector3(0, 0.72, 0.48),
      };
      if (presets[preset]) {
        targetCamPos = presets[preset].clone();
      }
    },

    resetView() {
      targetCamPos = new THREE.Vector3(0, 0.04, 0.86);
      controls.target.set(0, 0.01, 0);
    },

    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
