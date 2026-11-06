# 72 位服務 NPC 聲線分配提案 — 2026-10-09

最新決定：使用者已改為「不用訓練」。現採共用生成引擎、逐角色提示詞音色設計，不做專屬權重微調；下列舊聲線分配表仍未採用。新試音規格見 `art-source/audio/npc-voice-design-20261009/briefs.json`。

歷史狀態：當時已否決，不得依此表生成或替換。當時使用者要求「連語音生成模型也不要共用」；最新規格已改為上方的不訓練方案。

以下分配表僅保留歷史紀錄；獨立權重與底模的舊問題已由「不訓練、逐角色音色設計」取代。遊戲目前仍使用先前 216 段、三種共用聲線的錄音，尚未達成逐角色專屬音色與台詞；未將其標為新需求完成。

從官方中文／性別篩選收集 120 個候選，排除自訂費率；另核对既有長者 Hilde。依服務職責分配 72 個不同供應商 voice ID，保留燈定的 Kevin Tu、陸汐的 Julia、盧婆的 Hilde，另 69 人需重製 207 段。此為聲線配置提案，不代表 72 位不同真人配音員或已通過聽感驗收。

新聲線以中文原生或標準／臺灣／北京華語描述為優先，避開粵語、機械聲與強烈悲傷的表演。角色性別與原年齡保持不變。Hilde 為 German +14 且有自訂費率，此提案只保留既有三段，不提交新生成。

頁面曾顯示剩餘 129,330 點數，v4 橫幅顯示最多 24.2 萬免費點數；兩者不同，不能把橫幅上限當剩餘額度。舊提案階段未提交新生成、未加購。真正提交時須重新確認 v4 免費額度及單次價格。

