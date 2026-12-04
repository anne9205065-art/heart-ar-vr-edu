/**
 * 共用 3D 模型設定檔（單一來源）
 * 首頁、3D 預覽、手機 AR（<model-viewer>）與 VR 體驗（A-Frame）皆讀取此設定，
 * 確保全專案共用同一份 public/models/heart.glb，不重複複製模型檔。
 */
export const MODEL_CONFIG = {
  topic: '人體心臟構造',
  title: '人體心臟 3D 解剖模型',
  modelUrl: './models/heart.glb',
  modelFileDisplay: 'public/models/heart.glb',
  fileSizeText: '2.41 MB',
  scaleSummary: '2:1 教學教具比例（約 23.1 × 28.6 × 25.4 cm）',
  licenseName: 'CC BY 4.0（姓名標示 4.0 國際）',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  datasetName: 'BodyParts3D 4.0 (DBCLS)',
  datasetUrl: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',
  datasetLicenseUrl: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html',
  curatorName: 'OrganUI (organui/heart-3d)',
  curatorUrl: 'https://github.com/organui/heart-3d',
  attributionText:
    'BodyParts3D, © The Database Center for Life Science (DBCLS), licensed under CC BY 4.0; curated into GLB by OrganUI (organui/heart-3d) and normalized to 2:1 teaching scale for shared AR/VR use.',
  hasBuiltInAnimation: false,
  animationCheckNote:
    '經檢視 public/models/heart.glb 檔案結構，此模型為靜態解剖網格（animations: 0，無內建骨骼或變形動畫）。頁面中的心跳節律光效與血液循環流動粒子皆為獨立製作的「教學示意」，並非模型本體的真實解剖肌肉收縮。',
  nhlbiReferences: [
    {
      title: 'NHLBI — How Blood Flows through the Heart（心臟血流路徑）',
      url: 'https://www.nhlbi.nih.gov/health/heart/blood-flow',
    },
    {
      title: 'NHLBI — How the Heart Beats（心房與心室收縮舒張節律）',
      url: 'https://www.nhlbi.nih.gov/health/heart/heart-beats',
    },
    {
      title: 'NHLBI — How the Lungs Work（肺部氣體交換：氧氣與二氧化碳）',
      url: 'https://www.nhlbi.nih.gov/health/lungs',
    },
  ],
  structures: [
    {
      id: 'right-atrium',
      zh: '右心房',
      en: 'Right atrium',
      color: '#a96d70',
      desc: '接收來自全身（上、下腔靜脈）的缺氧血，再送入右心室。',
    },
    {
      id: 'left-atrium',
      zh: '左心房',
      en: 'Left atrium',
      color: '#b77c76',
      desc: '接收來自肺靜脈的充氧血，位於心臟背面，再送入左心室。',
    },
    {
      id: 'ventricular-wall',
      zh: '心室壁',
      en: 'Ventricular wall',
      color: '#ab6159',
      desc: '包覆左右心室的厚實心肌層；於 VR 頁可隱藏此層以觀察內部心室腔。',
    },
    {
      id: 'right-ventricle',
      zh: '右心室腔',
      en: 'Right ventricular cavity',
      color: '#b86661',
      desc: '將缺氧血經由肺動脈幹送往肺部進行氣體交換。',
    },
    {
      id: 'left-ventricle',
      zh: '左心室腔',
      en: 'Left ventricular cavity',
      color: '#d28b72',
      desc: '收縮力最強，將充氧血送入主動脈供應全身。',
    },
    {
      id: 'ascending-aorta',
      zh: '升主動脈',
      en: 'Ascending aorta',
      color: '#c47c65',
      desc: '由左心室出發的主動脈起始段，並分出冠狀動脈供應心肌血液。',
    },
    {
      id: 'aortic-arch',
      zh: '主動脈弓',
      en: 'Aortic arch',
      color: '#cb8871',
      desc: '位於心臟上方呈弓形向後彎曲，分支供應頭部與上肢血液。',
    },
    {
      id: 'pulmonary-trunk',
      zh: '肺動脈幹',
      en: 'Pulmonary trunk',
      color: '#789ab0',
      desc: '由右心室前方出發（以藍灰色標示缺氧血），分支通往左右肺。',
    },
    {
      id: 'superior-vena-cava',
      zh: '上腔靜脈',
      en: 'Superior vena cava',
      color: '#8aa0b0',
      desc: '匯集頭部與上肢的缺氧血回流至右心房。',
    },
    {
      id: 'left-coronary',
      zh: '左冠狀動脈',
      en: 'Left coronary artery',
      color: '#dfb284',
      desc: '分布於心臟前側與左側表面，供應左心室與心室中隔氧氣與養分。',
    },
    {
      id: 'right-coronary',
      zh: '右冠狀動脈',
      en: 'Right coronary artery',
      color: '#d3a271',
      desc: '沿右心房與右心室間溝槽行走，供應右心室與傳導系統血液。',
    },
  ],
};

/**
 * 將共用的來源與 CC BY 4.0 授權標示渲染至指定容器。
 */
export function renderLicenseBlock(container) {
  if (!container) return;
  container.innerHTML = `
    <p class="license-heading"><strong>模型來源與授權標示（CC BY 4.0）</strong></p>
    <p>
      本頁面與專案內所有 3D／AR／VR 模式皆共用單一模型檔
      <code>${MODEL_CONFIG.modelFileDisplay}</code>（${MODEL_CONFIG.fileSizeText}，${MODEL_CONFIG.scaleSummary}）。
    </p>
    <p>
      原始資料集：<a href="${MODEL_CONFIG.datasetUrl}" target="_blank" rel="noopener noreferrer">${MODEL_CONFIG.datasetName}</a>
      ｜GLB 整理：<a href="${MODEL_CONFIG.curatorUrl}" target="_blank" rel="noopener noreferrer">${MODEL_CONFIG.curatorName}</a>
      ｜授權條款：<a href="${MODEL_CONFIG.licenseUrl}" target="_blank" rel="noopener noreferrer">${MODEL_CONFIG.licenseName}</a>
    </p>
    <p class="license-quote" lang="en">${MODEL_CONFIG.attributionText}</p>
    <p class="license-refs">
      <strong>生理與換氣教學參考資料（NIH / NHLBI）</strong>：
      ${MODEL_CONFIG.nhlbiReferences
        .map(
          (ref) =>
            `<a href="${ref.url}" target="_blank" rel="noopener noreferrer">${ref.title}</a>`
        )
        .join(' ｜ ')}
    </p>
  `;
}
