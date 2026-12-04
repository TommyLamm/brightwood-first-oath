# Brightwood 持續優化

## 2026-11-29 啟動

- 基準為已發布的 `v1.0.0-beta.268`（`07bb829`）。開始時本地 `main` 與本機的 `origin/main` 同步，工作樹乾淨，沒有進行中的發布。
- 已讀專案指引、世界完成計畫、11/29 試玩紀錄、Playroom 範本、Manifest 結構及開發標準的建置、執行環境與驗收條款。沿用 [11/29 試玩證據](../../output/playwright/playtest-20261129/README.md)。
- 開始時 5 小時用量 27%（11/29 14:29:28 重置），每週 97%（12/05 03:13:39 重置），仍可使用。香港時間 11/29 14:34:28、15:04:28 的續作已讀回核對，皆啟用、只執行一次，指向原對話。
- 下一項是收集任務掉落來源，先涵蓋北路的狼牙、冰甲蟹清障、琥珀鱗片的路標及留給旅人的鈴聲。本輪尚未執行遊戲驗證或發布步驟。

## v1.0.0-beta.269・主線引導

- 收集任務共用掉落來源與可達地點。優先使用任務區域的來源，同區有多種來源時優先提示任務要求擊敗的怪物。普通掉落與條件掉落仍由原有遊戲邏輯產生。
- 先以回歸測試重現缺口，修正後 27 個聚焦測試、型別、內容檢查與本機 build 通過。隔離的跨來源 iframe 確認 q09 正常接取後，追蹤、場上怪物、雪痕海岸三個地圖標記和手帳顯示同一來源。[追蹤與場上標記](../../output/playwright/continuous-20261129/drop-source/q09-tracker.jpg) · [地圖標記](../../output/playwright/continuous-20261129/drop-source/q09-map.jpg)
- q03、q10、q12 與 q20 的來源與路線有自動測試覆蓋，未另外重玩。掉落來源修正已提交為 `94e91a1`。
- 第一章結算以任務名稱取代內部 ID，提示前往霜雪群島。人在雪痕海岸時，追蹤欄改為與雪芽交談。掃描遊戲畫面文案後未找到其他會顯示的字面任務 ID。
- 第一章提示的回歸測試先失敗後通過。28 個聚焦測試、型別、內容檢查與本機 build 通過。以 1280×720 無頭 Chrome 在隔離的跨來源 iframe 領取第一章獎勵，核對結算和抵達雪痕海岸前後的追蹤文字。[第一章結算](../../output/playwright/continuous-20261129/chapter-copy/q08-chapter-copy.jpg) · [抵達雪痕海岸](../../output/playwright/continuous-20261129/chapter-copy/q09-arrival-copy.jpg)
- 週用量已達 99%。已查 GitHub `main` 仍為 `07bb829`，beta.268 是帶 `game.zip` 的預覽版，遠端尚無 beta.269 標籤。先處理了較小的文案項目。下一項為本批發布驗收，後續回到 q01、q11、q14、q19 的領獎後交接。
- `501dace` 完成第一章提示。`v1.0.0-beta.269` 候選以 Node v24.22.1 通過完整 `npm test`（108 份、779 案）、型別檢查、內容檢查及正式建置。檢查成品檔名與常見憑證字樣，固定 Playroom tools 1.2.0 完成 pack 與 validate。ZIP 157,031,692 bytes，SHA-256 `3651fa000a53b68f28943fd7739d49d41ae45f1cce751b83018a327eafd2f993`。[本機候選與瀏覽器證據](../../output/playwright/continuous-20261129/beta269-release/)
- 正式候選以 1280×720 隔離無頭 Chrome，在版本子目錄及跨來源 sandbox iframe 驗收第一章與收集引導兩項流程，未出現頁面、console 或 HTTP 錯誤。未擴大至完整四區、音效、全螢幕與正式 Playroom 帳號。
- 週額度一度用完，自動審核中止推送，Git 指令未執行。使用者兌換 Full reset 後，讀回兩個視窗皆 0%，重新排定 11/29 香港時間 18:47:52 與 19:17:52 的一次性續作。重新核對遠端後一起推送 `main` 與附註標籤，提交 `07deecd`。[GitHub Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46230389588) 已成功，[GitHub Release](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.269) 標為 prerelease，包含唯一 `game.zip`（157,031,576 bytes）。下一項為領獎後的主線交接。

## v1.0.0-beta.270・對話接續與操作

- 主線領獎後，對話指出下一個任務、NPC 和出口。晨光營地指向木葉鎮，雪芽指出琥珀砂岸東側出口及未滿等級的通行條件，琉砂在下一張任務卡寫出通往潮痕營站的左側梯子和南方航路。
- 16 個聚焦測試、型別、內容、本機建置通過。1280×720 隔離跨來源 iframe 實際領取 q01、q11、q14、q19 的獎勵，確認三處交接和終章回顧，沒有頁面、console 或 HTTP 錯誤。較低等級的東側通行提示由聚焦測試驗證。[霜雪領獎](../../output/playwright/continuous-20261129/quest-handoff/q11-handoff.jpg) · [沙海領獎](../../output/playwright/continuous-20261129/quest-handoff/q14-handoff.jpg)
- 沙海截圖也重現了下一個「接取任務」按鈕被對話框底部裁切。下一項修正對話換任務時的捲動和焦點。
- 交接修正已提交為 `527c239`。對話換任務時，先恢復捲動位置，再把新焦點操作帶入可視範圍。17 個聚焦測試、型別、內容及建置通過。1280×720 跨來源 iframe 驗證初次接取完整可見，並用鍵盤領取日井獎勵後接取「南方的錯拍」。兩個沙海按鈕都完整可見且底部留約 12 px。未做其他尺寸或較大字級矩陣。[沙海下一個接取按鈕](../../output/playwright/continuous-20261129/dialogue-actions/q14-next-primary-action.jpg)
- 下一項檢查互動距離外的方向提示和過期的「對話」按鈕。
- 按鈕修正已提交為 `e808f47`。互動距離外按 Space 會指出最近 NPC 或出口和方向，離開上一位 NPC 的互動範圍後會收起左下對話按鈕。等距時優先提示 NPC，並沿用原互動距離和取用條件。
- 24 個聚焦測試、型別、內容及建置通過。1280×720 隔離跨來源 iframe 實際按 Space 確認出生點提示往右、走過森芽和教官後提示往左，並確認對話按鈕只在可繼續原談話時出現。出口提示及互動邊界有自動測試。未另驗不同鍵位或尺寸。[教官左側提示](../../output/playwright/continuous-20261129/interaction-range/mentor-out-of-range.jpg)
- 本批三項修正已驗，下一步進行 beta.270 發布驗收，之後處理戰鬥畫面文字遮擋。
- `3a39400` 完成互動提示。`v1.0.0-beta.270` 候選以 Node v24.22.1 通過完整 `npm test`（108 份、785 案）、型別、內容與建置。檢查成品檔名與常見憑證字樣後，以 Playroom tools 1.2.0 完成 pack／validate。ZIP 157,032,574 bytes，SHA-256 `85b987d9c90c0e318411db3db8dc2cac9347c5f6edbf6b33cfd0901db27ab30b`。
- 正式候選的跨來源 iframe 已複驗 q01、q11、q14、q19 對話和終章回顧，確認初次接取、領獎和接續接取的主要按鈕完整可見，以及營地和教官的互動方向與按鈕狀態。各改動流程以隔離存檔觸發，未重跑整段主線。[本機候選與瀏覽器證據](../../output/playwright/continuous-20261129/beta270-release/)
- 一起推送 `main` 和附註版號標籤，發布提交為 `bed1858`。[GitHub Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46231755437) 成功，[GitHub Release](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.270) 標為 prerelease，包含唯一 `game.zip`（157,032,457 bytes）。下一項是戰鬥文字遮擋。

## v1.0.0-beta.271・戰鬥資訊與獎勵

- 怪物名稱與血條一起避開其他標記和攻擊預警。升級字樣在與 NPC 名稱重疊時上移。39 個聚焦測試、型別、內容與建置通過。用隔離無頭 Chrome 確認第一章升級與礦道守望者名稱、冰甲蟹預警與名稱可同時看清。營地實測看見三隻蝸牛的獨立標記，同位置疊放另由幾何測試覆蓋。[升級字樣](../../output/playwright/continuous-20261129/combat-labels/level-up-npc.jpg) · [冰甲蟹預警](../../output/playwright/continuous-20261129/combat-labels/ice-crab-warning.jpg)
- 調查古礦通行。11/29 截圖依地圖分為 639→547→485 HP。用隔離存檔與正常向右／互動輸入做逐步執行，記錄實際命中來源。試玩裝備走完全程為 639→555→492，古礦入口由兩隻礦岩魔像和一隻鏽甲哨兵命中，守衛祭壇只中一次古礦守衛重擊。穿初始裝備且 AP 全未投資的合法 Lv.30 劍士，無攻擊、無喝藥也走完，HP 660→536→460。這兩個樣本都能離場，故不調整首領或通行規則。未實測瀕死或其他職業的通行。[命中及血量紀錄](../../output/playwright/continuous-20261129/guardian-passage/check-summary.jsonl)
- 下一項處理滿級獎勵 EXP 說明，另核對訓練靶在 HUD 下的可讀性。
- `20d374f` 完成戰鬥標記。滿級時，手帳與對話明示 EXP 已停止累積，領獎訊息只列實際可取得的金幣與物品。較低等級仍會顯示經驗值。舊領獎紀錄無法推知領取時等級，滿級角色的已領卡片省略經驗數字。
- 17 個聚焦測試、型別、內容與建置通過。無頭跨來源 iframe 驗到未滿級的 q01 顯示 EXP 60，以及滿級的 q09 手帳、對話與領獎提示。金幣與補給仍有顯示。未逐項重玩其他任務。[滿級獎勵對話](../../output/playwright/continuous-20261129/reward-exp/q09-exp-at-cap.jpg)
- `35330ee` 完成經驗獎勵提示。用盜賊試煉存檔重現連刺靶及撤離訓練標名稱被右上 HUD 遮擋。現在名稱與右上 HUD 範圍重疊時會移到其下方。41 個聚焦測試、型別、內容及建置通過。1280×720 的同一隔離存檔確認兩個名稱可同時讀到。其他尺寸與較大字級留待擴大測試。[修正前](../../output/playwright/continuous-20261129/training-label-before/town-training-names.jpg) · [修正後](../../output/playwright/continuous-20261129/training-label-after/town-training-names.jpg)
- 本批三項修正已驗，下一步進行 beta.271 發布驗收，接著從弓箭手開始四職業實玩。
- `216e944` 完成訓練靶名稱。`v1.0.0-beta.271` 候選以 Node v24.22.1 通過完整 `npm test`（108 份、787 案）、型別、內容與建置。檢查成品檔名與常見憑證字樣，Playroom tools 1.2.0 完成 pack／validate。ZIP 157,033,051 bytes，SHA-256 `d8967da1a633e690607d7a4490a4cd9ccf8a7388479fff2a139f8daf92d85e75`。
- 在正式候選的版本子目錄及跨來源 iframe 複驗冰甲蟹預警、第一章升級、營地怪物標記、盜賊訓練靶、未滿級與滿級任務獎勵。戰鬥與獎勵腳本均無頁面、console 或 HTTP 錯誤。未驗其他尺寸、四職業完整通關與正式平台帳號。[本機候選與瀏覽器證據](../../output/playwright/continuous-20261129/beta271-release/)
- `main` 和附註標籤一起推送，發布提交 `a73c61e`。[GitHub Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46233115814) 成功，[GitHub Release](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.271) 標為 prerelease，包含唯一 `game.zip`（157,032,934 bytes）。下一步是弓箭手正常通關測試。

## 四職業實玩・弓箭手

- 以 beta.271 在全新隔離 origin 由標題建角。用射箭完成 q01，領獎後正常前往木葉鎮，向青翎接取 q02。以遊戲地形圖定位兩座梯子，以正常移動與射箭命中三靶，回青翎領獎，成為 Lv.10 弓箭手。裝備木葉長弓、分配敏捷並學習二連射後，向岩嶺教官接取 q03，走東側出口進入嫩芽林道。
- 使用「查看地點」查找掉落，集齊林心種子後回報 q03，裝備輕革甲並從木葉鎮經嫩芽林道進入菌傘深林。用二連射、普通攻擊及拾取完成 q04 的 6 隻菌傘菇和 4 份孢子。返回木葉鎮領獎至 Lv.17，對話指向「穿越赤岩」及礦道守望者。這段實玩沒有頁面、console 或 HTTP 錯誤。從木葉鎮暫停畫面續玩 q05，二轉及後續未驗。[第一個狩獵區證據](../../output/playwright/continuous-20261129/classes/archer/q01-archer-hunt.jpg) · [一轉](../../output/playwright/continuous-20261129/classes/archer/q02-archer-job.jpg)
- [最新正常進度](../../output/playwright/continuous-20261129/classes/archer/checkpoint-live.json) 從瀏覽器的隔離存檔原樣匯出。暫停的專用 session 為 `bw-cont-1129-archer`，遊戲與宿主只聽 48031／48032。用同目錄的 `play.ps1` 管理此 session。若服務已關閉，重新開啟同一 profile 後按「繼續冒險」。
- 接續以正常攻擊擊倒八隻野豬完成 q05，Lv.21 領獎後換上精製獵弓。以同一二轉前存檔分別選擇神射與遊俠。在兩個分支都切換了第 3 格技能。神射在赤岩山徑以正常按鍵施放貫星狙擊，MP 90→72，並顯示施放中。遊俠在鎮上施放游擊連射，地形圖顯示向後移動約 93 單位。遊俠另有隔離存檔，未用它測後續戰鬥。[神射](../../output/playwright/continuous-20261129/classes/archer/marksman-slot3.jpg) · [遊俠](../../output/playwright/continuous-20261129/classes/archer-ranger/ranger-slot3.jpg)
- 神射在赤岩山徑拾齊六枚徽記，領取 q06 獎勵後換上鐵甲。以地形圖找到古礦入口上下層的礦岩魔像與鏽甲哨兵，各擊敗六隻並完成 q07。換上鐵盔，Lv.29 接下 q08。這段沒有頁面、console 或 HTTP 錯誤。接著挑戰古礦守衛。
- 神射以普通攻擊、二連射與貫星狙擊擊敗古礦守衛，升至 Lv.30 並收到守衛核心與守衛戰弓。按勝利卡的返城按鈕後依序穿過嫩芽林道、菌傘深林、赤岩山徑，向礦道守望者交付核心。由章節完成卡的路線進入雪痕海岸，接取 q09，實際擊敗雪狼並拾齊六枚霜牙，向雪芽領獎後接下 q10。這段沒有頁面、console 或 HTTP 錯誤。[章節完成卡](../../output/playwright/continuous-20261129/classes/archer/q08-archer-chapter.jpg) · [霜牙來源](../../output/playwright/continuous-20261129/classes/archer/q09-archer-frost-source.jpg)

## v1.0.0-beta.272・任務返程與開路指引

- 上述實玩確認 q08 勝利卡指向赤岩山徑，主要按鈕卻先回木葉鎮。勝利卡現在補上先返城、再沿東路前往赤岩山徑找礦道守望者的步驟。返城目的地沿用既有設定。41 個相關測試、型別、內容和建置通過。以正常存檔複本重進祭壇並擊敗守衛，核對手上有核心時的文字和按鈕。未在瀏覽器重測缺核心或未接委託情境，兩者由聚焦測試覆蓋。[修正前](../../output/playwright/continuous-20261129/classes/archer/q08-archer-victory.jpg) · [修正後](../../output/playwright/continuous-20261129/guardian-victory/q08-archer-victory.jpg)
- 神射正常擊敗六隻冰甲蟹並拾到四枚冰殼。領獎前，霜松隘道東側確實擋住角色，但雪芽的對話說冰殼已交付且道路已開放。修正為領獎後才開路，並指出從霜松隘道東側進洞窟。霜牙和冰殼的說明也改為顯示實際扣除的六枚與四枚。3 個冰原任務整合測試、型別、內容和建置通過。以正常存檔複本核對雪芽對話，再領獎、接取 q11 並走進洞窟。超額材料只在整合測試驗證。原實玩存檔也已正常進入洞窟，下一項試打冰潮守望獸。[領獎前關卡](../../output/playwright/continuous-20261129/classes/archer/q10-cavern-before-claim.jpg) · [修正後對話](../../output/playwright/continuous-20261129/frost-delivery/q10-dialogue-after-fix.jpg) · [領獎後進洞窟](../../output/playwright/continuous-20261129/frost-delivery/q10-cavern-after-claim.jpg)
- 正常擊敗冰潮守望獸後，場上冰甲蟹掉落的冰殼使結算卡延後出現。暫時的勝利訊息消失後，返回按鈕旁僅顯示冰殼待拾取。現在同一位置持續顯示已擊敗的首領名稱及待拾取品項，讓玩家可辨認戰鬥結果並選擇拾取或返程。37 個聚焦測試、型別、內容和建置通過。隔離瀏覽器重打並確認勝利、冰殼與返回雪痕海岸按鈕同時可見。拾取後跳出結算及重試、返程由整合測試覆蓋。其他首領未實測此畫面。下一項是這三項修正的發布驗收。[修正前](../../output/playwright/continuous-20261129/classes/archer/q11-warden-paused.jpg) · [修正後](../../output/playwright/continuous-20261129/warden-victory/q11-warden-loot.jpg)
- 三項修正分別提交 `10f9840`、`6f9e41c`、`09c8eb4`。以 Node v24.22.1 通過完整 npm test（108 份、790 案）、型別、內容、正式建置及 Playroom tools 1.2.0 pack／validate，成品檔名和常見憑證格式檢查無命中。本機 ZIP 157,033,153 bytes，SHA-256 `1a0e136da1c04a8f28e5e4d0328d302f2770181e872aa99b7a05fce3a01f53c9`。
- 發布 ZIP 的跨來源 iframe 實際重打古礦守衛、領取冰甲蟹清障獎勵後進洞窟、重打冰潮守望獸並檢查戰利品提示，無頁面、console 或 HTTP 錯誤。未驗其他首領的留地戰利品畫面、音效、全螢幕、正式帳號與雲端存檔。[發布候選與截圖](../../output/playwright/continuous-20261129/beta272-release/)
- `main` 和附註標籤一起推送，發布提交 `aedfa99`。[GitHub Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46257433027) 成功。[GitHub Release](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.272) 標為 prerelease，唯一 `game.zip` 已上傳（157,033,031 bytes）。
- 原實玩存檔已從洞窟正常返程，向雪芽領取並裝備冰潮長弓，依東側指引進入琥珀砂岸接 q12。正常擊退三隻琥珀蠍、拾齊三枚琥珀甲片後重現領獎前的對話誤報砂丘關道已開，且怪物、材料名稱與追蹤目標不一致。下一項修正此處。[冰潮領獎指引](../../output/playwright/continuous-20261129/classes/archer/q11-archer-reward-route.jpg) · [砂丘關道關卡](../../output/playwright/continuous-20261129/classes/archer/q12-gate-before-claim.jpg) · [琉砂領獎前對話](../../output/playwright/continuous-20261129/classes/archer/q12-dialogue-before-fix.jpg)

## v1.0.0-beta.273・砂海主線指引

- q12 的任務名稱、描述與對話沿用既有的琥珀甲片、琥珀蠍名稱，並說明向琉砂領獎後從砂岸東側進砂丘關道。50 個相關測試、型別、內容和建置通過。以正常進度的存檔複本核對可交付對話，實際領獎、接 q13 後走進砂丘關道。原實玩存檔也已到同一節點，下一項是日井古道。[更新後對話](../../output/playwright/continuous-20261129/sand-delivery/q12-dialogue-after-fix.jpg) · [領獎後進關道](../../output/playwright/continuous-20261129/sand-delivery/q12-pass-after-claim.jpg)
- 原存檔正常擊退兩隻日井甲蟲並領取 q13 獎勵。領獎前，琉砂說會拿到經驗，獎勵列同時明示 Lv.30 EXP 停止累積。對話改為寫明領取金幣與開門條件。聚焦整合測試、型別及內容通過，修正後的單句計入發布驗收。實玩接下 q14，走過日井盆地並擊敗日井守衛。下一項核對勝利卡與不同職業的獎勵。[原始對話](../../output/playwright/continuous-20261129/classes/archer/q13-before-claim.jpg) · [日井守衛勝利卡](../../output/playwright/continuous-20261129/classes/archer/q14-archer-victory.jpg)
- 弓箭手擊敗日井守衛後，原結算卡寫著回琉砂領取日井誓刃。勝利卡現在使用該職業的實際獎勵名與任務狀態，已領獎時顯示日井誓約完成。20 個相關測試、型別、內容與建置通過，四職業武器與已領獎分支由測試覆蓋。無頭隔離存檔重新打贏日井守衛，確認弓箭手勝利卡顯示日井誓弓與返程按鈕。也以驗證後的 q13 階段存檔複驗金幣與滿級 EXP 顯示。下一項是砂海三項修正的發布驗收。[日井古道對話](../../output/playwright/continuous-20261129/sunwell-victory/q13-dialogue-after-fix.jpg) · [修正後勝利卡](../../output/playwright/continuous-20261129/sunwell-victory/q14-archer-victory.jpg)
- 三項修正分別提交 `fc12d63`、`e1b48aa`、`4ad1ceb`。以 Node v24.22.1 通過完整 npm test（108 份、795 案）、型別、內容、正式建置及 Playroom tools 1.2.0 pack／validate，成品檔名和常見憑證格式檢查無命中。本機 ZIP 157,033,155 bytes，SHA-256 `5befc3a9a5d6724ad093abbb3bd2e6dd577c2cd3f00bba4749d62d830bd8dcb7`。
- 發布 ZIP 的跨來源 iframe 實際領取琥珀甲片任務獎勵後進關道、核對滿級日井古道的可交付對話，並重打日井守衛確認武器名與返程按鈕。無頁面、console 或 HTTP 錯誤。其他職業的同一結算卡由聚焦測試覆蓋，正式帳號、雲端存檔與音效未驗。[發布候選與截圖](../../output/playwright/continuous-20261129/beta273-release/)
- `main` 和附註標籤一起推送，發布提交 `c109480`。[GitHub Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46258657647) 成功。[GitHub Release](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.273) 標為 prerelease，唯一 `game.zip` 已上傳（157,033,039 bytes）。

## 四職業實玩・弓箭手第四區

- 正常返程向琉砂領取 q14 日井誓弓並裝備，接 q15，按指引爬左側梯子搭南方航路到潮痕營站。向芷衡領獎後，在盤根石道擊退三隻苔陶蟲、回報 q16，再穿過石道東側進回聲長廊。向行舟接 q17，正常爬梯調律東西回聲碑並擊退兩隻斷弦木偶。向行舟領獎，接 q18 後走入誓鐘內殿。這段無頁面、console 或 HTTP 錯誤。接下來挑戰失序司鐘者及完成歸途。[日井領獎後路線](../../output/playwright/continuous-20261129/classes/archer/q14-archer-reward-route.jpg) · [東回聲碑](../../output/playwright/continuous-20261129/classes/archer/q17-east-stele.jpg)
- 以神射正常擊敗失序司鐘者，返潮痕營站向芷衡領取並裝備守誓旅冠。接下歸途，搭航路回木葉鎮向岩嶺教官領取 q19 獎勵，開啟冒險手帳確認「世界旅程已完成」。隔離存檔顯示 q01–q19 全部已領，無頁面、console 或 HTTP 錯誤。弓箭手的神射已走完整條主線，遊俠另驗技能切換與施放。支線、刻意倒下與重試、純鍵盤及其他尺寸仍待專項驗證。下一個實玩職業是劍士。[司鐘者勝利](../../output/playwright/continuous-20261129/classes/archer/q18-archer-victory.jpg) · [世界旅程](../../output/playwright/continuous-20261129/classes/archer/q19-archer-world-completion.jpg) · [通關存檔](../../output/playwright/continuous-20261129/classes/archer/checkpoint-live.json)

