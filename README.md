# STEAM DAY 虛擬展覽

樂善堂梁銶琚學校 2026-2027 數字教育組 STEAM DAY（2027 年 1 月 21–22 日）的六間虛擬展館。

中央廣場六道門，依次為 P.1 至 P.6。每間展館有主題展品、一面相片牆及一塊大螢幕；相片與影片位置已預留，活動花絮上載後即時顯示。

- 純靜態網站，沒有後端、沒有打包工具
- Three.js r170 放在 `vendor/`，離線可跑
- 繁體中文介面
- 廣場與展館內的小人隨機穿校服或運動服
- 場內沒有國旗、區旗或校旗
- 校徽見於選單、入口門牌、導覽牌、展館大螢幕及運動服胸前

![廣場](preview-plaza.png)

![六間展館](preview-halls.png)

![門牌](preview-gate.png)

## 一、六間展館

| 展館 | 主題 | 活動 | 日期 | 場地 | 組長 |
| --- | --- | --- | --- | --- | --- |
| P.1 | 紙 | 紙袋製作、誰是大力士 | 1 月 21 日（四） | 課室 | 慧 |
| P.2 | 空氣 | 空氣炮 | 1 月 21 日（四） | 禮堂 | 朗 |
| P.3 | 磁力 | 磁浮列車 | 1 月 22 日（五） | 禮堂 | 科 |
| P.4 | 生活應用 | 冰城挑戰 | 1 月 21 日（四） | 課室 | 章 |
| P.5 | 太空 | 太空菜園 | 1 月 22 日（五） | 課室 | 曉 |
| P.6 | 力 | 投石器 | 1 月 22 日（五） | 117、217、雨天操場 | 紫 |

## 二、本機開啟

雙擊 `start.bat`，或在這個資料夾執行：

```powershell
node serve.mjs
```

然後開 <http://127.0.0.1:8139>。

> 一定要用伺服器開，不要直接雙擊 `index.html`：`content.json` 用 `fetch()` 讀取，`file://` 會被瀏覽器擋住。

## 三、操作

| 動作 | 鍵盤 | 畫面按鈕 |
| --- | --- | --- |
| 前進 / 後退 | `W` `S` 或 `↑` `↓` | 右下 ▲ ▼ |
| 左轉 / 右轉 45° | `A` `D` 或 `←` `→` | 左下 ◀ ▶（可長按） |
| 擡頭 / 低頭 | `Q` `Z` 或 `PageUp` `PageDown` | 右下 ↑ ↓ |
| 進入展館 / 播放影片 | `E` 或 `Enter` | 畫面中央提示按鈕 |
| 放大相片 | 點相片牆或大螢幕 | 進入展館後直接點 |
| 回廣場 | `Esc` | 右上「返回廣場」 |
| 選單（跳展館、角色、服裝） | — | 左上 ☰ |

展館內視角較廣（FOV 66°），站近大螢幕也看得到整張相片。

## 四、上載活動花絮

### 相片

1. 把相片放進對應資料夾：`assets/P1`、`assets/P2` … `assets/P6`。
2. 在這個資料夾執行：

```powershell
node tools/photos.mjs
```

3. 重新載入頁面。

腳本會按檔名排序，把清單寫回 `content.json` 的 `photos`。支援 `.jpg`、`.jpeg`、`.png`、`.webp`。

- 每間展館的左右牆各掛 3 張，共 6 張；第 7 張起只在大螢幕輪播。
- 大螢幕每 4.5 秒換一張；沒有相片時顯示「活動花絮待上載」。
- 相片最長邊 1200px、JPEG q80 已足夠；12 張約 2–3MB。
- 也可以直接改 `content.json` 的 `photos` 陣列，路徑相對於這個資料夾。

### 影片

在對應展館的 `videos` 加入一項：

```json
"videos": [
  { "type": "youtube", "id": "abc123XYZ", "label": "活動花絮" }
]
```

- YouTube：`id` 填網址 `v=` 後面那一段，建議設為「不公開（Unlisted）」。
- Google Drive：`"type": "drive"`，`id` 填 `file/d/<這一段>/view` 中間那段，權限設「知道連結的任何人」。
- `id` 留空或 `"videos": []`：展館內不出現播放提示，大螢幕繼續輪播相片。

## 五、修改內容

