# 共用 3D 模型資產說明（人體心臟構造）

本目錄存放供 **AR 與 VR 共用之單一 3D 模型資產**，避免在不同模式重複複製多份模型，確保教材內容、解剖構造名稱與比例一致。

---

## 1. 模型基本資訊

| 項目 | 內容 |
| --- | --- |
| **教材主題** | 人體心臟構造（Human Heart Anatomy） |
| **模型名稱** | OrganUI Heart（源自 BodyParts3D 4.0 人體心臟解剖模型） |
| **檔案路徑** | `public/models/heart.glb` |
| **檔案格式** | glTF 2.0 Binary（`.glb`，無外部相依檔、無須額外 Draco 解碼器） |
| **檔案大小** | **2.41 MB**（`2,524,556` bytes，遠低於 10 MB 上限） |
| **檔案 SHA-256** | `f29d4be3b7231c20f1bdfc396b659283d43878571b0d7f8b1dcb58fb6e503727` |
| **網格與材質** | 11 個獨立命名解剖構造節點、11 組 PBR 材質（56,404 頂點／96,724 三角面） |
| **座標與方向** | `+Y` 朝上（主動脈弓／上腔靜脈在上、心尖在下）、`+Z` 朝前（解剖學前面觀 Anterior）、模型幾何中心對齊原點 `(0, 0, 0)` |
| **模型尺寸（glTF 公尺單位）** | 寬 `0.2314 m` × 高 `0.2858 m` × 深 `0.2535 m`（約 **23.1 × 28.6 × 25.4 cm**，為 **2:1 教學教具比例**；若程式端需還原 1:1 真實成人心臟大小，統一縮放 `0.5` 即為約 `11.6 × 14.3 × 12.7 cm`） |

---

## 2. 來源與合法授權

