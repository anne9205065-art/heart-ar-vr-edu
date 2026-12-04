/**
 * 心臟四大腔室解剖導覽 ＋ 血液流動到全身（體循環）互動圖解模組
 * 參考資料：NIH / NHLBI (How the Heart Works: Anatomy, Blood Flow, Heart Beats)
 */

export const ANATOMY_PROFILES = [
  {
    id: 'right-atrium',
    group: '四大腔室',
    zh: '右心房',
    en: 'Right Atrium (FMA9457)',
    oxygen: 'low',
    oxygenLabel: '含氧較少的血（藍）',
    cameraPreset: 'right',
    location: '心臟右上方腔室（從正面看位於畫面左側），壁較薄。',
    flowInOut: '上、下腔靜脈 ➔ 右心房 ➔ 經「三尖瓣」進入右心室',
    structure: '心房壁內藏有心臟天然節律點「竇房結（SA node）」，負責發出每次心跳的起始電訊號。',
    functionText: '接收來自全身上下回流的含氧較少血液；心房收縮時將血液推進下方的右心室。',
  },
  {
    id: 'right-ventricle',
    group: '四大腔室',
    zh: '右心室',
    en: 'Right Ventricle (FMA9291)',
    oxygen: 'low',
    oxygenLabel: '含氧較少的血（藍）',
    cameraPreset: 'front',
    location: '心臟右下方、偏前側的腔室；肌壁厚度適中（比左心室薄）。',
    flowInOut: '右心房（經三尖瓣）➔ 右心室 ➔ 經「肺動脈瓣」進入肺動脈',
    structure: '因為只需要把血液送到鄰近心臟的肺部，所需阻力較低，因此心肌比左心室薄。',
    functionText: '心室收縮時將含氧較少的血液泵入肺動脈送往肺部換氣，同時三尖瓣關閉防止血液逆流回右心房。',
  },
  {
    id: 'left-atrium',
    group: '四大腔室',
    zh: '左心房',
    en: 'Left Atrium (FMA9531)',
    oxygen: 'high',
    oxygenLabel: '含氧較多的血（紅）',
    cameraPreset: 'back',
    location: '心臟左上方、偏後側的腔室（從背面觀最清楚可見四條肺靜脈入口）。',
    flowInOut: '左右肺靜脈 ➔ 左心房 ➔ 經「二尖瓣（僧帽瓣）」進入左心室',
    structure: '接收剛在肺部完成氣體交換的鮮紅充氧血，與右心房在心房收縮期同步收縮。',
    functionText: '扮演充氧血的緩衝與推送腔室，心房收縮時將含氧較多的血液送入左心室。',
  },
  {
    id: 'left-ventricle',
    group: '四大腔室',
    zh: '左心室',
    en: 'Left Ventricle (FMA9466)',
    oxygen: 'high',
    oxygenLabel: '含氧較多的血（紅）',
    cameraPreset: 'left',
    location: '心臟左下方並構成心尖部位，是四個腔室中肌壁最厚、收縮力最強的腔室。',
    flowInOut: '左心房（經二尖瓣）➔ 左心室 ➔ 經「主動脈瓣」進入主動脈',
    structure: '肌壁厚度約為右心室的 3 倍，才能產生足夠高壓克服全身長距離血管阻力。',
    functionText: '心室收縮時將含氧較多的血液強力射入主動脈，驅動整個「體循環」供應大腦與全身器官。',
  },
  {
    id: 'superior-vena-cava',
    group: '進出大血管',
    zh: '上、下腔靜脈',
    en: 'Superior & Inferior Vena Cava (FMA4720)',
    oxygen: 'low',
    oxygenLabel: '含氧較少的血（藍）',
    cameraPreset: 'right',
    location: '分別位於右心房上方（上腔靜脈）與下方（下腔靜脈）；3D 模型中以藍灰色圓柱標示上腔靜脈。',
    flowInOut: '頭頸與上肢（上腔靜脈）／軀幹與下肢（下腔靜脈）➔ 右心房',
    structure: '屬於全身最大的靜脈主幹，管壁較動脈薄、管腔較大，負責匯集全身回心靜脈血。',
    functionText: '將全身細胞用完氧氣、帶有二氧化碳的含氧較少血液穩定送回右心房。',
  },
  {
    id: 'pulmonary-trunk',
    group: '進出大血管',
    zh: '肺動脈（肺動脈幹）',
    en: 'Pulmonary Trunk / Artery (FMA8615)',
    oxygen: 'low',
    oxygenLabel: '含氧較少的血（藍）',
    cameraPreset: 'front',
    location: '由右心室前上方發出，斜向左上方延伸後分為左、右肺動脈通往兩側肺臟。',
    flowInOut: '右心室（經肺動脈瓣）➔ 肺動脈幹 ➔ 左右肺微血管換氣',
    structure: '雖名為「動脈」（代表將血帶離心臟），但內流的是「含氧較少的血」，3D 模型以藍灰色區分。',
    functionText: '負責把右心室泵出的含氧較少血液送到肺泡微血管，以排出二氧化碳並取得氧氣。',
  },
  {
    id: 'aortic-arch',
    group: '進出大血管',
    zh: '升主動脈與主動脈弓',
    en: 'Ascending Aorta & Aortic Arch (FMA3736 / FMA3768)',
    oxygen: 'high',
    oxygenLabel: '含氧較多的血（紅）',
    cameraPreset: 'left',
    location: '由左心室出發向上形成升主動脈，再於心臟頂部向後彎曲成主動脈弓並向下延伸為降主動脈。',
    flowInOut: '左心室（經主動脈瓣）➔ 升主動脈 ➔ 主動脈弓 ➔ 全身各動脈分支',
    structure: '人體最粗、彈性極佳的大動脈，隨心室射血微幅擴張再彈性回縮（協助維持舒張壓與持續血流）。',
    functionText: '主動脈弓上方分出動脈送往頭部與雙臂，向下延伸為降主動脈供應軀幹、內臟與雙腿。',
  },
  {
    id: 'ventricular-wall',
    group: '心肌與供血',
    zh: '心室壁與冠狀動脈',
    en: 'Ventricular Wall & Coronary Arteries',
    oxygen: 'muscle',
    oxygenLabel: '心肌層與自身供血',
    cameraPreset: 'front',
    location: '心室壁包覆左右心室；左、右冠狀動脈（3D 模型上金黃色血管）緊貼心肌表面分支。',
    flowInOut: '升主動脈根部 ➔ 左、右冠狀動脈 ➔ 心肌微血管 ➔ 冠狀竇回右心房',
    structure: '心臟每天跳動約 10 萬次，無法直接靠腔室內的血獲得全部氧氣，必須依賴表面冠狀動脈供血。',
    functionText: '冠狀動脈確保心肌持續獲得氧氣與養分；若冠狀動脈阻塞便會引發心肌缺氧或心肌梗塞。',
  },
];