## 四職業實玩・劍士

- 以 beta.273 在新隔離 origin 由標題建立劍士，正常近戰擊退三隻蝸牛並領取 q01，再到木葉鎮找岩嶺教官完成 q02，Lv.10 一轉。裝備鐵製長劍、分配力量並學習重斬，用正常移動、近戰與拾取集齊五枚林心種子。回木葉鎮交付 q03，Lv.13 接下 q04。無頁面、console 或 HTTP 錯誤。下一步裝備輕革甲並從木葉鎮前往菌傘深林；二轉分支及後續未驗。[一轉](../../output/playwright/continuous-20261129/classes/swordsman/q02-swordsman-job.jpg) · [林心種子](../../output/playwright/continuous-20261129/classes/swordsman/q03-swordsman-seeds.jpg)
- 專用 session 為 `bw-cont-1129-swordsman`，遊戲與宿主只聽 48121／48122。用同目錄的 `play.ps1` 管理，進度以 [checkpoint-live.json](../../output/playwright/continuous-20261129/classes/swordsman/checkpoint-live.json) 原樣匯出。弓箭手測試視窗與伺服器已關閉。
- 劍士在菌傘深林近戰擊退六隻菌傘菇、拾齊四份孢子，回木葉鎮領取 q04 獎勵。續作時重開同一隔離存檔，依既有路線進赤岩山徑，正常擊退八隻赤背野豬並領取 q05 獎勵。Lv.21 接下 q06。這段無頁面、console 或 HTTP 錯誤。[菌林目標](../../output/playwright/continuous-20261129/classes/swordsman/q04-swordsman-mushrooms.jpg) · [赤岩狩獵](../../output/playwright/continuous-20261129/classes/swordsman/q05-swordsman-boars.jpg)
- 以同一二轉前存檔分別選擇劍衛和狂劍，兩個分支都正常切換第 3 格技能。劍衛在木葉鎮施放守護戰吼，MP 80→60 並顯示 6 秒效果。狂劍在另一隔離存檔施放狂風三斬，MP 80→58 並顯示施放中。分支樣本確認施放與按鍵回饋。主存檔以劍衛繼續 q06，狂劍的實戰與後續路線仍待驗。[劍衛](../../output/playwright/continuous-20261129/classes/swordsman/guardian-slot3.jpg) · [狂劍](../../output/playwright/continuous-20261129/classes/swordsman-berserker/berserker-slot3.jpg)
- 劍衛拾齊六枚山徑印記時，對話仍提示裝備條件。從背包實際換上精鋼長劍後，q06 可正常交付，六枚印記消耗且角色升至 Lv.25。換上鐵環甲與皮帽、接 q07，下一步進古礦入口。這段無頁面、console 或 HTTP 錯誤。[兩個條件都已達成](../../output/playwright/continuous-20261129/classes/swordsman/q06-swordsman-ready.jpg)
- 劍衛在古礦入口耗盡藥水後倒下。正常復活回木葉鎮，HP／MP 回滿為 600／88，保留 2 隻魔像的任務進度與 2,598 金幣。向木葉商人購得 24 瓶大紅、18 瓶大藍，將重斬升至 10，再正常回礦。從原進度累計各擊退六隻魔像、哨兵，領取並裝備鐵盔。Lv.29 接 q08 並進祭壇。這段無頁面、console 或 HTTP 錯誤。[倒下畫面](../../output/playwright/continuous-20261129/classes/swordsman/q07-swordsman-current.jpg) · [繼續狩獵](../../output/playwright/continuous-20261129/classes/swordsman/q07-swordsman-mine.jpg)
- 劍衛進祭壇後以地形圖與角色畫面確認距離，移近守衛，用重斬、普通攻擊與守護戰吼完成近戰。Lv.30 收到守衛核心與守衛之刃，依勝利卡返城、走東路找礦道守望者手動完成 q08。確認第一章完成卡與東側航路，正常前往雪痕海岸並接 q09。這段無頁面、console 或 HTTP 錯誤。下一項是霜雪群島。[劍衛勝利](../../output/playwright/continuous-20261129/classes/swordsman/q08-swordsman-victory.jpg) · [第一章完成](../../output/playwright/continuous-20261129/classes/swordsman/q08-swordsman-chapter.jpg)
- 劍衛近戰打倒雪狼並拾齊六枚霜牙，領獎後進霜松隘道。正常擊退六隻冰甲蟹、拾到五枚冰殼，領獎後剩一枚。走入洞窟後以重斬、普通攻擊、戰吼及補給擊敗冰潮守望獸。依持續勝利提示返雪痕海岸，向雪芽領取冰潮長鋒並裝備，順利前往琥珀砂岸接 q12。這段無頁面、console 或 HTTP 錯誤。[冰甲蟹清障交付](../../output/playwright/continuous-20261129/classes/swordsman/q10-swordsman-delivery.jpg) · [守望獸勝利](../../output/playwright/continuous-20261129/classes/swordsman/q11-swordsman-warden-victory.jpg) · [跨區指引](../../output/playwright/continuous-20261129/classes/swordsman/q11-swordsman-reward-route.jpg)
- 劍衛擊退三隻琥珀蠍、拾齊三枚琥珀甲片。測試腳本中斷後留在未暫停的砂岸，角色倒下。正常復活、穿回砂岸，確認 3 次擊倒、3 枚甲片與 9,723 金幣均保留。向琉砂領取 q12 獎勵、接 q13 並正常通過東側出口。下一項是日井古道。[砂岸領獎對話](../../output/playwright/continuous-20261129/classes/swordsman/q12-swordsman-dialogue.jpg)
- 劍衛正常擊退兩隻日井甲蟲、領 q13、穿過日井盆地，靠近並面向日井守衛後以重斬、普通攻擊與戰吼獲勝。回琉砂領 q14 日井誓刃並裝備，爬左梯走南方航路，向芷衡完成 q15。從潮痕營站進盤根石道擊退三隻苔陶蟲，返營領 q16 並進回聲長廊。無頁面、console 或 HTTP 錯誤。下一項是兩段回聲。[日井勝利](../../output/playwright/continuous-20261129/classes/swordsman/q14-swordsman-victory.jpg) · [砂海南方航路](../../output/playwright/continuous-20261129/classes/swordsman/q14-swordsman-reward-route.jpg)
- 劍衛以正常爬梯調律東西兩座回聲碑並擊退兩隻木偶，完成 q17。進誓鐘內殿近身擊敗失序司鐘者，回潮痕營站領取守誓旅冠，再由營站航路回木葉鎮向岩嶺教官領 q19。冒險手帳顯示「世界旅程已完成」，隔離存檔 q01–q19 全部已領。無頁面、console 或 HTTP 錯誤。狂劍已驗技能施放，實戰和後續路線待驗。[司鐘者勝利](../../output/playwright/continuous-20261129/classes/swordsman/q18-swordsman-victory.jpg) · [世界旅程](../../output/playwright/continuous-20261129/classes/swordsman/q19-swordsman-world-completion.jpg)

## 四職業實玩・法師

- 以 beta.273 在新隔離 origin 從標題建立法師。以魔杖彈擊退三隻蝸牛並完成 q01，到木葉鎮找星蘅接 q02。正常站定施放，命中低位、高臺、遠臺三座靶並領獎。Lv.10 一轉後裝備木葉符文杖、分配智力並學習魔力彈，向岩嶺教官接林心的訊號，進嫩芽林道。無頁面、console 或 HTTP 錯誤。下一項是 q03；二轉分支及後續未驗。[法師一轉](../../output/playwright/continuous-20261129/classes/mage/q02-mage-job.jpg)
- 專用 session 為 `bw-cont-1129-mage`，遊戲與宿主只聽 48141／48142。[正常進度存檔](../../output/playwright/continuous-20261129/classes/mage/checkpoint-live.json) 從該 session 原樣匯出。
- 法師以魔力彈、普通魔杖彈及拾取集齊五枚林心種子，向教官領 q03。裝備輕革甲後進菌傘深林，擊退六隻菌傘菇並拾齊四份孢子，Lv.17 完成 q04。無頁面、console 或 HTTP 錯誤。下一項是穿越赤岩與二轉。[林心種子](../../output/playwright/continuous-20261129/classes/mage/q03-mage-seeds.jpg) · [菌林目標](../../output/playwright/continuous-20261129/classes/mage/q04-mage-mushrooms.jpg)
- 法師在赤岩擊退八隻野豬完成 q05。以 Lv.21 的同一二轉前存檔分別選元素與秘法，正常切換第 3 格並施放極寒新星（MP 192→168）及汲魔彈（192→178）。秘法的實戰回魔及後續路線未驗。元素主線進行 q06 時曾倒下，正常復活回城保留兩枚印記。補紅藥、藍藥並把魔力彈升到 7，再返回赤岩。下一項是完成 q06。[元素](../../output/playwright/continuous-20261129/classes/mage/elementalist-slot3.jpg) · [秘法](../../output/playwright/continuous-20261129/classes/mage-arcanist/arcanist-slot3.jpg)
- 元素法師以較遠站位繼續擊倒赤背野豬、拾齊六枚印記，裝備精製星晶杖向礦道守望者領 q06。確認六枚全數扣除，升 Lv.25 並接 q07。無頁面、console 或 HTTP 錯誤。下一步裝備鐵環甲並進古礦入口。[山徑印記](../../output/playwright/continuous-20261129/classes/mage/q06-mage-emblems.jpg)
- 正常穿上鐵環甲後進古礦，上下層各路線以魔力彈與魔杖彈累計擊退六隻魔像與六隻哨兵，返山徑領 q07 並換上鐵盔。以普通魔杖彈、魔力彈和補給擊敗古礦守衛，升 Lv.30，收到守衛核心與守衛岩晶杖。依勝利卡返城走東路、手動交付 q08，再走祭壇東側航路到雪痕海岸。無頁面、console 或 HTTP 錯誤。下一項是霜雪群島。[古礦近況](../../output/playwright/continuous-20261129/classes/mage/q07-mage-mine.jpg) · [法師勝利](../../output/playwright/continuous-20261129/classes/mage/q08-mage-victory.jpg)
- 法師正常完成六枚霜牙、六隻冰甲蟹及四枚冰殼的交付，走入洞窟用魔力彈擊敗冰潮守望獸，返雪芽領冰潮霜晶杖。進琥珀砂岸，擊退三隻琥珀蠍、拾齊三枚琥珀甲片，再於關道擊退兩隻日井甲蟲。領 q12、q13 後正常走到祭壇，擊敗日井守衛，勝利卡顯示日井誓杖。返回琉砂領取並裝備武器，搭南方航路到潮痕營站，向芷衡完成 q15。無頁面、console 或 HTTP 錯誤。下一項是盤根石道。[冰潮勝利](../../output/playwright/continuous-20261129/classes/mage/q11-mage-warden-victory.jpg) · [日井勝利](../../output/playwright/continuous-20261129/classes/mage/q14-mage-victory.jpg)

- 元素法師完成盤根石道狩獵、回聲碑調律和木偶清除，進誓鐘內殿以魔力彈與補給擊敗失序司鐘者。回潮痕營站領 q18 獎勵，再回木葉鎮領 q19。冒險手帳顯示「世界旅程已完成」，隔離存檔 q01–q19 均已領取。無頁面、console 或 HTTP 錯誤。秘法分支已驗二轉及技能施放，實戰回魔與後續路線待驗。[法師世界旅程](../../output/playwright/continuous-20261129/classes/mage/q19-mage-world-completion.jpg)
- 秘法分支使用原先二轉的隔離存檔，正常走到赤岩山徑，以汲魔彈擊倒野豬並撿到山徑印記。一次落空耗 14 MP，兩次命中各淨耗 8 MP，確認命中各回 6 MP。秘法後半主線待驗。[秘法實戰](../../output/playwright/continuous-20261129/classes/mage-arcanist/branch-combat.js.log)

## 四職業實玩・盜賊

- 以 beta.273 從標題在新隔離 origin 建立盜賊，正常近戰完成 q01，到木葉鎮爬梯找夜嵐接 q02。普攻命中近身靶，技能 1 兩段命中連刺靶，見紅框提示後正常走出範圍。手動領獎為 Lv.10 盜賊，裝備木葉雙刃、學雙刃連刺並分配敏捷。下梯找教官，從嫩芽林道拾齊林心種子，回木葉鎮領 q03。無頁面、console 或 HTTP 錯誤。接續菌林調查，二轉待驗。[撤離試煉](../../output/playwright/continuous-20261129/classes/rogue/q02-rogue-retreat.jpg) · [盜賊一轉](../../output/playwright/continuous-20261129/classes/rogue/q02-rogue-job.jpg)
- 專用 session 為 `bw-cont-1129-rogue`，只聽 48161／48162。[正常進度存檔](../../output/playwright/continuous-20261129/classes/rogue/checkpoint-live.json) 從該遊戲原樣匯出。
- 盜賊在菌林倒下後正常返回木葉鎮，保留四隻菌傘菇和四份孢子。補給並提升連刺後返林，累計擊退六隻並完成 q04。進赤岩擊退八隻野豬，Lv.21 領 q05。以同一二轉前存檔分別選影刃與飛鏢，切換第 3 格並施放淬毒突刺與迴旋三鏢，兩者 MP 均為 108→92。飛鏢的後續實戰待驗。主存檔以影刃補給、提升連刺到 8，接續 q06。[影刃](../../output/playwright/continuous-20261129/classes/rogue/shadowblade-slot3.jpg) · [飛鏢](../../output/playwright/continuous-20261129/classes/rogue-thrower/thrower-slot3.jpg)
- 影刃以雙刃連刺和普通攻擊拾齊六枚印記，裝備精鋼短刃後向礦道守望者領取 q06，升 Lv.25。換上鐵環甲進古礦，首次累計兩隻魔像與一隻哨兵。下一項是完成 q07 並進祭壇。
- 影刃在古礦耗完紅藥後倒下，正常復活回木葉鎮，HP／MP 回滿為 425／123，保留六隻魔像、三隻哨兵及 1,183 金幣。向木葉商人補到 18 瓶大紅、6 瓶大藍，雙刃連刺升至 10 並分配敏捷。返礦完成 q07、領取鐵盔，Lv.29 進祭壇。確認近戰站位後擊敗古礦守衛，裝上守衛岩刃，返城走東路手動完成 q08，到雪痕海岸正常狩獵、交付六枚霜牙。下一項是霜松隘道清障。[古礦倒下](../../output/playwright/continuous-20261129/classes/rogue/q07-rogue-defeat.jpg) · [影刃守衛戰](../../output/playwright/continuous-20261129/classes/rogue/q08-rogue-victory.jpg)

- 影刃依序擊倒六隻冰甲蟹、拾得六枚冰殼並交付四枚。正常進冰潮洞窟，在近戰範圍持續追擊並擊敗守望獸。回雪芽領取並裝備冰潮霜刃，前往琥珀砂岸狩獵三隻琥珀蠍、拾得三枚甲片，手動領 q12 並走入砂丘關道。無頁面、console 或 HTTP 錯誤。[影刃冰潮勝利](../../output/playwright/continuous-20261129/classes/rogue/q11-rogue-warden-victory.jpg) · [琥珀砂岸領獎](../../output/playwright/continuous-20261129/classes/rogue/q12-rogue-dialogue.jpg)
- 從原有的隔離分支接續進赤岩山徑。遊俠的游擊連射、狂劍的狂風三斬、秘法的汲魔彈和飛鏢的迴旋三鏢都單獨擊倒野豬，並以正常拾取取得山徑印記。四個分支的後半主線未驗。[遊俠](../../output/playwright/continuous-20261129/classes/archer-ranger/branch-combat.js.log) · [狂劍](../../output/playwright/continuous-20261129/classes/swordsman-berserker/branch-combat-confirm.js.log) · [秘法](../../output/playwright/continuous-20261129/classes/mage-arcanist/branch-combat.js.log) · [飛鏢](../../output/playwright/continuous-20261129/classes/rogue-thrower/branch-combat-retry.js.log)

## v1.0.0-beta.274・主線出發指引

- 劍衛與影刃都在古礦紅藥用盡後倒下，兩次皆確認能復活保留進度、補給後續打。q07 接取文字提示可裝備上一個委託送的鐵環甲並指出木葉商人。在 beta.273 的隔離存檔中，雪芽的 q09 領獎對話只預告航標支線。新版寫明領獎才開通霜松隘道，並指出下一個主線「冰甲蟹清障」和選接「風雪中的航標」。[舊版對話](../../output/playwright/continuous-20261129/quest-preparation/q09-before-dialogue.jpg)
- 前置任務測試 16 項和霜雪任務測試 3 項通過。發布前以 Node 24.22.1 執行完整測試，108 份測試檔、795 項通過，型別、內容、正式建置、Playroom tools 1.2.0 pack／validate 通過。以正式 ZIP 的跨來源 iframe 在 1280×720 確認古礦新文字及主要按鈕完整可見，並以 Enter 領取霜牙獎勵，確認主線和支線的接取按鈕，無頁面、console 或 HTTP 錯誤。[古礦提示](../../output/playwright/continuous-20261129/quest-preparation/q07-after-dialogue.jpg) · [霜牙交付](../../output/playwright/continuous-20261129/quest-preparation/q09-after-dialogue.jpg) · [下個主線](../../output/playwright/continuous-20261129/quest-preparation/q09-after-next.jpg)
- 版本提交 `ba4b7b8`。Actions `46314438031` 成功，GitHub 預覽發布的 `game.zip` 已上傳，大小 157,033,085 bytes。小視窗、較大字級、全螢幕、音效、正式 Playroom 帳號及雲端存檔未驗。下一項是影刃續走日井和終章，再查四位首領的預警、受擊及倒下後的路線。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.274) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46314438031)

## 四職業主線通關

- 影刃完成日井古道，近身擊敗日井守衛，領取並裝備日井誓刃後搭南方航路。由潮痕營站通過盤根石道，正常調律兩座回聲碑並擊退兩隻斷弦木偶。擊敗失序司鐘者，回潮痕營站領 q18，再回木葉鎮領 q19。手帳顯示「世界旅程已完成」，隔離存檔 q01–q19 全部已領取，無頁面、console 或 HTTP 錯誤。[日井勝利](../../output/playwright/continuous-20261129/classes/rogue/q14-rogue-victory.jpg) · [司鐘者勝利](../../output/playwright/continuous-20261129/classes/rogue/q18-rogue-victory.jpg) · [影刃終章](../../output/playwright/continuous-20261129/classes/rogue/q19-rogue-world-completion.jpg)
- 四個職業各有一份從標題到 q19 的正常通關。替代二轉的驗證止於技能切換與赤岩實戰，後半路線待驗。下一項用經遊戲驗證的低 HP 隔離樣本測試四位首領的預警、受擊、倒下、復活與正常重返路線。

## 首領預警與復活

- 已發布的 beta.274 封裝版，使用由遊戲 `prepareProfile` 驗證的 170 HP 隔離樣本。古礦守衛的實際傷害令 HP 依序降至 105、56，接著倒下。按返回木葉鎮後 HP／MP 回滿至 680／96，任務、金幣與背包一致，仍追蹤守衛的安息。從木葉鎮經四張前置地圖正常走回祭壇，到場剩 511 HP，守衛為 6,000／6,000。這次截到命中，預警起手畫面待補。其餘三個首領待驗。[受擊](../../output/playwright/continuous-20261129/boss-recovery/guardian-warning-21.jpg) · [倒下](../../output/playwright/continuous-20261129/boss-recovery/guardian-defeat.jpg) · [重返祭壇](../../output/playwright/continuous-20261129/boss-recovery/guardian-reentry.jpg)
- 司鐘者低掃的地面框、累進線及角色頭頂警示清楚可見。HP 170→104→53 後倒下，返回木葉鎮時 HP／MP 為 700／98，保留任務、金幣與背包。從城鎮正常搭航路過潮痕營站、盤根石道與回聲長廊，重返內殿時 HP 665，司鐘者為 8,000／8,000。第二階段預警與其餘兩位首領待查。[低掃預警](../../output/playwright/continuous-20261129/boss-recovery/keeper-warning-7.jpg) · [倒下](../../output/playwright/continuous-20261129/boss-recovery/keeper-defeat.jpg) · [重返內殿](../../output/playwright/continuous-20261129/boss-recovery/keeper-reentry.jpg)
- 補截古礦守衛舉拳、危險區及角色警示，角色 HP 170 時已看得到預警，隨後下降至 107。冰潮守望獸的低潮湧浪有地面框與頭頂警示，冰甲蟹名稱在框外。低 HP 樣本受擊後以 Tab、Enter 回木葉鎮，任務、金幣與背包均保留，HP／MP 510／135。經八張地圖回到洞窟時 HP 301，守望獸為 7,600／7,600。[古礦起手](../../output/playwright/continuous-20261129/boss-recovery/guardian-windup-warning-17.jpg) · [冰潮預警](../../output/playwright/continuous-20261129/boss-recovery/warden-warning-7.jpg) · [重返洞窟](../../output/playwright/continuous-20261129/boss-recovery/warden-reentry.jpg)
- 日井守衛的雙拳預警框、進度線與頭頂圖示都可辨認。低 HP 樣本以 Tab、Enter 復活至 700／98，任務、金幣與背包均保留。正常經十張地圖回到祭壇時 HP 363、守衛為 7,200／7,200。四個樣本均成功徒步回場，冰潮及日井的路程最長。司鐘者第二階段已有正常通關及受擊畫面，各階段所有預警招式尚未逐一取樣。下一項是三種視窗尺寸、較大字級、純鍵盤與自訂鍵位。[日井預警](../../output/playwright/continuous-20261129/boss-recovery/sentinel-warning-7.jpg) · [重返祭壇](../../output/playwright/continuous-20261129/boss-recovery/sentinel-reentry.jpg) · [司鐘者第二階段受擊](../../output/playwright/continuous-20261129/classes/swordsman/q18-swordsman-keeper-21.jpg)

## v1.0.0-beta.275・短視窗與鍵盤可讀性

