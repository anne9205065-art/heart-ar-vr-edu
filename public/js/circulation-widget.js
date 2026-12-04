/**
 * 「心臟跳動與血液循環」互動教學模組（教學示意）
 *
 * 依據美國國家心肺血液研究所（NIH / NHLBI）資料編寫：
 * - 血流路徑：全身 → 上、下腔靜脈 → 右心房 → 右心室 → 肺動脈 → 肺部換氣 → 肺靜脈 → 左心房 → 左心室 → 主動脈 → 全身
 * - 心跳週期：心房先收縮（竇房結電訊號）→ 經房室結延遲後心室收縮 → 舒張充盈
 * - 肺部換氣：於肺泡微血管取得氧氣（O₂）、釋出二氧化碳（CO₂）隨呼氣排出
 */

export const CIRCULATION_STEPS = [
  {
    id: 'body-start',
    order: 1,
    name: '全身組織',
    oxygen: 'transition-to-low',
    phase: 'diastole',
    summary: '血液將氧氣交給全身細胞使用後，變成「含氧較少的血」（藍色），準備經靜脈回流心臟。',
  },
  {
    id: 'vena-cava',
    order: 2,
    name: '上、下腔靜脈',
    oxygen: 'low',
    phase: 'diastole',
    summary: '上腔靜脈與下腔靜脈收集來自全身的含氧較少血液，送入心臟右上方。',
  },
  {
    id: 'right-atrium',
    order: 3,
    name: '右心房',
    oxygen: 'low',
    phase: 'atrial',
    summary: '右心房接收上、下腔靜脈回流的血液；當心房收縮時，將血液推進下方的右心室。',
  },
  {
    id: 'right-ventricle',
    order: 4,
    name: '右心室',
    oxygen: 'low',
    phase: 'ventricular',
    summary: '右心室接住來自右心房的血液；當心室收縮時，將含氧較少的血液向上泵出至肺動脈。',
  },
  {
    id: 'pulmonary-artery',
    order: 5,
    name: '肺動脈',
    oxygen: 'low',
    phase: 'ventricular',
    summary: '肺動脈（肺動脈幹與左右分支）將含氧較少的血液由右心室輸送至肺部。',
  },
  {
    id: 'lung-exchange',
    order: 6,
    name: '肺部換氣',
    oxygen: 'exchange',
    phase: 'diastole',
    summary: '在肺部肺泡微血管進行氣體交換：血液取得吸入的氧氣（O₂），同時釋出二氧化碳（CO₂）經呼氣排出，血色由藍轉紅。',
  },
  {
    id: 'pulmonary-vein',
    order: 7,
    name: '肺靜脈',
    oxygen: 'high',
    phase: 'diastole',
    summary: '肺靜脈將剛在肺部取得氧氣、含氧較多的血液（紅色）送回心臟左上方。',
  },
  {
    id: 'left-atrium',
    order: 8,
    name: '左心房',
    oxygen: 'high',
    phase: 'atrial',
    summary: '左心房接收來自肺靜脈的含氧較多血液；當心房收縮時，將血液送入下方的左心室。',
  },
  {
    id: 'left-ventricle',
    order: 9,
    name: '左心室',
    oxygen: 'high',
    phase: 'ventricular',
    summary: '左心室是心臟最厚實有力的腔室；當心室收縮時產生高壓，將含氧較多的血液泵入主動脈。',
  },
  {
    id: 'aorta',
    order: 10,
    name: '主動脈',
    oxygen: 'high',
    phase: 'ventricular',
    summary: '主動脈（升主動脈與主動脈弓）將含氧較多的血液由左心室分送至頭部、四肢與全身器官。',
  },
  {
    id: 'body-return',
    order: 11,
    name: '全身循環',
    oxygen: 'high',
    phase: 'diastole',
    summary: '含氧較多的血液抵達全身微血管供應氧氣與養分，完成一次完整循環並持續往復。',
  },
];

export const HEARTBEAT_PHASES = {
  atrial: {
    key: 'atrial',
    label: '階段 1：心房先收縮',
    shortLabel: '心房收縮',
    desc: '竇房結（SA node）發出電訊號，左、右心房同步收縮，把血液推入下方的左、右心室。',
  },
  ventricular: {
    key: 'ventricular',
    label: '階段 2：心室再收縮',
    shortLabel: '心室收縮',
    desc: '經房室結（AV node）短暫延遲後，左、右心室收縮，分別將血液泵往肺動脈（去肺部）與主動脈（去全身）。',
  },
  diastole: {
    key: 'diastole',
    label: '階段 3：心臟舒張充盈',
    shortLabel: '舒張充盈',
    desc: '心房與心室舒張休息，上、下腔靜脈與肺靜脈的血液回流重新充盈心房，準備下一次跳動。',
  },
};

