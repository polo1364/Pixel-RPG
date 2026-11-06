# 奇物商人：每日雲遊與問緣客影音

日期：2026-10-06。僅 Pixel-RPG；未 commit、push 或部署，不更動使用者存檔。

## 行為

- 目前 18 張一般城鎮、村落與區域地圖皆可抽中，不受角色解鎖進度篩除；室內、副本、時辰秘境、五行秘境、無盡塔及故事場景除外。
- 台灣時間 00:00 換日，以日期與排序後的地圖 ID 決定位置。同日所有角色及重登皆一致，隔日可能再次抽中同圖。使用裝置時間，沒有新增伺服器時間來源。
- 每次進入／載入角色均提醒當日地圖，寫入行旅日誌；地圖公告持續顯示，行旅選單可查看行蹤。尚未解鎖地圖仍須符合原通行條件。
- 商人只存在於當日地圖；座標連通出生點、避開通道和設施。不再常駐青雲城奇物商店室內。
- 只有靠近當日實體 NPC 才能核對及抽取；跨日刷新位置、移除舊 NPC、取消舊確認。既有成功收據保留，不重複給獎。
- 武器／防具／飾品三類、首次免費與使用後 72 小時恢復、付費 200 裝備碎片、原品階及自動整備規則維持。

## 專屬角色與語音

問緣客：半面玉罩、煙紫與米白不對稱衣袍、月牙形三層器匣、三封箋及朱紅方印。使用 `assets/pixel-npcs/curios-merchant.png`，透明 RGBA 1182×1330；對話裁切已測量不透明邊界，地圖沿用全角色共用 48px 可見高度與固定腳底規則。

ElevenLabs 官方網頁，Kevin Tu - Natural, Steady and Calm，Eleven v4；三次生成均保存候選 1。專屬的是角色台詞及檔案，並非獨佔或複製聲線。原檔、WAV 母檔、來源雜湊與音量記錄位於 `art-source/audio/curios-merchant/processing-report.json`。

1. 「在下問緣客，只問器緣，不問來路。」約 4.05 秒。
2. 「三封箋，三分緣。挑一類，且看奇物認不認你。」約 5.56 秒。
3. 「今日在此歇腳，明朝隨緣換道。想尋我，留意行旅公告。」約 6.53 秒。

三個 MP3 位於 `assets/audio/npc/curios-merchant-{1,2,3}.mp3`。對話開啟沿用 `npc_open`，隨機且同 NPC 不連續重複；關閉停止、靜音及音量控制沿用既有混音器，其餘商人聲音不變。完整台詞不截斷，只轉單聲道 48kHz 並降低增益；輸出峰值均低於 -8.8 dBFS，無數位削波。

## 驗證記錄

隔離瀏覽器 context，不讀取使用者存檔；需要等級的案例只提升測試角色。

| 指令（node tests/） | 本次結果 |
| --- | --- |
| test-pixel-curios-roaming.cjs | PASS 2,138；366 天、全部 18 張地圖、安全位置、換日、靠近檢查 |
| test-pixel-npcs.cjs | PASS 3,501；156 張地圖及 28 種獨立外觀 |
| test-pixel-npc-collision.cjs | PASS 1,179 |
| test-pixel-curios.cjs | PASS 96 + 10 HTTP |
| test-pixel-curios-safety.cjs | PASS 46 |
| test-pixel-curios-reveal.cjs | PASS 349；18 張特效截圖 |
| test-pixel-audio-core.cjs | PASS 619；專屬映射、不連續重複、關閉／靜音及既有聲音回歸 |
| test-pixel-curios-roaming-browser.cjs | PASS 76；桌機、手機直式與橫式 |
| test-pixel-actor-size.cjs | PASS 783 + 14 HTTP；包含問緣客的共用 48px 可見高度 |

桌機 1440×900、手機直式 390×844、橫式 844×390 的登入／重登公告、遠端拒絕抽取、跨日拒絕舊確認、三類入口與一次免費抽取、專屬立繪與實際對話採樣播放，由 `test-pixel-curios-roaming-browser.cjs` 驗證；最新數字及截圖在 `tmp/curios-roaming-qa/results.json`。公告遮擋另以 HUD 邊界檢查。全部 NPC 的共用可見高度由 `test-pixel-actor-size.cjs` 驗證，結果在 `tmp/actor-size-qa/`。

限制：手機為瀏覽器模擬，未實體手機驗證；音訊已解碼、量測並驗證播放事件，未由代理聽辨發音與演出品質。使用者可直接播放交付音檔審聽。沒有變更價格、戰鬥、解鎖條件或存檔結構。