- 1920×1080、960×540 與 640×360 均以 Tab、Enter 繼續冒險，再以方向鍵、互動鍵、Enter、M、Esc 完成接古礦任務、查看地圖與暫停。640×360 的較大字級用純鍵盤將互動鍵改成 F，舊 Space 不再開啟對話，提示同步顯示 F。舊版雖把按鈕捲入視窗，任務標題和接取說明卻被捲到上方。[舊版 640×360](../../output/playwright/continuous-20261129/viewport-keyboard/640x360-large-custom-copy-dialogue.jpg)
- 接取和領獎的主要動作改固定在對話底部，開啟時可同時看到所選任務說明。短視窗可用 Shift+Tab 進對話內容、PageDown 捲動，再用 Tab 回到主要動作。三種尺寸及 640×360 較大字級通過，雪芽領獎後焦點正常接到主線，支線仍可接取。直接相關 Vitest 16 項、型別、內容與候選建置通過。[較大字級](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/640x360-large-custom-copy-dialogue.jpg) · [雪芽領獎後](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/q09-after-next.jpg)
- 量測較大字級時，NPC 問候已是 18px，任務接取／進度／交付說明仍是 11px。讓任務說明也套用既有的 15px 閱讀樣式。候選建置確認 640×360 的古礦說明放大後完整可見，F 互動、鍵盤捲動、固定按鈕及雪芽領獎後的接取焦點仍通過。[放大後的古礦說明](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/640x360-large-custom-large-text-dialogue.jpg)
- 640×360 用 Tab 改鍵時，舊外框會被焦點捲動往上推 37px，關掉設定仍然偏移。改為限制外框捲動，面板內仍可捲動。重新綁定互動鍵、關設定與開對話時，外框全程維持 0px；F、Tab、PageDown、Enter 均通過。[外框原位](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/640x360-large-custom-anchored-dialogue.jpg)
- 640×360 較大字級下，展開的追蹤欄曾將血魔、面板頁籤與快捷列擠出畫面，快捷列底緣落到 549px。分開安排上下區塊，讓追蹤明細可捲動並保留「查看地點」與「查看任務」。接取古礦任務前後底部控制皆完整顯示，快捷列底緣 348px，追蹤快捷鍵皆在追蹤欄內，未和頁籤重疊。[原先畫面](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/640x360-large-custom-hud-before-world.jpg) · [修正後](../../output/playwright/continuous-20261129/viewport-keyboard-candidate/640x360-large-custom-visible-hud-world-active.jpg)
- 以 Node 24.22.1 完整測試 108 檔共 795 項，型別、內容、正式建置與 Playroom tools 1.2.0 pack／validate 都通過。正式 ZIP 的跨來源 iframe 複驗三種尺寸；640×360 確認較大字級、純鍵盤、F 互動、主要按鈕與 HUD，並複驗雪芽領獎後主線焦點及支線接取，無頁面、console 或 HTTP 錯誤。[驗證日誌](../../output/playwright/continuous-20261129/beta275-release/validation.log) · [正式版 HUD](../../output/playwright/continuous-20261129/beta275-release/640x360-large-custom-visible-hud-world-active.jpg) · [雪芽交付](../../output/playwright/continuous-20261129/beta275-release/q09-large-text-next.jpg)
- 版本提交 `c85daaa`，Actions `46392440065` 成功，GitHub prerelease 的 `game.zip` 已上傳，大小 157,033,524 bytes。全螢幕、音效、正式 Playroom 帳號及雲端存檔未驗。下一項是換圖、倒下與面板開啟時的本機存檔重載。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.275) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46392440065)

## 本機存檔重載

- 在 beta.275 延後嫩芽林道第一張背景圖的回應，於載入層出現時重新載入。繼續冒險回木葉鎮東端，保留任務、金幣、背包與裝備。重新正常進嫩芽林道後再次重載，從嫩芽林道西端恢復。[載入中](../../output/playwright/continuous-20261129/save-reload/in-transition-loading.jpg) · [回到原圖](../../output/playwright/continuous-20261129/save-reload/in-transition-restored-previous-map.jpg)
- 能力面板開著時加一點力量，重載保留力量 58、AP 94，正常回到木葉鎮。由日井守衛實際擊倒角色後重載，HP 0 與倒下畫面均恢復，可用 Tab、Enter 回木葉鎮並回滿至 HP／MP 700／98。保留任務、金幣、背包和裝備，讀回格式 9，無頁面或資源載入錯誤。正式 Playroom 雲端存檔待驗。下一項是效能與長時間遊玩。[面板仍開著](../../output/playwright/continuous-20261129/save-reload/while-panel-open-points.jpg) · [倒下重載](../../output/playwright/continuous-20261129/save-reload/while-defeated-restored-defeat.jpg)

## 幀率、載入與連續遊玩

- 在同一台 Windows 電腦的 1280×720 無頭 Chrome 量測 beta.275。木葉鎮與回聲長廊的正常移動、攻擊樣本約 71–72 FPS，p95 幀間隔 14.0ms。三段不重載、合計 10 分 16 秒的木葉鎮／嫩芽林道／菌傘深林遊玩共換圖 74 次，約 67.5–68.6 FPS，p95 15.5–15.6ms。沒有頁面或 HTTP 錯誤，JS heap 樣本在 27–44MB 間波動。此測試涵蓋一次短期遊玩樣本，未量測 GPU 記憶體、其他裝置或數小時工作階段。[長廊](../../output/playwright/continuous-20261129/performance/gallery.js.log) · [城鎮](../../output/playwright/continuous-20261129/performance/town.js.log) · [第一段](../../output/playwright/continuous-20261129/performance/loop-a.js.log) · [第二段](../../output/playwright/continuous-20261129/performance/loop-b.js.log) · [第三段](../../output/playwright/continuous-20261129/performance/loop-c.js.log)
- loopback 首次進嫩芽林道 189ms，連續換圖 35–157ms。從本機直接開啟到標題 329ms，繼續到城鎮 416ms。本機 iframe 的測試宿主未回覆 Playroom SDK，觸發固定的 8 秒等待，到標題共需 8.2–9.4 秒。未測正式 Playroom 的握手或外網載入時間。下一項是以自動案例驗證各任務目標指引。[獨立載入](../../output/playwright/continuous-20261129/performance/standalone-title.js.log)

## v1.0.0-beta.276・任務目標路線

- q07 從赤岩山徑接取時，當地野外魔像會讓路線停在赤岩。舊版在哨兵未完成和已完成兩種情況都未指向東側。路線、手帳與怪物標記現在優先使用同時有兩種目標的古礦入口；有明示抵達目標的休憩支線則優先指向日井盆地。正常擊倒仍按原有任務規則計算。三份相關測試檔共 18 項、型別及內容通過。無頭實玩從礦道守望者接取，打開古礦地形，正常由東側入礦，確認礦內魔像標記。[地形目標](../../output/playwright/continuous-20261129/objective-guidance/q07-mine-route.jpg) · [古礦魔像](../../output/playwright/continuous-20261129/objective-guidance/q07-mine-golem.jpg)
- q06 收齊印記而缺少武器時，四職業原先都沒有掉落來源及地點。現在追蹤、手帳、地圖和怪物標記會依既有職業掉落表指向赤岩的野豬，對話也會提到木葉商人。有武器後改回背包裝備提示。無頭實測盜賊的缺裝備樣本，在木葉商人買回精製鋼短刃，由背包捷徑裝備，任務變為可交付。另一份隔離樣本確認野豬標記。直接相關 Vitest 38 項、型別、內容與建置通過。[缺裝備](../../output/playwright/continuous-20261129/objective-guidance/q06-town-missing.jpg) · [野豬標記](../../output/playwright/continuous-20261129/objective-guidance/q06-ridge-source.jpg) · [可交付](../../output/playwright/continuous-20261129/objective-guidance/q06-town-ready.jpg)
- 新增四職業 × 22 任務的 88 個自動案例。逐一隔離未完成目標，檢查追蹤圖示、手帳地點、可達世界路線，以及對應的怪物、掉落、NPC 或抵達地圖。未用 88 份瀏覽器存檔逐一實玩。下一項是這一批的預覽版驗收，再檢查玩家可見用語。
- Node 24.22.1 完整測試 109 檔、891 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 複驗古礦地圖與標記、盜賊補買與裝備武器、赤岩野豬標記，以及日井支線正常入盆地。首次推送在自動核准階段遇到 5 小時用量上限，沒有執行。續作確認工作樹與遠端後推送版本提交 `7106290`，Actions `46437855427` 成功，預覽版 `game.zip` 大小 157,033,762 bytes，已上傳。音效、全螢幕、正式帳號與雲端未驗。下一項是玩家用語。[封裝驗證](../../output/playwright/continuous-20261129/beta276-release/validation.log) · [日井支線](../../output/playwright/continuous-20261129/beta276-release/q22-basin-route.jpg) · [預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.276) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46437855427)

## v1.0.0-beta.277・戰後與返程用語

- `fe48e02` 依未接取、可領獎和已領獎狀態調整冰潮守望獸與失序司鐘者勝利卡，戰鬥橫幅只描述首領倒下。`c885a27` 讓山徑封印指向背包的「裝備」按鈕。`8690321` 修正歸途手帳在潮痕營站顯示已到木葉鎮的矛盾，補上芷衡左側直航與木葉鎮回報位置。
- Node 24.22.1 完整測試 109 檔、894 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測未接任務即擊敗冰潮守望獸、已領獎後再擊敗司鐘者、盜賊接任務後從背包裝備精製鋼短刃、歸途手帳與直航回鎮交付，四個流程無頁面或 HTTP 錯誤。其餘勝利狀態有單元測試。音效、全螢幕、正式帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta277-release/validation.log) · [冰潮勝利](../../output/playwright/continuous-20261129/beta277-release/q11-warden-victory.jpg) · [誓鐘勝利](../../output/playwright/continuous-20261129/beta277-release/q18-mage-victory.jpg) · [背包指引](../../output/playwright/continuous-20261129/beta277-release/q06-seal-dialogue.jpg) · [歸途手帳](../../output/playwright/continuous-20261129/beta277-release/q19-camp-route.jpg)
- 版本提交 `90d01e2`，Actions `46441676267` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,033,852 bytes。下一項實玩三個支線，核對可完成目標的地點、梯路與回報。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.277) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46441676267)

## v1.0.0-beta.278・支線交付與日井路線

- `c23438c` 讓可領獎的任務優先顯示。舊版在琉砂處按 Enter 會先接受尚未接的日井主線。修正後可按 Enter 領支線獎勵，焦點才移到下一個可用的接取動作。`85da479` 讓日井支線說明甲蟲計數不依地圖與完成次序，已有的盆地抵達紀錄會計入。
- Node 24.22.1 完整測試 109 檔、895 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 用正常鍵擊退砂丘關道兩隻甲蟲、進日井盆地、返回琥珀砂岸並領取支線獎勵，無頁面或 HTTP 錯誤。另在 beta.277 完成霜松航標的接取、指定追蹤、爬梯、調查與領獎，以及失聲鈴片的三次擊退、拾取、扣除三片和領取 600 金幣。音效、全螢幕、正式帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta278-release/validation.log) · [領獎焦點](../../output/playwright/continuous-20261129/beta278-release/q22-initial-dialogue-focus.jpg) · [甲蟲先達標](../../output/playwright/continuous-20261129/beta278-release/q22-beetles-before-basin.jpg) · [航標平台](../../output/playwright/continuous-20261129/side-quests/q21-marker-on-platform.jpg) · [鈴片齊備](../../output/playwright/continuous-20261129/side-quests/q20-fragments-ready.jpg)
- 版本提交 `1077bcf`，Actions `46444356250` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,033,866 bytes。下一項查二轉多段技能受擊時的中斷回饋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.278) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46444356250)

## v1.0.0-beta.279・多段技能的戰鬥回饋

- `bce598d` 補上狂風三斬、二連射及其他多段技能取消剩餘攻擊時的快捷列提示。已結束的揮擊、已離弦的箭與原本的傷害判定照常。`984e105` 釐清游擊連射需要站穩並留出後退空間，後撤受擊會中斷剩餘射擊。
- Node 24.22.1 完整測試 109 檔、900 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測狂風三斬前搖結束約 116 毫秒後受擊，快捷列顯示「已中斷」。遊俠的技能面板顯示新文案，正常後撤消耗 18 MP。二連射與游擊連射的受擊和保留已飛行箭矢由自動測試驗證。音效、全螢幕、正式帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta279-release/validation.log) · [狂風三斬實戰](../../output/playwright/continuous-20261129/beta279-release/flurry-interrupted-after-windup.jpg) · [遊俠技能說明](../../output/playwright/continuous-20261129/beta279-release/ranger-volley-rules.jpg)
- 版本提交 `1381de2`，Actions `46447012262` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,033,983 bytes。下一項處理首領與玩家在貼身戰鬥時的角色遮擋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.279) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46447012262)

## v1.0.0-beta.280・貼身可見性與滿包指引

- `d247987` 讓首領場內的玩家與裝備在重疊時仍可見。`182f81a` 補上滿包領獎時的木葉商人地圖指引，`500f5a4` 讓「整理背包」與「查看木葉商人位置」同時完整可見。
- Node 24.22.1 完整測試 109 檔、900 項，型別、內容、建置與 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測古礦守衛貼身，也在 1280×720、640×360 驗過滿包按鈕、商人圖例高亮與 Esc 返回原地對話。另在冰潮、日井及誓鐘的候選建置取樣角色與攻擊預警。音效、全螢幕、正式帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta280-release/final-validation.log) · [貼身角色](../../output/playwright/continuous-20261129/beta280-release/guardian-with-player-visible.jpg) · [滿包操作](../../output/playwright/continuous-20261129/beta280-release/full-bag-merchant-action.jpg) · [窄視窗滿包操作](../../output/playwright/continuous-20261129/full-bag-narrow/full-bag-merchant-action.jpg)
- 版本提交 `ce17f2f`，Actions `46449961002` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,107 bytes。發布前週用量 99%。發布後另以 640×360 較大字級確認兩個滿包操作可見，Tab 移到商人地圖、Enter 開啟，Esc 返回原地對話。下一項為替代二轉的後段首領實戰。[較大字級滿包對話](../../output/playwright/continuous-20261129/full-bag-large/full-bag-merchant-action.jpg) · [預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.280) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46449961002)

## v1.0.0-beta.281・位移技能可用狀態

- `a2ca681` 讓後撤射擊與游擊連射在空中或後方無空間時顯示限制。`1a39702` 為閃現和影步突刺顯示前方無安全落點。快捷列沿用施放的判定，走離邊界或落地後會更新。
- Node 24.22.1 完整測試 109 檔、905 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測三種技能，禁止施放時保留 MP，回到可用位置後耗用 18、12、10 MP。遊俠另正常完成 q06–q09，狂劍曾倒下並保留古礦計數，復活、補給後正常回到古礦。音效、全螢幕、正式帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta281-release/validation.log) · [遊俠空中](../../output/playwright/continuous-20261129/beta281-release/retreat-while-airborne.jpg) · [法師邊界](../../output/playwright/continuous-20261129/beta281-release/mage-movement-at-edge.jpg) · [盜賊邊界](../../output/playwright/continuous-20261129/beta281-release/rogue-movement-at-edge.jpg)
- 版本提交 `3df6cca`，Actions `46455496636` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,478 bytes。下一項處理回聲長廊清障與調律並行時的爬梯提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.281) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46455496636)

## v1.0.0-beta.282・調查目標的梯路

- `f3f44bf` 讓回聲長廊的石碑梯路與木偶目標同時可見。`ca857e8` 補上霜松隘道東端梯子及登頂後往左的方向，到達航標後改提示直接調查。
- Node 24.22.1 完整測試 109 檔、906 項，型別、內容、建置與 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 先爬梯調律西碑，梯路由兩條減為一條，木偶目標仍可見。另按霜松航標新說明登頂調查並回雪芽領獎。遊俠完成 q11–q13 並到祭壇，狂劍完成 q07–q09。音效、全螢幕、正式帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta282-release/validation.log) · [兩座梯路](../../output/playwright/continuous-20261129/beta282-release/gallery-ladders-before-tuning.jpg) · [霜松梯路](../../output/playwright/continuous-20261129/beta282-release/q21-eastern-ladder-instructions.jpg)
- 版本提交 `c7f9591`，Actions `46457649394` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,475 bytes。下一項續玩替代二轉的後段首領並查通行提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.282) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46457649394)

## v1.0.0-beta.283・冰潮出口與日井清障

- `110ef3c` 讓冰潮勝利卡沿用東側出口的通行判定。`138d708` 在手帳列出砂丘關道與日井盆地，並為關道內可計數的甲蟲加上標記，前往盆地的路線維持可見。
- Node 24.22.1 完整測試 109 檔、909 項，型別、內容、建置和 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過 29 級重戰冰潮守望獸後的門檻提示，以及在關道打滿兩隻甲蟲、抵達盆地、回琥珀砂岸領獎。遊俠正常完成 q19。狂劍擊倒冰潮守望獸後被冰甲蟹擊倒，從木葉鎮復活時保留首領計數和 7,453 金幣，回雪芽領獎後抵達琥珀砂岸。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta283-release/validation.log) · [冰潮勝利卡](../../output/playwright/continuous-20261129/beta283-release/q11-warden-victory.jpg) · [日井地圖](../../output/playwright/continuous-20261129/beta283-release/q22-pass-markers-and-basin-route.jpg) · [狂劍復活與回報](../../output/playwright/continuous-20261129/berserker-long-run/q11-revive-and-return.js.log)
- 版本提交 `60b05f8`，Actions `46461168187` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,616 bytes。下一項為滿級戰鬥的 EXP 浮字與首領戰後拾取提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.283) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46461168187)

## v1.0.0-beta.284・戰鬥獎勵回饋

- `47c6ff4` 讓戰鬥浮字顯示實得 EXP，已達 30 級時省略。`0e1516f` 在首領戰後的戰利品提示補上物品與目前設定的拾取鍵。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置和 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過差 5 EXP 升滿級、滿級後擊倒，以及 640×360 下以自訂 X 鍵拾取冰殼後進入冰潮勝利卡。狂劍正常擊倒日井守衛，搭船到潮痕營站並領完 q15。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta284-release/validation.log) · [升到滿級](../../output/playwright/continuous-20261129/beta284-release/exp-combat-level-29.jpg) · [640×360 拾取提示](../../output/playwright/continuous-20261129/beta284-release/boss-loot-pickup-key-640.jpg)
- 版本提交 `02f7b81`，Actions `46463420489` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,747 bytes。下一項核對領獎時仍叫玩家回去找面前 NPC 的對話，並接續狂劍遺跡實玩。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.284) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46463420489)

## v1.0.0-beta.285・雪芽與琉砂的領獎指引

- `e54cf9f` 更清楚地交代霜雪群島三次領獎後的路。`656757d` 更新琉砂的交付說明，補上東側通道的 Lv.30 條件與南方航路所在高台。`cbe9f19` 把兩個整合測試的文案斷言更新為現行路線。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 從 q09 到 q14 共六份隔離存檔，均以 Space 開啟對話、Enter 領獎並驗到下一段指引。弓箭手看到日井誓弓。狂劍完成司鐘者與 q19，替代法師和投擲盜賊領完 q06。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta285-release/validation.log) · [雪芽領獎](../../output/playwright/continuous-20261129/beta285-release/frost-q10-ready-dialogue.jpg) · [日井古道通行提示](../../output/playwright/continuous-20261129/beta285-release/sands-q13-ready-dialogue.jpg) · [狂劍結局紀錄](../../output/playwright/continuous-20261129/berserker-long-run/q19-wrap-up.js.log)
- 版本提交 `4dc7617`，Actions `46510584102` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,754 bytes。下一項接續兩個替代分支在古礦以後的實玩與潮痕營站報到指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.285) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46510584102)

## v1.0.0-beta.286・潮痕報到與回聲路線

- `dd1266a` 換成依序搭航路、抵達、找芷衡報到的說明，營站補給領獎時交代盤根石道與木葉鎮的出口。`c6014cb` 在盤根清障領獎時指出通往回聲長廊的東側出口。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過正常爬梯、搭南方航路、領補給，以及回報三隻苔陶蟲後走到回聲長廊。替代法師與投擲盜賊均擊倒古礦守衛。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta286-release/validation.log) · [營站補給指引](../../output/playwright/continuous-20261129/beta286-release/q15-tide-ready.jpg) · [回聲長廊出口](../../output/playwright/continuous-20261129/beta286-release/q16-before-claim.jpg)
- 版本提交 `2558d72`，Actions `46512520370` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,752 bytes。下一項為首領房直返按鈕目的地與戰鬥期間的解鎖提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.286) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46512520370)

## v1.0.0-beta.287・直返與復活提示

- `7764b87` 讓首領房直返按鈕及地圖顯示實際目的地和解鎖條件。`198833d` 把復活地點寫在主要動作上，為生命和魔力預覽提供明確的輔助技術標籤。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過冰潮戰中直返鎖定、勝利後返回雪痕海岸，以及以 Tab、Enter 在晨光營地和木葉鎮復活。兩次復活的生命與魔力回滿，任務進度及金幣保留。替代法師也在實玩中保留冰潮擊敗計數，復活後成功領獎並收齊琥珀甲片。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta287-release/validation.log) · [戰中直返](../../output/playwright/continuous-20261129/beta287-release/frost-return-disabled-in-atlas.jpg) · [木葉鎮復活](../../output/playwright/continuous-20261129/beta287-release/revive-town.jpg)
- 版本提交 `c57a37b`，Actions `46515102152` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,757 bytes。下一項為鄰近掉落的金幣標籤重疊，並接續替代分支實玩。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.287) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46515102152)

## v1.0.0-beta.288・戰利品辨識

- `3d95e3f` 讓鄰近金幣的各筆金額可個別閱讀。`ad9acce` 在顯示首領戰利品拾取提示時省略重複的獲勝橫幅。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過營地兩疊各五金幣分行，拾取後 HUD 由 120 增為 130，也在 640×360 用自訂 X 鍵拾取冰殼並進入勝利卡。替代法師已領完 q17，投擲盜賊已領完 q13。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta288-release/validation.log) · [金幣標籤](../../output/playwright/continuous-20261129/beta288-release/camp-coins-before-pickup.jpg) · [小視窗戰利品](../../output/playwright/continuous-20261129/beta288-release/boss-loot-pickup-key-640.jpg)
- 版本提交 `31c3307`，Actions `46517513318` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,836 bytes。下一項接續回聲長廊與司鐘者領獎後的方向指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.288) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46517513318)

## v1.0.0-beta.289・內殿入口與歸途

- `3d2cf51` 讓行舟領獎時指出下一項內殿委託及長廊東側入口。`fb92e0e` 讓芷衡領獎時指出歸途任務和左側直航。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測長廊交付後出現內殿任務，以及領取司鐘者獎勵、接取歸途後搭船回木葉鎮。秘法已正常領完 q19。投擲盜賊的日井守衛戰耗盡大紅後倒下，保留進度與金幣，補給後已重新走到日井祭壇。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta289-release/validation.log) · [內殿入口](../../output/playwright/continuous-20261129/beta289-release/q17-ready-dialogue.jpg) · [芷衡直航指引](../../output/playwright/continuous-20261129/beta289-release/q18-ready-dialogue.jpg)
- 版本提交 `f9aa0d1`，Actions `46518926617` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,846 bytes。下一項核對純補給任務的獎勵顯示，並接續投擲盜賊日井戰。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.289) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46518926617)

## v1.0.0-beta.290・任務獎勵顯示

