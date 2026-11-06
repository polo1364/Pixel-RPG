# 劇情開場影片

120 秒、16:9、1280×720、24 fps。使用十一張事件插畫、十三段固定鏡頭與 0.5 秒淡化。依使用者反映畫面晃動，所有版本已移除推鏡及縮放。九職業在自己的序章場景中出現，不表示九人同隊或同時在村裡。沒有新增對白、失光原因或結局。

起：失光的古樹與護路經。承：誓箋、試鐘與血印。轉：追令、斷劍、鎖環、報表、雲羽。合：仍有生機的枝葉、通往山麓的路，帶回觀察而非預設答案。

字幕逐字引用 `js/pixel-story-data.js`，敘述標示「序章原文」，對白標示原說話者。古樹失光、九篇序章事件、出村查證皆可在 `art-source/opening-film/manifest.json` 的 source 欄追溯。最後片名取自主選單。角色武器保持完整，桌上的劇情斷劍是獨立道具。

插畫以正式職業立繪、村民外觀和當前場景配置為參考，由內建 image_gen 製作；提示保存在 `image-prompts.json`。模型產生的紙面墨跡只是不可辨讀的視覺紋理，字幕才是正式原文。插畫是場景改編，不是像素地圖的精確截圖。

`assets/opening/仙途行旅-劇情開場.mp4` 為可獨立觀看的字幕版。遊戲播放 `cinematic.mp4`，文字由時間軸同步顯示，手機可使用較大的字幕；減少動態效果設定使用 `reduced.mp4`。兩個遊戲版本均使用固定鏡頭；三版均只有低音量合成風聲，沒有配樂或旁白。

遊戲每次開啟自動無聲播放；跳過、Escape、暫停、繼續、聲音開關及主選單重播皆由獨立模組處理。切入背景暫停，返回時尊重手動暫停。退出移除影片來源並釋放媒體播放資源，恢復原焦點與 viewport。片頭模組不呼叫創角、載入、戰鬥、任務或保存函式。影片失敗仍可跳過。

重建（先安裝 FFmpeg 並加入 PATH）：

```powershell
node tools/prepare-opening-film.cjs
node tools/render-opening-film.cjs
node tools/render-opening-film.cjs --reduced
node tests/test-pixel-opening-data.cjs
node tests/test-pixel-opening.cjs
```

瀏覽器測試需要 Playwright；可用 PLAYWRIGHT_MODULE 指向已安裝套件。測試使用全新隔離瀏覽器資料，完整片頭以正常速度實播一次；不讀寫使用者瀏覽器的角色。報告及各段截圖存於 `tmp/opening-qa`。