/**
 * 依據單次心跳週期進度 u ∈ [0, 1) 回傳簡化心跳階段與強度
 * - [0.00, 0.24)：心房收縮（atrial）
 * - [0.24, 0.56)：心室收縮（ventricular）
 * - [0.56, 1.00)：舒張期（diastole）
 */
export function evaluateHeartbeatPhase(u) {
  const t = ((u % 1) + 1) % 1;
  if (t < 0.24) {
    const local = t / 0.24;
    return {
      ...HEARTBEAT_PHASES.atrial,
      atrialIntensity: Math.sin(local * Math.PI),
      ventricularIntensity: 0,
      cyclePos: t,
    };
  }
  if (t < 0.56) {
    const local = (t - 0.24) / 0.32;
    return {
      ...HEARTBEAT_PHASES.ventricular,
      atrialIntensity: 0,
      ventricularIntensity: Math.sin(local * Math.PI),
      cyclePos: t,
    };
  }
  return {
    ...HEARTBEAT_PHASES.diastole,
    atrialIntensity: 0,
    ventricularIntensity: 0,
    cyclePos: t,
  };
}

/**
 * 掛載「心臟跳動與血液循環」互動示意面板至指定容器。
 *
 * @param {HTMLElement} container - 目標容器元素
 * @param {object} [options]
 * @param {(state: object) => void} [options.onTick] - 每一幀同步回呼（供 3D / AR / VR 光效或粒子同步）
 * @param {(step: object) => void} [options.onStepSelect] - 點選循環步驟時回呼
 * @param {boolean} [options.compact] - 是否使用精簡標題（嵌入 AR / VR 頁時使用）
 */