- `1cc086e` 省略純補給任務的零金幣列。`7e9b28f` 只在未領獎且角色低於保底等級時顯示升級保底。
- Node 24.22.1 完整測試 109 檔、910 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在手帳和對話驗過營站補給、司鐘者 1,600 金幣與守誓旅冠，以及守衛獎勵在 29 級顯示保底、30 級省略。投擲盜賊擊倒日井守衛，完成潮痕與長廊交付並抵達誓鐘內殿。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta290-release/validation.log) · [營站補給](../../output/playwright/continuous-20261129/beta290-release/tide-supplies-quest-reward.jpg) · [29 級守衛獎勵](../../output/playwright/continuous-20261129/beta290-release/guardian-reward-level-29.jpg)
- 版本提交 `5d8b7b6`，Actions `46610787093` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,855 bytes。下一項接續投擲盜賊終章與自訂鍵位驗收。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.290) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46610787093)

## v1.0.0-beta.291・鍵位取消與本機保存

- `0cb3eba` 說明 Esc 可取消這次鍵位變更，並顯示取消回饋。`7bad419` 在本機鍵位變更或重設時立即保存，避免快速重載遺失設定。
- Node 24.22.1 完整測試 109 檔、911 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 較大字級驗過第一次 Esc 取消、第二次 Esc 關閉設定、改用 D 移動及 F 對話，立即重載後兩鍵仍可用。此樣本在操作回饋後 14 毫秒內已觀測到鍵位寫入。投擲盜賊已擊敗司鐘者並領完 q19，四個替代二轉皆有通關紀錄。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta291-release/validation.log) · [取消鍵位](../../output/playwright/continuous-20261129/beta291-release/keyboard-capture-cancelled.jpg) · [重載後對話](../../output/playwright/continuous-20261129/beta291-release/keyboard-mapping-after-reload.jpg) · [投擲盜賊終章](../../output/playwright/continuous-20261129/thrower-long-run/q19-wrap-up.js.log)
- 版本提交 `05c2de7`，Actions `46613109851` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,876 bytes。下一項核對較短視窗的首領階段與預警。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.291) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46613109851)

## v1.0.0-beta.292・小視窗戰鬥介面

- `79a6307` 將短視窗的手帳按鈕和快捷列排在同一排，露出首領和地面預警。`241f480` 讓較大字級涵蓋首領名稱、生命值和階段。
- Node 24.22.1 完整測試 109 檔、911 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。隔離存檔在 640×360 以正常按鍵觀察司鐘者的重擊、橫掃與轉階段。正式 ZIP 驗過階段轉換、第二階段、切換字級及以 Enter／Esc 開關地圖。手帳按鈕位於畫面底部，第二階段與生命值由 11px 增為 14px。其他首領的所有招式、音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta292-release/validation.log) · [調整前](../../output/playwright/continuous-20261129/boss-phase-compact/second-phase-1.jpg) · [橫掃預警](../../output/playwright/continuous-20261129/boss-phase-layout-candidate/second-phase-3.jpg) · [正式 ZIP 的較大字級](../../output/playwright/continuous-20261129/beta292-release/boss-larger-text.jpg)
- 版本提交 `94a24b0`，Actions `46614939788` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,034,949 bytes。下一項延長連續遊玩並量測城鎮、嫩芽林道與菌傘深林換圖。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.292) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46614939788)

## v1.0.0-beta.293・任務素材出售及調律指引

- `60a04da` 在商店批量、商店單筆與背包的出售預覽列出會倒退的收集目標與剩餘數量。`f3c6c17` 在調律後改顯示下一座回聲碑、剩餘的斷弦木偶，或回報行舟的指引。
- Node 24.22.1 完整測試 109 檔、914 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過從八枚霜牙出售兩枚仍可交付、賣三枚後追蹤變成 5／6、批量顯示 0／6，以及背包預覽的 4／6。以鍵盤調律西、東回聲碑後，焦點到關閉按鈕，對話依序指往東碑和回報行舟。東碑先調律、木偶未完成，以及金幣上限造成部分商店交易失敗由測試覆蓋。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta293-release/validation.log) · [批量出售](../../output/playwright/continuous-20261129/beta293-release/quest-impact-bulk-sale.jpg) · [東碑回報](../../output/playwright/continuous-20261129/beta293-release/east-stele-return.jpg)
- 版本提交 `0623a08`，Actions `46618306860` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,561 bytes。下一項核對二轉技能的快捷列說明與施放提示，並收集較長的連續遊玩結果。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.293) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46618306860)

## v1.0.0-beta.294・連發與後撤技能說明

- `69952b8` 使用技能資料顯示連發次數與單發命中上限。`8aebf01` 讓後撤類技能指出按下的技能，以及需要站穩或在身後留空間。
- Node 24.22.1 完整測試 109 檔、914 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過二連射顯示兩發，游擊連射和迴旋三鏢顯示三發。游擊連射跳躍時顯示需站穩，MP 維持 119，落地施放耗用 18 MP。地面無後撤空間的提示由測試覆蓋。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta294-release/validation.log) · [游擊連射實測](../../output/playwright/continuous-20261129/beta294-release/ranger-airborne-feedback.jpg)
- 另以 beta.292 在同一個 1280×720 無頭 Chrome 頁面遊玩 24 分 47 秒，在木葉鎮、嫩芽林道與菌傘深林換圖 168 次。換圖中位數 85ms，p95 為 212ms，各段約 71.7–71.8 FPS，p95 幀間隔 14ms，無頁面或 HTTP 錯誤。部分時段與同機測試及建置重疊，且本機跨來源 iframe 沒有正式 Playroom 主機。未量測其他裝置、GPU 記憶體或數小時工作階段。[連續遊玩量測](../../output/playwright/continuous-20261129/performance-long-beta292/summary.json)
- 版本提交 `d4b5750`，Actions `46619628563` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,591 bytes。下一項補查日井守衛與冰潮守望獸後段攻擊預警。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.294) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46619628563)

## v1.0.0-beta.295・一轉指引

- `3e86703` 讓法師的三座訓練靶指向星蘅、魔杖彈及正確站位。`841e1ee` 說明劍士領獎即完成一轉。
- Node 24.22.1 完整測試 109 檔、915 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測法師和弓箭手的低位靶對話，以及劍士接取、領獎、成為 Lv.10 劍士並出現下一個委託。法師其餘兩座靶的對話由測試覆蓋。音效、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta295-release/validation.log) · [法師訓練靶](../../output/playwright/continuous-20261129/beta295-release/mage-low-target-dialogue.jpg) · [劍士一轉](../../output/playwright/continuous-20261129/beta295-release/swordsman-first-job.jpg)
- 另以 beta.294 在 640×360 看過冰潮守望獸的獠牙下砸與低潮湧浪，以及日井守衛在 3,600／7,200 HP 時的雙拳重擊。地面框與頭頂預警在樣本中可辨，測試沒有頁面錯誤。[獠牙下砸](../../output/playwright/continuous-20261129/warden-warnings-compact/warden-warning-1.jpg) · [低潮湧浪](../../output/playwright/continuous-20261129/warden-warnings-compact/warden-warning-7.jpg) · [日井半血](../../output/playwright/continuous-20261129/sentinel-warnings-compact/sentinel-low-health-2.jpg)
- 版本提交 `a91709f`，Actions `46642606597` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,706 bytes。下一項處理本機音量與靜音設定重載。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.295) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46642606597)

## v1.0.0-beta.296・音量與靜音保存

- `efbb3bb` 讓本機音量與靜音立即保存。`7fde84b` 釐清取消靜音後會套用目前音量。`34a0a0b` 用拾取金幣產生一般存檔，沿用跨分頁回歸測試覆蓋延遲存檔與返回角色列表。
- Node 24.22.1 完整測試 109 檔、919 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過總音量 75%、音效 0% 及靜音在快速重載後保留。無頭 Chrome 量得靜音時總增益 0，取消後恢復 0.75，音效滑桿仍為 0%。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta296-release/validation.log) · [重載保留靜音](../../output/playwright/continuous-20261129/beta296-release/audio-settings-after-reload.jpg)
- 版本提交 `45d273e`，Actions `46644404103` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,712 bytes。下一項處理改綁 Tab 後的純鍵盤設定路徑。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.296) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46644404103)

## v1.0.0-beta.297・純鍵盤設定路徑

- `6069550` 在暫停選單提供設定入口。`b52a09a` 讓開啟設定後的焦點直接進到面板。
- Node 24.22.1 完整測試 109 檔、919 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 以純鍵盤進設定，首次 Tab 到普通攻擊控制，改綁 Tab 開地圖，再用 Esc 暫停並開設定。恢復預設後，離開暫停即可以 M 開地圖。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta297-release/validation.log) · [開設定後首次 Tab](../../output/playwright/continuous-20261129/beta297-release/settings-first-keyboard-control.jpg) · [從暫停開設定](../../output/playwright/continuous-20261129/beta297-release/paused-settings-focused.jpg)
- 版本提交 `d1a37c6`，Actions `46646227879` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,788 bytes。下一項補上任務裝備的出售預覽提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.297) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46646227879)

## v1.0.0-beta.298・任務裝備出售與累計進度

- `644e83b` 讓出售預覽提示賣掉最後一件任務所需裝備的影響。`afd54e9` 將菌林調查的擊退條件說清楚是累計六隻。
- Node 24.22.1 完整測試 109 檔、921 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 實測出售最後一把精製鋼短刃前顯示山徑封印提示，出售後追蹤欄指向赤背野豬。再次驗過霜牙整批、單筆及多餘數量，並以 5／6 擊退、3／4 樣本驗證菌林調查對話。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta298-release/validation.log) · [短刃出售](../../output/playwright/continuous-20261129/beta298-release/quest-gear-before-sale.jpg) · [菌林調查進度](../../output/playwright/continuous-20261129/beta298-release/mushroom-partial-progress.jpg)
- 版本提交 `0a635fe`，Actions `46647851262` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,850 bytes。下一項補查古礦守衛第二階段的小視窗攻擊預警。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.298) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46647851262)
- beta.298 在 640×360 用正常攻擊把古礦守衛打至 2,981／6,000 HP，第二階段的重擊和衝擊波預警可辨。此時追蹤欄的守衛核心來源只露出上半行。下一項驗證追蹤欄的捲動及鍵盤可達性。[衝擊波](../../output/playwright/continuous-20261129/guardian-phase-compact/guardian-phase-two-0.jpg) · [重擊](../../output/playwright/continuous-20261129/guardian-phase-compact/guardian-phase-two-10.jpg)

## v1.0.0-beta.299・短視窗任務追蹤

- `e95bdc4` 將短視窗的掉落來源放到目標同一行。 `dddae9d` 為任務目標區加入鍵盤焦點、可讀名稱與焦點外框。 `c8c6271` 將較大字級下可捲動的區域從 13 px 增至 28 px。
- Node 24.22.1 完整測試 109 檔、921 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。從隔離存檔用正常按鍵前往守衛祭壇，正式 ZIP 在 640×360 驗過 Tab 焦點、一次 PageDown 可看到古礦守衛來源、較大字級下按 End 能看到完整來源及收合。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta299-release/validation.log) · [正常字級](../../output/playwright/continuous-20261129/beta299-release/tracker-keyboard-overflow.jpg) · [較大字級](../../output/playwright/continuous-20261129/beta299-release/tracker-large-text-focus.jpg)
- 版本提交 `5bd6c9c`，Actions `46699609390` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,921 bytes。下一項檢查同時進行主線與支線時，切換追蹤是否保留上一個任務的捲動位置。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.299) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46699609390)

## v1.0.0-beta.300・多目標與切換追蹤

- `7925035` 在切換追蹤任務或進入下一個任務階段時回到第一項。beta.299 曾讓上一個任務的捲動位置遮住新任務首項 14 px。 `e326176` 讓追蹤欄提供全部未完成目標，包括原先顯示為「另有 1 項」的斷弦木偶。
- Node 24.22.1 完整測試 109 檔、921 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 用隔離存檔在回聲長廊接取主線與支線，驗過指定支線和恢復自動追蹤都從第一項開始。640×360 可按 End 閱讀完整的斷弦木偶進度，960×540 可同時閱讀三項。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta300-release/validation.log) · [640×360](../../output/playwright/continuous-20261129/beta300-release/q17-third-objective-640.jpg) · [960×540](../../output/playwright/continuous-20261129/beta300-release/q17-third-objective-960.jpg)
- 版本提交 `24e17db`，Actions `46701335355` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,035,929 bytes。640×360 截圖另見右上追蹤欄遮到敵人名牌，下一項檢查遮擋範圍。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.300) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46701335355)

## v1.0.0-beta.301・小視窗敵人名牌

- `bc5e228` 讓普通敵人的名稱、血條和任務標記在有空間時避開右上 HUD，定位同時考慮其他名牌與受擊預警。 `27c9428` 以實際可見卡片的下緣計算遮擋範圍。
- Node 24.22.1 完整測試 109 檔、922 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 驗過追蹤欄展開、收合時的斷弦木偶名稱與血條。1280×720 驗過追蹤欄展開時，連刺靶和撤離訓練標的名稱仍可讀。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta301-release/validation.log) · [追蹤展開](../../output/playwright/continuous-20261129/beta301-release/enemy-label-tracker-expanded.jpg) · [追蹤收合](../../output/playwright/continuous-20261129/beta301-release/enemy-label-tracker-collapsed.jpg) · [訓練靶](../../output/playwright/continuous-20261129/beta301-release/town-training-names.jpg)
- 版本提交 `155e046`，Actions `46703033737` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,054 bytes。下一項處理東回聲碑等往右的任務指引被追蹤欄遮住的情況。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.301) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46703033737)

## v1.0.0-beta.302・左右指引與鎖定出口

- `7b18878` 讓右側指引避開追蹤欄。 `fe6c95f` 讓 640×360 較大字級下，鎖定出口旁的追蹤目標區從 0 px 增至約 28 px。 `02ac7f3` 讓左側指引避開返回城鎮的按鈕。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在回聲長廊兩端驗過東回聲碑和斷弦木偶的邊緣指引、較大字級下的一整行任務進度，以及用 Enter 開啟正確的通行任務。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta302-release/validation.log) · [右側指引](../../output/playwright/continuous-20261129/beta302-release/quest-edge-tracker-expanded.jpg) · [左側指引與鎖定出口](../../output/playwright/continuous-20261129/beta302-release/left-edge-locked-portal.jpg)
- 版本提交 `99761c2`，Actions `46705230787` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,290 bytes。下一項補驗較大字級與純鍵盤操作下的第一章完成卡。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.302) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46705230787)

## v1.0.0-beta.303・章節完成卡與獎勵對話

- `aea428d` 讓第一章完成卡的「繼續冒險」與「返回標題」在 640×360 較大字級下同時可見。 `0397890` 移除七段交付對話對經驗值的固定承諾，由獎勵明細依等級顯示。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過 Lv.30 的「守衛的安息」對話和滿級提示，在 640×360 以 Tab、Shift+Tab 和 Enter 操作章節完成卡並接續「北路的狼牙」。另用 beta.302 在同尺寸與字級實測古礦守衛勝利卡及復活卡，按鈕均完整可見。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta303-release/validation.log) · [滿級交付](../../output/playwright/continuous-20261129/beta303-release/capped-q08-dialogue-960.jpg) · [章節完成](../../output/playwright/continuous-20261129/beta303-release/chapter-completion-640-large.jpg) · [勝利卡](../../output/playwright/continuous-20261129/guardian-result-compact-audit/guardian-result-640-large.jpg) · [復活卡](../../output/playwright/continuous-20261129/respawn-compact-audit/respawn-640-large.jpg)
- 版本提交 `4644519`，Actions `46708247041` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,300 bytes。下一項核對標題摘要與角色欄的續玩地點和二轉名稱。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.303) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46708247041)

## v1.0.0-beta.304・標題入口與角色欄

- `6743c04` 讓標題摘要顯示二轉名稱，角色欄標示實際續玩地點。 `e2690c2` 將主要開始動作移到字級選項前並排顯示。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 驗過首次啟動、有存檔且較大字級時的入口，以及第一次 Tab 到「繼續冒險」。從角色欄用 Enter 選取弓箭手後實際抵達古礦入口。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta304-release/validation.log) · [標題入口](../../output/playwright/continuous-20261129/beta304-release/initial-roster-640.jpg) · [角色欄](../../output/playwright/continuous-20261129/beta304-release/guardian-resume-label.jpg)
- 版本提交 `622381b`，Actions `46709978481` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,256 bytes。另在 q07 已領獎勵的手帳頁重現舊交付文字，下一項調整歷史說明標示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.304) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46709978481) · [手帳現況](../../output/playwright/continuous-20261129/journal-history-baseline/claimed-q07-story.jpg)

## v1.0.0-beta.305・交付歷史與回報指引

- `8dc0682` 為已領任務的原始交付說明標示歷史時點。 `fb38f34` 簡化守衛核心的回報文字，保留地點、交付對象與章節獎勵。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 用 Enter 展開 q07 的舊交付說明，對照 q08 待回報頁面，並驗過礦道守望者對話、滿級獎勵與接續「北路的狼牙」。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta305-release/validation.log) · [已領任務手帳](../../output/playwright/continuous-20261129/beta305-release/claimed-q07-story.jpg) · [守衛回報](../../output/playwright/continuous-20261129/beta305-release/capped-q08-dialogue-960.jpg)
- 版本提交 `d7bd19e`，Actions `46755548495` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,288 bytes。下一項釐清獎勵等級與手帳接取、回報對象的簡短指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.305) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46755548495)

## v1.0.0-beta.306・獎勵等級與手帳指名

- `0101752` 寫明等級提升在領獎後生效。 `4ac43b2` 讓手帳在可接取時指名委託人，進行中及可交付時指名回報對象。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 用 Lv.29 與 Lv.30 的隔離存檔驗過手帳與對話明細，兩者可正常領獎，Lv.29 領獎後為 Lv.30。「讓誓鐘歇息」可接取時指向行舟，進行中和可交付時指向芷衡。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta306-release/validation.log) · [Lv.29 獎勵](../../output/playwright/continuous-20261129/beta306-release/guardian-reward-level-29.jpg) · [行舟接取](../../output/playwright/continuous-20261129/beta306-release/q18-available-contact.jpg) · [芷衡回報](../../output/playwright/continuous-20261129/beta306-release/q18-ready-contact.jpg)
- 版本提交 `4ae63e2`，Actions `46757121544` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,360 bytes。下一項比較短視窗幀率，並核對區域圖及遊戲介紹中的地名。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.306) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46757121544)

## v1.0.0-beta.307・地名一致性

- `fc238d9` 將遊戲介紹中的名稱統一為「霜雪群島」。 `e0ddc3a` 讓黃金沙海區域圖的替代文字採用遊戲地標「砂丘關道」與「日井盆地」。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 核對遊戲介紹的四區名稱，並在隔離無頭 Chrome 驗過黃金沙海區域圖及地標名稱。另以兩個隔離的 640×360 較大字級樣本，在回聲長廊各移動、攻擊約 26 秒。beta.300 與 beta.306 約為 67.1／67.0 FPS，p95 幀間隔 15.7／15.6 ms，兩次均無超過 50 ms 的幀間隔。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta307-release/validation.log) · [區域圖核對](../../output/playwright/continuous-20261129/beta307-release/verify-atlas.js.log) · [beta.300 幀率](../../output/playwright/continuous-20261129/compact-perf-beta300/verify-perf.js.log) · [beta.306 幀率](../../output/playwright/continuous-20261129/compact-perf-beta306/verify-perf.js.log)
- 版本提交 `a2adf3d`，Actions `46758712454` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,353 bytes。下一項核對首次進入冰潮洞窟的指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.307) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46758712454)

## v1.0.0-beta.308・首次前往木葉鎮與冰潮洞窟

- `8dbe0ef` 指出冰潮洞窟入口在霜松隘道東側。 `198eba1` 讓森芽在交付對話中指明領獎後通往木葉鎮的營地東側出口。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 Space、Enter 驗過森芽對話及領獎，以及雪芽處領完冰甲蟹任務、閱讀新路線並接取冰潮任務。這批以內容資料核對出口方向與條件。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta308-release/validation.log) · [營地東側出口](../../output/playwright/continuous-20261129/beta308-release/q01-east-exit.jpg) · [冰潮洞窟入口](../../output/playwright/continuous-20261129/beta308-release/q11-first-entry.jpg)
- 版本提交 `e39354b`，Actions `46760127474` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,359 bytes。下一項檢查近期改動的玩家文字是否仍有內部任務代號。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.308) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46760127474)

## v1.0.0-beta.309・讀檔復原與暫時遊玩

- 掃描 114 個正式 TypeScript 檔中的任務代號。帶代號的長字串均為內容驗證診斷，正常遊玩文字沒有命中。
- `28bbcc6` 讓讀取錯誤時的「重試讀取存檔」和「暫時遊玩」在 640×360 較大字級下完整可見。型別、內容、建置及 17 項相關測試通過。用隔離損毀副本確認 Tab 順序，重試後以及開始暫時遊玩並在晨光營地移動後，副本均逐字一致。另驗過未支援格式時「暫時遊玩」可見且為首個焦點。備份重開、正式 Playroom 雲端及新一批 ZIP 未驗。下一項查驗進入暫時遊玩後的狀態提示，並將修正納入下一批。[原情況](../../output/playwright/continuous-20261129/save-recovery-compact/save-recovery-640-large.jpg) · [讀取錯誤](../../output/playwright/continuous-20261129/save-recovery-compact-candidate/verify-recovery.js.log) · [版本不相容](../../output/playwright/continuous-20261129/save-recovery-compact-candidate/verify-incompatible.js.log) · [暫時遊玩](../../output/playwright/continuous-20261129/save-recovery-compact-candidate/verify-temporary.js.log)
- `bd10454` 在暫時遊玩時於地圖牌顯示「不存檔」。Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 於 640×360 較大字級覆驗損毀與不相容畫面，重試和暫時遊玩後原始副本逐字一致。另驗過暫時遊玩顯示標示、正常續玩隱藏標示。實體音訊輸出、全螢幕、備份重開、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta309-release/validation.log) · [暫時遊玩畫面](../../output/playwright/continuous-20261129/beta309-release/beta309-release-640-large.jpg)
- 版本提交 `6e0c0d2`，Actions `46814118029` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,439 bytes。下一項檢查短視窗的起步操作提示遮住任務追蹤欄的情況。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.309) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46814118029)

## v1.0.0-beta.310・短視窗的起步和互動回饋

- `05d57a0` 將短視窗的起步操作提示移到左側。 `58e1fbd` 讓一般互動回饋使用同一位置，首領登場時則顯示在首領血條下方。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 於 640×360 隔離無頭 Chrome 確認四組起步按鍵和 Space 方向提示均與追蹤欄、地圖牌零重疊，並以正常入口進守衛祭壇確認提示在首領血條下方。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta310-release/validation.log) · [起步操作](../../output/playwright/continuous-20261129/beta310-release/starter-and-tracker.jpg) · [互動方向](../../output/playwright/continuous-20261129/beta310-release/interaction-tip-at-spawn.jpg) · [守衛祭壇](../../output/playwright/continuous-20261129/beta310-release/guardian-ui-feedback.jpg)
- 版本提交 `b9b2625`，Actions `46815941787` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,497 bytes。下一項檢查短視窗中的多行互動提示和任務目標能否同時閱讀。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.310) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46815941787)

## v1.0.0-beta.311・短視窗的任務目標與控制項

