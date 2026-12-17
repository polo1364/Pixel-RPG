# Wan 故事版開場

> 2026-11-20 起正式入口已改用故事版 v5，見 [OPENING_REDO_SCRIPT.md](OPENING_REDO_SCRIPT.md)。本文件為前一版（v4）的歷史紀錄，成片 `assets/opening/wan-story/` 已於 2026-12-17 刪除，`tests/test-opening-wan-data.cjs` 一併移除；`art-source/opening-wan-story/` 仍保留 13 段整理後的片段與製作計畫。下方指令僅供參考。

範圍：Pixel-RPG。120 秒、13 個鏡頭、16:9、1280×720、30fps。沿用九條獨立序章、人物身分、固定鏡頭、原文字幕及現有環境音。古樹失光後，九條路線分別察覺與查驗異常，最後引向青雲山麓；不新增共同隊伍、襲村、反派或謎團答案。

現行製作版本為v4，使用者授權的總保守預算上限US$15.50（包含15筆舊任務US$13.60），任務與影片分別位於 `art-source/opening-wan-story/v4/`、`assets/opening/wan-story/v4/`。v3已通過的11段直接複用、不再生成，只重做狂戰與影殺19秒。下方v1／v2／v3記錄屬歷史結果；最終完成狀態以本次交付／瀏覽器驗收紀錄為準。

## 製作與接入

- `tools/prepare-opening-wan.cjs` 使用正式 v3 場景繪製器輸出無字幕、無轉場首幀。每個鏡頭的動作提示、秒數、角色及正式劇本引用保存於 `art-source/opening-wan-story/production-plan.json`。這份計畫及所有首幀存在，不代表影片已生成。
- `tools/generate-opening-wan.ps1` 使用現行原生 Wan 工具記錄中的新加坡 Workspace；不修改桌面的 Wan-API 工具與既有任務。Windows 加密憑證僅在程序記憶體解密，不寫入專案。
- 採 `wan3.0-video`、`720P`、首尾幀模式、`ratio:adaptive`、`audio:false`、`prompt_extend:false`。本次依官方牌價每秒 US$0.10 保守預留，總額最多 US$15.50；折扣與免費額度不作為增加生成量的理由，不自動建立付費重做。
- 每段提交前先保存預算與 `SUBMITTING` 狀態，成功回應再保存 task ID。查詢或下載失敗只續查同一任務。POST 結果不明時保留預算，必須先查 Workspace 任務歷史；不能刪除收據後重新提交。已有收據時再次 Submit 不建立新任務。單一程序鎖防止同時重複提交。
- `tools/render-opening-wan.cjs --review` 產生每半秒取樣的順序畫面，僅供檢視。逐鏡頭需確認完整動作、像素風格、人物與裝備穩定，不能將畫面變化量等同品質驗收。
- `--assemble` 在13段都下載及媒體驗證成功後，產生 `assets/opening/wan-story/v4/cinematic.mp4` 與 `仙途行旅-Wan故事開場.mp4`，仍不修改遊戲入口。固定每段原秒數，轉場包含在鏡頭時間內；原字幕與原 AAC 音軌保留。
- `--activate` 要求 `review/approval.json` 的13個唯一鏡頭均為PASS，且原片雜湊與已檢視檔案一致；另核對組片計畫、13段原片、成片、字幕文件、候選時間軸及劇照的交付雜湊，防止接入被替換或過期的成片。字幕由封存計畫的原文與時間產生，不依赖可漂移的舊ASS。此紀錄只能在實際檢視後建立。工具備份並更新開場時間軸與快取版本，保留既有減少動態版本。接入後還需實際瀏覽器驗收，失敗時使用已保存的入口備份回復。

## 指令

在 Pixel-RPG 根目錄使用既有8322服務。Node 工具需可載入 Sharp 與 Playwright；此環境使用 Codex bundled dependencies 的 NODE_PATH，沒有安裝新套件。

```powershell
# 首次準備用 prepare；已有封存任務時直接續查，不重新準備。
& tools/generate-opening-wan.ps1 -Action DryRun
& tools/generate-opening-wan.ps1 -Action Submit -Shot tree
& tools/generate-opening-wan.ps1 -Action Status -Shot tree
& tools/generate-opening-wan.ps1 -Action Download -Shot tree
node tools/render-opening-wan.cjs --review --shot tree
```

其餘鏡頭依 production-plan 順序逐段提交、查詢與下載。API非同步任務使用同一task ID續查，下載網址不保存至公開文件。所有13段完成並逐段檢視後才組片與接入。

```powershell
node tools/render-opening-wan.cjs --assemble
node tests/test-opening-wan-data.cjs
& tests/test-opening-wan-api.ps1
node tools/render-opening-wan.cjs --activate
```

資料基準檢查必須在接入前執行；接入後原時間軸與播放器快取預期已改變，應驗證新交付雜湊、快取值與瀏覽器行為，不重跑舊入口的雜湊要求。

## 驗證邊界