export function mountCirculationWidget(container, options = {}) {
  if (!container) return null;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speeds = [0.5, 1, 1.5, 2];

  // SVG 兩大路徑（藍色：含氧較少；紅色：含氧較多）
  // 座標系 viewBox="0 0 680 390"
  // 藍色路徑：全身(下) → 上下腔靜脈(左) → 右心房 → 右心室 → 肺動脈 → 肺部(上)
  const BLUE_PATH_D =
    'M 340 342 C 185 342, 92 316, 92 226 C 92 146, 152 146, 232 162 L 266 176 L 274 236 C 280 264, 306 254, 314 196 L 320 112 C 322 76, 310 56, 318 46';
  // 紅色路徑：肺部(上) → 肺靜脈(右) → 左心房 → 左心室 → 主動脈 → 全身(下)
  const RED_PATH_D =
    'M 366 46 C 430 56, 468 128, 434 166 L 404 176 L 396 236 C 392 266, 366 252, 360 192 L 356 126 C 356 92, 578 96, 588 214 C 596 312, 496 342, 340 342';

  const uid = `circ-${Math.random().toString(36).slice(2, 7)}`;

  container.innerHTML = `
    <div class="circ-root">
      <div class="circ-header">
        <div>
          <span class="card-badge badge-ar">教學示意動畫｜依 NHLBI 資料核對</span>
          ${options.compact ? '<h3>心臟跳動與血液循環互動示意</h3>' : '<h2>心臟跳動與血液循環互動示意</h2>'}
        </div>
        <div class="circ-legend" aria-label="血色與氣體交換圖例">
          <span class="legend-chip legend-blue">
            <span class="legend-dot dot-blue" aria-hidden="true"></span>
            藍色：含氧較少的血
          </span>
          <span class="legend-chip legend-red">
            <span class="legend-dot dot-red" aria-hidden="true"></span>
            紅色：含氧較多的血
          </span>
          <span class="legend-chip legend-lung">
            <span class="legend-dot dot-lung" aria-hidden="true"></span>
            肺部換氣：得 O₂、排 CO₂
          </span>
        </div>
      </div>

      <p class="circ-disclaimer">
        <strong>模型動畫說明（教學示意）</strong>：經檢查，共用 3D 模型 <code>public/models/heart.glb</code> 為靜態解剖網格（不含內建骨骼或變形動畫）；下方循環粒子、肺部氣體交換與心房／心室脈動光效皆為獨立的<strong>教學示意動畫</strong>，並非模型本體的真實解剖肌肉收縮。
      </p>

      <!-- 控制列：播放/暫停、重新播放、速度調整 -->
      <div class="circ-controls" role="toolbar" aria-label="血液循環動畫播放與速度控制">
        <button type="button" class="btn btn-primary" data-role="play-toggle">
          ${prefersReduced ? '播放動畫' : '暫停動畫'}
        </button>
        <button type="button" class="btn btn-secondary" data-role="replay">重新播放</button>
        <div class="circ-speed-group" role="group" aria-label="播放速度">
          <span class="toolbar-label">速度：</span>
          ${speeds
            .map(
              (s) => `
            <button
              type="button"
              class="btn btn-secondary circ-speed-btn"
              data-speed="${s}"
              aria-pressed="${s === 1 ? 'true' : 'false'}"
            >${s}×</button>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- 心跳三階段即時狀態指示 -->
      <div class="phase-strip" aria-label="簡化心跳三階段">
        <div class="phase-pill" data-phase="atrial">
          <strong>1. 心房先收縮</strong>
          <span>推血入心室</span>
        </div>
        <div class="phase-pill" data-phase="ventricular">
          <strong>2. 心室再收縮</strong>
          <span>泵向肺動脈／主動脈</span>
        </div>
        <div class="phase-pill" data-phase="diastole">
          <strong>3. 舒張充盈</strong>
          <span>靜脈血回流心房</span>
        </div>
      </div>

      <p class="phase-live-desc" data-role="phase-desc" aria-live="polite"></p>

      <!-- 同步即時心電圖（ECG：P 波→QRS 波群→T 波，教學示意） -->
      <div class="ecg-panel" aria-label="同步心電圖波形示意">
        <div class="ecg-top-bar">
          <div class="ecg-title-group">
            <strong>即時心電圖波形（ECG 教學示意）</strong>
            <span class="ecg-wave-badge" data-role="ecg-badge">T 波／基線（舒張）</span>
          </div>
          <div class="ecg-legend" aria-hidden="true">
            <span class="ecg-tag ecg-p">P 波：心房收縮</span>
            <span class="ecg-tag ecg-qrs">QRS 波群：心室收縮</span>
            <span class="ecg-tag ecg-t">T 波：心室舒張</span>
          </div>
        </div>
        <canvas
          class="ecg-canvas"
          data-role="ecg-canvas"
          width="680"
          height="136"
          role="img"
          aria-label="與心房收縮 P 波、心室收縮 QRS 波群、舒張 T 波同步的心電圖波形教學示意"
        ></canvas>
      </div>

      <!-- 主互動 SVG 圖解 -->
      <div class="circ-stage-wrap">
        <svg
          class="circ-svg"
          viewBox="0 0 680 390"
          role="img"
          aria-labelledby="${uid}-title ${uid}-desc"
        >
          <title id="${uid}-title">心臟跳動與血液循環示意圖</title>
          <desc id="${uid}-desc">呈現血液從全身經上下腔靜脈進入右心房、右心室、肺動脈至肺部取得氧氣並釋出二氧化碳，再經肺靜脈進入左心房、左心室與主動脈流向全身，並同步顯示心房先收縮、心室再收縮與舒張的心跳節律。</desc>

          <defs>
            <linearGradient id="${uid}-lung-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#2563eb" />
              <stop offset="50%" stop-color="#8b5cf6" />
              <stop offset="100%" stop-color="#dc2626" />
            </linearGradient>
            <linearGradient id="${uid}-body-grad" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#dc2626" />
              <stop offset="50%" stop-color="#9333ea" />
              <stop offset="100%" stop-color="#2563eb" />
            </linearGradient>
            <filter id="${uid}-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <!-- 背景分區（肺循環在上、體循環在下） -->
          <rect x="14" y="10" width="652" height="86" rx="14" class="zone-lungs" />
          <rect x="14" y="302" width="652" height="76" rx="14" class="zone-body" />

          <!-- 血管底軌 -->
          <path d="${BLUE_PATH_D}" fill="none" stroke="#bfdbfe" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
          <path data-role="blue-path" d="${BLUE_PATH_D}" fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round" />

          <path d="${RED_PATH_D}" fill="none" stroke="#fecaca" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
          <path data-role="red-path" d="${RED_PATH_D}" fill="none" stroke="#dc2626" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round" />

          <!-- 肺部換氣卡片（白底遮罩使血管自然銜接兩側、不蓋過文字） -->
          <g class="lung-box">
            <rect x="210" y="18" width="260" height="68" rx="14" fill="#ffffff" />
            <rect x="210" y="18" width="260" height="68" rx="14" fill="url(#${uid}-lung-grad)" opacity="0.14" stroke="#6366f1" stroke-width="1.8" />
            <text x="340" y="38" text-anchor="middle" class="svg-title">肺部換氣（肺泡微血管）</text>
            <text x="275" y="59" text-anchor="middle" class="svg-gas-co2">↑ 釋出二氧化碳 (CO₂)</text>
            <text x="405" y="59" text-anchor="middle" class="svg-gas-o2">↓ 取得氧氣 (O₂)</text>
            <text x="340" y="77" text-anchor="middle" class="svg-sub">含氧較少的血（藍）➔ 含氧較多的血（紅）</text>
          </g>

          <!-- 肺部氣體交換微動箭頭（獨立元素，由 JS 控制溫和漂浮） -->
          <g data-role="gas-co2" aria-hidden="true">
            <circle cx="242" cy="46" r="5" fill="#64748b" />
          </g>
          <g data-role="gas-o2" aria-hidden="true">
            <circle cx="438" cy="46" r="5" fill="#16a34a" />
          </g>

          <!-- 心臟簡化四腔室輪廓（含心房與心室溫和脈動光效層） -->
          <g class="heart-schematic">
            <rect x="214" y="128" width="252" height="156" rx="34" class="heart-outer" />
            <!-- 中隔 -->
            <line x1="340" y1="138" x2="340" y2="274" stroke="#94a3b8" stroke-width="3" stroke-dasharray="4 4" />

            <!-- 心房光效層（階段 1 先收縮） -->
            <g data-role="atria-group" style="transform-origin: 340px 170px;">
              <rect x="226" y="140" width="106" height="58" rx="16" class="chamber-ra" filter="url(#${uid}-soft-glow)" />
              <rect x="348" y="140" width="106" height="58" rx="16" class="chamber-la" filter="url(#${uid}-soft-glow)" />
              <text x="279" y="166" text-anchor="middle" class="chamber-title">右心房</text>
              <text x="279" y="183" text-anchor="middle" class="chamber-sub">含氧較少</text>
              <text x="401" y="166" text-anchor="middle" class="chamber-title">左心房</text>
              <text x="401" y="183" text-anchor="middle" class="chamber-sub">含氧較多</text>
            </g>

            <!-- 心室光效層（階段 2 再收縮） -->
            <g data-role="ventricles-group" style="transform-origin: 340px 236px;">
              <rect x="226" y="206" width="106" height="66" rx="18" class="chamber-rv" filter="url(#${uid}-soft-glow)" />
              <rect x="348" y="206" width="106" height="66" rx="18" class="chamber-lv" filter="url(#${uid}-soft-glow)" />
              <text x="279" y="236" text-anchor="middle" class="chamber-title">右心室</text>
              <text x="279" y="253" text-anchor="middle" class="chamber-sub">泵往肺動脈</text>
              <text x="401" y="236" text-anchor="middle" class="chamber-title">左心室</text>
              <text x="401" y="253" text-anchor="middle" class="chamber-sub">泵往主動脈</text>
            </g>

            <!-- 腔室間流向小箭頭 -->
            <text x="279" y="203" text-anchor="middle" class="valve-arrow">▼</text>
            <text x="401" y="203" text-anchor="middle" class="valve-arrow">▼</text>
          </g>

          <!-- 血管名稱標註 -->
          <g class="vessel-labels">
            <rect x="22" y="198" width="128" height="44" rx="10" class="label-pill-blue" />
            <text x="86" y="217" text-anchor="middle" class="label-bold-blue">上、下腔靜脈</text>
            <text x="86" y="233" text-anchor="middle" class="label-small">回流至右心房</text>

            <rect x="216" y="96" width="90" height="24" rx="8" class="label-pill-blue" />
            <text x="261" y="112" text-anchor="middle" class="label-bold-blue">肺動脈 ↑</text>

            <rect x="380" y="96" width="92" height="24" rx="8" class="label-pill-red" />
            <text x="426" y="112" text-anchor="middle" class="label-bold-red">肺靜脈 ↓</text>

            <rect x="530" y="198" width="128" height="44" rx="10" class="label-pill-red" />
            <text x="594" y="217" text-anchor="middle" class="label-bold-red">主動脈</text>
            <text x="594" y="233" text-anchor="middle" class="label-small">送往全身器官</text>
          </g>

          <!-- 全身組織交換卡片（白底遮罩使血管自然銜接兩側、不蓋過文字） -->
          <g class="body-box">
            <rect x="210" y="312" width="260" height="56" rx="14" fill="#ffffff" />
            <rect x="210" y="312" width="260" height="56" rx="14" fill="url(#${uid}-body-grad)" opacity="0.14" stroke="#64748b" stroke-width="1.6" />
            <text x="340" y="335" text-anchor="middle" class="svg-title">全身（組織與器官微血管）</text>
            <text x="340" y="355" text-anchor="middle" class="svg-sub">供應氧氣給細胞（紅 ➔ 藍），帶走二氧化碳回心臟</text>
          </g>

          <!-- 移動血流粒子層 -->
          <g data-role="particles-layer" aria-hidden="true"></g>
        </svg>
      </div>

      <!-- 11 步驟完整血液循環路徑（可點擊檢視每一步解說） -->
      <div class="pathway-section">
        <div class="pathway-header">
          <strong>完整血液循環順序（點選任一步驟查看說明）</strong>
          <span class="pathway-hint">全身 → 上、下腔靜脈 → 右心房 → 右心室 → 肺動脈 → 肺部換氣 → 肺靜脈 → 左心房 → 左心室 → 主動脈 → 全身</span>
        </div>
        <ol class="pathway-steps" data-role="pathway-steps">
          ${CIRCULATION_STEPS.map(
            (s, idx) => `
            <li>
              <button
                type="button"
                class="step-chip step-${s.oxygen}"
                data-step-idx="${idx}"
                aria-current="${idx === 0 ? 'step' : 'false'}"
              >
                <span class="step-num">${s.order}</span>
                <span>${s.name}</span>
              </button>
            </li>
          `
          ).join('')}
        </ol>
        <div class="step-detail-card" data-role="step-detail" aria-live="polite"></div>
      </div>

      <!-- 肺部換氣重點框 -->
      <div class="lung-callout">
        <strong>肺部氣體交換重點（依 NHLBI 肺部換氣資料）</strong>
        <p>
          當含氧較少的血液（藍色）由肺動脈送進肺部微血管時，吸入空氣中的<strong>氧氣（O₂）</strong>會通過肺泡進入血液，
          同時細胞代謝產生的<strong>二氧化碳（CO₂）</strong>會由血液釋出到肺泡並隨呼氣排出；血液因此轉為含氧較多的血（紅色），再由肺靜脈流回左心房。
        </p>
      </div>
    </div>
  `;

  const playBtn = container.querySelector('[data-role="play-toggle"]');
  const replayBtn = container.querySelector('[data-role="replay"]');
  const speedBtns = Array.from(container.querySelectorAll('[data-speed]'));
  const phasePills = Array.from(container.querySelectorAll('.phase-pill'));
  const phaseDescEl = container.querySelector('[data-role="phase-desc"]');
  const bluePath = container.querySelector('[data-role="blue-path"]');
  const redPath = container.querySelector('[data-role="red-path"]');
  const particlesLayer = container.querySelector('[data-role="particles-layer"]');
  const atriaGroup = container.querySelector('[data-role="atria-group"]');
  const ventriclesGroup = container.querySelector('[data-role="ventricles-group"]');
  const gasCo2 = container.querySelector('[data-role="gas-co2"]');
  const gasO2 = container.querySelector('[data-role="gas-o2"]');
  const ecgCanvas = container.querySelector('[data-role="ecg-canvas"]');
  const ecgCtx = ecgCanvas ? ecgCanvas.getContext('2d') : null;
  const ecgBadge = container.querySelector('[data-role="ecg-badge"]');
  const stepBtns = Array.from(container.querySelectorAll('[data-step-idx]'));
  const stepDetailEl = container.querySelector('[data-role="step-detail"]');

  /**
   * 依據單次心跳週期進度 u ∈ [0, 1) 計算簡化標準心電圖（ECG）電壓值：
   * - P 波 (0.04 ~ 0.22)：心房去極化／心房先收縮
   * - QRS 波群 (0.24 ~ 0.36)：心室去極化／心室強力收縮
   * - ST 段 (0.36 ~ 0.55)：心室持續收縮射血
   * - T 波 (0.56 ~ 0.78)：心室復極化／舒張充盈
   */
  function sampleEcgVoltage(u) {
    const t = ((u % 1) + 1) % 1;
    const gauss = (center, width, amp) => amp * Math.exp(-Math.pow((t - center) / width, 2));
    return (
      gauss(0.12, 0.042, 0.22) + // P 波（心房收縮）
      gauss(0.252, 0.011, -0.14) + // Q 波
      gauss(0.282, 0.014, 1.0) + // R 尖峰（心室收縮起動）
      gauss(0.312, 0.013, -0.24) + // S 波
      gauss(0.65, 0.062, 0.32) // T 波（心室舒張復極）
    );
  }

  function drawEcgMonitor(currentBeatPos, beat) {
    if (!ecgCtx || !ecgCanvas) return;
    const w = ecgCanvas.width;
    const h = ecgCanvas.height;
    const baselineY = h * 0.68;
    const ampPx = h * 0.52;

    // 1. 醫院心電監護儀深色底與毫米方格線
    ecgCtx.fillStyle = '#0b1520';
    ecgCtx.fillRect(0, 0, w, h);

    ecgCtx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
    ecgCtx.lineWidth = 1;
    for (let x = 0; x <= w; x += 20) {
      ecgCtx.beginPath();
      ecgCtx.moveTo(x, 0);
      ecgCtx.lineTo(x, h);
      ecgCtx.stroke();
    }
    for (let y = 0; y <= h; y += 20) {
      ecgCtx.beginPath();
      ecgCtx.moveTo(0, y);
      ecgCtx.lineTo(w, y);
      ecgCtx.stroke();
    }

    // 畫面橫向顯示 2 個完整心跳週期；游標位於 76% 位置向右掃描感（波形向左連續推進）
    const cyclesShown = 2.0;
    const cursorX = w * 0.78;

    // 繪製底層參考淡線（整條波段）
    ecgCtx.beginPath();
    for (let px = 0; px <= w; px += 2) {
      const u = currentBeatPos + ((px - cursorX) / w) * cyclesShown;
      const y = baselineY - sampleEcgVoltage(u) * ampPx;
      if (px === 0) ecgCtx.moveTo(px, y);
      else ecgCtx.lineTo(px, y);
    }
    ecgCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ecgCtx.lineWidth = 1.6;
    ecgCtx.stroke();

    // 繪製已掃描的高亮彩色波形（0 ~ cursorX，依區段著色：P=藍、QRS=紅、T/基線=綠）
    let prevX = 0;
    let prevY = baselineY - sampleEcgVoltage(currentBeatPos - (cursorX / w) * cyclesShown) * ampPx;
    ecgCtx.lineWidth = 2.6;
    ecgCtx.lineCap = 'round';

    for (let px = 2; px <= cursorX; px += 2) {
      const u = currentBeatPos + ((px - cursorX) / w) * cyclesShown;
      const um = ((u % 1) + 1) % 1;
      const y = baselineY - sampleEcgVoltage(um) * ampPx;
      const fade = 0.28 + 0.72 * (px / cursorX);

      let col = `rgba(52, 211, 153, ${fade.toFixed(2)})`; // T 波與舒張基線（綠）
      if (um >= 0.04 && um < 0.23) {
        col = `rgba(96, 165, 250, ${fade.toFixed(2)})`; // P 波（心房收縮：藍）
      } else if (um >= 0.23 && um < 0.42) {
        col = `rgba(248, 113, 113, ${fade.toFixed(2)})`; // QRS 波群（心室收縮：紅）
      }

      ecgCtx.strokeStyle = col;
      ecgCtx.beginPath();
      ecgCtx.moveTo(prevX, prevY);
      ecgCtx.lineTo(px, y);
      ecgCtx.stroke();
      prevX = px;
      prevY = y;
    }

    // 標註最近一個完整週期上的 P / QRS / T 文字標籤
    ecgCtx.font = 'bold 11px sans-serif';
    ecgCtx.textAlign = 'center';
    for (let k = -2; k <= 1; k++) {
      const labelMarks = [
        { pos: 0.12, text: 'P', color: '#93c5fd', yOff: -12 },
        { pos: 0.282, text: 'QRS', color: '#fca5a5', yOff: -10 },
        { pos: 0.65, text: 'T', color: '#6ee7b7', yOff: -12 },
      ];
      for (const mk of labelMarks) {
        const px = cursorX + ((mk.pos + k - currentBeatPos) / cyclesShown) * w;
        if (px > 18 && px < cursorX - 10) {
          const vy = baselineY - sampleEcgVoltage(mk.pos) * ampPx + mk.yOff;
          ecgCtx.fillStyle = mk.color;
          ecgCtx.fillText(mk.text, px, Math.max(14, vy));
        }
      }
    }

    // 游標光點（對齊此刻心臟搏動瞬間）
    const curY = baselineY - sampleEcgVoltage(currentBeatPos) * ampPx;
    const dotCol =
      beat.key === 'atrial' ? '#60a5fa' : beat.key === 'ventricular' ? '#f87171' : '#34d399';

    ecgCtx.fillStyle = dotCol;
    ecgCtx.beginPath();
    ecgCtx.arc(cursorX, curY, 5, 0, Math.PI * 2);
    ecgCtx.fill();

    ecgCtx.strokeStyle = dotCol;
    ecgCtx.globalAlpha = 0.35;
    ecgCtx.lineWidth = 2;
    ecgCtx.beginPath();
    ecgCtx.arc(cursorX, curY, 10, 0, Math.PI * 2);
    ecgCtx.stroke();
    ecgCtx.globalAlpha = 1;

    if (ecgBadge) {
      if (beat.key === 'atrial') {
        ecgBadge.textContent = 'P 波進行中（心房收縮）';
        ecgBadge.className = 'ecg-wave-badge is-p';
      } else if (beat.key === 'ventricular') {
        ecgBadge.textContent = 'QRS 波群／ST 段（心室收縮射血）';
        ecgBadge.className = 'ecg-wave-badge is-qrs';
      } else {
        ecgBadge.textContent = 'T 波／基線（心室舒張充盈）';
        ecgBadge.className = 'ecg-wave-badge is-t';
      }
    }
  }

  // 建立 6 顆藍色粒子 + 6 顆紅色粒子
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PARTICLES_PER_SIDE = 6;
  const blueDots = [];
  const redDots = [];

  function createDot(fill, stroke) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('r', '6.2');
    c.setAttribute('fill', fill);
    c.setAttribute('stroke', stroke);
    c.setAttribute('stroke-width', '2');
    particlesLayer.appendChild(c);
    return c;
  }

  for (let i = 0; i < PARTICLES_PER_SIDE; i++) {
    blueDots.push(createDot('#1d4ed8', '#eff6ff'));
    redDots.push(createDot('#dc2626', '#fef2f2'));
  }

  // 狀態
  let playing = !prefersReduced;
  let speed = 1;
  let flowProgress = 0; // [0, 1) 完整大循環
  let beatProgress = 0; // [0, 1) 單次心跳週期（約 1.4 秒一跳，安全遠低於 3Hz 閃爍上限）
  let selectedStepIdx = null;
  let lastTs = 0;
  let rafId = null;

  const blueLen = bluePath.getTotalLength();
  const redLen = redPath.getTotalLength();

  function renderStepDetail(idx) {
    const step = CIRCULATION_STEPS[idx] || CIRCULATION_STEPS[0];
    const oxyTag =
      step.oxygen === 'low'
        ? '<span class="inline-tag tag-blue">含氧較少的血（藍）</span>'
        : step.oxygen === 'high'
          ? '<span class="inline-tag tag-red">含氧較多的血（紅）</span>'
          : step.oxygen === 'exchange'
            ? '<span class="inline-tag tag-lung">氣體交換：藍 ➔ 紅</span>'
            : '<span class="inline-tag tag-mix">氧氣供應全身：紅 ➔ 藍</span>';

    stepDetailEl.innerHTML = `
      <div class="step-detail-top">
        <strong>步驟 ${step.order}／${CIRCULATION_STEPS.length}：${step.name}</strong>
        ${oxyTag}
      </div>
      <p>${step.summary}</p>
    `;

    stepBtns.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === idx ? 'step' : 'false');
    });
  }

  function updateVisuals() {
    // 1. 更新藍色與紅色移動粒子位置
    for (let i = 0; i < PARTICLES_PER_SIDE; i++) {
      const t = (flowProgress + i / PARTICLES_PER_SIDE) % 1;
      const bp = bluePath.getPointAtLength(t * blueLen);
      blueDots[i].setAttribute('cx', bp.x.toFixed(1));
      blueDots[i].setAttribute('cy', bp.y.toFixed(1));

      const rp = redPath.getPointAtLength(t * redLen);
      redDots[i].setAttribute('cx', rp.x.toFixed(1));
      redDots[i].setAttribute('cy', rp.y.toFixed(1));
    }

    // 2. 更新虛線流動偏移
    const dashOffset = -(flowProgress * 220);
    bluePath.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));
    redPath.setAttribute('stroke-dashoffset', dashOffset.toFixed(1));

    // 3. 更新簡化心跳三階段（心房先收縮 → 心室再收縮 → 舒張）與同步心電圖（P-QRS-T）
    const beat = evaluateHeartbeatPhase(beatProgress);
    phasePills.forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.phase === beat.key);
    });
    phaseDescEl.innerHTML = `<strong>${beat.label}</strong>：${beat.desc}`;
    drawEcgMonitor(beatProgress, beat);

    // 溫和縮放與光效（最大僅 4% 收縮示意，不造成視覺閃爍不適）
    const atriaScale = 1 - beat.atrialIntensity * 0.045;
    const ventScale = 1 - beat.ventricularIntensity * 0.05;
    atriaGroup.style.transform = `scale(${atriaScale.toFixed(3)})`;
    atriaGroup.style.opacity = (0.86 + beat.atrialIntensity * 0.14).toFixed(3);
    ventriclesGroup.style.transform = `scale(${ventScale.toFixed(3)})`;
    ventriclesGroup.style.opacity = (0.86 + beat.ventricularIntensity * 0.14).toFixed(3);

    // 4. 肺部 CO₂ 往上排出、O₂ 往下進入血液的溫和示意
    const gasT = (flowProgress * 3) % 1;
    gasCo2.setAttribute('transform', `translate(0, ${(-gasT * 18).toFixed(1)})`);
    gasCo2.setAttribute('opacity', (1 - gasT * 0.7).toFixed(2));
    gasO2.setAttribute('transform', `translate(0, ${(gasT * 18 - 10).toFixed(1)})`);
    gasO2.setAttribute('opacity', (1 - gasT * 0.7).toFixed(2));

    // 5. 若使用者未手動鎖定步驟，依循環進度同步高亮當前步驟
    const autoStepIdx = Math.min(
      CIRCULATION_STEPS.length - 1,
      Math.floor(flowProgress * CIRCULATION_STEPS.length)
    );
    const activeIdx = selectedStepIdx !== null ? selectedStepIdx : autoStepIdx;
    renderStepDetail(activeIdx);

    if (typeof options.onTick === 'function') {
      options.onTick({
        flowProgress,
        beat,
        stepIndex: activeIdx,
        step: CIRCULATION_STEPS[activeIdx],
        playing,
        speed,
      });
    }
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;

    if (playing) {
      // 完整一圈循環約 14 秒（1x），單次心跳約 1.5 秒（約 40 BPM 慢速教學節奏，利於觀察心房→心室順序）
      flowProgress = (flowProgress + (dt * speed) / 14) % 1;
      beatProgress = (beatProgress + (dt * speed) / 1.5) % 1;
      updateVisuals();
    }

    rafId = requestAnimationFrame(loop);
  }

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? '暫停動畫' : '播放動畫';
    if (playing) {
      selectedStepIdx = null;
      lastTs = 0;
    }
    updateVisuals();
  });

  replayBtn.addEventListener('click', () => {
    flowProgress = 0;
    beatProgress = 0;
    selectedStepIdx = null;
    playing = true;
    playBtn.textContent = '暫停動畫';
    lastTs = 0;
    updateVisuals();
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speed = Number(btn.dataset.speed);
      speedBtns.forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      updateVisuals();
    });
  });

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stepIdx);
      selectedStepIdx = idx;
      flowProgress = (idx + 0.15) / CIRCULATION_STEPS.length;
      const step = CIRCULATION_STEPS[idx];
      if (step.phase === 'atrial') beatProgress = 0.12;
      else if (step.phase === 'ventricular') beatProgress = 0.4;
      else beatProgress = 0.78;
      updateVisuals();
      if (typeof options.onStepSelect === 'function') {
        options.onStepSelect(step);
      }
    });
  });

  // 初始畫面渲染並啟動動畫迴圈
  updateVisuals();
  rafId = requestAnimationFrame(loop);

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
    },
    getState() {
      return { playing, speed, flowProgress, beatProgress };
    },
  };
}