- `0b0dfab` 讓任務目標在較大字級的多行互動提示旁保有可讀空間。 `9eb8078` 在較窄視窗把日誌按鈕排到快捷列旁，為右上方追蹤欄留出空間。木葉鎮高臺箭靶的目標區從 640×360 約 1 px 增至 35 px，600×360 則由 0 px 增至約 29 px。
- Node 24.22.1 完整測試 109 檔、924 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過爬到高臺、用 Tab 和 End 捲到遠臺箭靶，以及在 600×360 用 Enter 開啟任務日誌。640×360 回聲長廊的鎖定出口可讀到完整目標，按 Enter 可查看通行任務。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta311-release/validation.log) · [600×360 高臺箭靶](../../output/playwright/continuous-20261129/beta311-release/town-archer-narrow.jpg) · [640×360 鎖定出口](../../output/playwright/continuous-20261129/beta311-release/locked-portal-tracker.jpg)
- 版本提交 `10d6d8e`，Actions `46817621629` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,537 bytes。下一項處理高臺箭靶在攀爬時提前顯示攻擊指令的情況。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.311) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46817621629)

## v1.0.0-beta.312・木葉鎮試煉操作和回報

- `ecfc14b` 依實際可用的姿態顯示試煉攻擊鍵，攀爬時可繼續看說明。 `d79cb0b` 將回報位置寫入弓箭手、法師與盜賊的試煉任務及相關訓練靶對話。
- Node 24.22.1 完整測試 109 檔、926 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 驗過爬短梯途中用 Space 看說明、到頂後用 Ctrl 命中高臺箭靶，追蹤進度從 1／4 增至 2／4。用正常按鍵走到青翎、星蘅和夜嵐身邊核對對話。法師的攀爬提示另由測試覆蓋。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta312-release/validation.log) · [梯上提示](../../output/playwright/continuous-20261129/beta312-release/while-climbing.jpg) · [命中箭靶](../../output/playwright/continuous-20261129/beta312-release/archer-trial-hit.jpg) · [三處回報指引](../../output/playwright/continuous-20261129/beta312-release/verify-routes.js.log)
- 版本提交 `5d424a5`，Actions `46819117559` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,631 bytes。下一項核對琥珀砂岸回程出口與前往潮痕營站的梯口。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.312) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46819117559)

## v1.0.0-beta.313・琥珀砂岸兩條航路

- `2985897` 在梯下顯示通往潮痕營站的攀爬鍵，並保留地面出口的目的地。 `9dabd89` 讓航路名稱與箭頭避開返回木葉鎮按鈕。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級實測地面按 Space 返回雪痕海岸，回到砂岸後攀上短梯並前往潮痕營站。另以未領獎的存檔確認鎖定提示與回報對象，按 Space 後留在原地。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta313-release/validation.log) · [梯口與航路名稱](../../output/playwright/continuous-20261129/beta313-release/two-exits-under-ladder.jpg) · [鎖定航路](../../output/playwright/continuous-20261129/beta313-release/verify-locked.js.log)
- 版本提交 `496955c`，Actions `46820458841` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,036,989 bytes。下一項核對音量滑桿取得焦點時的 Esc 行為。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.313) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46820458841)

## v1.0.0-beta.314・鍵盤離開數值控制項

- `c6143ac` 讓 Esc 可從音量滑桿關閉設定。 `0a5e7ff` 讓購買與出售數量欄位遵循相同的面板關閉操作。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 以方向鍵將總音量由 80% 調至 75%，將小紅藥水購買數量與霜牙出售數量由 1 調至 2。三個控制項取得焦點時均以 Esc 關閉面板，金幣維持原額。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta314-release/validation.log) · [音量操作](../../output/playwright/continuous-20261129/beta314-release/verify-escape.js.log) · [買賣操作](../../output/playwright/continuous-20261129/beta314-release/verify-quantity.js.log)
- 版本提交 `cc31541`，Actions `46857842558` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,012 bytes。下一項核對建立角色的一轉等級說法與鍵盤流程。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.314) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46857842558)

## v1.0.0-beta.315・建立角色的一轉說明與職業選項

- `c1a0b13` 說明一轉領獎後至少升至 Lv.10。 `988b5cb` 讓職業按鈕使用文字作可讀名稱，保留原有職業圖示。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過可讀名稱、法師選取後焦點、確認與取消按鈕的位置，並輸入中文名稱後按 Enter 建立角色和進入營地。用 Chrome 無障礙樹核對名稱，未使用實體螢幕閱讀器。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta315-release/validation.log) · [建立角色畫面](../../output/playwright/continuous-20261129/beta315-release/create-screen.jpg) · [可讀名稱與輸入](../../output/playwright/continuous-20261129/beta315-release/verify-create.js.log)
- 版本提交 `4f5759b`，Actions `46859426543` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,047 bytes。下一項核對區域圖的怪物名稱及任務指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.315) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46859426543)

## v1.0.0-beta.316・霜雪群島與日井祭壇的地圖說明

- `a2a99d4` 讓雪痕海岸與霜松隘道的區域圖指出霜牙雪狼、冰甲蟹與洞窟方向。 `e1e38f5` 讓日井祭壇的描述採用「日井守衛」。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 以 Enter 選擇日井祭壇、雪痕海岸與霜松隘道，核對地圖說明與怪物清單。這批未重打首領。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta316-release/validation.log) · [霜松隘道區域圖](../../output/playwright/continuous-20261129/beta316-release/frost-atlas-copy.jpg) · [日井祭壇區域圖](../../output/playwright/continuous-20261129/beta316-release/sunwell-atlas-copy.jpg)
- 版本提交 `5329341`，Actions `46860576676` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,056 bytes。下一項核對查看相連區域與直接返程的操作說明及鍵盤焦點。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.316) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46860576676)

## v1.0.0-beta.317・區域情報與返程

- `57e4d76` 說明相連區域按鈕用於查看情報，返程按鈕可直接移動角色。 `c8af129` 讓查看相連區域後的焦點移到新標題。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 實測查看砂丘關道時角色仍在琥珀砂岸，焦點落在關道標題，Tab 可接續查看琥珀砂岸。按「返回木葉鎮」後實際抵達木葉鎮，直返入口停用。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta317-release/validation.log) · [地圖畫面](../../output/playwright/continuous-20261129/beta317-release/atlas-preview-and-return.jpg) · [鍵盤驗收](../../output/playwright/continuous-20261129/beta317-release/verify-travel.js.log)
- 版本提交 `a4c5310`，Actions `46861830173` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,141 bytes。下一項比較短視窗的幀率與載入時間。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.317) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46861830173)
- 640×360 較大字級下，同機同存檔及輸入的回聲長廊樣本各約 26 秒。beta.306／beta.317 分別為 52.8／53.4 FPS，p95 幀間隔 20.7／20.5 毫秒，載入地圖約 606／572 毫秒。[beta.306 樣本](../../output/playwright/continuous-20261129/late-perf-beta306/verify-perf.js.log) · [beta.317 樣本](../../output/playwright/continuous-20261129/late-perf-beta317/verify-perf.js.log)

## v1.0.0-beta.318・本機存檔匯入與升級畫面

- `be028be` 將升級與暫時遊玩的動作留在說明捲動區外。 `1457e12` 讓標題的匯入和略過選項完整可見。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過鍵盤略過與匯入、捲動升級說明、備份與格式 9 重載。隔離格式 8 原件及其備份逐字比對一致。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta318-release/validation.log) · [匯入畫面](../../output/playwright/continuous-20261129/beta318-release/legacy-import-640-large.jpg) · [升級畫面](../../output/playwright/continuous-20261129/beta318-release/save-upgrade-640-large.jpg)
- 版本提交 `c51b909`，Actions `46863829612` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,250 bytes。下一項查驗多分頁存檔衝突和鍵盤復原。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.318) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46863829612)

## v1.0.0-beta.319・換圖重試與圖鑑出口指引

- `0c5c279` 讓換圖失敗提示交代目的地、進度保留及重試方式。`7ef9f9f` 讓圖鑑在任務已可回報時顯示領獎對象。
- Node 24.22.1 完整測試 109 檔、928 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級攔截嫩芽林道素材，失敗後存檔逐字一致，重試抵達後寫入目的地。琥珀砂岸的圖鑑出口及追蹤欄均指名琉砂。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta319-release/validation.log) · [換圖失敗](../../output/playwright/continuous-20261129/beta319-release/failed-exit-640-large.jpg) · [圖鑑出口](../../output/playwright/continuous-20261129/beta319-release/atlas-gate-ready.jpg)
- beta.318 的兩分頁測試保住了較新的本機存檔，舊分頁可用鍵盤重載。此流程依序寫入，未測兩分頁同時寫入。另驗過啟動素材請求失敗後，展開技術資訊仍可用鍵盤重新載入。[分頁衝突](../../output/playwright/continuous-20261129/two-tabs-640-current/verify-tabs.js.log) · [啟動復原](../../output/playwright/continuous-20261129/boot-error-footer-baseline/verify-boot.js.log)
- 版本提交 `172d34b`，Actions `46913606404` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,370 bytes。下一項實測首領戰中開啟面板時的預警與鍵盤操作。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.319) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46913606404)

## v1.0.0-beta.320・背包可讀性與鍵盤操作

- `9094edd` 放大較大字級下的戰鬥預警，補上關閉面板後躲避的指引。`4182b48` 讓短視窗的五種分類同列，首排道具完整可見。`81aed28` 讓背包開啟時取得焦點，關閉後回到遊戲。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過冰潮守望獸預警與 Esc 回場、五個分類與第一排八格道具可見、Tab 和方向鍵選取，以及預設 I 和自訂 B 關閉。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta320-release/validation.log) · [戰鬥預警](../../output/playwright/continuous-20261129/beta320-release/warden-inventory-warning-640-large.jpg) · [第一排道具](../../output/playwright/continuous-20261129/beta320-release/inventory-first-row-640-large.jpg) · [自訂快捷鍵](../../output/playwright/continuous-20261129/beta320-release/verify-custom.js.log)
- 版本提交 `11be24b`，Actions `46916404987` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,517 bytes。下一項改善本機儲存空間不足時的玩家指引和重試介面。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.320) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46916404987)

## v1.0.0-beta.321・本機保存失敗與重試

- `6cad4b3` 讓儲存空間不足時的訊息說明進度尚未保存與重試方式。`10b61c7` 把提示與重試動作放進開啟中的面板，重試後把焦點移回面板。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級隔離模擬儲存空間不足，保存失敗前後的原檔逐字一致，重試後寫入格式 9 與新的靜音狀態。提示及按鈕完整可見，按 Enter 後焦點回到設定關閉按鈕。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta321-release/validation.log) · [面板中的保存重試](../../output/playwright/continuous-20261129/beta321-release/save-retry-640-large.jpg) · [鍵盤驗收](../../output/playwright/continuous-20261129/beta321-release/verify-retry.js.log)
- 版本提交 `761de33`，Actions `46918431712` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,807 bytes。換圖後若本機保存失敗，重試能寫入新地點，按鈕在短視窗會蓋到任務追蹤欄，列入下一輪。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.321) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46918431712) · [場景遮擋](../../output/playwright/continuous-20261129/field-save-full-baseline/save-retry-640-large.jpg)

## v1.0.0-beta.322・野外保存重試

- `86a6dd6` 將野外保存失敗的原因與重試動作排在同一區，短視窗留出任務追蹤欄。`43e1860` 讓野外保存失敗後的第一個 Tab 到達重試動作，成功後回到遊戲。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級，按 Space 從木葉鎮前往嫩芽林道，並模擬本機儲存空間不足。原檔逐字一致，提示與追蹤欄無重疊。Tab、Enter 重試後成功保存 `forest-edge`。這批未在首領房模擬保存失敗，實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta322-release/validation.log) · [野外重試](../../output/playwright/continuous-20261129/beta322-release/save-retry-640-large.jpg) · [鍵盤驗收](../../output/playwright/continuous-20261129/beta322-release/verify-retry.js.log)
- 版本提交 `8191287`，Actions `46920151265` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,973 bytes。下一項改善快捷鍵開啟手帳與地圖後的 Tab 順序。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.322) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46920151265)

## v1.0.0-beta.323・面板按鍵順序與焦點

- `fa70462` 讓快捷鍵開啟的面板在背景操作前接收 Tab。`2e48ab1` 在靜音切換後保留焦點。`c0be62d` 讓面板內的按鈕操作若保存失敗，焦點移至重試按鈕。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過 J／M 與 Esc、Tab 進入手帳和地圖、連續 Enter 切換靜音與設定保存失敗後直接重試。實體音訊輸出、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta323-final-release/validation.log) · [手帳鍵盤焦點](../../output/playwright/continuous-20261129/beta323-final-release/quests-after-first-tab.jpg) · [靜音焦點](../../output/playwright/continuous-20261129/beta323-final-release/settings-mute-focus-640-large.jpg) · [直接重試](../../output/playwright/continuous-20261129/beta323-final-release/verify-retry.js.log)
- 版本提交 `d3038a8`，Actions `46922272936` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,037,991 bytes。共享倉庫可存入並取回黏液，保存後卻把捲動歸零並移到改名欄，列入下一輪。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.323) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46922272936) · [倉庫原況](../../output/playwright/continuous-20261129/warehouse-keyboard-baseline/verify-warehouse.js.log)

## v1.0.0-beta.324・共享倉庫鍵盤操作與保存

- `c1b7c2a` 把保存失敗和重試放進標題卡並將焦點移到重試。`b70f849` 保留轉移後的捲動和焦點，來源物品移完後回到該角色的管理標題。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過連續存入兩次黏液並整組取回。模擬存入後本機寫入失敗，舊存檔逐字一致，按 Enter 後存檔內背包 4、倉庫 1。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta324-release/validation.log) · [連續轉移](../../output/playwright/continuous-20261129/beta324-release/verify-warehouse.js.log) · [標題重試](../../output/playwright/continuous-20261129/beta324-release/warehouse-save-failure-640-large.jpg)
- 版本提交 `41c2f25`，Actions `46923874356` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,038,284 bytes。滿倉基準確認原檔保留，失敗原因在捲動區外且被標題卡遮住。下一項讓失敗原因與操作的物品同時可見。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.324) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46923874356) · [滿倉原況](../../output/playwright/continuous-20261129/warehouse-capacity-640/verify-full.js.log)

## v1.0.0-beta.325・倉庫容量提示與鍵盤跳轉

- `3ab60fc` 將轉移失敗原因放到操作的物品旁。`8a6ad32` 加入跳轉至目的地的按鈕，讓玩家可就近存入或取回物品以騰出空位。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級實測兩個方向。滿倉的取回動作由原先 21 次 Tab 改為兩次 Tab 再按 Enter。滿背包則以一次 Tab、Enter 到存入。兩次拒絕都保留舊檔，騰出空位後已保存。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta325-release/validation.log) · [滿倉](../../output/playwright/continuous-20261129/beta325-release/verify-full.js.log) · [滿背包](../../output/playwright/continuous-20261129/beta325-release/verify-full-bag.js.log)
- 版本提交 `447e037`，Actions `46961557173` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,038,580 bytes。下一項取樣遠古遺跡換圖與重返首領房的載入和幀率。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.325) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46961557173)

## v1.0.0-beta.326・首領戰提示與徒步退路

- `7e9b2b7` 把首領戰的提示移至血條下方。`3f0f8dc` 在直返鎖定時，也寫出可用的徒步退路。
- Node 24.22.1 完整測試 109 檔、929 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 960×540、640×360 較大字級驗過魔力不足提示避開任務追蹤欄，並在誓鐘內殿對照圖鑑與直返按鈕的說明，按 Space 徒步返回回聲長廊。其餘首領未在此版本逐一試退。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta326-release/validation.log) · [魔力提示](../../output/playwright/continuous-20261129/beta326-release/boss-mana-feedback-960-large.jpg) · [圖鑑退路](../../output/playwright/continuous-20261129/beta326-release/boss-retreat-atlas-960-large.jpg)
- beta.325 在 960×540 以同一隔離存檔往返回聲長廊與誓鐘內殿 24 次，約 72 秒。換圖中位數 60 毫秒、p95 97 毫秒，三段 52.4–52.9 FPS，無頁面錯誤。樣本未深入首領戰，也未用於判定長時間記憶體趨勢。[效能樣本](../../output/playwright/continuous-20261129/sanctum-soak-beta325/verify-soak.js.log)
- 版本提交 `7f1da6a`，Actions `46964234580` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,038,767 bytes。下一項確認 640×360 首領房入口附近的角色資訊遮擋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.326) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46964234580)

## v1.0.0-beta.327・短視窗首領房視野

- `12b46d6` 將短視窗首領房的角色資訊移到左上。`9f6014a` 讓出口標示避開左側資訊與按鈕。`22cdc9a` 讓防禦加成徽章完整顯示在肖像旁。
- Node 24.22.1 完整測試 109 檔、930 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在誓鐘內殿以 640×360 較大字級檢查角色全身、HP／MP、出口名稱、肖像開啟能力面板、徒步退回回聲長廊，以及施放堅韌守護後的 +3 防禦。960×540 的資訊卡仍在下方。其餘首領未在此版本逐一驗畫面，實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta327-release/validation.log) · [角色和退路](../../output/playwright/continuous-20261129/beta327-release/boss-profile-top-640-large.jpg) · [防禦加成](../../output/playwright/continuous-20261129/beta327-release/boss-guard-chip-640-large.jpg)
- 版本提交 `5aae690`，Actions `46966633724` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,102 bytes。另已重現復活地點素材載入失敗時，倒下畫面遮住錯誤提示。原存檔逐字一致，恢復素材後可重試復活至 700 HP。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.327) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46966633724) · [復活故障基準](../../output/playwright/continuous-20261129/respawn-map-failure-baseline/verify-respawn.js.log)

## v1.0.0-beta.328・復活與重打載入重試

- `86730a6` 在倒下及首領結果畫面內顯示載入失敗的目的地與重試說明。`1664845` 將焦點移到相應的重試動作。
- Node 24.22.1 完整測試 109 檔、932 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級阻擋木葉鎮素材，舊檔逐字相同，提示完整可讀。恢復素材後只按 Enter 即抵達木葉鎮，保存格式 9 和 700 HP。首領結果畫面保留由自動測試驗證，未在瀏覽器強制清除同一首領房的快取。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta328-release/validation.log) · [復活重試](../../output/playwright/continuous-20261129/beta328-release/respawn-failure-640-large.jpg) · [鍵盤驗收](../../output/playwright/continuous-20261129/beta328-release/verify-respawn.js.log)
- 版本提交 `312e483`，Actions `46968022463` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,282 bytes。下一項核對繼續冒險後第一張地圖載入失敗時的存檔狀態、地名和重試焦點。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.328) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/46968022463)

## v1.0.0-beta.329・繼續冒險的地圖載入重試

- `0d6e696` 讓失敗畫面指出未載入的地名。`e27288a` 把焦點移到重試地圖載入。
- Node 24.22.1 完整測試 109 檔、932 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級阻擋回聲長廊素材，失敗畫面有地名，技術細節預設收合。隔離格式 9 存檔只更新時間戳，角色、設定及進度欄位相同。恢復素材後按 Enter 進入回聲長廊。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta329-release/validation.log) · [載入重試](../../output/playwright/continuous-20261129/beta329-release/resume-map-failure-640-large.jpg) · [鍵盤驗收](../../output/playwright/continuous-20261129/beta329-release/verify-resume.js.log)
- 版本提交 `ccbcba5`，Actions `47011055459` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,300 bytes。下一項查驗只更新時間戳時是否會造成分頁衝突。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.329) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47011055459)

## v1.0.0-beta.330・跨分頁保存與重載

- `a300c18` 在進度相同時避免重寫格式 9 存檔。`cffe8a8` 在真的發生分頁衝突時聚焦重載按鈕。
- Node 24.22.1 完整測試 109 檔、933 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級驗過同一隔離存檔的兩頁。第二頁只繼續冒險時原檔逐字一致，第一頁保存至音量 75%。第二頁真的靜音後，舊分頁寫入被擋，按 Enter 重載保留靜音和 80% 音量。這兩組驗收依序發出寫入，接近同時的樣本尚待釐清。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta330-release/validation.log) · [無變動續玩](../../output/playwright/continuous-20261129/beta330-release/verify-unchanged-resume.js.log) · [真實衝突](../../output/playwright/continuous-20261129/beta330-release/verify-tabs.js.log)
- 版本提交 `6c7d952`，Actions `47012850784` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,358 bytes。下一項在隔離環境核對接近同時發生的兩次保存。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.330) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47012850784)

## v1.0.0-beta.331・同時保存與舊版匯入

- beta.330 隔離 Chrome 實測兩頁同一毫秒各自寫入，其中一頁的設定被覆蓋，兩頁都沒有衝突提示。[基準寫入紀錄](../../output/playwright/continuous-20261129/two-tabs-checkpoint-traces/verify-concurrent.js.log)
- `3948fce` 讓本機進度查驗、寫入與重試共用每個本機存檔的 Web Lock。`35d6df0` 讓舊版匯入等候同一把鎖並重新查驗目的地。
- Node 24.22.1 完整測試 109 檔、936 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在跨來源 iframe 的隔離 Chrome 驗證兩頁相隔 2 毫秒送出設定，只寫入音量 75%，另一頁顯示重載提示。首次建角與匯入同時送出時保留新建角色及逐字相同的舊版原件。備份清除和格式升級未做同時操作實測，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta331-release/validation.log) · [同時保存紀錄](../../output/playwright/continuous-20261129/beta331-release/verify-concurrent.js.log) · [分頁提示](../../output/playwright/continuous-20261129/beta331-release/checkpoint-conflict.png) · [建角與匯入](../../output/playwright/continuous-20261129/beta331-release/legacy-import-kept-new-progress.png)
- 版本提交 `482e70c`，Actions `47015448709` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,526 bytes。下一項核對暫時讀不到存檔時顯示的重試和備份選項。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.331) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47015448709)

## v1.0.0-beta.332・本機存檔讀取與備份確認

- `7e4b8ce` 只在讀到實際損毀的本機存檔時提供備份。 `2338bfc` 第一次確認後保留鍵盤焦點，過濾長按 Enter 的重複觸發。[讀取失敗基準](../../output/playwright/continuous-20261129/save-recovery-read-error-baseline/verify-read-failure.js.log) · [確認焦點基準](../../output/playwright/continuous-20261129/save-recovery-read-error/verify-read-failure.js.log)
- Node 24.22.1 完整測試 109 檔、937 項，型別、內容、建置與 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級由暫時讀取失敗重試，確認損毀後才出現備份。按住 Enter 只進入確認，原始資料與備份鍵都沒有變化。放開再按後備份逐字一致，可回到建角。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta332-release/validation.log) · [流程紀錄](../../output/playwright/continuous-20261129/beta332-release/verify-read-failure.js.log) · [讀取失敗](../../output/playwright/continuous-20261129/beta332-release/temporary-read-failure.png) · [鍵盤確認](../../output/playwright/continuous-20261129/beta332-release/focused-backup-confirmation.png)
- 版本提交 `a9eb31c`，Actions `47017371234` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,649 bytes。下一項處理雲端開場讀取失敗的提示與登入到期後的重試選項。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.332) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47017371234) · [隔離 SDK 基準](../../output/playwright/continuous-20261129/cloud-load-recovery-baseline/verify-cloud-recovery.js.log)

## v1.0.0-beta.333・開場雲端存檔恢復