export const SYSTEMIC_ORGANS = [
  {
    id: 'brain',
    name: '大腦與頭頸部',
    artery: '頸動脈（由主動脈弓向上分支）',
    vein: '頸靜脈 ➔ 上腔靜脈 ➔ 右心房',
    role: '大腦對缺氧極為敏感，雖僅佔體重約 2%，卻消耗全身約 15–20% 的含氧血液以維持思考、感官與生命中樞運作。',
  },
  {
    id: 'arms',
    name: '雙臂與上肢',
    artery: '鎖骨下動脈 ➔ 肱動脈',
    vein: '鎖骨下靜脈 ➔ 上腔靜脈 ➔ 右心房',
    role: '將含氧較多的血液送至手臂肌肉與指尖微血管，供應動作所需能量並帶走代謝產生的二氧化碳。',
  },
  {
    id: 'coronary',
    name: '心臟自身（冠狀循環）',
    artery: '左、右冠狀動脈（升主動脈最先分出）',
    vein: '冠狀靜脈竇 ➔ 直接回右心房',
    role: '左心室剛把鮮紅充氧血泵進主動脈時，第一批分支就優先供給心臟自己的心肌，讓心跳永不間斷。',
  },
  {
    id: 'digestive',
    name: '肝臟與消化器官',
    artery: '腹主動脈分支（腹腔動脈、腸繫膜動脈）',
    vein: '肝門靜脈 ➔ 肝臟處理 ➔ 肝靜脈 ➔ 下腔靜脈',
    role: '血液在腸胃微血管交付氧氣並吸收消化後的葡萄糖與胺基酸，先送往肝臟調節解毒後再匯入下腔靜脈回心臟。',
  },
  {
    id: 'kidneys',
    name: '腎臟（泌尿系統）',
    artery: '左右腎動脈（直接由腹主動脈分出）',
    vein: '腎靜脈 ➔ 下腔靜脈 ➔ 右心房',
    role: '每分鐘約有心輸出量 20% 的血液流經腎臟，過濾尿素與多餘水分形成尿液，同時協助調節血壓。',
  },
  {
    id: 'legs',
    name: '雙腿與下肢',
    artery: '降主動脈 ➔ 髂動脈 ➔ 股動脈',
    vein: '深部靜脈（含靜脈瓣膜）➔ 下腔靜脈 ➔ 右心房',
    role: '血流距離心臟最遠，因此需要左心室強大壓力推動；回流時則仰賴下肢靜脈瓣膜防止逆流，以及行走時小腿肌肉擠壓協助回心。',
  },
];

