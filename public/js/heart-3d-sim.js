/**
 * 3D 心臟搏動與脈動血液循環引擎（Three.js ＋ WebXR AR ＋ 相機背景 AR 替代模式）
 *
 * 共用專案單一模型 public/models/heart.glb：
 * 1. 兩段式生理搏動模擬：心房先收縮 ➔ 心室＋冠狀動脈同步收縮扭轉 ➔ 大動脈脈動擴張 ➔ 舒張充盈
 * 2. 3D 脈動血流：藍（含氧較少）／紅（含氧較多）導管、方向箭頭與肺部 O₂／CO₂ 換氣光環
 * 3. 手機 AR 實景：
 *    - Android Chrome（支援 WebXR immersive-ar）：真實空間追蹤、桌面偵測放置與 dom-overlay 疊加心電圖＋肺體循環
 *    - iOS Safari／不支援 WebXR 之手機：自動啟用後鏡頭即時畫面背景（getUserMedia）＋可旋轉縮放之 3D 搏動心臟＋心電圖
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const BLUE_CURVE_POINTS = [
  new THREE.Vector3(0.0, -0.215, -0.02),
  new THREE.Vector3(-0.135, -0.155, -0.005),
  new THREE.Vector3(-0.145, -0.02, 0.015),
  new THREE.Vector3(-0.115, 0.095, 0.01),
  new THREE.Vector3(-0.074, 0.112, 0.006),
  new THREE.Vector3(-0.072, -0.022, 0.034),
  new THREE.Vector3(-0.015, -0.068, 0.064),
  new THREE.Vector3(0.006, 0.035, 0.062),
  new THREE.Vector3(0.012, 0.105, 0.045),
  new THREE.Vector3(-0.035, 0.21, 0.012),
];

const IVC_CURVE_POINTS = [
  new THREE.Vector3(0.0, -0.215, -0.02),
  new THREE.Vector3(-0.088, -0.165, 0.012),
  new THREE.Vector3(-0.076, -0.095, 0.028),
  new THREE.Vector3(-0.072, -0.022, 0.034),
];

const RED_CURVE_POINTS = [
  new THREE.Vector3(0.035, 0.21, -0.012),
  new THREE.Vector3(0.075, 0.095, -0.068),
  new THREE.Vector3(0.02, 0.01, -0.055),
  new THREE.Vector3(-0.003, -0.018, -0.024),
  new THREE.Vector3(0.038, -0.062, 0.022),
  new THREE.Vector3(-0.012, 0.028, 0.022),
  new THREE.Vector3(-0.016, 0.125, -0.035),
  new THREE.Vector3(0.095, 0.085, -0.078),
  new THREE.Vector3(0.145, -0.05, -0.058),
  new THREE.Vector3(0.125, -0.165, -0.035),
  new THREE.Vector3(0.0, -0.215, -0.02),
];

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

export function createHeart3DSimulation(mountEl, config) {
  const STUDIO_BG = new THREE.Color(0x0f1724);
  const scene = new THREE.Scene();
  scene.background = STUDIO_BG;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.02, 20);
  camera.position.set(0, 0.04, 0.86);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.xr.enabled = true;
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

  // 工作室與 AR 通用三點光
  scene.add(new THREE.AmbientLight(0xdce9f8, 0.85));
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.1);
  keyLight.position.set(-1.2, 2.0, 2.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc8e0ff, 1.15);
  fillLight.position.set(1.8, 0.8, -1.5);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffb4a2, 0.65, 3.0);
  rimLight.position.set(0, -0.5, 0.9);
  scene.add(rimLight);

  // 心臟與血流總群組（進入 WebXR AR 時移動此群組至真實桌面位置）
  const worldRoot = new THREE.Group();
  scene.add(worldRoot);

  // WebXR 桌面放置瞄準環（Reticle）
  const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.06, 0.085, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);

  // 解剖分組軸心
  let atriaPivot = null;
  let ventriclesPivot = null;
  let vesselsPivot = null;
  const wallMaterials = [];
  const atrialMaterials = [];
  const ventricularMaterials = [];
  const meshesByNodeId = new Map();
  const pickableMeshes = [];
  let highlightedNodeId = null;

  // 3D 血流導管、箭頭與肺部換氣光環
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

  const lungRingMat = new THREE.MeshBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.72,
  });
  const lungRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.0045, 14, 48), lungRingMat);
  lungRing.position.set(0, 0.212, 0);
  lungRing.rotation.x = Math.PI / 2;
  flowGroup.add(lungRing);

  const lungDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.064, 36),
    new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  lungDisc.position.set(0, 0.212, 0);
  lungDisc.rotation.x = Math.PI / 2;
  flowGroup.add(lungDisc);

  const bodyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.0038, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.52 })
  );
  bodyRing.position.set(0, -0.215, -0.02);
  bodyRing.rotation.x = Math.PI / 2;
  flowGroup.add(bodyRing);

  function createBloodDroplet(coreColor, haloColor) {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.0082, 0.022, 10),
      new THREE.MeshBasicMaterial({ color: coreColor })
    );
    cone.rotation.x = Math.PI / 2;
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

  const blueDroplets = Array.from({ length: 16 }, () => createBloodDroplet(0x3b82f6, 0x93c5fd));
  const ivcDroplets = Array.from({ length: 4 }, () => createBloodDroplet(0x60a5fa, 0xbfdbfe));
  const redDroplets = Array.from({ length: 16 }, () => createBloodDroplet(0xf87171, 0xfca5a5));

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

  // 狀態
  let xrayMode = true;
  let flowVisible = true;
  let beatVisible = true;
  let pulsePhaseFlow = 0;
  let targetCamPos = null;
  let lastBeatCycle = 0;
  let arMode = 'none'; // 'none' | 'webxr' | 'camera'
  let activeXrSession = null;
  let hitTestSource = null;
  let hitTestRequested = false;
  let arPlacedOnSurface = false;
  let arScaleFactor = 1.0; // 1.0 = 2:1 教學比例 (28.6 cm), 0.5 = 1:1 真實成人比例 (14.3 cm)
  let cameraStream = null;
  let lastXrTs = 0;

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

  // 粒子位置更新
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

  // 3D 點擊拾取解剖構造（非 WebXR 時啟用）
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = null;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (arMode === 'webxr' || !pointerDownPos || typeof config.onMeshPick !== 'function') return;
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    if (dx * dx + dy * dy > 36) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0) {
      const chosen =
        xrayMode && hits.length > 1 && hits[0].object.userData.anatomyId === 'ventricular-wall'
          ? hits[1].object.userData.anatomyId
          : hits[0].object.userData.anatomyId;
      if (chosen) config.onMeshPick(chosen);
    }
  });

  function resize() {
    if (renderer.xr.isPresenting) return;
    const w = mountEl.clientWidth || 320;
    const h = mountEl.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(mountEl);
  resize();

  function placeHeartAtReticle() {
    if (!reticle.visible) return false;
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    reticle.matrix.decompose(pos, quat, scl);
    // 將心臟底座抬升 0.22 * scale 公尺，讓整個心臟與全身循環環立於真實桌面之上
    worldRoot.position.set(pos.x, pos.y + 0.22 * arScaleFactor, pos.z);
    // 讓心臟正面朝向使用者手機位置
    const xrCam = renderer.xr.getCamera();
    const camPos = new THREE.Vector3();
    xrCam.getWorldPosition(camPos);
    worldRoot.lookAt(camPos.x, worldRoot.position.y, camPos.z);
    worldRoot.scale.setScalar(arScaleFactor);
    arPlacedOnSurface = true;
    if (typeof config.onArSurfacePlaced === 'function') {
      config.onArSurfacePlaced();
    }
    return true;
  }

  // Three.js 統一動畫迴圈（同時支援一般 3D 與 WebXR AR 幀率！）
  renderer.setAnimationLoop((timestamp, frame) => {
    if (arMode === 'webxr' && frame) {
      // 在 WebXR 階段中主動推進外部循環與心電圖計時器（避免 window.rAF 被瀏覽器降頻）
      if (!lastXrTs) lastXrTs = timestamp;
      const dt = Math.min(0.1, (timestamp - lastXrTs) / 1000);
      lastXrTs = timestamp;
      if (typeof config.onXrFrameTick === 'function') {
        config.onXrFrameTick(dt);
      }

      // 執行桌面 Hit-Test 偵測
      const session = renderer.xr.getSession();
      const refSpace = renderer.xr.getReferenceSpace();
      if (session && !hitTestRequested) {
        hitTestRequested = true;
        session
          .requestReferenceSpace('viewer')
          .then((viewerSpace) => session.requestHitTestSource({ space: viewerSpace }))
          .then((source) => {
            hitTestSource = source;
          })
          .catch(() => {
            hitTestSource = null;
          });
      }
      if (hitTestSource && refSpace) {
        const hits = frame.getHitTestResults(hitTestSource);
        if (hits.length > 0) {
          const pose = hits[0].getPose(refSpace);
          if (pose) {
            reticle.visible = true;
            reticle.matrix.fromArray(pose.transform.matrix);
          }
        } else {
          reticle.visible = false;
        }
      }
    } else {
      if (targetCamPos) {
        camera.position.lerp(targetCamPos, 0.1);
        if (camera.position.distanceTo(targetCamPos) < 0.008) {
          targetCamPos = null;
        }
      }
      controls.update();
    }

    renderer.render(scene, camera);
  });

  function restoreFromAr() {
    arMode = 'none';
    hitTestSource = null;
    hitTestRequested = false;
    arPlacedOnSurface = false;
    lastXrTs = 0;
    reticle.visible = false;
    worldRoot.position.set(0, 0, 0);
    worldRoot.rotation.set(0, 0, 0);
    worldRoot.scale.set(1, 1, 1);
    scene.background = STUDIO_BG;
    controls.enabled = true;
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    resize();
    if (typeof config.onArStateChange === 'function') {
      config.onArStateChange({ active: false, mode: 'none' });
    }
  }

  return {
    syncFromCirculation({ flowProgress, beat, playing }) {
      const deltaBeat = (beat.cyclePos - lastBeatCycle + 1) % 1;
      lastBeatCycle = beat.cyclePos;
      if (playing && deltaBeat < 0.5) {
        const surge = 1 + beat.ventricularIntensity * 1.65 + beat.atrialIntensity * 0.45;
        pulsePhaseFlow = (pulsePhaseFlow + deltaBeat * 0.115 * surge) % 1;
      } else if (!playing) {
        pulsePhaseFlow = flowProgress;
      }

      const a = beatVisible ? beat.atrialIntensity : 0;
      const v = beatVisible ? beat.ventricularIntensity : 0;
      const vesselPulse =
        beatVisible && beat.cyclePos > 0.3 && beat.cyclePos < 0.68
          ? Math.sin(((beat.cyclePos - 0.3) / 0.38) * Math.PI)
          : 0;

      if (atriaPivot) {
        atriaPivot.scale.set(1 - a * 0.085, 1 - a * 0.06, 1 - a * 0.085);
      }
      if (ventriclesPivot) {
        const fillBoost = a * 0.022;
        ventriclesPivot.scale.set(
          1 + fillBoost - v * 0.115,
          1 + fillBoost * 0.6 - v * 0.072,
          1 + fillBoost - v * 0.115
        );
        ventriclesPivot.position.y = -0.012 + v * 0.008;
        ventriclesPivot.rotation.y = v * 0.045;
      }
      if (vesselsPivot) {
        const exp = 1 + vesselPulse * 0.065;
        vesselsPivot.scale.set(exp, 1 + vesselPulse * 0.025, exp);
      }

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

      if (flowVisible) {
        positionDroplets(blueDroplets, blueCurve, pulsePhaseFlow);
        positionDroplets(ivcDroplets, ivcCurve, pulsePhaseFlow);
        positionDroplets(redDroplets, redCurve, pulsePhaseFlow);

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

    /**
     * 偵測目前裝置是否支援 WebXR immersive-ar。
     */
    async isWebXrArSupported() {
      if (!navigator.xr || typeof navigator.xr.isSessionSupported !== 'function') return false;
      try {
        return await navigator.xr.isSessionSupported('immersive-ar');
      } catch {
        return false;
      }
    },

    /**
     * 啟動手機 AR 實景：
     * - 優先使用 WebXR immersive-ar（Android Chrome 真正空間追蹤＋桌面放置＋dom-overlay 心電圖／肺體循環）
     * - 不支援 WebXR 時自動改用後鏡頭相機透視背景（getUserMedia）＋3D 搏動心臟＋心電圖／肺體循環
     */
    async startArMode({ overlayRootEl, videoEl }) {
      const supportsWebXr = await this.isWebXrArSupported();

      if (supportsWebXr) {
        try {
          // 啟動 WebXR 前先讓 domOverlay 容器可見，避免部分 Android Chrome 版本拒絕隱藏元素作為 domOverlay
          if (overlayRootEl) overlayRootEl.classList.add('is-active');

          const sessionInit = {
            optionalFeatures: ['local', 'hit-test', 'dom-overlay'],
          };
          if (overlayRootEl) {
            sessionInit.domOverlay = { root: overlayRootEl };
          }
          const session = await navigator.xr.requestSession('immersive-ar', sessionInit);
          activeXrSession = session;
          arMode = 'webxr';
          arPlacedOnSurface = false;
          lastXrTs = 0;

          scene.background = null;
          controls.enabled = false;
          worldRoot.position.set(0, -0.04, -0.65);
          worldRoot.rotation.set(0, 0, 0);
          worldRoot.scale.setScalar(arScaleFactor);

          session.addEventListener('select', () => {
            placeHeartAtReticle();
          });
          session.addEventListener('end', () => {
            activeXrSession = null;
            restoreFromAr();
          });

          try {
            renderer.xr.setReferenceSpaceType('local');
          } catch {
            // 若不支援 local 則沿用瀏覽器預設參考空間
          }
          await renderer.xr.setSession(session);

          if (typeof config.onArStateChange === 'function') {
            config.onArStateChange({ active: true, mode: 'webxr' });
          }
          return { mode: 'webxr' };
        } catch (xrErr) {
          // WebXR 啟動失敗時，自動退回後鏡頭即時相機 AR 模式而非直接中斷
          if (overlayRootEl) overlayRootEl.classList.remove('is-active');
          console.warn('WebXR AR fallback to camera mode:', xrErr);
        }
      }

      // 替代方案：後鏡頭即時相機背景（適用於 iOS Safari 或 WebXR 啟動失敗時）
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('NO_CAMERA_API');
      }
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      if (videoEl) {
        videoEl.srcObject = cameraStream;
        await videoEl.play();
      }
      arMode = 'camera';
      scene.background = null;
      controls.enabled = true;
      resize();
      if (typeof config.onArStateChange === 'function') {
        config.onArStateChange({ active: true, mode: 'camera' });
      }
      return { mode: 'camera' };
    },

    async stopArMode() {
      if (activeXrSession) {
        await activeXrSession.end();
        return;
      }
      if (arMode !== 'none') {
        restoreFromAr();
      }
    },

    placeHeartOnSurface() {
      if (arMode !== 'webxr') return false;
      if (placeHeartAtReticle()) return true;
      // 若尚未掃到桌面，重新擺正到鏡頭正前方 60 公分
      const xrCam = renderer.xr.getCamera();
      const pos = new THREE.Vector3();
      const dir = new THREE.Vector3(0, 0, -1);
      xrCam.getWorldPosition(pos);
      xrCam.getWorldDirection(dir);
      worldRoot.position.copy(pos).addScaledVector(dir, 0.62);
      worldRoot.lookAt(pos.x, worldRoot.position.y, pos.z);
      worldRoot.scale.setScalar(arScaleFactor);
      return true;
    },

    setArScale(scaleVal) {
      arScaleFactor = scaleVal;
      if (arMode === 'webxr') {
        worldRoot.scale.setScalar(arScaleFactor);
      }
    },

    getArMode() {
      return arMode;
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

    resize,

    destroy() {
      renderer.setAnimationLoop(null);
      if (cameraStream) cameraStream.getTracks().forEach((t) => t.stop());
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