- `a6afcf4` 保留標題畫面的 Playroom 連線失敗與雲端讀取失敗提示。`489c385` 登入到期時顯示重新載入與暫時遊玩選項，重新載入會再建立 SDK 連線。
- Node 24.22.1 完整測試 109 檔、938 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以跨來源 iframe 的模擬 SDK 回覆驗證連線失敗及雲端讀取失敗，按 Enter 重試後讀回木葉鎮的原角色。模擬登入到期後，按 Enter 重新載入觸發第二次 SDK 載入並讀回原角色，本機測試資料逐字一致。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta333-release/validation.log) · [雲端讀取流程](../../output/playwright/continuous-20261129/beta333-release/verify-cloud-recovery.js.log) · [登入到期畫面](../../output/playwright/continuous-20261129/beta333-release/auth-expired-recovery.png)
- 版本提交 `b9da625`，Actions `47018836471` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,764 bytes。冒險途中模擬雲端保存收到登入失效時，已重現畫面只顯示 SDK 錯誤碼。下一項改善地圖和面板的保存提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.333) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47018836471) · [冒險中保存失敗基準](../../output/playwright/continuous-20261129/cloud-auth-in-world-baseline/verify-world-auth.js.log)

## v1.0.0-beta.334・冒險途中雲端保存中斷

- `50edf36` 在地圖與面板顯示 Playroom 登入到期及分頁暫留進度。`79a38b3` 在返回標題前說明無法保存，暫停畫面停用該操作，保留繼續冒險。
- Node 24.22.1 完整測試 109 檔、940 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 較大字級用模擬 SDK 回覆重現 401，確認地名旁、設定與暫停畫面提醒完整。返回標題顯示停用，按 Enter 繼續冒險後提示仍在。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta334-release/validation.log) · [流程紀錄](../../output/playwright/continuous-20261129/beta334-release/verify-world-auth.js.log) · [設定內提醒](../../output/playwright/continuous-20261129/beta334-release/settings-cloud-save-paused.png) · [暫停畫面](../../output/playwright/continuous-20261129/beta334-release/pause-cloud-save-paused.png)
- 版本提交 `e7df4bc`，Actions `47020004759` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,039,925 bytes。下一項處理木葉鎮訓練靶名稱在 640×360 大字級時被推到同一行並重疊。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.334) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47020004759) · [名稱重疊基準](../../output/playwright/continuous-20261129/town-training-compact-baseline/town-training-compact-spawn.png)
## v1.0.0-beta.335・短視窗的訓練靶與出口名稱

- `0f6f4d0` 錯開被移到追蹤欄下方的訓練靶名稱。`b5ac152` 讓出口名稱和鎖定或任務圖示一起避開右上追蹤欄。
- Node 24.22.1 完整測試 109 檔、942 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級在木葉鎮檢視近身靶、連刺靶、高低箭靶及撤離訓練標名稱。潮痕營站與嫩芽林道出口名稱重新可見，林道仍提示須完成訓練任務。其他尺寸和地圖未逐一複驗，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta335-release/validation.log) · [訓練靶畫面](../../output/playwright/continuous-20261129/beta335-release/beta335-release-spawn.png) · [出口與鎖定提示](../../output/playwright/continuous-20261129/beta335-release/beta335-release-exit-spawn.png)
- 版本提交 `0e123af`，Actions `47061301321` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,061 bytes。下一項核對備份損毀存檔期間跨分頁更換原檔的行為。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.335) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47061301321)

## v1.0.0-beta.336・本機存檔跨分頁備份與升級

- `0adc6f0` 讓損毀備份等候本機寫入鎖並在移除原檔前比對，等候期間若新角色已寫入，玩家可重讀。`ed445ff` 讓兩頁確認升級共用本機寫入鎖，另一頁可按 Enter 重載已寫入的進度。
- Node 24.22.1 完整測試 109 檔、945 項，型別、內容、建置與 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以隔離 Chrome 驗證新角色逐字保留、一般備份原件逐字相同、同時確認升級只保留第一頁寫入的格式 9，第二頁按 Enter 重讀。未用其他瀏覽器驗證跨分頁存檔。實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta336-release/validation.log) · [備份競爭](../../output/playwright/continuous-20261129/beta336-release/verify-backup-race.js.log) · [升級競爭](../../output/playwright/continuous-20261129/beta336-release/verify-upgrade-race.js.log)
- 版本提交 `683cde8`，Actions `47064822038` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,193 bytes。下一項稽核低血量角色前往雪痕海岸的提示。固定步進以初始裝備、未分配 AP 測四職業，滿生命均能通過，四成生命起步的法師、盜賊和神射倒在祭壇，三者最後一擊皆來自古礦守衛重擊。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.336) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47064822038) · [八組受擊紀錄](../../output/playwright/continuous-20261129/guardian-weak-passage/check-summary.jsonl)

## v1.0.0-beta.337・守衛祭壇過境提醒

- `782ace0` 在第一章完成卡交代古礦守衛會重生、補血與東側航路。`49dccf9` 在領獎後低生命接近祭壇入口時顯示補血提示。固定步進測試滿生命的四職業皆通過。正式 beta.336 的隔離弱裝法師以 161 HP 起步，41 HP 入祭壇後倒下。[原始受擊紀錄](../../output/playwright/continuous-20261129/guardian-weak-passage/check-summary.jsonl) · [瀕死基準](../../output/playwright/continuous-20261129/guardian-weak-browser/verify-weak-mage.js.log)
- Node 24.22.1 完整測試 109 檔、946 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級驗證第一章兩個按鈕無裁切、可用 Tab 切換。法師看見入口提示，以藥水從 42 回復至 122 HP，提醒消失，正常進門，以 44 HP 到雪痕海岸。其他三職業的低生命實玩未重跑，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta337-release/validation.log) · [第一章畫面](../../output/playwright/continuous-20261129/beta337-release/chapter-completion-640-large.jpg) · [入口提示](../../output/playwright/continuous-20261129/beta337-release/low-hp-before-altar.png) · [抵達紀錄](../../output/playwright/continuous-20261129/beta337-release/verify-weak-mage.js.log)
- 版本提交 `2a912b0`，Actions `47110225831` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,325 bytes。下一項校正世界總覽中潮痕營站單向返城的通行指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.337) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47110225831) · [世界總覽基準](../../output/playwright/continuous-20261129/atlas-one-way-baseline/verify-atlas-way.js.log)

## v1.0.0-beta.338・潮痕營站的單向與雙向航路

- `7255950` 依兩個方向的實際通行狀態畫世界總覽。原版從營站能搭船回城，世界圖卻把該線畫成鎖定。`bd56955` 在離開營站的提示旁說明回程須先領獎。[單向航路基準](../../output/playwright/continuous-20261129/atlas-one-way-baseline/verify-atlas-way.js.log)
- Node 24.22.1 完整測試 109 檔、948 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 世界圖檢查箭頭朝木葉鎮且能實際搭船，在 640×360 大字級檢查領獎前提示完整可讀。向芷衡領獎後提示消失，往返兩次換圖成功。其他單向線未逐一實玩，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta338-release/validation.log) · [世界圖](../../output/playwright/continuous-20261129/beta338-release/world-atlas-return-one-way.png) · [返城提示](../../output/playwright/continuous-20261129/beta338-release/outpost-round-trip-before-claim.png) · [往返紀錄](../../output/playwright/continuous-20261129/beta338-release/verify-outpost-gate.js.log)
- 版本提交 `d6bc97d`，Actions `47112940450` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,579 bytes。下一項改善本機儲存不可用及雲端未確認保存的回饋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.338) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47112940450) · [儲存不可用基準](../../output/playwright/continuous-20261129/save-unavailable-baseline/verify-unavailable.js.log)

## v1.0.0-beta.339・存檔不可用與保存確認

- `143023c` 在本機儲存不可用時，於標題畫面顯示重載和暫時遊玩的選擇。`2c0e762` 在雲端未確認保存時，於地圖資訊、設定和暫停畫面提醒玩家保留該分頁。可繼續遊玩，返回標題的按鈕依既有規則受限。
- Node 24.22.1 完整測試 109 檔、950 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以隔離 Chrome 驗證暫時遊玩未生成存檔、恢復權限後重載成功，並以模擬 SDK 確認未收到雲端保存確認時，本機原件逐字保留且能繼續遊戲。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta339-release/validation.log) · [本機畫面](../../output/playwright/continuous-20261129/beta339-release/local-storage-recovery-title.png) · [雲端提示](../../output/playwright/continuous-20261129/beta339-release/unconfirmed-cloud-save-settings.png) · [暫停畫面](../../output/playwright/continuous-20261129/beta339-release/unconfirmed-cloud-save-pause.png)
- 版本提交 `32f2ccb`，Actions `47115245034` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,728 bytes。下一項調整潮痕營站的快速返城捷徑與領獎對話。隔離存檔重現捷徑在回程仍鎖定時可返城，兩個操作入口均缺少提醒。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.339) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47115245034) · [快返基準](../../output/playwright/continuous-20261129/outpost-quick-return-baseline/verify-quick-return.js.log)

## v1.0.0-beta.340・潮痕營站快速返城與領獎對話

- `30357bb` 在 HUD 標明「返回木葉鎮・單向」，並在世界地圖說明回營站前須先向芷衡領獎。`1df0ce0` 在領獎對話說明現可搭船去木葉鎮，以及領獎後開放往盤根石道及返航。[捷徑基準](../../output/playwright/continuous-20261129/outpost-quick-return-baseline/verify-quick-return.js.log)
- Node 24.22.1 完整測試 109 檔、950 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級驗證 HUD 與世界地圖的單向提示，實際用 HUD 捷徑回城並看到返航鎖定。另從領獎對話按 Enter 領獎，確認提示消失，沿場景出口完成往返。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta340-release/validation.log) · [HUD 捷徑](../../output/playwright/continuous-20261129/beta340-release/quick-return-before-claim.png) · [世界地圖](../../output/playwright/continuous-20261129/beta340-release/quick-return-map-caution.png) · [領獎對話](../../output/playwright/continuous-20261129/beta340-release/outpost-reward-directions.png) · [往返紀錄](../../output/playwright/continuous-20261129/beta340-release/verify-outpost-gate.js.log)
- 版本提交 `f8e4b37`，Actions `47118019577` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,889 bytes。下一項核對冰潮及日井的領獎對話與各職業武器名稱。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.340) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47118019577)

## v1.0.0-beta.341・日井武器名稱與重打守衛後的路線

- `9d96c19` 讓「日井守衛的誓約」接取文案使用對應職業的武器名稱。基準實測確認冰潮與日井的領獎文案已有正確名稱，偏差只在日井的接取文案。`39bfe87` 在第一章已領獎且尚未抵達雪痕海岸時，於重打古礦守衛的勝利卡提供返城後的航路與雪芽位置。[職業武器基準](../../output/playwright/continuous-20261129/class-reward-copy-baseline/verify-class-reward.js.log) · [重打守衛基準](../../output/playwright/continuous-20261129/guardian-repeat-route-baseline/verify-repeat-route.js.log)
- Node 24.22.1 完整測試 109 檔、951 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級驗證弓箭手接取卡的武器名稱一致，能按 Enter 接任務。同尺寸以神射正常重打古礦守衛，確認路線、三個可見按鈕及按 Enter 返城；返城後至雪痕海岸的既有路線未重走。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta341-release/validation.log) · [接取對話](../../output/playwright/continuous-20261129/beta341-release/q14-offer-archer-reward-dialogue.png) · [勝利卡](../../output/playwright/continuous-20261129/beta341-release/guardian-repeat-route-640-large.png) · [返城紀錄](../../output/playwright/continuous-20261129/beta341-release/verify-repeat-route.js.log)
- 版本提交 `ab0042d`，Actions `47122252312` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,040,963 bytes。下一項核對日井盆地的歇腳處說明及野外開面板時的受擊提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.341) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47122252312)

## v1.0.0-beta.342・日井盆地安全說明與面板受擊提示

- `1ae9ad3` 說明支線完成後盆地仍有日井甲蟲與琥珀蠍。`381d0b6` 讓野外面板在受擊後短暫顯示躲避提示，進入下一個攻擊範圍時優先顯示既有預警。[原文案](../../output/playwright/continuous-20261129/basin-rest-baseline/q22-basin-rest-dialogue.png)
- Node 24.22.1 完整測試 109 檔、952 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級驗證新文案與 Enter 領獎保存；隔離角色在盆地由 424 降至 379 HP，隨即按 I 開背包看見受擊提示，按 Esc 關閉。已開面板時受擊、提示到期及設定暫停由自動測試覆蓋。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta342-release/validation.log) · [領獎對話](../../output/playwright/continuous-20261129/beta342-release/q22-basin-rest-dialogue.png) · [背包受擊提示](../../output/playwright/continuous-20261129/beta342-release/q22-basin-backpack-after-hit.png) · [實測紀錄](../../output/playwright/continuous-20261129/beta342-release/verify-basin-rest.js.log)
- 版本提交 `3b51b34`，Actions `47124495072` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,019 bytes。下一項核對野外面板操作與藥水快捷鍵的提示。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.342) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47124495072)

## v1.0.0-beta.343・面板警示與藥水使用回饋

- `9211ced` 讓面板攻擊警示顯示按 Esc 關閉面板。`348bcd2` 在背包使用成功後顯示藥水名稱，以及實際回復的 HP／MP。[快捷鍵基準](../../output/playwright/continuous-20261129/panel-potion-audit/verify-panel-potion.js.log) · [最後一瓶基準](../../output/playwright/continuous-20261129/bag-potion-feedback-baseline/verify-bag-potion.js.log)
- Node 24.22.1 完整測試 109 檔、952 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級看到受擊後的 Esc 提示，背包有焦點時按 Q 維持 379 HP，按 Esc 再按 Q 回到 579 HP。另以最後一瓶大紅從 685 補至上限 700，畫面顯示實際回復 15。MP 回復量未以瀏覽器單獨實測，實體音訊、全螢幕、其他瀏覽器及正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta343-release/validation.log) · [受擊快捷鍵](../../output/playwright/continuous-20261129/beta343-release/bag-focused-after-hit.png) · [使用回饋](../../output/playwright/continuous-20261129/beta343-release/last-red-used.png)
- 版本提交 `cbfbf14`，Actions `47169114210` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,121 bytes。下一項核對初到潮痕營站時芷衡與青禾的對話。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.343) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47169114210)

## v1.0.0-beta.344・潮痕營站問候與休整

- `0034ed0` 移除芷衡首次問候中提前出現的終章獎勵資訊，改為告知青禾的位置。`a57db9b` 在青禾的對話中說明交談可免費補滿 HP／MP。[原對話](../../output/playwright/continuous-20261129/outpost-greetings-baseline/verify-outpost-greetings.js.log)
- Node 24.22.1 完整測試 109 檔、952 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗證 640×360 大字級下，向芷衡領獎後可接「盤根之下」；正常走到青禾身旁按 Space，HP 由 403 補至 444，MP 由 44 補至 246，金幣維持 15,780。這批未重跑終章，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta344-release/validation.log) · [芷衡問候](../../output/playwright/continuous-20261129/beta344-release/first-outpost-greeting.png) · [青禾對話](../../output/playwright/continuous-20261129/beta344-release/outpost-medic-greeting.png)
- 版本提交 `0348586`，Actions `47170398730` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,130 bytes。下一項核對回聲長廊交付位置與返營方向。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.344) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47170398730)

## v1.0.0-beta.345・回聲長廊交付與返營

- `37b57db` 讓行舟交代長廊西門通往盤根石道，再走石道西門回營。`0d7d3e1` 讓「兩段回聲」與「留給旅人的鈴聲」的任務對話指明回聲長廊西側入口。[原對話與路線](../../output/playwright/continuous-20261129/echo-return-directions-baseline/verify-echo-return.js.log)
- Node 24.22.1 完整測試 109 檔、952 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級正常領取兩項獎勵，看到「讓誓鐘歇息」可接取，並沿兩段出口實際返回潮痕營站。未重跑石碑調律和戰鬥，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta345-release/validation.log) · [返營對話](../../output/playwright/continuous-20261129/beta345-release/echo-return-greeting.png) · [主線交付](../../output/playwright/continuous-20261129/beta345-release/echo-turn-in-0.png) · [支線交付](../../output/playwright/continuous-20261129/beta345-release/echo-turn-in-1.png)
- 版本提交 `3be2081`，Actions `47171908918` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,075 bytes。下一項量測初次載入。無平台主機回覆的跨來源 iframe 三次到標題為 8.32–8.95 秒，包含 SDK 的 8 秒握手等待；由標題進晨光營地為 318–347 毫秒。接著核對獨立頁與靜音玩家的實際資產請求。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.345) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47171908918) · [載入基準](../../output/playwright/continuous-20261129/cold-entry-beta345/measure-cold-entry.js.log)

## v1.0.0-beta.346・按音量載入音訊

- `832b3bd` 在靜音時延後下載音訊。`c4f0efa` 將規則延伸至音樂、音效和總音量的零值，音量恢復後載入當前曲目及所需音效。beta.345 以本機獨立頁從靜音存檔繼續冒險，取得 39 個音訊檔、4,770,257 bytes，標題於 819 毫秒可操作。[獨立頁基準](../../output/playwright/continuous-20261129/muted-entry-baseline/verify-muted-entry.js.log)
- Node 24.22.1 完整測試 109 檔、956 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 的靜音續玩音訊請求為零，取消靜音後載入營地兩層曲目及音效。音樂 0% 時載入 37 個音效檔、零首曲目，按方向鍵調至 5% 後才載入曲目。Chrome 中觀察到循環音源啟動，實體音訊輸出、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta346-release/validation.log) · [靜音紀錄](../../output/playwright/continuous-20261129/beta346-release/verify-muted-entry.js.log) · [音樂聲道紀錄](../../output/playwright/continuous-20261129/beta346-release/verify-silent-music.js.log)
- 版本提交 `e70bdb0`，Actions `47173624614` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,202 bytes。下一項量測首次開啟世界地圖時，底圖及羅盤圖像的載入順序。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.346) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47173624614)

## v1.0.0-beta.347・世界地圖底圖載入

- `a930cbd` 讓世界圖在底圖完成後才下載羅盤。`72c5879` 讓世界圖與區域圖在等待或底圖失敗時提示可操作地標。
- Node 24.22.1 完整測試 109 檔、956 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。960×540、375,000 bytes/s 與 45 毫秒延遲的本機測試中，世界圖底圖請求由 15.85 秒縮到 10.57 秒。底圖及羅盤均完成仍約需 16 秒。正式 ZIP 在 640×360 大字級顯示 15 px 狀態字，成功以 Enter 選取木葉鎮，並驗證底圖失敗時羅盤可載入。未量測正式 Playroom 網路，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta347-release/validation.log) · [原下載順序](../../output/playwright/continuous-20261129/cold-atlas-beta346/measure-atlas.js.log) · [新版量測](../../output/playwright/continuous-20261129/beta347-release/measure-atlas.js.log) · [底圖失敗](../../output/playwright/continuous-20261129/beta347-release/atlas-art-failed.png)
- 版本提交 `1d346c2`，Actions `47175722569` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,286 bytes。下一項核對雪痕海岸右側兩座相鄰出口的指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.347) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47175722569)

## v1.0.0-beta.348・雪痕海岸出口辨識

- `9114f59` 讓霜牙交付與冰甲蟹清障接取對話指明海岸最右端的霜松隘道入口。`a209d12` 讓冰潮領獎、後續任務指引與重打勝利卡標出琥珀砂岸出口在霜松隘道入口左邊。[出口基準](../../output/playwright/continuous-20261129/frost-shore-exit-order-baseline/verify-frost-shore-exits.js.log)
- Node 24.22.1 完整測試 109 檔、956 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級驗證領霜牙獎勵後，先經過仍鎖定的琥珀砂岸出口，再由最右端進霜松隘道；冰潮領獎後，在較早遇到的出口前往琥珀砂岸。重打勝利卡與 Lv.30 條件由自動測試涵蓋。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta348-release/validation.log) · [霜牙領獎](../../output/playwright/continuous-20261129/beta348-release/q09-frost-shore-directions.png) · [冰潮領獎](../../output/playwright/continuous-20261129/beta348-release/q11-frost-shore-directions.png) · [實測紀錄](../../output/playwright/continuous-20261129/beta348-release/verify-frost-shore-exits.js.log)
- 版本提交 `946d3ca`，Actions `47177461315` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,353 bytes。下一項核對木葉鎮右側的嫩芽林道與潮痕營站出口。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.348) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47177461315)

## v1.0.0-beta.349・木葉鎮通往嫩芽林道

- `0584611` 讓「林心的訊號」指出鎮上最右端的嫩芽林道出口。`0116e21` 讓首次前往林道的玩家在較早遇到的潮痕營站航路看見往右指引。[相鄰出口基準](../../output/playwright/continuous-20261129/town-east-exit-baseline/verify-town-east.js.log)
- Node 24.22.1 完整測試 109 檔、957 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級接取任務，走過帶有新提示的營站航路，再按 Space 由最右端進入嫩芽林道。其餘航路條件由既有測試覆蓋，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta349-release/validation.log) · [任務對話](../../output/playwright/continuous-20261129/beta349-release/town-forest-quest-offer.png) · [航路提示](../../output/playwright/continuous-20261129/beta349-release/town-ferry-before-forest.png) · [實測紀錄](../../output/playwright/continuous-20261129/beta349-release/verify-town-east.js.log)
- 版本提交 `be5ae2f`，Actions `47223288921` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,467 bytes。下一項核對菌傘深林與赤岩山徑跨圖指引。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.349) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47223288921)

## v1.0.0-beta.350・木葉跨圖指引

- `174d979` 讓主線交付提示列出已開放路線的中途地圖，菌林調查領獎後會指明先經嫩芽林道、菌傘深林，再到赤岩山徑。`5482d5c` 讓菌林調查說明由木葉鎮最右端出發，穿過嫩芽林道到菌傘深林。[原跨圖指引](../../output/playwright/continuous-20261129/woodland-handoff-baseline/verify-woodland-handoff.js.log)
- Node 24.22.1 完整測試 109 檔、958 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級實測林心領獎後用 Enter 接菌林調查，並從菌林完成存檔領獎，看到三張地圖的路線。其餘承接由聚焦測試覆蓋，本批未重走各張地圖，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta350-release/validation.log) · [接取對話](../../output/playwright/continuous-20261129/beta350-release/q03-woodland-handoff.png) · [下一段主線](../../output/playwright/continuous-20261129/beta350-release/q04-woodland-handoff.png)
- 版本提交 `9a81a36`，Actions `47224634517` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,511 bytes。下一項是門口領獎提示。隔離 Chrome 重現首次出發達成時，門口和按 Space 都只寫「回報」，按鈕只寫「查看通行任務」。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.350) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47224634517) · [門口基準](../../output/playwright/continuous-20261129/portal-reward-wording-baseline/verify-portal-reward.js.log)

## v1.0.0-beta.351・出口領獎條件