/**
 * 掛載「四大腔室解剖導覽」＋「血液流動到全身（體循環）」互動教學區塊。
 *
 * @param {HTMLElement} container
 * @param {object} [options]
 * @param {(profile: object) => void} [options.onSelectAnatomy] - 選取腔室／血管時連動 3D 模型聚焦與高亮
 */
export function mountAnatomyAndBodyFlow(container, options = {}) {
  if (!container) return null;

  const groups = ['四大腔室', '進出大血管', '心肌與供血'];

  container.innerHTML = `
    <div class="anatomy-edu-grid">
      <!-- 左／上：四大腔室與大血管互動解剖導覽 -->
      <section class="panel" aria-labelledby="chamber-guide-heading">
        <div class="eyebrow">點擊按鈕或直接點擊上方 3D 心臟</div>
        <h2 id="chamber-guide-heading">心臟各腔室與大血管解剖介紹</h2>
        <p style="margin: 0 0 12px; font-size: 0.92rem; color: var(--ink-muted);">
          點選任一腔室或血管，上方 <strong>3D 心臟會自動旋轉並以金黃色高亮該部位</strong>，同時呈現結構特色、瓣膜與血流進出方向。
        </p>

        <div class="chamber-tabs-wrap" data-role="chamber-tabs">
          ${groups
            .map(
              (grp) => `
            <div class="chamber-group">
              <div class="chamber-group-label">${grp}</div>
              <div class="chamber-btn-row">
                ${ANATOMY_PROFILES.filter((p) => p.group === grp)
                  .map(
                    (p, idx) => `
                  <button
                    type="button"
                    class="step-chip chamber-btn ${p.oxygen === 'low' ? 'step-low' : p.oxygen === 'high' ? 'step-high' : 'step-exchange'}"
                    data-anatomy-id="${p.id}"
                    aria-pressed="${p.id === 'left-ventricle' ? 'true' : 'false'}"
                  >${p.zh}</button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <article class="chamber-detail-box" data-role="chamber-detail" aria-live="polite"></article>
      </section>

      <!-- 右／下：血液如何從左心室流向全身器官（體循環全身路徑） -->
      <section class="panel" aria-labelledby="systemic-guide-heading">
        <div class="eyebrow">體循環（Systemic Circulation）</div>
        <h2 id="systemic-guide-heading">血液如何流向全身各器官？</h2>
        <p style="margin: 0 0 12px; font-size: 0.92rem; color: var(--ink-muted);">
          含氧較多的血（紅色）由<strong>左心室</strong>強力射入<strong>主動脈</strong>後，分流至大腦、上肢、內臟與雙腿微血管交付氧氣與養分，轉為含氧較少的血（藍色）再經<strong>上、下腔靜脈</strong>回流右心房。
        </p>

        <div class="body-flow-wrap">
          <svg
            class="body-flow-svg"
            viewBox="0 0 540 360"
            role="img"
            aria-label="血液由左心室經主動脈分流至大腦、上肢、心臟冠狀動脈、肝臟消化道、腎臟與雙腿，再由上下腔靜脈回流右心房之全身循環示意圖"
          >
            <!-- 人體輪廓柔和背景 -->
            <circle cx="270" cy="46" r="28" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
            <rect x="208" y="84" width="124" height="162" rx="34" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
            <rect x="220" y="246" width="38" height="92" rx="16" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
            <rect x="282" y="246" width="38" height="92" rx="16" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />

            <!-- 動脈路徑（紅：左心室→主動脈→全身） -->
            <path data-body-path="red-up" d="M 282 128 C 296 98, 296 70, 286 52" fill="none" stroke="#dc2626" stroke-width="4.5" stroke-dasharray="8 8" stroke-linecap="round" />
            <path data-body-path="red-arm" d="M 288 112 C 330 104, 376 114, 412 134" fill="none" stroke="#dc2626" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" />
            <path data-body-path="red-down" d="M 284 134 C 304 164, 304 220, 300 314" fill="none" stroke="#dc2626" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round" />

            <!-- 靜脈回流路徑（藍：全身→上下腔靜脈→右心房） -->
            <path data-body-path="blue-up" d="M 254 52 C 244 72, 244 98, 256 124" fill="none" stroke="#2563eb" stroke-width="4.5" stroke-dasharray="8 8" stroke-linecap="round" />
            <path data-body-path="blue-arm" d="M 128 134 C 164 114, 210 104, 252 112" fill="none" stroke="#2563eb" stroke-width="4" stroke-dasharray="8 8" stroke-linecap="round" />
            <path data-body-path="blue-down" d="M 240 314 C 236 220, 236 164, 256 134" fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round" />

            <!-- 微血管紅轉藍橫橋 -->
            <line x1="256" y1="50" x2="284" y2="50" stroke="#7c3aed" stroke-width="3.5" stroke-dasharray="3 3" />
            <line x1="242" y1="184" x2="298" y2="184" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 3" />
            <line x1="242" y1="224" x2="298" y2="224" stroke="#7c3aed" stroke-width="3" stroke-dasharray="3 3" />
            <line x1="240" y1="314" x2="300" y2="314" stroke="#7c3aed" stroke-width="3.5" stroke-dasharray="3 3" />

            <!-- 中心心臟核心 -->
            <rect x="242" y="114" width="56" height="40" rx="12" fill="#fee2e2" stroke="#b91c1c" stroke-width="2" />
            <text x="270" y="132" text-anchor="middle" font-size="11.5" font-weight="800" fill="#7f1d1d">心臟</text>
            <text x="270" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e3a8a">右回｜左出</text>

            <!-- 器官標註 -->
            <g class="organ-label">
              <rect x="312" y="24" width="114" height="34" rx="8" fill="#ffffff" stroke="#fca5a5" stroke-width="1.3" />
              <text x="369" y="39" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">1. 大腦與頭頸</text>
              <text x="369" y="52" text-anchor="middle" font-size="9.5" fill="#475569">頸動脈供氧</text>

              <rect x="404" y="116" width="120" height="36" rx="8" fill="#ffffff" stroke="#fca5a5" stroke-width="1.3" />
              <text x="464" y="132" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">2. 雙臂與上肢</text>
              <text x="464" y="145" text-anchor="middle" font-size="9.5" fill="#475569">鎖骨下動脈分支</text>

              <rect x="14" y="116" width="122" height="36" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.3" />
              <text x="75" y="132" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e40af">上腔靜脈回流</text>
              <text x="75" y="145" text-anchor="middle" font-size="9.5" fill="#475569">上半身藍血回右心房</text>

              <rect x="334" y="168" width="136" height="34" rx="8" fill="#ffffff" stroke="#fca5a5" stroke-width="1.3" />
              <text x="402" y="183" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">4. 肝臟與消化道</text>
              <text x="402" y="196" text-anchor="middle" font-size="9.5" fill="#475569">供氧並帶走吸收養分</text>

              <rect x="334" y="210" width="118" height="34" rx="8" fill="#ffffff" stroke="#fca5a5" stroke-width="1.3" />
              <text x="393" y="225" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">5. 左右腎臟</text>
              <text x="393" y="238" text-anchor="middle" font-size="9.5" fill="#475569">過濾代謝廢物與水分</text>

              <rect x="14" y="210" width="122" height="36" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.3" />
              <text x="75" y="226" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e40af">下腔靜脈回流</text>
              <text x="75" y="239" text-anchor="middle" font-size="9.5" fill="#475569">下半身藍血回右心房</text>

              <rect x="334" y="294" width="132" height="36" rx="8" fill="#ffffff" stroke="#a5b4fc" stroke-width="1.3" />
              <text x="400" y="310" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">6. 雙腿與下肢微血管</text>
              <text x="400" y="323" text-anchor="middle" font-size="9.5" fill="#475569">紅血供氧 ➔ 藍血回流</text>
            </g>
          </svg>
        </div>

        <div class="organ-btn-row" role="group" aria-label="點選全身器官查看血流路線">
          ${SYSTEMIC_ORGANS.map(
            (o, idx) => `
            <button
              type="button"
              class="step-chip step-high"
              data-organ-id="${o.id}"
              aria-pressed="${idx === 0 ? 'true' : 'false'}"
            >${o.name}</button>
          `
          ).join('')}
        </div>

        <article class="chamber-detail-box" data-role="organ-detail" aria-live="polite" style="margin-top: 10px;"></article>
      </section>
    </div>
  `;

  const chamberBtns = Array.from(container.querySelectorAll('[data-anatomy-id]'));
  const chamberDetail = container.querySelector('[data-role="chamber-detail"]');
  const organBtns = Array.from(container.querySelectorAll('[data-organ-id]'));
  const organDetail = container.querySelector('[data-role="organ-detail"]');
  const bodyPaths = Array.from(container.querySelectorAll('[data-body-path]'));

  function selectAnatomy(id, notify = true) {
    // 若使用者點選 3D 模型上的升主動脈或左右冠狀動脈，自動對應到最貼近的解剖說明卡片
    const aliasMap = {
      'ascending-aorta': 'aortic-arch',
      'left-coronary': 'ventricular-wall',
      'right-coronary': 'ventricular-wall',
    };
    const resolvedId = aliasMap[id] || id;
    const profile = ANATOMY_PROFILES.find((p) => p.id === resolvedId) || ANATOMY_PROFILES[3];

    chamberBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.anatomyId === profile.id ? 'true' : 'false');
    });

    const badgeClass =
      profile.oxygen === 'low' ? 'tag-blue' : profile.oxygen === 'high' ? 'tag-red' : 'tag-mix';

    chamberDetail.innerHTML = `
      <div class="step-detail-top">
        <strong>${profile.zh} <span lang="en" style="font-weight: 500; font-size: 0.85rem; color: var(--ink-muted);">${profile.en}</span></strong>
        <span class="inline-tag ${badgeClass}">${profile.oxygenLabel}</span>
      </div>
      <dl class="anatomy-dl">
        <div><dt>解剖位置</dt><dd>${profile.location}</dd></div>
        <div><dt>血流進出與瓣膜</dt><dd><strong>${profile.flowInOut}</strong></dd></div>
        <div><dt>結構特色</dt><dd>${profile.structure}</dd></div>
        <div><dt>生理功能</dt><dd>${profile.functionText}</dd></div>
      </dl>
    `;

    if (notify && typeof options.onSelectAnatomy === 'function') {
      options.onSelectAnatomy(profile);
    }
  }

  function selectOrgan(id) {
    const organ = SYSTEMIC_ORGANS.find((o) => o.id === id) || SYSTEMIC_ORGANS[0];
    organBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.organId === organ.id ? 'true' : 'false');
    });

    organDetail.innerHTML = `
      <div class="step-detail-top">
        <strong>${organ.name}（體循環路徑）</strong>
        <span class="inline-tag tag-mix">動脈送氧 ➔ 靜脈回心</span>
      </div>
      <dl class="anatomy-dl">
        <div><dt>供血動脈（🔴 含氧較多）</dt><dd>${organ.artery}</dd></div>
        <div><dt>回流靜脈（🔵 含氧較少）</dt><dd>${organ.vein}</dd></div>
        <div><dt>生理意義</dt><dd>${organ.role}</dd></div>
      </dl>
    `;
  }

  chamberBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectAnatomy(btn.dataset.anatomyId, true));
  });

  organBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectOrgan(btn.dataset.organId));
  });

  // 預設顯示左心室與大腦體循環
  selectAnatomy('left-ventricle', false);
  selectOrgan('brain');

  return {
    selectAnatomy,
    syncBodyFlow(flowProgress) {
      const offset = -(flowProgress * 180);
      for (const p of bodyPaths) {
        p.setAttribute('stroke-dashoffset', offset.toFixed(1));
      }
    },
  };
}
