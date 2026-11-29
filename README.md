# Brightwood: First Oath

本輪收尾版本為 `1.0.0-beta.268`。[下載預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.268) · [當前狀態與驗收範圍](plan/status.md#current-state)

## 歷史快照（以下為當時記錄，現況見頂部入口）

2026-10-27本輪本機交付已收束：Sand主線／q22正常領獎及南航入遺跡已補，所有自有QA服務已清理；原存檔與未提交內容保留。Frost舊q09最後實測3/6未領、q10未重演；相關未改核心測試沿用，不宣稱全流程實機通關。詳[狀態板](plan/status.md)及[最新交接](plan/reports/world-completion-live-handoff.md)。

該階段來源與凍結候選為 **1.0.0-beta.20**，包含航標位置修正，已通過 build、固定 Playroom tools 1.2.0 pack 與完整 ZIP 驗證；[候選報告](plan/reports/world-completion-candidate-beta20.md)記錄指紋。實際瀏覽器流程仍為部分驗收，正式平台／雲端尚未驗證。原01:25／06:30排程已刪；當時使用者另授權2026-10-28香港04:05一次性續作，當前任務完成後由全新Sol Extra High只寫基礎體驗改進計畫，寫好即停，不新增遊玩內容或自動實作。此為歷史授權，後續工作以頂部狀態入口為準。

## 遊戲簡介

原創桌面單機 2D 橫向動作冒險，遊戲 ID 為 `brightwood-first-oath`。

[公開 Repository](https://github.com/TommyLamm/brightwood-first-oath) · [歷史預發布：beta.5](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.5)

木葉世界、霜雪群島、黃金沙海與遠古遺跡共 18 張可玩地圖、19 個主線任務、3 個支線任務及四位區域首領。可選劍士、弓箭手、法師或盜賊路線，達到 Lv.20 後在兩個二轉分支中擇一。主線結束後可重開世界旅程回顧。

目前讀取存檔格式 1–9，寫入格式 9。角色存檔各自獨立，共用倉庫依現有規則存放可轉移的道具。

## 本機執行

使用 Node.js `>=24.22.1 <25`：

```sh
npm ci
npm run dev
```

建置與固定 Playroom 工具打包：

```sh
npm run build
node tools/playroom/pack.mjs dist artifacts/game.zip
node tools/playroom/validate.mjs artifacts/game.zip
```

`dist/` 是靜態成品；請透過 HTTP 伺服器開啟。`artifacts/`、`node_modules/`、工具解壓目錄及工作樹快取不提交；固定工具 ZIP 與 lock 保留在 `.playroom/`。Release 提供 `game.zip`。

## 操作

方向鍵移動／爬梯、左 Alt 跳躍、左 Ctrl 普攻、Z 拾取、Space 互動；1–3 技能、Q/W 藥水；I/E/K/C/J/M 開啟面板，Esc 關閉面板或暫停。普攻預設點按，可在設定選擇按住連續普攻，放開即停止；技能維持點按，Z 可按住連續拾取。設定也可調整鍵位、閱讀字級及背景視差。

## 候選驗收與來源

`beta.268` 的本機驗證、瀏覽器驗收範圍與待平台驗收項目見[狀態板](plan/status.md#current-state)。GitHub 預覽版提供 Playroom 可匯入的 `game.zip`。

圖片原稿、提示詞及匯出證據保留在 `art-source/`，正式資源位於 `public/assets/`；音訊為可重現的原創合成內容。本專案不包含 Playroom 平台人工驗收或上架操作。

- [計畫與開發索引](plan/README.md)
- [Plan16 W02 導航修正交接](plan/reports/world-completion-navigation.md)
- [驗收報告](plan/reports/T16.md)
- [打包報告](plan/reports/T15.md)
- [素材來源交付](plan/reports/asset-recovery-20261018.md)

## 世界地圖（目前四區來源）

按 M 或點選「世界地圖」開啟島嶼總覽；木葉世界有七張地圖，霜雪群島、黃金沙海與遠古遺跡各有獨立區域圖，分別包含 3、4、4 張地圖。選取地標可查看地區情報、等級、居民、探索狀態、相連區域及真實傳點條件；切換圖表或地標不會移動角色，實際移動仍須走已開放的場景傳點。「目前位置」會重新選取角色所在區域，Esc 關閉面板。

世界總覽按存檔的訪問紀錄統計探索數，並顯示各區入口條件。霜雪入口需領取 q08 獎勵。沙海入口需領取 q11 獎勵並達到 Lv.30。從沙海進入遺跡需領取 q14 獎勵，從木葉鎮直達潮痕營站則需領取 q15 獎勵。

第一章首領戰勝利只取得守衛核心，不會代替q08回報及手動領獎；q08領獎後才完成第一章並開放霜雪航路。q11、q14、q19的目的地／回報與入口狀態依任務及傳點資料顯示；q19領獎後可查看世界旅程回顧並繼續完成未領支線，不要求先探索18/18或全部支線完成。

## 歷史來源：beta.5 首版

beta.5 首版交付包含七張地圖、六種普通怪物、一名首領、五名 NPC、八個任務及 24 種物品，並加入世界地圖與圖像化能力／任務頁。當時的預發布連結及這些描述只記錄首版，不代表現況。C 開啟力量／敏捷插畫卡，J 開啟冒險手帳；來源提示詞保留於 `art-source/world-map/`、`art-source/illustrated-panels/`，首版交付報告見 [beta.5 世界地圖／圖像化面板報告](plan/reports/world-map-visual-panels-beta5.md)。beta.5 使用的存檔格式為 1；現行格式與相容範圍以遊戲 manifest 及存檔相容報告為準。