[目前遊戲錄音試聽](http://127.0.0.1:8322/tools/npc-voice-preview.html)顯示的是現有三基礎聲線，不是以下尚未生成的新聲線。

| NPC | 服務 | 提議聲線 | 動作 |
|---|---|---|---|
| 燈定 | 修行 | Kevin Tu - Natural, Steady and Calm | 保留三段 |
| 陸汐 | 藥鋪 | Julia - Young, Smooth and Neutral | 保留三段 |
| 江途 | 行旅 | Xinghe Jiang - Magnetic Conversational | 重製三段 |
| 星卷 | 典籍 | Adrian - Chinese Mandarin Narration | 重製三段 |
| 鍾藏 | 收藏 | Evan Zhao - Warm, Calm and Trustworthy | 重製三段 |
| 林定 | 修行 | James Gao - Calm, Friendly and Warm | 重製三段 |
| 礦舟 | 行旅 | Qiao Feng - Warm, Clear, Humble & Friendly | 重製三段 |
| 套裝收藏商 | 收藏 | Dennis - Warm & Clear | 重製三段 |
| 楓錘 | 工坊 | Martin Li - Raspy, Serious and Deep | 重製三段 |
| 禾嫂 | 客舍 | Jill - Warm, Natural & Trustworthy | 重製三段 |
| 許藏星 | 收藏 | Jordan Li - Calm, Natural and Grounded | 重製三段 |
| 津舟 | 行旅 | Kuo Yu - Taiwan | 重製三段 |
| 盧婆 | 客舍 | Hilde - Warm, Nostalgic and Soothing | 保留三段 |
| 沈弦 | 工坊 | Haoran - Deep, Calm and Steady | 重製三段 |
| 白蘅 | 藥鋪 | Zi Yue - Pro Voice | 重製三段 |
| 燈卷 | 典籍 | Rippel - Mandarin male | 重製三段 |
| 溪棲 | 靈獸 | Sage - Soothing & Gentle | 重製三段 |
| 葉定 | 修行 | Yun - Calm Mature Mandarin | 重製三段 |
| 沈記 | 委託 | Anna Su - Casual, Friendly and Bright | 重製三段 |
| 石芩 | 藥鋪 | Susan - Clear and Calm Storyteller | 重製三段 |
| 渡藏 | 收藏 | Arthur - Chinese Male | 重製三段 |
| 許藏 | 收藏 | Jerry - Chinese Mandarin | 重製三段 |
| 陸錘 | 工坊 | Jason Chen - Deep, Magnetic and Calm | 重製三段 |
| 溫夜 | 客舍 | Evan - Warm, Soothing and Soft | 重製三段 |
| 陸藏潮 | 收藏 | Zicai - Expressive, Warm and Friendly | 重製三段 |
| 梁定 | 修行 | Wei - Confident and authoritative | 重製三段 |
| 雲錘 | 工坊 | Guan Tang Bao - Deep, Tender and Mature | 重製三段 |
| 渡錘 | 工坊 | Adam Li -  Deep, Steady and Calm | 重製三段 |
| 桑藏 | 收藏 | Akun - Warm, Magnetic | 重製三段 |
| 沈卷 | 典籍 | Jerry Lin - Deep, Calm & Authoritative | 重製三段 |
| 石卷 | 典籍 | Ian - Radio Host | 重製三段 |
| 茶卷 | 典籍 | Andrew Lo | 重製三段 |
| 雲棲 | 靈獸 | Ling - Steady, Calm and Grounded | 重製三段 |
| 桑芷 | 藥鋪 | Yun - Elegant, Sweet and Gentle | 重製三段 |
| 潮棲 | 靈獸 | Anna | 重製三段 |
| 霽途 | 行旅 | Hugo Lee | 重製三段 |
| 白舟 | 行旅 | Yu - Youthful, Energetic and Engaging | 重製三段 |
| 岸記 | 委託 | Xiaoxi - Neutral, Young and Friendly | 重製三段 |
| 秋記 | 委託 | Shan Shan - Young Energetic Female | 重製三段 |
| 禾筆 | 委託 | Vivian - Taiwanese Social Media | 重製三段 |
| 林途 | 行旅 | Jin - Clear, Warm and Casual | 重製三段 |
| 程藏 | 收藏 | Aaron Shang - Chinese | 重製三段 |
| 楓卷 | 典籍 | Yichen Wang - Bright Clear Narrator | 重製三段 |
| 潮卷 | 典籍 | Platon Wang | 重製三段 |
| 衡定 | 修行 | Wilson - Deep, Serious and Neutral | 重製三段 |
| 程行 | 行旅 | Roy - Taiwanese Youth | 重製三段 |
| 雲娘 | 客舍 | Helen Sun - Smooth, Clear and Mature | 重製三段 |
| 柳棲 | 靈獸 | Willow | 重製三段 |
| 林伴 | 靈獸 | Jui - Calm, Warm & Pleasing | 重製三段 |
| 羅記 | 委託 | Amy - Friendly, Young and Natural | 重製三段 |
| 夜棲 | 靈獸 | Macy - Calm, Warm and Clear | 重製三段 |
| 寧舟 | 行旅 | Danyu Zhao - Clear, Calm and Pleasant | 重製三段 |
| 柳記 | 委託 | Lee Ting Ting - Young, Gentle and Sweet | 重製三段 |
| 蘇青蘅 | 藥鋪 | Stacy - Young, Sweet and Cute | 重製三段 |
| 青蕪 | 藥鋪 | Yui - Delicate, Graceful and Soothing | 重製三段 |
| 岸棲 | 靈獸 | Coco Li - Calm, Young and Trustworthy | 重製三段 |
| 程硯 | 修行 | Liu Junnan | 重製三段 |
| 知卷 | 典籍 | LiuPing - Clear, Professional and Calm | 重製三段 |
| 潮錘 | 工坊 | Neil Chuang - Deep, Trustworthy and Rich | 重製三段 |
| 茶記 | 委託 | Linda - Articulate Business & Narrative | 重製三段 |
| 林棲 | 靈獸 | Angel - Narration | 重製三段 |
| 程舟 | 藥鋪 | Anson - Clear Young Baritone | 重製三段 |
| 陸鍛 | 工坊 | Zhile | 重製三段 |
| 雲冊 | 委託 | Tiffy - Taiwanese Bilingual Narrator | 重製三段 |
| 阿楓 | 客舍 | Jane - Low, Calm and Slow | 重製三段 |
| 寧岸 | 客舍 | Lin - Warm, Friendly & Conversational | 重製三段 |
| 秦朔 | 修行 | Mr. Chen - Trustworthy Chinese Narrator | 重製三段 |
| 晴娘 | 客舍 | Bobo - Warm,  Friendly, Neutral | 重製三段 |
| 星芩 | 藥鋪 | Chen Mandarin Chinese | 重製三段 |
| 石娘 | 客舍 | Door Chow | 重製三段 |
| 鍾鐵 | 工坊 | Ethan Zhang - Deep, Seductive and Smooth | 重製三段 |
| 霍定 | 修行 | Lao Dao - Beijing Anchor | 重製三段 |

來源明細：`art-source/audio/npc-distinct-voices-20261009/catalog.json`。逐人台詞、voice ID、分配理由：同目錄 `casting-plan.json`。

驗證：72 人身份集合精確匹配既定服務佇列；72 個 voice ID 不重複；43 男／29 女與名冊一致；三句台詞沿用核准內容。逐句發音、口音與聽感未驗證。