- **原始資料集**：BodyParts3D 4.0（2013-05-16 發布），© The Database Center for Life Science (DBCLS)
  - 官方下載頁：<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html>
  - 官方授權頁：<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>
  - 原始論文：Mitsuhashi et al., *"BodyParts3D: 3D structure database for anatomical concepts"*, Nucleic Acids Research 37 (2009), D782–D785 (<https://doi.org/10.1093/nar/gkn613>)
- **GLB 整理來源**：OrganUI Heart (`organui/heart-3d`)
  - 專案網址：<https://github.com/organui/heart-3d>
  - 來源模型檔：<https://github.com/organui/heart-3d/blob/main/public/models/heart.glb>
  - 來源歸屬文件：<https://github.com/organui/heart-3d/blob/main/public/models/ATTRIBUTION.md>
- **授權條款**：**[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)**
  - 可合法用於教學、重製、改作與公開展示（包含商業與非商業用途）。
  - **必備署名（Attribution）**：對外發布教材頁面或截圖時，請保留以下出處與修改聲明：
    > BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (<https://creativecommons.org/licenses/by/4.0/>). Curated into GLB by OrganUI (`organui/heart-3d`), and normalized to 2:1 teaching meter scale for shared AR/VR educational use.

### 本專案對模型所做的準備修改（依 CC BY 4.0 標示）

1. **比例正規化**：將上游 GLB（原高度 `2.858 m`，為 20 倍放大尺寸）均勻縮放 `0.1` 倍至 `0.2858 m`（約 28.6 cm 高之 2:1 教室實體教具比例），並同步更新所有 `POSITION` accessor 的 `min`/`max` 邊界值，使其同時適用於桌面 AR 與 VR 空間展示。
2. **補齊預設場景索引**：於 glTF 2.0 根層級明確寫入 `"scene": 0`，提升各類 AR/VR 載入器（Three.js、`<model-viewer>`、WebXR、A-Frame、Quick Look 轉換流程）相容性。
3. **修復退化法線**：將 `ventricular-wall` 網格內 9 筆長度為 0 的頂點法線正規化為單位法線，確保全數 56,404 個頂點法線長度均為 `1.000000`。
4. **保留全部原始解剖結構與 PBR 材質**：未刪減網格、未變更節點名稱與分色材質。

---

## 3. 內含 11 個解剖構造節點清單

本模型所有主要部位皆為獨立命名節點，日後製作 AR／VR 頁面時可直接依節點名稱實作「點擊標註、部位高亮、隱藏心室壁觀察內部腔室」等互動教學功能：

| 節點名稱（Node Name） | 中文名稱 | FMA 編號 | 材質說明 |
| --- | --- | --- | --- |
| `right-atrium` | 右心房（心房壁） | FMA9457 | 粉紅褐色 PBR 材質（雙面） |
| `left-atrium` | 左心房（心房壁） | FMA9531 | 玫瑰粉 PBR 材質（雙面，背面觀最清楚） |
| `ventricular-wall` | 心室壁（合併左右心室肌層） | FMA13884 | 深紅心肌 PBR 材質（雙面；隱藏可透視內部腔室） |
| `right-ventricle` | 右心室腔 | FMA9291 | 暗紅腔室 PBR 材質（雙面） |
| `left-ventricle` | 左心室腔 | FMA9466 | 橘紅腔室 PBR 材質（雙面） |
| `ascending-aorta` | 升主動脈 | FMA3736 | 暖橘紅動脈 PBR 材質（雙面） |
| `aortic-arch` | 主動脈弓 | FMA3768 | 橘紅動脈 PBR 材質（雙面） |
| `pulmonary-trunk` | 肺動脈幹 | FMA8615 | 藍灰色（缺氧血示意）PBR 材質（雙面） |
| `superior-vena-cava` | 上腔靜脈 | FMA4720 | 藍灰色（缺氧血示意）PBR 材質（雙面） |
| `left-coronary` | 左冠狀動脈 | FMA50040 | 金黃色冠狀血管 PBR 材質（雙面） |
| `right-coronary` | 右冠狀動脈 | FMA50039 | 琥珀金冠狀血管 PBR 材質（雙面） |

> **材質與貼圖備註**：本模型使用 11 組獨立 `pbrMetallicRoughness` 色彩參數（`roughnessFactor: 0.65`、`metallicFactor: 0`、`doubleSided: true`）搭配平滑頂點法線呈現解剖分區，無額外位圖貼圖（0 張外部圖片），因此單檔僅 2.41 MB 且在行動裝置 AR／VR 皆能快速載入、不會發生貼圖遺失。

---

## 4. 日後如何替換模型（或更改教材主題）

### 情境 A：更換為另一份「心臟」模型（原地替換）

1. 確認新模型為合法授權（如 CC0、CC BY 4.0、公有領域或已取得授權）之 `.glb` 格式。
2. 直接覆蓋 `public/models/heart.glb`（**維持單一檔案供 AR 與 VR 共用，不要複製兩份**）。
3. 確認新模型符合以下共用規範：
   - **格式**：標準 glTF 2.0 二進位檔（`.glb`），貼圖與材質內嵌於單檔內；含明確 `"scene": 0`。
   - **方向**：`+Y` 朝上、`+Z` 朝前，重心對齊原點 `(0, 0, 0)`（或底部對齊 `y = 0`，需於程式端一致處理）。
   - **比例**：以公尺為單位，建議單邊最大尺寸控制在 `0.15 m`～`0.35 m`（15～35 cm），方便 AR 桌面擺放與 VR 檢視。
   - **檔案大小**：建議 **10 MB 以下**（行動網路與手機 AR 載入流暢）；若超過 10 MB，可使用 `gltf-transform optimize`（如 Meshopt／Draco 幾何壓縮與 WebP／KTX2 貼圖降解析度）壓縮後再放入。
4. 同步更新本檔（`public/models/README.md`）中的模型名稱、來源網址、授權條款、SHA-256 與節點清單。

### 情境 B：更改教材主題（例如改為腦部、肺臟、太陽系等）

1. 將新主題模型放於 `public/models/<主題英文名>.glb`（例如 `public/models/brain.glb`），若不再需要心臟模型可移除 `heart.glb`。
2. 未來建立 AR 與 VR 頁面時，建議由單一設定檔（例如 `src/config/model.ts` 或共用常數 `MODEL_URL`）統一指向 `public/models/<檔名>.glb`，即可一鍵切換 AR 與 VR 兩端的共用模型。
3. 同步更新本檔紀錄新模型的來源、授權與檢核結果。