- `654e959` 讓任務出口在可接取、進行中、可交付三種狀態明示領獎條件。`c57cff2` 讓可交付時的手帳捷徑顯示「查看領獎任務」。[原提示](../../output/playwright/continuous-20261129/portal-reward-wording-baseline/verify-portal-reward.js.log)
- Node 24.22.1 完整測試 109 檔、958 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級實測未領獎時門口及 Space 都提示領獎，按 Enter 開啟手帳，回森芽領獎後真正走進木葉鎮。其餘任務出口由聚焦測試覆蓋，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta351-release/validation.log) · [門口提示](../../output/playwright/continuous-20261129/beta351-release/camp-ready-portal.png) · [進鎮紀錄](../../output/playwright/continuous-20261129/beta351-release/verify-portal-reward.js.log)
- 版本提交 `99284d9`，Actions `47225754684` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,546 bytes。下一項核對商店長按 Enter 時的買賣行為。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.351) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47225754684)

## v1.0.0-beta.352・商店交易鍵盤焦點

- `7242f21` 購買後保留同一按鈕的焦點。`04ecab2` 出售後保留同一疊的按鈕，售完後回商店標題。長按確認只成交一次。[商店基準](../../output/playwright/continuous-20261129/shop-confirm-repeat-baseline/verify-shop-repeat.js.log)
- Node 24.22.1 完整測試 109 檔、958 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級按 Enter 各買賣兩次，長按期間金幣只變動一次。另驗證長按 Space 購買一次，以及一次出售剩餘五枚霜牙後焦點回到商店標題。本批未逐項重測所有商品、實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta352-release/validation.log) · [金幣與焦點](../../output/playwright/continuous-20261129/beta352-release/verify-shop-repeat.js.log) · [售完截圖](../../output/playwright/continuous-20261129/beta352-release/sell-stack-depleted.png)
- 版本提交 `45110f1`，Actions `47227125568` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,625 bytes。下一項修正背包使用藥水後的鍵盤焦點。隔離測試用完最後一瓶大紅後焦點回到頁面本體。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.352) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47227125568) · [背包基準](../../output/playwright/continuous-20261129/bag-use-focus-baseline/verify-bag-potion.js.log)

## v1.0.0-beta.353・背包與裝備鍵盤焦點

- `955a3b7` 使用藥水後回到剩餘堆疊，最後一瓶用完時回背包標題。`67d4251` 使卸下裝備後的焦點留在原槽的空槽標題。[背包基準](../../output/playwright/continuous-20261129/bag-use-focus-baseline/verify-bag-potion.js.log) · [裝備基準](../../output/playwright/continuous-20261129/equipment-focus-baseline/verify-equipment-focus.js.log)
- Node 24.22.1 完整測試 109 檔、958 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級驗證兩種用藥結果，以及卸下護甲後可見空槽、Tab 到帽子。首次正式測試的兩個腳本共用了存檔標記，改成各自載入存檔後，以新 profile 通過。其餘裝備槽與藥種未逐一操作，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta353-release/validation.log) · [剩餘藥水](../../output/playwright/continuous-20261129/beta353-release-verified/remaining-red-focused.png) · [空槽](../../output/playwright/continuous-20261129/beta353-release-verified/empty-armor-slot-focused.png)
- 版本提交 `fda0647`，Actions `47228507775` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,744 bytes。下一項處理長按 Enter 分配多點，以及提升橫掃後焦點掉出技能面板。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.353) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47228507775) · [配點基準](../../output/playwright/continuous-20261129/progression-focus-baseline/verify-progression-focus.js.log) · [技能基準](../../output/playwright/continuous-20261129/skill-rank-focus-baseline/verify-progression-focus.js.log)

## v1.0.0-beta.354・能力配點與技能升級鍵盤操作

- `e04c7e9` 擋住長按確認造成的重複配點。`a4f6b1a` 保留升級技能的鍵盤焦點、每次按鍵只升一級，動作失效時回到技能標題。`00a26f4` 讓配點動作失效時回到該能力標題。
- Node 24.22.1 完整測試 109 檔、958 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級驗證長按 Enter 使力量 152→153，放開再按至 154，用完剩餘 3 點後焦點到力量。橫掃長按從 8 升至 9，放開再按升滿至 10，焦點回到標題。其餘能力和技能未逐一操作，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta354-release/validation.log) · [操作紀錄](../../output/playwright/continuous-20261129/beta354-release/verify-progression-focus.js.log) · [配點截圖](../../output/playwright/continuous-20261129/beta354-release/all-ap-allocated.png) · [技能截圖](../../output/playwright/continuous-20261129/beta354-release/learn-sweep-focus.png)
- 版本提交 `19739e5`，Actions `47229845536` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,862 bytes。下一項補上更換和卸下裝備的完成回饋。隔離 Chrome 已重現換裝只出現重新選取提示，卸下沒有顯示裝備已回到背包。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.354) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47229845536) · [裝備回饋基準](../../output/playwright/continuous-20261129/equipment-feedback-baseline/verify-equipment-feedback.js.log)

## v1.0.0-beta.355・換裝與卸下回饋

- `c483206` 換裝後顯示穿上的裝備與放回背包的舊裝備。`060bf5b` 卸下後顯示放回背包的裝備。[裝備回饋基準](../../output/playwright/continuous-20261129/equipment-feedback-baseline/verify-equipment-feedback.js.log)
- Node 24.22.1 完整測試 109 檔、959 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 640×360 大字級驗證換上輕革甲，畫面提示鐵環甲已放回背包，再卸下輕革甲並看到放回背包的提示。原槽為空時的穿上提示由整合測試涵蓋。其餘裝備槽未逐一操作，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta355-release/validation.log) · [換裝截圖](../../output/playwright/continuous-20261129/beta355-release/equipment-equipped.png) · [卸下截圖](../../output/playwright/continuous-20261129/beta355-release/equipment-removed.png)
- 版本提交 `4392a1e`，Actions `47230945134` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,041,955 bytes。下一項是冷啟動。375,000 bytes/s、85 毫秒延遲的本機獨立頁在 147 毫秒只顯示空白遊戲框，Phaser 於 5.48 秒下載完，五個啟動 JSON 此後才發出，8.18 秒可操作標題。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.355) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47230945134) · [冷啟動基準](../../output/playwright/continuous-20261129/cold-title-baseline/measure-cold-title.js.log)

## v1.0.0-beta.356・冷啟動畫面與資料載入順序

- `2426705` 在引擎載入前先顯示等待文字，交給遊戲介面後移除。`bca473d` 讓五個啟動 JSON 和引擎同時請求。[冷啟動基準](../../output/playwright/continuous-20261129/cold-title-baseline/measure-cold-title.js.log)
- Node 24.22.1 完整測試 109 檔、959 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。375,000 bytes/s、85 毫秒延遲的本機獨立頁樣本中，基準標題可操作時間 8.18 秒，候選 7.12 秒，正式 ZIP 6.55 秒。正式 ZIP 驗證初始文字、五個資料檔由預載取得，以及攔截一個資料檔回傳 HTTP 503 後按 Enter 成功重載。未量測正式 Playroom 網路，實體音訊、全螢幕、其他瀏覽器和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta356-release/validation.log) · [正式量測](../../output/playwright/continuous-20261129/beta356-release/measure-cold-title.js.log) · [重載紀錄](../../output/playwright/continuous-20261129/beta356-release/verify-preload-recovery.js.log)
- 版本提交 `9ff6a22`，Actions `47231990314` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,042,176 bytes。下一項核對續玩時的音訊時序。800,000 bytes/s 下從標題進木葉鎮花 15.73 秒，地圖就緒前有 39 個音訊請求，完成約 4.62 MB 音訊下載。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.356) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47231990314) · [續玩基準](../../output/playwright/continuous-20261129/cold-resume-audio-baseline/measure-cold-resume.js.log)

## v1.0.0-beta.357・續玩時優先載入地圖

- `bfe822e` 等待輸入所在畫面更新後才下載音訊。`840c341` 從排入進場命令到地圖素材就緒保留下載順序。`2de4a32` 補齊焦點復原測試的地圖就緒前置步驟。
- Node 24.22.1 完整測試 109 檔、960 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。初次全套檢查揭露焦點測試缺少地圖就緒前置步驟，補齊後通過。800,000 bytes/s、85 毫秒延遲的本機樣本中，從標題續玩至木葉鎮由 15.73 秒降至正式 ZIP 的 10.04 秒。在所測的地圖載入期間，音訊下載量由約 4.62 MB 降至約 81 KB，音訊請求集中於畫面就緒附近。新建角色由整合測試覆蓋，未在瀏覽器重走建角，未驗實體音訊、正式 Playroom 網路與帳號、其他瀏覽器、全螢幕及雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta357-release/validation.log) · [正式量測](../../output/playwright/continuous-20261129/beta357-release/measure-cold-resume.js.log) · [木葉鎮畫面](../../output/playwright/continuous-20261129/beta357-release/cold-map-resumed.png)
- 版本提交 `22d6d47`，Actions `47264758829` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,042,338 bytes。下一項量測地圖可操作後的常用音效與當前曲目。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.357) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47264758829)

## v1.0.0-beta.358・常用音效與播放時機

- `2935b6b` 讓已解碼的音效即時播放。`2c3c511` 捨棄超過 250 毫秒的排隊音效。`32a7145` 先請求當前曲目與常用音效。[播放基準](../../output/playwright/continuous-20261129/first-audio-baseline/measure-first-audio.js.log)
- Node 24.22.1 完整測試 109 檔、963 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。相同本機限速下，基準兩個跳聲都等到進圖約 3.54 秒時才隨音樂播放。正式 ZIP 首次跳聲在進圖約 20 毫秒播放，背景音樂約 3.53 秒啟動。刻意延遲跳躍音檔後，第一次跳躍沒有補播，之後按鍵只播一次。Chrome 以 Web Audio 呼叫觀察播放，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta358-release/validation.log) · [正常順序](../../output/playwright/continuous-20261129/beta358-release/measure-first-audio.js.log) · [延遲音檔](../../output/playwright/continuous-20261129/beta358-release-delayed/measure-first-audio.js.log)
- 版本提交 `c641e93`，Actions `47266697229` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,042,518 bytes。下一項是素材逾時。木葉鎮圖層只回傳回應標頭時，進度停在 32／33 且無重試按鈕。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.358) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47266697229) · [停滯基準](../../output/playwright/continuous-20261129/stalled-town-baseline/verify-stalled-map.js.log)

## v1.0.0-beta.359・素材逾時與重試

- `896ebf7` 讓啟動資料請求在 30 秒逾時後顯示既有重載畫面，包含已收到標頭但未傳完資料的情形。`9e3bbfc` 讓每張地圖圖檔的請求期限為 30 秒，沿用既有兩次自動重試和手動重試畫面。[啟動基準](../../output/playwright/continuous-20261129/stalled-startup-baseline/verify-stalled-startup.js.log) · [地圖基準](../../output/playwright/continuous-20261129/stalled-town-baseline/verify-stalled-map.js.log)
- Node 24.22.1 完整測試 109 檔、963 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在隔離 Chrome 驗過半段 JSON 約 30.75 秒內進入復原並成功重載。木葉鎮圖層連續三次只回傳標頭，約 90.27 秒後焦點到「重試地圖載入」，按 Enter 進鎮後可開背包。未驗實體音訊、全螢幕、其他瀏覽器、正式 Playroom 網路與帳號及雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta359-release/validation.log) · [啟動復原](../../output/playwright/continuous-20261129/beta359-release-startup/verify-stalled-startup.js.log) · [地圖重試](../../output/playwright/continuous-20261129/beta359-release/verify-stalled-map.js.log)
- 版本提交 `5f150dd`，Actions `47268313736` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 157,042,596 bytes。下一項是晨光營地與木葉鎮的天空圖層。候選無失真編碼在 Chrome 解碼後 RGBA 完全一致，合計可少下載 886,284 bytes。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.359) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47268313736) · [像素比對](../../output/playwright/continuous-20261129/lossless-pixel-check/verify-pixels.js.log)

## v1.0.0-beta.360・晨光營地與木葉鎮天空下載

- `0ad801a` 與 `8d8cffa` 分別為兩張既有天空採用無失真 WebP。晨光營地少 366,892 bytes，木葉鎮少 519,392 bytes，Chrome 解碼的 RGBA 一致。`27153c5` 讓背景測試辨識無失真 WebP 並排除 `output` 裡的舊測試副本。[像素比對](../../output/playwright/continuous-20261129/lossless-pixel-check/verify-pixels.js.log)
- Node 24.22.1 正式測試 98 檔、890 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。首次驗收的 PNG 專用檢查及輸出副本失敗，更新後重跑通過。800,000 bytes/s、85 毫秒延遲的進圖樣本，晨光營地約 10.15→9.61 秒，木葉鎮約 10.17→9.21 秒。瀏覽器只實測這兩張圖，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta360-release/validation.log) · [晨光營地](../../output/playwright/continuous-20261129/beta360-release/measure-sky.js.log) · [木葉鎮](../../output/playwright/continuous-20261129/beta360-release-town/measure-sky.js.log)
- 版本提交 `d74432b`，Actions `47269581735` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 156,518,129 bytes。下一項繼續比對圖層壓縮。這次的角色圖集樣本在 Chrome 解碼後有差異，未套用至遊戲。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.360) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47269581735) · [角色圖集比對](../../output/playwright/continuous-20261129/lossless-actor-pixel-check/verify-pixels.js.log)

## v1.0.0-beta.361・森林、山徑與冰雪圖層下載

- `d8fbcc6` 縮小森林與赤岩山徑共用天空。`77cbd14` 縮小霜松隘道和冰潮洞窟的天空圖檔。四張合計少 2,033,298 bytes，於 Chrome 解碼後 RGBA 相同。雪痕海岸候選未通過像素比對，保留原檔。[像素比對](../../output/playwright/continuous-20261129/regions-sky-pixel-check/verify-pixels.js.log)
- Node 24.22.1 正式測試 98 檔、890 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 以 800,000 bytes/s、85 毫秒延遲驗過嫩芽林道、赤岩山徑、霜松隘道、冰潮洞窟的續玩與圖層載入。正式驗收同時執行四個隔離 Chrome，整張地圖耗時不與單次基準直接比較。未重走首領戰及其他地圖。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta361-release/validation.log) · [嫩芽林道](../../output/playwright/continuous-20261129/beta361-release/measure-sky.js.log) · [赤岩山徑](../../output/playwright/continuous-20261129/beta361-release-ridge/measure-sky.js.log) · [霜松隘道](../../output/playwright/continuous-20261129/beta361-release-pine/measure-sky.js.log) · [冰潮洞窟](../../output/playwright/continuous-20261129/beta361-release-cave/measure-sky.js.log)
- 版本提交 `282779e`，Actions `47270938492` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 154,815,164 bytes。下一項處理遊戲 iframe 在失焦時出現地圖錯誤，點回畫面後焦點停在對話卡，Enter 無法重試的情形。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.361) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47270938492) · [重試焦點基準](../../output/playwright/continuous-20261129/focus-map-error-iframe/verify-focus-retry.js.log)

## v1.0.0-beta.362・地圖重試與安全暫停鍵盤復原

- `c05e37d` 讓地圖錯誤卡收到焦點時移至重試按鈕。`0d39643` 阻止同一次長按確認鍵越過安全暫停。[焦點基準](../../output/playwright/continuous-20261129/focus-map-error-iframe/verify-focus-retry.js.log) · [長按基準](../../output/playwright/continuous-20261129/focus-map-repeat-baseline/verify-focus-retry.js.log)
- Node 24.22.1 正式測試 98 檔、890 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。初版測試伺服器在手動重試時仍回傳 503，改成只失敗一次後驗證完整流程。正式 ZIP 在跨來源隔離 iframe 驗過失焦時載入失敗、點回錯誤卡、Enter 重試、連按事件維持暫停、重新按 Enter，最後用 I 開背包。本批未重走常規換圖，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta362-release/validation.log) · [完整流程](../../output/playwright/continuous-20261129/beta362-release/verify-focus-retry.js.log) · [安全暫停截圖](../../output/playwright/continuous-20261129/beta362-release/held-enter-after-retry.png)
- 版本提交 `80945ef`，Actions `47305949912` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 154,815,238 bytes。下一項為 640×360 大字級面板的 Tab 路徑。六個面板均可將焦點移至被遮蔽的 HUD。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.362) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47305949912) · [焦點量測](../../output/playwright/continuous-20261129/covered-hud-tab-baseline/audit-tab-visibility.js.log)

## v1.0.0-beta.363・面板 Tab 路徑與返回焦點

- `a81018e` 讓面板遮住 HUD 按鈕時，Tab 焦點留在面板內。`3de7716` 讓玩家從技能返回能力值時，焦點回到「技能 SP」，並沿用任務地圖的返回機制。[技能返回基準](../../output/playwright/continuous-20261129/ability-link-baseline/ability-link-focus.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 的 640×360 大字級下六個面板無被遮蔽的 Tab 焦點，裝備面板可用 Shift+Tab 反向循環。1920×1080 可繼續用 Tab 到達可見的 HUD，960×540 的建置候選也通過遮擋檢查。正式 ZIP 驗過技能與 q22 回報地點返回原按鈕。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta363-release/validation.log) · [640×360](../../output/playwright/continuous-20261129/beta363-compact-acceptance/audit-tab-visibility.js.log) · [960×540](../../output/playwright/continuous-20261129/medium-tab-verified/audit-tab-visibility.js.log) · [1920×1080](../../output/playwright/continuous-20261129/beta363-wide-acceptance/audit-tab-visibility.js.log) · [返回焦點](../../output/playwright/continuous-20261129/beta363-compact-acceptance/ability-return-focus.png)
- 版本提交 `91dc993`，Actions `47308057437` 成功。GitHub prerelease 已上傳 `game.zip`，大小 154,815,448 bytes。下一項量測初次開啟地圖與手帳的插圖下載量，並檢查無失真候選與原圖的解碼像素。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.363) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47308057437)

## v1.0.0-beta.364・世界地圖與手帳首次下載

- `91a08b5` 將世界底圖改成無失真 WebP，少 1,085,904 bytes，Chrome 的 RGBA 逐像素一致。`f2913a9` 移除手帳每次首次開啟時取得的 3,708,148 bytes 未顯示圖像，原稿移至 `art-source`。透明羅盤與能力插畫的 WebP 候選未達像素一致，繼續使用原圖。[像素比對](../../output/playwright/continuous-20261129/interface-lossless-pixels/verify-pixels.js.log) · [手帳下載基準](../../output/playwright/continuous-20261129/interface-journal-baseline/measure-journal.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。600,000 bytes/s、45 毫秒延遲的本機樣本中，世界底圖在基準為 8.68 秒、候選 5.63 秒、正式 ZIP 5.21 秒。正式 ZIP 的手帳舊圖請求為零，標題區截圖與基準雜湊一致。沿用地圖測試工作階段時手帳第二次開場未取得 Canvas 焦點，改以新隔離工作階段完成驗收。未驗正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta364-release/validation.log) · [世界底圖](../../output/playwright/continuous-20261129/beta364-interface-acceptance/measure-interface.js.log) · [手帳](../../output/playwright/continuous-20261129/beta364-journal-acceptance/measure-journal.js.log) · [手帳標題](../../output/playwright/continuous-20261129/beta364-journal-acceptance/journey-banner.png)
- 版本提交 `31003ae`，Actions `47309839719` 成功。GitHub prerelease 已上傳 `game.zip`，大小 150,182,577 bytes。下一項核對霜雪群島、黃金沙海及遠古遺跡三張區域圖。候選在 Chrome 解碼後逐像素一致，合計少 992,170 bytes。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.364) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47309839719) · [區域圖像素](../../output/playwright/continuous-20261129/regional-chart-lossless/verify-pixels.js.log)

## v1.0.0-beta.365・三張區域地圖下載

- 霜雪群島 `4d109e5` 少 500,384 bytes，黃金沙海 `b7b08e5` 少 218,521 bytes，遠古遺跡 `b396492` 少 273,265 bytes。三張 960×540 圖在 Chrome 解碼後逐像素一致。[像素比對](../../output/playwright/continuous-20261129/regional-chart-lossless/verify-pixels.js.log) · [原版基準](../../output/playwright/continuous-20261129/regional-chart-baseline/verify-charts.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在隔離 iframe 從總覽以 Enter 開過三區，底圖正常繪製，地標數為 3、4、4，三區均可回到總覽。未驗正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta365-release/validation.log) · [地圖流程](../../output/playwright/continuous-20261129/beta365-chart-acceptance/verify-charts.js.log)
- 版本提交 `62441df`，Actions `47310990779` 成功。GitHub prerelease 已上傳 `game.zip`，大小 149,190,570 bytes。下一項比較羅盤與訓練插畫的高密度顯示版本。基準在 1920×1080 大字級下量得羅盤約 97 像素寬，兩張訓練插畫各約 200 像素寬。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.365) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47310990779) · [插畫基準](../../output/playwright/continuous-20261129/display-panel-baseline/measure-art.js.log)

## v1.0.0-beta.366・羅盤與訓練插畫下載

- `c94486c` 將羅盤顯示版縮至 426×410，少下載 1,740,837 bytes。`4608e79` 將力量、敏捷訓練插圖顯示版縮至 704×704，合計少下載 2,245,897 bytes。三張未縮圖原稿保留在 `art-source`。縮圖在取樣時有可量測的像素差，已對照 1×、2×、3× 的顯示樣本及實際面板。[顯示對照](../../output/playwright/continuous-20261129/panel-display-art-review/original-and-display-art.png) · [尺寸基準](../../output/playwright/continuous-20261129/display-panel-baseline/measure-art.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 1920×1080 大字級下以鍵盤開啟地圖與能力頁，實際顯示約 97 與 200 像素寬，三張圖下載量合計 1,540,326 bytes。能力頁另以建置候選驗過 640×360 大字級，實際顯示約 145 像素寬。未驗正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta366-release/validation.log) · [正式量測](../../output/playwright/continuous-20261129/beta366-display-acceptance/measure-art.js.log) · [640×360](../../output/playwright/continuous-20261129/display-stats-candidate/measure-art.js.log)
- 版本提交 `d33c572`，Actions `47312281852` 成功。GitHub prerelease 已上傳 `game.zip`，大小 145,329,767 bytes。下一項是霜松隘道與冰潮洞窟仍在使用的遠景 PNG。候選少 738,533 bytes，Chrome 解碼像素相同。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.366) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47312281852) · [遠景像素比對](../../output/playwright/continuous-20261129/environment-png-pixels/verify-pixels.js.log)

## v1.0.0-beta.367・霜雪遠景與環境封裝

- `1713001` 和 `c3cfb8a` 分別重壓霜松隘道與冰潮洞窟的遠景 PNG，少下載 291,027 與 447,506 bytes，Chrome 解碼後逐像素相同。`b2edfb4` 把 30 張未列於正式環境 manifest 且沒有遊戲程式引用的舊圖移到 `art-source/environment/retired-runtime/`，原檔雜湊一致，從遊戲目錄移出 15,304,649 bytes。[像素比對](../../output/playwright/continuous-20261129/environment-png-pixels/verify-pixels.js.log) · [封裝前清單](../../output/playwright/continuous-20261129/retired-environment-archive/manifest-audit.json)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過從隔離存檔續玩霜松隘道與冰潮洞窟，下載量分別為 953,286 與 1,015,080 bytes。另在隔離 iframe 進木葉鎮，三層背景正常顯示，79 個正式環境網址均回應。正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta367-release/validation.log) · [霜松隘道](../../output/playwright/continuous-20261129/beta367-pine-acceptance/measure-layer.js.log) · [冰潮洞窟](../../output/playwright/continuous-20261129/beta367-cave-acceptance/measure-layer.js.log) · [木葉鎮與網址檢查](../../output/playwright/continuous-20261129/beta367-environment-acceptance/verify-environment.js.log)
- 版本提交 `fc60f72`，Actions `47313771735` 成功。首次原子推送因連線中斷，確認遠端仍在預期提交且新標籤尚未出現後，用同一 annotated tag 重試成功。GitHub prerelease 已上傳 `game.zip`，大小 129,717,075 bytes，比上一版少 15,612,692 bytes。下一項查核舊角色圖與歷史工作用 manifest 的打包範圍。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.367) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47313771735)