準備檢查驗證13張720P首幀、9條路線、22處現行原文引用、字幕時間與来源雜湊。API模擬測試驗證DryRun、參數、續查、POST結果不明、預算上限及來源漂移；模擬測試不證明真實API或影片品質。

真實任務僅在 `SUCCEEDED`、影片下載及FFprobe檢查通過後記錄生成成功。最終接入需在隔離瀏覽器context完成120秒正常播放、手機直式／橫式／小手機字幕與控制項、跳過、重播、音量、媒體錯誤可退出、快捷鍵與存檔隔離。實體手機及人工聽感另行標示，不以歷史報告替代本次證據。

候選片可使用 `node tests/test-opening-wan-browser.cjs --candidate` 在隔離context攔截開場時間軸、測試Wan影片。此模式只在測試context載入候選時間軸，不寫正式入口；報告標示 `ISOLATED_CANDIDATE`，不能當作正式接入驗收。預設模式驗證正式入口。

## 首版歷史結果（2026-10-05）

古樹6秒任務已SUCCEEDED並下載，FFprobe確認1280×720、30fps、H.264。順序畫面檢視發現生成了兩名原本不存在的人物，樹冠光效過強，判定FAIL；已停止其餘付費提交，未組成120秒新影片、未修改正式入口、未完成新版瀏覽器驗收。任務紀錄預留US$0.60；平台實際金額需查帳單，不把預留額當成實付額。

來源準備後，其他工作改動index.html。新流程只核對其開場載入標籤，保留其他選單修改；劇本、場景、人物、播放器及音軌仍逐檔核對。原始準備雜湊保留，不將選單漂移改寫成來源驗證通過。

首版提交提示含泛用的「左側NPC與右側主角」描述，即使純環境鏡頭也帶入人物語意。新版提示建構已改成純環境鏡頭專用無人規則；後續v2已實際重做古樹，結果見下節。首版production-plan與任務收據保持原樣，不重新整理或覆蓋，以免失去計費與來源追溯。

## 第二版與重做授權（2026-10-05）

使用者已同意重做古樹6秒、將保守总預算上限調為US$12.60。`tools/revise-opening-wan.cjs` 建立獨立且不可覆寫的 `art-source/opening-wan-story/v2/production-plan.json`，保留原計畫、收據和失敗影片；輸出在 `assets/opening/wan-story/v2/`。

v2預算計算包含原失敗任務的US$0.60預留額，核對其收據雜湊；新的120秒最多再預留US$12。舊計畫的Submit被禁用，查詢與下載仍可指定舊計畫。古樹重做使用無人提示與首尾幀，實際結果未再新增人物，逐半秒畫面檢視通過；此結果不代表剩餘影片或完整接入完成。其餘鏡頭依原劇本、時序、更新後的人物提示逐段生成與檢視。

新增API模擬測試覆蓋首尾幀、舊費用計入總額與舊收據被改動時禁止提交，共14項通過。接入驗收使用 `node tests/test-opening-wan-browser.cjs`，核對實際Wan來源和720P解碼，沿用原控制、快捷鍵與存檔隔離案例。

### v2實際品質結果與後續提案

- 古樹6秒已SUCCEEDED、下載與逐半秒畫面檢視PASS；並在桌機1440×900、手機直式390×844、橫式844×390、小手機320×568隔離Chromium contexts正常速度播放完整6秒，實際解碼1280×720。這是原始影片解碼，不是正式遊戲接入或實體手機驗收。
- 道法10秒已SUCCEEDED並下载，逐半秒20張畫面有展開經頁、指向古樹與轉頭回應；但中途人物明顯放大、裁成近景，偏離原固定全身構圖，品質FAIL。原片、收據與檢視紀錄保留，不啟用。v2 approval維持PARTIAL，其他11段尚未提交。
- 目前保守預留合計US$2.20：原失敗古樹US$0.60、通過的重做古樹US$0.60、未通過的道法US$1。此合計不代表已查帳單的實付金額。
- 已準備其餘12鏡頭的結束參考畫面與固定人物尺度提示，提案位於 `v2/rework/first-last-frame-proposal.json`。沿用通過的古樹，重做道法並生成其餘11段，完整計画按牌價上限為US$13.60；超過目前US$12.60授權，未新增付費任務，等待另行確認。

## 第三版授權與進度（2026-10-05）

使用者已明確同意道法10秒重做與US$13.60總上限。v3封存三筆舊任務收據（US$2.20），直接複用通過的古樹、不新增古樹任務；其餘114秒按牌價最多US$11.40。v3所有人物鏡頭使用首尾幀和固定全身尺度約束。v2最後的提案狀態為當時歷史，v3已獲授權。

道法v3已下載且通過逐半秒20張畫面檢視：人物維持原全身構圖、展開經頁與反應動作可辨認。正式入口仍保留現行版本，直到13鏡頭全部驗收、組片與瀏覽器檢查完成。

