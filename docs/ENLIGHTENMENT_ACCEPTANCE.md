# 悟道臺：節點與道途驗收

日期：2026-09-29。修行成長第四批；只修改 Pixel-RPG。

## 可操作內容

- 行旅選單 → 修行成長 → 悟道臺；青禾村阿榆 → 前往悟道臺。原靈根服務保留。
- 四系節點：戰鬥、功法、丹道、器道各 15 點，五層、每層三點。道圖標示已悟／可悟／未符條件；選取節點查看境界、區域、前層資格、原花費及未生效提示。
- 五條道途：劍、體、法、丹、器，各二十層，顯示目前／下一層數值、效果里程碑、剩餘點數與領悟費用。
- 沿用翡翠與紙本介面，接入 60 張節點圖片及原 `technique-enlightenment-atlas.webp` 的五個道途圖格。類別、道途、節點列及確認按鈕可用方向鍵巡覽，Enter 操作，Esc 回地圖。
- 兩個分頁共用原悟道點數，沒有另加貨幣、劇情門檻、免費領取或重置規則。

## 原規則與局部修復

- 節點使用 `CultivationSystem.learnNode` 的原判定與扣點。第二層起需同系前一層任兩點；境界、區域及 `cost` 都取原資料。已領悟不能重複消耗。
- 道途使用原 `enlightenPath`、`ENLIGHTENMENT_PATHS.costs/effects`。每次只升一層，最高二十層；第一層 50 點，第二十層 26,214,400 點，未到新的效果層不增加表列數值。
- 原資料同時保存 `player.enlightenment.points` 與 `player.cultivationSystem.enlightenment.points`。舊道途只扣前者，但 expanded UI 會取兩者最大值，可能把已花點數補回。本批新增共用 `adjustEnlightenmentPoints`，道途支出與原戰鬥悟道獎勵均同步兩份餘額，節點提交也保留原雙向同步。
- 為舊存檔保留原最大值合併，避免遺失尚未併入的戰鬥獎勵。舊道途轉節點的既有遷移映射沿用；沒有發放新的遷移獎勵。
- 原生操作先確認，再核對角色、點數、已學節點、道途層數、境界與區域；戰鬥或結算中阻擋。暫停原函式中途保存／舊視窗，最後以原存檔管線保存一次。
- 寫入失敗還原操作前 gameState 與屬性，連點不重複扣點。此證據涵蓋測試注入的寫入例外，不宣稱所有儲存異常均可恢復。

## 驗證與證據

全部瀏覽器測試為 Playwright 新建隔離 context。高階境界、區域及資源僅放入測試 fixture，不修改玩家角色；手機為 Chromium 觸控與尺寸模擬，未在實體手機驗證。

- `node tests/test-pixel-enlightenment.cjs`：67 項瀏覽器斷言，桌機 1440×900、直向 390×844、橫向 844×390。涵蓋入口、方向鍵、缺點數、取消、節點及道途連點、兩種保存失敗還原、獎勵使報價過期、交替扣點不回補、劍道屬性、重載、舊視窗未開、畫面無橫向溢出。
- 同支測試另做 12 項 8322 HTTP 200 與本地來源 SHA-256 比對；HTTP 證明載入的來源，與 UI 操作證據分開。
- `node tests/test-pixel-enlightenment-safety.cjs`：43 項瀏覽器斷言，包含真仙／區域／前層條件、第五層領悟、二十層上限、五道扣點、法道技能傷害未生效提示、三種戰鬥道途屬性且重算不累積、舊道途遷移、未併入獎勵、戰鬥阻擋、九角色切換與匯入匯出、實際阿榆交談及 61 個圖片檔解碼。
- 安全測試另在瀏覽器中對 60 個節點執行原引擎報價迴圈，核對消耗、前置、重複領悟及輸入不變；這是程式斷言，並非人工操作 60 次。
- `node tests/test-pixel-enlightenment-points.cjs`：11 項點數資料層檢查，包括遷移、扣點後獎勵、餘額不足、無效增量、兩角色隔離及數值上限同步。
- 既有四項回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關回歸通過：`tmp/test-cultivation-content-catalog.js`、`tmp/test-cultivation-system-engine.js`、`tmp/test-cultivation-system-integrity.js`、`tmp/test-cultivation-expanded-ui.js`、`tmp/test-cultivation-save-migration.js`、`tests/test-pixel-save-slots.cjs`（38 項）。
- `tests/test-pixel-battle-compatibility.cjs`：31 項既有九職業瀏覽器回歸。實際移動遭遇、原職業戰鬥、勝利保存失敗重試不重複結算、滿包及回村流程通過；不代表長時間平衡測試。

成功報告位於 `tmp/enlightenment-qa/results.json`、`safety.json`、`points.json`；戰鬥證據為 `tmp/battle-qa/compatibility.json`。三尺寸畫面為 `desktop/portrait/landscape-nodes.png`、`-paths.png`、`-detail.png`。

## 保留的既有缺口

1. **60 個節點的 bonus 尚無正式運算消費端**。目前保存領悟紀錄，仍按原價扣點。道圖、節點詳情與確認頁均事先明示，不宣稱節點戰鬥／生產效果完成。
2. 原道途的攻防、氣血、暴傷、穿透等既有數值仍走原屬性計算與成長倍率。法道 `skillDamage` 雖寫入角色欄位，但尚無正式戰鬥消費端，數值表、效果里程碑與領悟前提示均標明尚未生效。道途 special 文案尚未完整實作；新頁不把它當成已生效技能。
3. 丹／器道效率尚未影響製作；原成功率接舊製作流程，新丹房／鍛爐未接入這些加成。兩條道途頁均提示，不改原成功率公式或新增倍率。
4. 節點無重置／退款規則，本批未另創。法寶、淨心事件、天賦、副本與故事仍待後續。
5. 下一批為法寶管理，等待使用者驗收。本批只完成悟道臺操作與點數一致性修正，不代表階段五所有玩法完成。

## 修改範圍

新增 `js/pixel-enlightenment.js`、`css/pixel-enlightenment.css`、三支 `tests/test-pixel-enlightenment*.cjs` 及本文件。

更新 `js/cultivation-system.js`、`js/cultivation-expanded-ui.js`、`js/game.js` 的點數及原生呼叫支援；`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-ui-art.js`、`index.html` 的入口與快取版本；README、功能對照表及入口清單。

既有檔案修改前備份後綴：`.bak.20260929-185737-391209`。未 commit、push 或部署，未修改 Idle-RPG。

## 2027-01-02 後續調整

- 道途效果表顯示實際生效的數字：攻擊、防禦、氣血、暴擊傷害、穿透、減傷已乘修行成長倍率 1.55。原本互相矛盾的兩句說明改成一句。
- 丹道的煉丹效率、煉丹成功率，以及器道的鍛造效率、法道的技能傷害，像素版沒有任何程式讀取，表上標「（尚未生效）」。
- 器道的鍛造成功率有用在法寶煉製，提示改成實際情況。
- 頁首寫出悟道點來源：一般戰鬥勝利給該場歷練的一成，渡劫不給。
- 驗收：`node tests/test-enlightenment-shown-values.cjs`（15 項）。