## v1.0.0-beta.368・角色資產封裝

- `625323e` 歸檔 11 張舊角色與遺跡圖，`6a1f0f0` 歸檔其餘 21 張舊 NPC、怪物圖及歷史用 creature subset manifest。移出遊戲目錄 7,846,845 bytes，33 個原檔的雜湊一致。[第一批清單](../../output/playwright/continuous-20261129/retired-actors-audit/heroes.json) · [NPC 與怪物清單](../../output/playwright/continuous-20261129/retired-actors-audit/creatures.json)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在隔離 iframe 驗過木葉鎮的玩家與商人、霜松隘道的玩家與霜牙雪狼，73 個正式角色資產網址均可取得。正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta368-release/validation.log) · [木葉鎮](../../output/playwright/continuous-20261129/beta368-town-acceptance/verify-environment.js.log) · [霜松隘道](../../output/playwright/continuous-20261129/beta368-wolf-acceptance/verify-environment.js.log)
- 版本提交 `81dd2a6`，Actions `47314826434` 成功。GitHub prerelease 已上傳 `game.zip`，大小 122,022,208 bytes，比上一版少 7,694,867 bytes。下一項查核 12 張未在介面 manifest 或程式中直接出現的舊圖，先核對動態路徑。這輪沒有變更這些檔案。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.368) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47314826434)

## v1.0.0-beta.369・手帳渲染與霜雪插畫

- `5a913be` 把 1,122,630 bytes 的雪痕海岸舊插圖原樣移至 `art-source`。已核對日誌圖示與按鈕皮膚的動態路徑。`75f03e2` 省去手帳先建立又丟棄的舊路線。打開手帳並以 Enter 切換八次，丟棄的按鈕由 198 個降為零，畫面仍有 22 個任務按鈕。[手帳基準](../../output/playwright/continuous-20261129/journal-dom-baseline/verify-environment.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過霜雪群島底圖與三個地標，舊插圖路徑已移出遊戲。正式 ZIP 也驗過八次鍵盤選取任務。同區切換三個世界地標時，基準只取得一次底圖，已載入的底圖可立即顯示。正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta369-release/validation.log) · [霜雪區域圖](../../output/playwright/continuous-20261129/beta369-frost-acceptance/verify-charts.js.log) · [手帳](../../output/playwright/continuous-20261129/beta369-journal-acceptance/verify-environment.js.log)
- 版本提交 `8af21e0`，Actions `47354506715` 成功。GitHub prerelease 已上傳 `game.zip`，大小 120,898,931 bytes。下一項驗證黃金沙海與遠古遺跡七張天空圖。候選的 Chrome 解碼像素完全相同，合計少 1,244,188 bytes。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.369) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47354506715) · [天空像素](../../output/playwright/continuous-20261129/late-sky-lossless/verify-pixels.js.log)

## v1.0.0-beta.370・黃金沙海與遠古遺跡天空

- `5bd7fce` 將黃金沙海三張天空改成無失真 WebP，少 432,088 bytes。`8d40cdf` 將遠古遺跡四張天空改用同方式，少 812,100 bytes。七張 960×540 的 Chrome 解碼像素完全相同。[像素量測](../../output/playwright/continuous-20261129/late-sky-lossless/verify-pixels.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在隔離無頭 Chrome 從七個存檔以 Enter 續玩，各圖都取得對應天空並進入可操作畫面。基準量測補上等待實際圖片載入，避免 Canvas 先取得焦點時取樣過早。正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta370-release/validation.log) · [基準](../../output/playwright/continuous-20261129/late-sky-baseline/verify-sky-downloads.js.log) · [正式七圖](../../output/playwright/continuous-20261129/beta370-sky-acceptance/verify-sky-downloads.js.log)
- 版本提交 `6d7dd04`，Actions `47355729305` 成功。GitHub prerelease 已上傳 `game.zip`，大小 119,647,532 bytes。下一項是晨光營地、木葉鎮、嫩芽林道與雪痕海岸的六張 PNG 圖層。候選少 690,703 bytes，Chrome 解碼像素完全相同。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.370) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47355729305) · [下一批像素](../../output/playwright/continuous-20261129/early-png-recompression/verify-pixels.js.log)

## v1.0.0-beta.371・四張地圖的 PNG 圖層

- `a6ca768` 壓縮晨光營地和木葉鎮四張遠中景，少 305,506 bytes。`0f102f8` 壓縮嫩芽林道與雪痕海岸兩張遠景，少 385,197 bytes。`1e13947` 以 PNG 無失真重壓雪痕海岸天空，少 198,290 bytes。七張在 Chrome 解碼後逐像素一致。[六張圖層像素](../../output/playwright/continuous-20261129/early-png-recompression/verify-pixels.js.log) · [雪痕海岸天空](../../output/playwright/continuous-20261129/late-png-recompression/verify-pixels.js.log)
- Node 24.22.1 完整測試 98 檔、890 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在隔離無頭 Chrome 從四個存檔按 Enter 進入對應地圖，七張檔案取得預期下載量。正式 Playroom 網路與帳號、實體音訊、全螢幕、其他瀏覽器及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta371-release/validation.log) · [四圖流程](../../output/playwright/continuous-20261129/beta371-layer-acceptance/verify-layer-downloads.js.log) · [雪痕海岸畫面](../../output/playwright/continuous-20261129/beta371-layer-acceptance/frost-shore.png)
- 版本提交 `7fa3bd9`，Actions `47356888541` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,761,545 bytes。下一項先確認 640×360 下左方角色資訊對敵人血條與名稱的遮擋。另外手帳標題的基準量得開啟加八次選取時，重建前先建立 27 個隨後被替換的文字節點。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.371) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47356888541) · [手帳基準](../../output/playwright/continuous-20261129/journal-header-baseline/verify-environment.js.log)

## v1.0.0-beta.372・短視窗的 NPC 與出口名牌

- `ef9facf` 讓被左方角色資訊蓋住的 NPC 名稱與任務狀態向上避讓。`11d25f0` 讓出口名稱與方向圖示一同避開角色資訊和返城捷徑。640×360 大字級的基準暫時隱藏角色資訊後，才看見雪芽名牌及嫩芽林道的返鎮出口。[雪芽基準](../../output/playwright/continuous-20261129/wolf-hud-baseline/wolf-hud-hidden-for-comparison.png) · [出口基準](../../output/playwright/continuous-20261129/forest-profile-baseline/wolf-hud-hidden-for-comparison.png)
- Node 24.22.1 完整測試 98 檔、892 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級看到雪芽與「可接取」及返回木葉鎮的出口名稱和箭頭，按 Space 由嫩芽林道回到木葉鎮。候選初次驗收的文字定位未命中，用實際出口識別碼完成驗收。其他 NPC、其他尺寸、實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未逐一驗收。[封裝驗證](../../output/playwright/continuous-20261129/beta372-release/validation.log) · [雪芽名牌](../../output/playwright/continuous-20261129/beta372-npc-acceptance/wolf-near-player-hud.png) · [出口畫面](../../output/playwright/continuous-20261129/beta372-portal-acceptance/forest-exit-caption.png) · [返回鎮上](../../output/playwright/continuous-20261129/beta372-portal-acceptance/verify-wolf-hud.js.log)
- 版本提交 `0944549`，Actions `47358864563` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,761,706 bytes。下一項小修是手帳直接建立四區標題與章節計數。基準對開啟加八次切換共觀察到九次舊標題替換。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.372) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47358864563) · [手帳基準](../../output/playwright/continuous-20261129/journal-header-baseline/verify-environment.js.log)

## v1.0.0-beta.373・出口定位與手帳標題

- `942ed96` 讓手帳直接建立四區標題與章節計數。開啟加八次鍵盤選取時，捨棄的標題子節點由 27 降為零，22 個任務按鈕可用，標題截圖 SHA-256 一致。`9d5c647` 改量實際左側按鈕及提示，避免把返城捷徑上方的 270 像素空白誤認為遮擋。[手帳基準](../../output/playwright/continuous-20261129/journal-header-baseline/verify-environment.js.log) · [左側遮擋基準](../../output/playwright/continuous-20261129/forest-portal-anchor-review/verify-wolf-hud.js.log)
- Node 24.22.1 完整測試 98 檔、892 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 960×540 驗過出口標示貼近傳送門，640×360 標示仍在左側卡片上方，兩種尺寸均用 Space 回到木葉鎮。另驗過手帳八次鍵盤切換。q19 合成基準存檔未進入續玩畫面，這批未重驗結局手帳流程。實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta373-release/validation.log) · [960×540 出口](../../output/playwright/continuous-20261129/beta373-portal-960/forest-exit-caption.png) · [640×360 出口](../../output/playwright/continuous-20261129/beta373-portal-640/forest-exit-caption.png) · [手帳](../../output/playwright/continuous-20261129/beta373-journal-acceptance/verify-environment.js.log)
- 版本提交 `a5c84ea`，Actions `47363596135` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,761,593 bytes。下一項是雪芽頭頂任務圖示。640×360 大字級下名牌已可讀，頭頂圓形提示仍曾被角色資訊遮住，已用「風雪中的航標」指定追蹤重現。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.373) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47363596135) · [圖示基準](../../output/playwright/continuous-20261129/npc-cue-profile-baseline/tracked-npc-cue.png)

## v1.0.0-beta.374・小視窗角色與出口標示

- `6e39366` 讓 NPC 任務圖示與名牌一起避開角色資訊。 `43c4a5d` 讓一般敵人的名牌與生命條也避開角色資訊。 `a1210cc` 在出口方向已用畫面邊緣提示時隱藏半截出口名稱，靠近後恢復。
- Node 24.22.1 跑完 98 檔、893 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。以正式 ZIP 和 640×360 大字級查看雪芽頭頂圖示、用手帳指定追蹤、查看苔殼蝸牛名牌與生命條、左右移動核對出口標示，再按 Space 返回木葉鎮。附加查核在手帳開啟時實際改變頁面為 1920×1080、960×540、640×360 和 800×500，追蹤按鈕保有焦點且可用 Enter 操作。Chrome 合成事件也可送出「雪芽」並建立角色，未操作系統輸入法候選視窗。未驗其他瀏覽器、實體音訊、全螢幕、正式 Playroom 帳號及雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta374-release/validation.log) · [雪芽圖示](../../output/playwright/continuous-20261129/beta374-release-npc/tracked-npc-cue.png) · [怪物與畫面邊緣出口](../../output/playwright/continuous-20261129/beta374-release-portal/portal-edge-arrow.png) · [靠近出口](../../output/playwright/continuous-20261129/beta374-release-portal/portal-caption-on-screen.png) · [手帳縮放](../../output/playwright/continuous-20261129/viewport-resize-beta374/verify-wolf-hud.js.log) · [中文合成](../../output/playwright/continuous-20261129/character-ime-beta374/verify-wolf-hud.js.log)
- 版本提交 `bb073df`，Actions `47366219486` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 118,761,660 bytes。下一項核對滑鼠和鍵盤交替使用時，面板內連續互動的狀態與回饋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.374) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47366219486)

## v1.0.0-beta.375・交易數量與即時報價

- `5148a97` 讓買入數量編輯保留原輸入欄和游標，即時更新總價、餘額與按鈕狀態。 `61c2d2a` 為商店和背包的出售數量提供相同行為，同步更新收入與任務警告。
- Node 24.22.1 跑完 98 檔、893 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級下，買入把 `25` 改為 `35` 可即時得到該數量的報價，超過上限會整理為 `99`。改為 `2` 後一次點擊成交，金幣從 100 降至 60。商店和背包出售霜牙時，`25` 提示剩 3／6，改成 `15` 後警告清除。背包一次點擊實際賣出 15 個並增加 525 金幣。未逐一操作其餘商品，其他瀏覽器、正式 Playroom 帳號、雲端、實體音訊與全螢幕未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta375-release/validation.log) · [買入紀錄](../../output/playwright/continuous-20261129/beta375-release-buy/verify-wolf-hud.js.log) · [買入報價](../../output/playwright/continuous-20261129/beta375-release-buy/quantity-edit.png) · [出售紀錄](../../output/playwright/continuous-20261129/beta375-release-sell/verify-wolf-hud.js.log) · [出售成交](../../output/playwright/continuous-20261129/beta375-release-sell/sale-confirmed.png)
- 版本提交 `82084c7`，Actions `47368517474` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 118,761,722 bytes。下一項抽查小視窗戰鬥數字和受擊回饋。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.375) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47368517474)

## v1.0.0-beta.376・戰鬥數字與金幣標籤

- `58e359c` 讓傷害和 EXP 從角色資訊上方開始上浮。 `0a3ae1c` 讓被裁到的世界金幣標籤避開角色資訊與附近名牌。嫩芽林道基準的紅色傷害數字完全被遮住，5 金幣標籤的繪製區域約三成被遮住。
- Node 24.22.1 跑完 98 檔、893 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級以方向鍵引來蝸牛、受擊、普通攻擊及擊倒，取樣的傷害、EXP 和金幣標籤都與角色資訊無重疊。另一樣本按住 Z 後金幣 15,323→15,328。較高平台的右側追蹤欄遮擋未成功重現，其他瀏覽器、實體音訊、全螢幕、正式 Playroom 帳號和雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta376-release/validation.log) · [受擊基準](../../output/playwright/continuous-20261129/combat-lure-hud-beta375/combat-feedback.png) · [正式受擊](../../output/playwright/continuous-20261129/beta376-release-combat/player-damage.png) · [正式攻擊與 EXP](../../output/playwright/continuous-20261129/beta376-release-combat/hit-and-exp.png) · [拾取紀錄](../../output/playwright/continuous-20261129/beta376-release-gold/verify-wolf-hud.js.log)
- 版本提交 `3b83570`，Actions `47371145245` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 118,761,932 bytes。下一項處理 640×360 角色本身被遮住。已在嫩芽林道入口用實驗樣式確認左上位置可露出角色，Space 可回木葉鎮。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.376) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47371145245) · [角色遮擋](../../output/playwright/continuous-20261129/hero-profile-short-beta376/hero-before.png) · [移位樣本](../../output/playwright/continuous-20261129/hero-profile-short-beta376/hero-top-left-experiment.png)

## v1.0.0-beta.377・小視窗角色與通行回饋

- `afa3af1` 將一般短視窗的角色資訊移到左上並收窄，露出地面角色，也保留木葉鎮上層 NPC 的空間。 `7ee4968` 把左側世界通知納入出口避讓，畫面上緣空間不足時，左側方向提示可顯示在通知下方。
- Node 24.22.1 跑完 98 檔、894 項，型別、內容、正式建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 驗過 608×342、640×360 大字級的左上 HUD，並核對 960×540 的位置。在嫩芽林道用方向鍵移動、在兩處按 Space 出現通知，出口名稱與箭頭可讀，靠近後以 Space 回木葉鎮。另核對城鎮夜嵐、訓練靶和地面角色。未逐圖重測，實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號與雲端未驗。[封裝驗證](../../output/playwright/continuous-20261129/beta377-release/validation.log) · [林道入口](../../output/playwright/continuous-20261129/beta377-release-route/forest-left-hero.png) · [近處出口](../../output/playwright/continuous-20261129/beta377-release-route/forest-context-toast.png) · [畫面邊緣出口](../../output/playwright/continuous-20261129/beta377-release-route/forest-edge-toast.png) · [木葉鎮](../../output/playwright/continuous-20261129/beta377-release-town/town-training-approach.png)
- 版本提交 `233a327`，Actions `47373213758` 成功。GitHub prerelease 的 `game.zip` 已上傳，大小 118,762,042 bytes。下一項處理 640×360 的商店買入原因。手動輸入 35 瓶後，預覽顯示需要 700 金幣，但原因整段落在可視範圍下方。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.377) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47373213758) · [買入原因基準](../../output/playwright/continuous-20261129/shop-reason-beta377/price-cause.png)

## v1.0.0-beta.378・買入與裝備限制

- `2e724af` 把買入限制放在報價旁，並與數量欄關聯。`35d321c` 讓背包的裝備限制隨按鈕一起出現。
- Node 24.22.1 跑完 98 檔、894 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級驗過 35 瓶小紅藥水的金幣不足原因，改成 2 瓶後一次點擊成交，金幣 100→60。Lv.29 在背包檢視日井誓刃時，Lv.30 限制和停用按鈕均可見。未逐一驗其餘物品、其他瀏覽器、實體音訊、全螢幕、正式 Playroom 帳號和雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta378-release/validation.log) · [買入限制](../../output/playwright/continuous-20261129/beta378-release-buy/price-cause.png) · [裝備限制](../../output/playwright/continuous-20261129/beta378-release-equip/equip-required-level-button.png)
- 版本提交 `fb6b7d7`，Actions `47374405243` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,762,070 bytes。下一項核對技能點不足的提示是否與學習按鈕一起可見。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.378) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47374405243)

## v1.0.0-beta.379・技能與能力點提示

- `81f9ea4` 讓技能學習限制與停用按鈕相鄰。 `288ceb7` 把 AP 用完時的說明移到能力點與 EXP 顯示附近。
- Node 24.22.1 跑完 98 檔、894 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 大字級以 K 開技能、捲到學習按鈕時看得見「可用 SP 不足」。Lv.29、AP 為零時，以 C 開啟能力面板，首屏已可看到升級取得 5 AP。未逐一驗所有技能與面板、實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta379-release/validation.log) · [技能限制](../../output/playwright/continuous-20261129/beta379-release-skill/skills-low-sp-at-action.png) · [能力點提示](../../output/playwright/continuous-20261129/beta379-release-ap/ap-restriction.png)
- 版本提交 `074d6c8`，Actions `47419147441` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,762,067 bytes。下一項是進場特效下載，四職業的基準各取得 1,215,850 bytes，當中有 684,405 bytes 為劍士專用素材。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.379) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47419147441) · [特效基準](../../output/playwright/continuous-20261129/class-vfx-beta379/verify-wolf-hud.js.log)

## v1.0.0-beta.380・進場特效下載

- `8c8e824` 依職業載入技能特效。 `a832233` 在角色已滿級時略過升級圖，保留仍可升級角色的效果。
- Node 24.22.1 跑完 98 檔、896 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。關閉瀏覽器快取後，正式 ZIP 的 Lv.30 弓箭手、法師、盜賊進嫩芽林道各載入 130,062 bytes 的特效素材，基準各為 1,215,850 bytes。劍士載入 814,467 bytes，並以快捷鍵施放重斬、橫掃及堅韌守護。弓箭手以 Space 回城仍未請求升級圖。Lv.29 在晨光營地正常擊倒蝸牛升至 Lv.30，升級圖載入 401,383 bytes，畫面顯示升級。未量測正式 Playroom 網路、實體音訊、其他瀏覽器、全螢幕、正式帳號或雲端。[封裝驗證](../../output/playwright/continuous-20261129/beta380-release/validation.log) · [正式下載量與換圖](../../output/playwright/continuous-20261129/beta380-release-vfx/verify-wolf-hud.js.log) · [升級畫面](../../output/playwright/continuous-20261129/beta380-release-level/reached-level-30.png)
- 版本提交 `fc2994c`，Actions `47420494573` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,762,106 bytes。下一項處理擊倒怪物時的 EXP 與傷害數字重疊，晨光營地已重現。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.380) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47420494573) · [重疊記錄](../../output/playwright/continuous-20261129/combat-exp-overlap-beta380/verify-wolf-hud.js.log)

## v1.0.0-beta.381・連擊與經驗值

- `31a3f9d` 讓 EXP 依擊倒傷害的實際文字範圍上移。 `e9f4ab6` 讓短時間連續命中的數字用實際大小錯開。
- Node 24.22.1 跑完 98 檔、896 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 驗過晨光營地擊倒蝸牛後的 EXP、傷害與 Lv.30 升級，以及盜賊在雪痕海岸打出的兩次連刺暴擊。取樣的繪製區未重疊，連刺採樣以各文字的 Canvas 來源區分同字樣的相鄰畫格。其餘技能、實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未逐一驗。[封裝驗證](../../output/playwright/continuous-20261129/beta381-release/validation.log) · [擊倒與經驗值](../../output/playwright/continuous-20261129/beta381-release-exp/reached-level-30.png) · [雪狼連刺](../../output/playwright/continuous-20261129/beta381-release-stab/dual-hit.png)
- 版本提交 `e3c9c34`，Actions `47422123533` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,762,203 bytes。下一項是追蹤欄遮擋，已在嫩芽林道用正常攀爬和攻擊重現整個傷害數字被遮住。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.381) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47422123533) · [上層遮擋基準](../../output/playwright/continuous-20261129/combat-tracker-overlay-beta381/tracker-overlay.png)

## v1.0.0-beta.382・上層戰鬥與掉落標籤

- `c6409aa` 為追蹤欄下方的數字預留完整上浮距離。 `2be0fda` 讓被追蹤欄遮住的金幣往下避開，同時保留正常拾取。
- Node 24.22.1 跑完 98 檔、898 項，型別、內容、建置及 Playroom tools 1.2.0 封裝驗證通過。正式 ZIP 在 640×360 用正常方向鍵攀上嫩芽林道、擊倒蝸牛並以 Z 獲得 5 金幣。基準的傷害完整被追蹤欄遮住，金幣標籤約 89% 被遮住，正式封裝取樣兩者均無重疊。其他場景與技能、實體音訊、全螢幕、其他瀏覽器、正式 Playroom 帳號及雲端未逐一驗。[封裝驗證](../../output/playwright/continuous-20261129/beta382-release/validation.log) · [金幣基準](../../output/playwright/continuous-20261129/coin-tracker-overlay-beta381/verify-wolf-hud.js.log) · [正式操作與量測](../../output/playwright/continuous-20261129/beta382-release-overlay/verify-wolf-hud.js.log) · [正式畫面](../../output/playwright/continuous-20261129/beta382-release-overlay/tracker-overlay.png)
- 版本提交 `7e7a390`，Actions `47423180436` 成功。GitHub prerelease 已上傳 `game.zip`，大小 118,762,309 bytes。下一項處理同一平台的角色遮擋。實驗樣式顯示淡化追蹤欄可露出角色，後續核對滑鼠與鍵盤閱讀。[預覽版](https://github.com/TommyLamm/brightwood-first-oath/releases/tag/v1.0.0-beta.382) · [Actions](https://github.com/TommyLamm/brightwood-first-oath/actions/runs/47423180436) · [原版畫面](../../output/playwright/continuous-20261129/upper-tracker-readability-prototype/upper-platform-default.png) · [淡化樣本](../../output/playwright/continuous-20261129/upper-tracker-readability-prototype/upper-platform-dimmed.png)