API模擬安全檢查已擴至18項，包含v3複用不重複POST／計費、三筆US$2.20舊費用計入總額、複用影片被改動則拒絕驗證。資料檢查213項涵蓋首尾幀雜湊與人物尺度提示；它們不代表生成動作品質。

v3目前明確品質問題：狂戰4.5秒細節圖中細繩懸浮在兩人手掌之間；影殺6秒細節圖中桌上追令仍在、主角手中另新增白紙。兩段均為FAIL，獨立視覺覆核一致。記錄與原片保留，不自動付費重做，也不因其他鏡頭通過而啟用整片。

## v3交付與驗收結果（2026-10-05）

13段影片皆下載完成，原始任務及媒體雜湊保存在v3/tasks；含古樹複用11段PASS、狂戰與影殺2段FAIL，詳見v3/review/approval.json。完整120秒無字幕片、字幕版與候選timeline已輸出於assets/opening/wan-story/v3。delivery-checks.json確認兩片1280×720、30fps、H.264、AAC、120秒，原環境音AAC封包雜湊一致，字幕由原21組文字／講者產生。

已執行完整候選瀏覽器測試90項：正常速度120秒播放、13鏡頭對應字幕、逐鏡头跳過、暫停／繼續、開啟聲音、重播、焦點／快捷鍵隔離、創角／九欄存檔與章節進度保存、媒體失敗可退出、減少動態沿用原片；桌機1440×900、手機390×844／844×390／320×568的字幕與控制邊界通過。證據為tmp/opening-wan-qa-candidate/report.json與截圖，模式ISOLATED_CANDIDATE；沒有切換正式入口，也未在實體手機測試。

資料213項、API安全模擬18項、提示／字幕與拒絕接入測試通過。JS工具需要設定Codex bundled dependencies的NODE_PATH，直接執行未設定NODE_PATH會找不到playwright；此為依賴環境，設定後通過。

已備妥未提交的兩段修正提案：v3/rework/contact-v3/prop-contact-proposal.json。使用正式場景繪製器的獨立副本，只調整繩端靠近主角掌心、追令移至主角手掌及以前景重繪原手掌像素露出握持點；正式renderer未改。提示明確單一道具與手掌先接觸再交接、保留雙刃與同手握持。參考圖獨立覆核無明顯懸空或第三隻手，但不等於重製影片已通過。19秒重做須另行同意US$1.90追加、總上限US$15.50；目前仍為待授權，不送新任務。

目前全部歷次任務按牌價保守預留US$13.60。這是封存收據合計，未查平台帳單實付額。品質不合格因此保留原正式開場；播放器與遊戲進度未改。

## v4授權與進度（2026-10-05）

使用者已明確同意只重做狂戰9秒／影殺10秒、總上限US$15.50。v4封存15筆唯一舊付費任務與收據，合計US$13.60；已通過11片按相同雜湊複用，新增預留均為0。只有兩個新任務再預留US$0.90／1.00；提交階段入口保持原版，13段驗收通過後才切換。

安全模擬22項通過，v4新增限定只能提交這兩段19秒、計入所有US$13.60舊費用、複用不POST或重計；新計畫存在後v3不能再Submit。資料225項在接入前通過。

兩段重做已下載並通過順序取樣、完整解析度道具／握持細節及獨立視覺覆核。狂戰有NPC與主角靠近的交接，細繩由手支撐；主角暫掛左刃在腰側再接繩，沒有第三臂或明顯懸空刀柄。影殺取紙後桌上只剩茶碗，同一張破邊墨痕追令在主角手中，沒有新增白紙。v4/review/approval.json共13段PASS，11段與原通過片雜湊相同。

最終120秒無字幕／字幕影片已組合，1280×720、30fps、H.264／AAC檢查及原音軌封包雜湊通過；delivery-checks.json封存所有交付雜湊。已切換timeline與index/player快取至wan-story-v4，三個入口備份後綴為.bak.20261004184401585。activation-checks.json確認入口read-back、其他來源未改與總預留US$15.50。

正式8322入口瀏覽器90項通過，模式LIVE_ACTIVATED：正常速度完整120秒、13鏡頭與字幕、逐段跳過、暫停／繼續／聲音／重播、桌機／390×844／844×390／320×568字幕控制邊界、快捷鍵與焦點隔離、創角／九欄存檔／章節進度、減少動態原片及媒體失敗可退出。永久報告與截圖位於v4/review/browser/，activation-checks.json綁定報告及視覺驗收雜湊。沒有實體手機或Safari實機證據，也未查實付帳單。

恢復原開場時只以.bak.20261004184401585回復assets/opening/timeline.json、js/pixel-opening.js、index.html三個入口；原1080P影片及減少動態版本仍在。若此後index.html有其他選單修改，先保留該修改，再局部還原開場載入版本，不整份覆蓋。

## 官方依據

- [Wan3 API](https://www.alibabacloud.com/help/en/model-studio/wan3-video-generation-api-reference)
- [新加坡區計費](https://www.alibabacloud.com/help/en/model-studio/model-pricing)