全部內容在 `content.json`：

```json
{
  "id": "p1",
  "color": "#c08a4e",
  "grade": "P.1",
  "topic": "紙",
  "title": "P.1 紙",
  "theme": "紙袋製作 · 誰是大力士",
  "activity": "紙袋製作、誰是大力士",
  "date": "1月21日（星期四）",
  "venue": "課室",
  "teacher": "慧",
  "programme": "校本活動",
  "photos": [],
  "videos": []
}
```

`color` 同時決定門樓屋頂、門牌、展館主牆、燈光、選單色條與大螢幕海報。六間展館各用一種顏色。

## 六、角色

- 廣場上有 7 位同學與志願者，入場時隨機分配校服或運動服，兩種一定都有人穿。
- 每間展館內另有 2 位同學站在展品兩側，同樣隨機分配服裝。
- 玩家角色可在選單切換男／女、校服／運動服。
- 校服：淺藍短袖襯衫、紅白藍直條、海軍藍短褲或百褶裙、白襪、黑鞋。
- 運動服：白色綠袖 Polo、綠色 V 領、海軍藍短褲、白襪、白鞋。

## 七、放到 GitHub Pages

```powershell
node tools/bump.mjs
git add .
git commit -m "STEAM DAY virtual exhibition"
git branch -M main
git remote add origin https://github.com/<帳號>/<repo>.git
git push -u origin main
```

GitHub → Settings → Pages → Source 選 `main` / `(root)`。

- `.nojekyll` 已放好。
- 全部是靜態檔案，不需要 Actions。
- 每次改程式碼或樣式後先跑 `node tools/bump.mjs`，把 `?v=` 版本號換掉，避免瀏覽器用舊檔。
- 只改 `content.json` 的相片或影片不用 bump，`fetch` 已設 `no-store`。

## 八、檔案結構

```text
steam-day-lst/
├─ index.html            版面
├─ style.css             HUD、指南針、選單、相片層
├─ content.json          ★ 六間展館的資料、相片與影片
├─ assets/P1…P6/         活動花絮相片（目前空白）
├─ assets/lkk-logo.png   校徽
├─ src/
│  ├─ main.js            啟動、主迴圈、進出展館、輸入
│  ├─ world.js           廣場、展館外殼、相片牆、天空、道具
│  ├─ exhibits.js        六件主題展品、大螢幕海報、待上載卡
│  ├─ logo.js            校徽貼圖（選單、門牌、海報、運動服）
│  ├─ character.js       校服／運動服小人（男／女，三種髮型）
│  ├─ npc.js             廣場上的同學（聊天／指示牌／揮手／望向你）
│  ├─ controller.js      走動、45° 轉向、碰撞
│  ├─ hud.js             指南針、3D 標籤、選單
│  ├─ media.js           YouTube / Drive 播放層
│  ├─ lightbox.js        相片放大
│  └─ i18n.js            介面文字
├─ tools/
│  ├─ photos.mjs         掃描 assets/P1…P6，更新 content.json
│  └─ bump.mjs           部署前更新 ?v= 版本號
├─ vendor/three.module.js
├─ serve.mjs
└─ start.bat
```

## 九、除錯參數

在網址後面加：

| 參數 | 作用 |
| --- | --- |
| `?nomenu` | 不自動開選單（截圖用） |
| `?zone=p1` | 直接進入某間展館（`content.json` 的 `id`） |
| `?cam=front` | 鏡頭轉到角色正面 |
| `?yaw=90` | 初始面向（度） |
| `?pos=x,z` | 初始位置（例如 `?pos=-6.6,3.6`） |
| `?pitch=0.3` | 初始仰角（-0.35 ～ 0.5） |
| `?frames=80` | 跑 80 幀後停住（無頭截圖用） |
| `?photo=3` | 進入展館後直接放大第 4 張相 |
| `?debug` | 把 draw call／三角形／貼圖數寫進分頁標題 |

## 十、已知限制

- 角色是程式砌的方塊人，不是原畫建模；服裝配色取自夏季校服與運動服。
- 相片牆每邊 3 張，超過 6 張只在大螢幕輪播。
- 相片貼圖沒有 mipmap，遠處看相片牆可能輕微閃爍。
- 展館內的同學不會走動，只會站着呼吸。
- 影片要連網；離線時只能看相片輪播。
