(function(root){
    'use strict';
    // Explicitly authored investigations; constructors live only in the draft tool.
    const cases={
  "chain.v01.m01": {
    "rooms": [
      "河滿泊舟屋",
      "許環查證室",
      "扶手裝配間",
      "載重試架"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "配架人孟橫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.m01.deep-object",
        "title": "核扶手底孔",
        "text": "扶手底孔一邊有長圓壓痕。\n另一邊仍只壓一個圓點。\n空船刻線沒有記這次改孔。"
      },
      {
        "id": "chain.v01.m01.deep-second-object",
        "title": "看試架舊墊",
        "text": "平架舊墊只墊中央兩點。\n新扶手側懸出一段無墊底。\n移木樣後外側才有穩定支承。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.m01.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問扶手怎樣裝上船",
        "lines": [
          "孟橫拿出扶手舊樣。",
          "他說扶手方便老人靠穩。",
          "但當時沒人讓他量新重心。"
        ]
      },
      {
        "id": "chain.v01.m01.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "核扶手底孔",
        "lines": [
          "扶手底孔一邊有長圓壓痕。",
          "另一邊仍只壓一個圓點。",
          "空船刻線沒有記這次改孔。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.m01.deep-object",
        "emphasis": [
          "扶手底孔一邊有長圓壓痕。"
        ]
      },
      {
        "id": "chain.v01.m01.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "做無載扶手試驗",
        "lines": [
          "孟橫把空木船放上平架。",
          "你輕壓扶手側，船先偏向外緣。",
          "他把偏角標在架上，不讓人上船冒試。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "chain.v01.m01.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看試架舊墊",
        "lines": [
          "平架舊墊只墊中央兩點。",
          "新扶手側懸出一段無墊底。",
          "移木樣後外側才有穩定支承。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "chain.v01.m01.deep-second-object",
        "emphasis": [
          "平架舊墊只墊中央兩點。"
        ]
      },
      {
        "id": "chain.v01.m01.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "追問試架適用條件",
        "lines": [
          "孟橫說原試架只適合舊船。",
          "他沒有否定許環的空船記錄。",
          "他要補清那張記錄沒測到的改裝條件。"
        ]
      },
      {
        "id": "chain.v01.m01.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷新試驗缺項",
        "lines": [
          "試架未覆蓋改裝後的偏載。",
          "外側磨損不是單靠船工姓名能解釋。",
          "改變扶手或墊位都須重做受力驗證。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "原試架未覆蓋改裝偏載"
          },
          {
            "id": "untested",
            "label": "扶手讓人舒服所以無需重測"
          }
        ],
        "hint": "對照長圓壓痕和試架懸空側。",
        "requiresEvidence": [
          "chain.v01.m01.deep-object",
          "chain.v01.m01.deep-second-object"
        ]
      },
      {
        "id": "chain.v01.m01.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "留下新的測量基線",
        "lines": [
          "你與孟橫量出外伸長度。",
          "他把未核載重寫在樣架上。",
          "河滿可看到哪些條件還不能宣稱透過。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.m01.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "請孟橫核對新條件",
        "lines": [
          "孟橫在樣架旁等結果。",
          "他不再替空船試驗補一個載人結論。",
          "兩側刻線各保原數。"
        ],
        "decisionNode": "chain.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "停偏磨索後，他改好外側墊位。",
            "重開前仍待實載驗。"
          ],
          "records": [
            "各種載重重測後，他分別記錄偏角。",
            "一張均值不再遮兩側差。"
          ]
        }
      },
      {
        "id": "chain.v01.m01.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "確認工房留樣",
        "lines": [
          "裝配間留下舊底孔件。",
          "新件沒有蓋住長圓痕。",
          "後來的船工可以並排看變化。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "停用件套透明盒。",
            "備援舟先核回程再接客。"
          ],
          "records": [
            "重測合格條件貼到扶手旁。",
            "超過該條件就再查。"
          ]
        }
      },
      {
        "id": "chain.v01.m01.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "核最後可用資訊",
        "lines": [
          "河滿把試架號寫入泊舟頁。",
          "許環籤的是實際核過的範圍。",
          "有疑問的人還能看舊樣。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "停渡時刻與備舟入口同貼。",
            "候者不用猜怎樣回來。"
          ],
          "records": [
            "新版圖保扶手偏角。",
            "臨時測試期間不撤安全回程。"
          ]
        }
      }
    ]
  },
  "chain.v01.m02": {
    "rooms": [
      "應潮接應屋",
      "解釦查證室",
      "旅人試扣間",
      "扣罩工房"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "扣罩匠周環",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.m02.deep-witness",
        "title": "查護罩內圈",
        "text": "舊護罩內有一圈擦光。\n擦痕合船工長柄鑰。\n乘客側短拉片從未碰到槽底。"
      },
      {
        "id": "chain.v01.m02.deep-second-object",
        "title": "看限位釘位置",
        "text": "罩內限位釘擋住短拉片。\n長柄從另一孔繞過釘。\n防撞面與限位釘是兩件可拆構件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.m02.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "查護罩內圈",
        "lines": [
          "舊護罩內有一圈擦光。",
          "擦痕合船工長柄鑰。",
          "乘客側短拉片從未碰到槽底。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.m02.deep-witness",
        "emphasis": [
          "舊護罩內有一圈擦光。"
        ]
      },
      {
        "id": "chain.v01.m02.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問護罩加裝緣由",
        "lines": [
          "周環承認護罩是自己加的。",
          "他怕孩子撞開扣，便只留長柄口。",
          "他未問過蘇禾坐著夠不夠。"
        ]
      },
      {
        "id": "chain.v01.m02.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "比坐姿可達行程",
        "lines": [
          "你將扣裝在空椅扶邊。",
          "坐姿紙手夠到拉片，拉片卻被罩擋回。",
          "沒有旅人被綁著做這次測試。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "chain.v01.m02.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看限位釘位置",
        "lines": [
          "罩內限位釘擋住短拉片。",
          "長柄從另一孔繞過釘。",
          "防撞面與限位釘是兩件可拆構件。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "chain.v01.m02.deep-second-object",
        "emphasis": [
          "罩內限位釘擋住短拉片。"
        ]
      },
      {
        "id": "chain.v01.m02.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "讓匠人說明可拆結構",
        "lines": [
          "周環取下空樣限位釘。",
          "防撞面仍能遮住側面撞擊。",
          "他第一次分清防護與獨佔操作的差別。"
        ]
      },
      {
        "id": "chain.v01.m02.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷可恢復的解釦",
        "lines": [
          "獨佔解釦來自短柄限位。",
          "防誤觸不必保留繞釘長鑰。",
          "恢復自主操作還須測真實姿勢。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "限位釘造成船工獨佔操作"
          },
          {
            "id": "untested",
            "label": "只要寫乘客可用便無需改扣"
          }
        ],
        "hint": "比短拉片與長鑰在限位釘前後的行程。",
        "requiresEvidence": [
          "chain.v01.m02.deep-witness",
          "chain.v01.m02.deep-second-object"
        ]
      },
      {
        "id": "chain.v01.m02.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "準備可比較的兩種樣扣",
        "lines": [
          "周環備好帶罩與無罩兩樣。",
          "每樣都標清實際能開的位置。",
          "蘇禾可先選不上船再提出試驗意見。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.m02.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽匠人如何接手",
        "lines": [
          "周環把長鑰從袖口拿出來。",
          "他不再藏起唯一操作件。",
          "試樣仍先固定在空椅上。"
        ],
        "decisionNode": "chain.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "乘客扣恢復後，他教蘇禾看正常行程。",
            "求助鑰仍在但不取代本人拉片。"
          ],
          "records": [
            "共同防誤觸測完，他保留失敗樣。",
            "沒有把不成功的坐姿刪掉。"
          ]
        }
      },
      {
        "id": "chain.v01.m02.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核新扣交付",
        "lines": [
          "工房掛起限位釘剖面。",
          "圖上分開撞擊防面與開扣行程。",
          "新批交付都要對圖實試。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "舊獨佔釘封袋。",
            "新拉片讓坐者能自主碰到。"
          ],
          "records": [
            "防誤觸結果按姿勢列。",
            "旅人可先查再決定是否坐。"
          ]
        }
      },
      {
        "id": "chain.v01.m02.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到旅人選擇",
        "lines": [
          "應潮更新船邊操作牌。",
          "蘇禾核自己願意公開的體驗。",
          "不上船也不會被寫成拒絕安全。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "自主解釦入口可見。",
            "船工求助方式也清楚保留。"
          ],
          "records": [
            "測試條件貼在牌後同號頁。",
            "蘇禾沒有預約下一班的義務。"
          ]
        }
      }
    ]
  },
  "chain.v01.m03": {
    "rooms": [
      "卓火回收屋",
      "苗錘查證室",
      "舊鏈分料間",
      "新扣剖檢工房"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "分料工桑料",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.m03.deep-object",
        "title": "並排核內溝",
        "text": "兩件外色相同，內一件有暗溝。\n暗溝跨過承重筋卻不減筋厚。\n另一件只有承重圓面。"
      },
      {
        "id": "chain.v01.m03.deep-second-object",
        "title": "看估價籤衝孔",
        "text": "賣價籤後有兩種衝孔。\n有溝件二孔，無溝件一孔。\n材料重相同而二孔價更高。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.m03.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問分料人",
        "lines": [
          "桑料按顏色分鏈卻分不出用途。",
          "他承認整段亮鏈容易賣高價。",
          "他拿同材兩件請你看內部。"
        ]
      },
      {
        "id": "chain.v01.m03.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "並排核內溝",
        "lines": [
          "兩件外色相同，內一件有暗溝。",
          "暗溝跨過承重筋卻不減筋厚。",
          "另一件只有承重圓面。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.m03.deep-object",
        "emphasis": [
          "兩件外色相同，內一件有暗"
        ]
      },
      {
        "id": "chain.v01.m03.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "用木樣追溝路",
        "lines": [
          "苗錘把木片插入空溝。",
          "溝線把兩控制端接在一起。",
          "圓面無溝無法形成這條旁路。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "chain.v01.m03.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看估價籤衝孔",
        "lines": [
          "賣價籤後有兩種衝孔。",
          "有溝件二孔，無溝件一孔。",
          "材料重相同而二孔價更高。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "chain.v01.m03.deep-second-object",
        "emphasis": [
          "賣價籤後有兩種衝孔。"
        ]
      },
      {
        "id": "chain.v01.m03.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "追問估價方法",
        "lines": [
          "桑料說他從未問二孔為何貴。",
          "他不想被一句粗心蓋掉整份原單。",
          "他願按孔分批重查來源。"
        ]
      },
      {
        "id": "chain.v01.m03.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷額外價格來源",
        "lines": [
          "溢價按控制溝而非材料重。",
          "同材不同孔可核回收中的舊用途偏好。",
          "拆槽與追訂貨都要保這份價差。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "二孔溢價指向保留控制溝"
          },
          {
            "id": "untested",
            "label": "所有貴鏈都只是鐵料更多"
          }
        ],
        "hint": "比較同重一孔與二孔籤，再對控制溝。",
        "requiresEvidence": [
          "chain.v01.m03.deep-object",
          "chain.v01.m03.deep-second-object"
        ]
      },
      {
        "id": "chain.v01.m03.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "建立回收對照樣",
        "lines": [
          "桑料把同重樣分別封入小箱。",
          "箱號不寫受役人的名字。",
          "未來回收驗貨可比溝與價，不再猜外色。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.m03.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽分料工複核",
        "lines": [
          "桑料重新站到分料桌邊。",
          "他不再按亮度替苗錘放行。",
          "每批都對外面與內溝。"
        ],
        "decisionNode": "chain.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "拆槽後他重稱無溝材。",
            "價單另存舊二孔依據。"
          ],
          "records": [
            "訂貨名查清前他暫停二孔件交付。",
            "一孔材料照實分級。"
          ]
        }
      },
      {
        "id": "chain.v01.m03.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核回收的結構界線",
        "lines": [
          "剖檢工房保留木片旁路樣。",
          "真正槽片封住不可再裝。",
          "教材不用給舊結構恢復機會。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "槽切口逐件可看。",
            "新扣須再核承重。"
          ],
          "records": [
            "原訂貨價籤與孔樣同封。",
            "後續改單不覆蓋舊要求。"
          ]
        }
      },
      {
        "id": "chain.v01.m03.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "核最終處置記錄",
        "lines": [
          "卓火將價差寫到處置頁。",
          "苗錘籤明實際拆與未拆數。",
          "未完成項仍留待查。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "材料回收不再以鎖人能力出價。",
            "舊價籤仍可追來源。"
          ],
          "records": [
            "原名單保有責任線索。",
            "拆槽與重測完成才恢復交貨。"
          ]
        }
      }
    ]
  },
  "chain.v01.m04": {
    "rooms": [
      "陸生候渡屋",
      "程燈查證室",
      "中途泊岸辦公室",
      "回執保管間"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "回執工白舟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.m04.deep-object",
        "title": "查回執泊釘孔",
        "text": "溼執角有兩道泊釘孔。\n外孔沾原岸黑泥，內孔沾中途白砂。\n對岸用橫孔而非這組豎孔。"
      },
      {
        "id": "chain.v01.m04.deep-second-object",
        "title": "看被印蓋的船牌",
        "text": "回執袋裡留一枚舊船牌。\n牌號同程燈簿號，折返劃線卻被印蓋。\n牌背仍寫中途候潮。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.m04.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問回執怎樣收來",
        "lines": [
          "白舟收了一張溼回執。",
          "她只見船回岸，沒有數完整乘客。",
          "她請你別替她補一列到岸名單。"
        ]
      },
      {
        "id": "chain.v01.m04.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "查回執泊釘孔",
        "lines": [
          "溼執角有兩道泊釘孔。",
          "外孔沾原岸黑泥，內孔沾中途白砂。",
          "對岸用橫孔而非這組豎孔。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.m04.deep-object",
        "emphasis": [
          "溼執角有兩道泊釘孔。"
        ]
      },
      {
        "id": "chain.v01.m04.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "核三處釘板",
        "lines": [
          "你把三岸空釘板並排。",
          "溼執閤中途與原岸兩板。",
          "它無法單靠已到印說明去過對岸。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "chain.v01.m04.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看被印蓋的船牌",
        "lines": [
          "回執袋裡留一枚舊船牌。",
          "牌號同程燈簿號，折返劃線卻被印蓋。",
          "牌背仍寫中途候潮。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "chain.v01.m04.deep-second-object",
        "emphasis": [
          "回執袋裡留一枚舊船牌。"
        ]
      },
      {
        "id": "chain.v01.m04.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "追問換舟可能",
        "lines": [
          "白舟說候潮者有時臨時換舟。",
          "同一船牌不能保證每人仍在船上。",
          "她願核船次，也請逐人核真正停靠。"
        ]
      },
      {
        "id": "chain.v01.m04.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "區分船次和個人到達",
        "lines": [
          "回執可證船次到過中途再回岸。",
          "它還不能替全船所有人確認同去向。",
          "尋人必須區分船次與個人。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "需分別核船次與每個人停靠"
          },
          {
            "id": "untested",
            "label": "船牌同號便可宣佈全部人到對岸"
          }
        ],
        "hint": "看兩泊孔與中途候潮字，再考慮換舟。",
        "requiresEvidence": [
          "chain.v01.m04.deep-object",
          "chain.v01.m04.deep-second-object"
        ]
      },
      {
        "id": "chain.v01.m04.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "讓未核去向保持明確",
        "lines": [
          "你在空表分出船次與個人兩欄。",
          "未核者留空而非寫失去。",
          "陸生指認自己見到的折返時刻。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.m04.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽回執工補充",
        "lines": [
          "白舟帶回執來到候岸。",
          "她願當面說不知道哪幾個人換舟。",
          "不確定不再被改成已到。"
        ],
        "decisionNode": "chain.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "逐人確認時她只核自己收執的船次。",
            "親屬得到對應而非總括訊息。"
          ],
          "records": [
            "兩岸公開差異後她說明泊孔。",
            "未收到的名字仍繼續查。"
          ]
        }
      },
      {
        "id": "chain.v01.m04.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核回執儲存",
        "lines": [
          "保管間新袋分船次裝。",
          "溼紙先晾再封不擦泥砂。",
          "原已到印仍保作誤記證據。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "每個已核人有實際停靠項。",
            "未核項仍明確掛出。"
          ],
          "records": [
            "兩岸回執同攤可對孔。",
            "並沒有因公開就草率定去向。"
          ]
        }
      },
      {
        "id": "chain.v01.m04.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到候者需要",
        "lines": [
          "程燈重新對照兩欄。",
          "陸生核自己看見的那一刻。",
          "每次補訊都有時刻可追。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "親屬能詢未核部分。",
            "程燈不以結船次代結尋人。"
          ],
          "records": [
            "差異更正保原印。",
            "白舟繼續收新的具名回覆。"
          ]
        }
      }
    ]
  },
  "chain.v01.m05": {
    "rooms": [
      "許環檢修屋",
      "蘇禾查證室",
      "停渡告示工房",
      "備舟試走屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "備舟工江備",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.m05.deep-witness",
        "title": "查備舟登岸板",
        "text": "備舟踏板搭在舊水位印上。\n當前水印低了兩格，板尾懸空。\n備援頁只勾有舟而沒記踏板。"
      },
      {
        "id": "chain.v01.m05.deep-second-object",
        "title": "看告示模與掛架",
        "text": "停渡告示木模只有工房孔。\n村口掛架孔更寬，告示總裝不上。\n紙模展開還有回程欄但沒人填。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.m05.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "查備舟登岸板",
        "lines": [
          "備舟踏板搭在舊水位印上。",
          "當前水印低了兩格，板尾懸空。",
          "備援頁只勾有舟而沒記踏板。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.m05.deep-witness",
        "emphasis": [
          "備舟踏板搭在舊水位印上。"
        ]
      },
      {
        "id": "chain.v01.m05.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問備舟實際用途",
        "lines": [
          "江備說船修好卻一直沒接過客。",
          "他願搬空箱模擬行李。",
          "他不讓蘇禾先跨懸板驗證可用。"
        ]
      },
      {
        "id": "chain.v01.m05.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "無載模擬備援登舟",
        "lines": [
          "空箱車推到板尾便停。",
          "加穩支腳後可過但轉彎窄。",
          "江備把失敗位置畫在板上。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "chain.v01.m05.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看告示模與掛架",
        "lines": [
          "停渡告示木模只有工房孔。",
          "村口掛架孔更寬，告示總裝不上。",
          "紙模展開還有回程欄但沒人填。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "chain.v01.m05.deep-second-object",
        "emphasis": [
          "停渡告示木模只有工房孔。"
        ]
      },
      {
        "id": "chain.v01.m05.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "追問通知沒送到哪裡",
        "lines": [
          "江備承認掛不上便留工房。",
          "他以為候者總會來問。",
          "他願跟送告示的人走一次到村口。"
        ]
      },
      {
        "id": "chain.v01.m05.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷維護驗收範圍",
        "lines": [
          "備援與告知都有實際介面缺項。",
          "有舟與有告示不能代替登舟和送達。",
          "維護驗收須走到使用者真正入口。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "需驗登舟介面與告示送達"
          },
          {
            "id": "untested",
            "label": "只要工房有舟有紙便算完成維護"
          }
        ],
        "hint": "對懸板失敗點與兩種掛架孔距。",
        "requiresEvidence": [
          "chain.v01.m05.deep-witness",
          "chain.v01.m05.deep-second-object"
        ]
      },
      {
        "id": "chain.v01.m05.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "實試村口告示",
        "lines": [
          "你與江備改空模孔距。",
          "村口試掛時可見停渡與回程兩欄。",
          "待實際核可用才填備舟班，不先造班次。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.m05.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽備舟工反饋",
        "lines": [
          "江備把備舟入口畫清。",
          "他邀請蘇禾核可達踏板。",
          "修好的床鋪不被說成新休息服務。"
        ],
        "decisionNode": "chain.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "共同檢查先列水位條件。",
            "村口告示按真實班次換。"
          ],
          "records": [
            "備舟實走核踏板與轉彎。",
            "未透過的部分繼續修。"
          ]
        }
      },
      {
        "id": "chain.v01.m05.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核檢修具體工作",
        "lines": [
          "試走屋保留板尾懸空圖。",
          "備援的可用不是一枚永久印。",
          "水位變了還要再查腳點。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "通知籤附送達村口時刻。",
            "不是寫完便算通知。"
          ],
          "records": [
            "實走籤記登岸與解索。",
            "江備承接下次水位複核。"
          ]
        }
      },
      {
        "id": "chain.v01.m05.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認最終告知",
        "lines": [
          "許環與蘇禾核告示兩欄。",
          "檢修人名字寫在出事之前。",
          "候者可據此查今天的安排。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "chain.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "停渡通知保更新處。",
            "備援是否可用不靠口頭保證。"
          ],
          "records": [
            "試驗條件一併公開。",
            "安全回程仍在告示上可查。"
          ]
        }
      }
    ]
  },
  "spirit.v01.m01": {
    "rooms": [
      "陶星接應屋",
      "柳稚查證室",
      "學堂門牌工房",
      "外出試走室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "學堂工白課",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.m01.deep-object",
        "title": "看剪開的條件紙",
        "text": "名牌背面有雨字壓痕。\n正面危險字被單獨剪下。\n原紙邊還連橋溼兩個字。"
      },
      {
        "id": "spirit.v01.m01.deep-second-object",
        "title": "核同行選擇卡",
        "text": "同行選項卡有單走與陪走孔。\n孩子卡兩孔都被封紙蓋住。\n未圈名孩子卡仍可自由換孔。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.m01.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問外出牌掛法",
        "lines": [
          "白課只按名冊掛牌。",
          "她說雨字被裁在背面。",
          "她不知道孩子從此連晴日也不能出去。"
        ]
      },
      {
        "id": "spirit.v01.m01.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "看剪開的條件紙",
        "lines": [
          "名牌背面有雨字壓痕。",
          "正面危險字被單獨剪下。",
          "原紙邊還連橋溼兩個字。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.m01.deep-object",
        "emphasis": [
          "名牌背面有雨字壓痕。"
        ]
      },
      {
        "id": "spirit.v01.m01.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "對照晴雨門牌",
        "lines": [
          "你攤平紙樣貼在空門牌。",
          "晴日指示頁並不含同一限制。",
          "白課指著裁口承認漏掉前提。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "spirit.v01.m01.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "核同行選擇卡",
        "lines": [
          "同行選項卡有單走與陪走孔。",
          "孩子卡兩孔都被封紙蓋住。",
          "未圈名孩子卡仍可自由換孔。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "spirit.v01.m01.deep-second-object",
        "emphasis": [
          "同行選項卡有單走與陪走孔"
        ]
      },
      {
        "id": "spirit.v01.m01.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽孩子的現時選擇",
        "lines": [
          "白課願先把封紙揭開。",
          "她問孩子今天想不想去。",
          "她不再問怎樣證明自己不會出事。"
        ]
      },
      {
        "id": "spirit.v01.m01.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷恢復選擇的方法",
        "lines": [
          "限制同時裁掉條件與同行選擇。",
          "恢復外出不等於聲稱所有天候安全。",
          "實況與參加意願須分開核。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "恢復意願入口並按實際條件說明風險"
          },
          {
            "id": "untested",
            "label": "晴日能走證明孩子永遠沒有風險"
          }
        ],
        "hint": "比條件裁口與被封的同行卡孔。",
        "requiresEvidence": [
          "spirit.v01.m01.deep-object",
          "spirit.v01.m01.deep-second-object"
        ]
      },
      {
        "id": "spirit.v01.m01.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "準備可改的外出安排",
        "lines": [
          "白課給門牌加日期槽。",
          "空卡可選參加也可選留校。",
          "今日的回答不蓋成終生有效印。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.m01.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽學堂工回覆",
        "lines": [
          "白課在門邊把卡交回。",
          "她知道孩子也能臨時改變主意。",
          "門牌只說明今天條件。"
        ],
        "decisionNode": "spirit.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "外出選擇恢復後，孩子自己選同行孔。",
            "晴日實況另給說明。"
          ],
          "records": [
            "風險條件核定後，雨溼只在適用時展示。",
            "留校選項不帶懲罰。"
          ]
        }
      },
      {
        "id": "spirit.v01.m01.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "確認學校安排",
        "lines": [
          "門牌工房保留裁紙殘邊。",
          "新紙不只把危險字換成安全。",
          "它寫明橋況與檢視處。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "同行安排由家庭與孩子核。",
            "白課只登記實際需要。"
          ],
          "records": [
            "條件頁同時顯示日期。",
            "下一場雨重新看現場。"
          ]
        }
      },
      {
        "id": "spirit.v01.m01.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "讓選擇保持屬於本人",
        "lines": [
          "柳稚請孩子看自己的卡。",
          "陶星只補照護方式不代填意願。",
          "舊圈名頁封存可追誤寫。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "孩子不用證明命運合格。",
            "白課把未選孔保留開放。"
          ],
          "records": [
            "參加或留校都可更改。",
            "星臺不替孩子搶答。"
          ]
        }
      }
    ]
  },
  "spirit.v01.m02": {
    "rooms": [
      "趙灣接應屋",
      "徐星查證室",
      "送報分揀房",
      "橋況觀測室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "送報人陸遞",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.m02.deep-witness",
        "title": "檢查新版送報袋",
        "text": "報袋號同新版但封籤仍舊。\n袋內只放取報通知，沒有實報。\n橋頭回執卻寫已收。"
      },
      {
        "id": "spirit.v01.m02.deep-second-object",
        "title": "查紙纖與掛架",
        "text": "夾槽內邊有新版紙纖。\n舊報紙較小沒有同樣卡痕。\n橋頭掛架已可容新版大小。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.m02.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "檢查新版送報袋",
        "lines": [
          "報袋號同新版但封籤仍舊。",
          "袋內只放取報通知，沒有實報。",
          "橋頭回執卻寫已收。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.m02.deep-witness",
        "emphasis": [
          "報袋號同新版但封籤仍舊。"
        ]
      },
      {
        "id": "spirit.v01.m02.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問送達為何失真",
        "lines": [
          "陸遞以為送通知也算送報告。",
          "她承認沒在橋頭開啟空樣檢查。",
          "她願說明轉送流程的每個停點。"
        ]
      },
      {
        "id": "spirit.v01.m02.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "測試分揀夾槽",
        "lines": [
          "你用空新版紙走分揀口。",
          "紙卡在比通知窄的夾槽。",
          "小通知能過不證明大報告也能過。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "spirit.v01.m02.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "查紙纖與掛架",
        "lines": [
          "夾槽內邊有新版紙纖。",
          "舊報紙較小沒有同樣卡痕。",
          "橋頭掛架已可容新版大小。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "spirit.v01.m02.deep-second-object",
        "emphasis": [
          "夾槽內邊有新版紙纖。"
        ]
      },
      {
        "id": "spirit.v01.m02.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "補真實接收時刻",
        "lines": [
          "陸遞說自己不該只數出袋。",
          "她請趙灣籤真正拿到報告的時刻。",
          "先前已收不抹掉，留作錯誤記錄。"
        ]
      },
      {
        "id": "spirit.v01.m02.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷更新鏈缺口",
        "lines": [
          "新版送達斷在夾槽與虛寫接收。",
          "報告已寫不等於讀者已拿到。",
          "更新鏈須核實物透過和真實回執。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "必須核新版實際透過及真實接收"
          },
          {
            "id": "untested",
            "label": "總檯有新版所以旅人應自行負責舊報"
          }
        ],
        "hint": "比夾槽卡纖與袋內通知尺寸。",
        "requiresEvidence": [
          "spirit.v01.m02.deep-witness",
          "spirit.v01.m02.deep-second-object"
        ]
      },
      {
        "id": "spirit.v01.m02.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "修可驗證的送報流程",
        "lines": [
          "分揀口改寬並試空紙。",
          "新版到橋頭才寫接收。",
          "舊版保在查檔盒不再佔今天掛位。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.m02.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽送報人交接",
        "lines": [
          "陸遞到橋頭交實報。",
          "她讓趙灣看袋內再落接收號。",
          "取報通知另記不同專案。"
        ],
        "decisionNode": "spirit.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "過期報替換後，她核實舊掛位空出來。",
            "旅人可讀今日條件。"
          ],
          "records": [
            "更新記錄列實際送達時刻。",
            "陸遞不再以出袋當接收。"
          ]
        }
      },
      {
        "id": "spirit.v01.m02.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核新版運輸",
        "lines": [
          "分揀房留舊窄槽樣。",
          "夾口改變寫進操作頁。",
          "下批尺寸變化必須再試。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "新版在橋頭可見。",
            "夾槽不再攔更新。"
          ],
          "records": [
            "每版有條件與接收戳。",
            "舊錯戳仍保供查。"
          ]
        }
      },
      {
        "id": "spirit.v01.m02.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到可查的橋況",
        "lines": [
          "趙灣繼續回報實橋況。",
          "徐星分開成稿與送達日期。",
          "旅人能查到底哪一步未完成。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "新報說明修橋變化。",
            "不同意建議也能詢實況。"
          ],
          "records": [
            "更新處公開且可達。",
            "舊版不冒充今日答案。"
          ]
        }
      }
    ]
  },
  "spirit.v01.m03": {
    "rooms": [
      "宋葉接應屋",
      "林策查證室",
      "採藥路線存樣房",
      "訪談對照室"
    ],
    "roomTypes": [
      "home",
      "study",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "藥簍工餘簍",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.m03.deep-object",
        "title": "核兩簍泥層",
        "text": "簍底溼草夾兩層不同泥。\n內黑泥外紅砂，順序仍清楚。\n傷者簍只有黑泥，無同層紅砂。"
      },
      {
        "id": "spirit.v01.m03.deep-second-object",
        "title": "查合頁取樣號",
        "text": "訪談合頁把兩個取樣號貼同格。\n宋葉號上的紅砂字被蓋住。\n傷者紙仍獨立寫等雨時刻。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.m03.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽藥簍工可證範圍",
        "lines": [
          "餘簍見宋葉簍底草仍溼。",
          "她說溼草只能證接觸雨水。",
          "她不願替宋葉猜走過哪條路。"
        ]
      },
      {
        "id": "spirit.v01.m03.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "核兩簍泥層",
        "lines": [
          "簍底溼草夾兩層不同泥。",
          "內黑泥外紅砂，順序仍清楚。",
          "傷者簍只有黑泥，無同層紅砂。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.m03.deep-object",
        "emphasis": [
          "簍底溼草夾兩層不同泥。"
        ]
      },
      {
        "id": "spirit.v01.m03.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "試簍底留泥順序",
        "lines": [
          "你在空簍依次放泥樣。",
          "後到的土覆在外緣。",
          "泥順序可核路段差但不能讀出意願。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "spirit.v01.m03.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "查合頁取樣號",
        "lines": [
          "訪談合頁把兩個取樣號貼同格。",
          "宋葉號上的紅砂字被蓋住。",
          "傷者紙仍獨立寫等雨時刻。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "spirit.v01.m03.deep-second-object",
        "emphasis": [
          "訪談合頁把兩個取樣號貼同"
        ]
      },
      {
        "id": "spirit.v01.m03.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "劃清重新記錄範圍",
        "lines": [
          "餘簍請林策把兩紙拆開。",
          "她願核泥層，不核誰更聽話。",
          "宋葉說不願公開的藥地仍可留私存。"
        ]
      },
      {
        "id": "spirit.v01.m03.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷反例需要哪些記錄",
        "lines": [
          "兩人記錄被合併且路段條件不全相同。",
          "結果差須保留各自來源再研究。",
          "泥層不夠斷言同路同刻或預測必錯。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "先拆分來源並核路段時刻差"
          },
          {
            "id": "untested",
            "label": "有平安者就能保證所有人都平安"
          }
        ],
        "hint": "比較兩簍泥層與被蓋取樣號。",
        "requiresEvidence": [
          "spirit.v01.m03.deep-object",
          "spirit.v01.m03.deep-second-object"
        ]
      },
      {
        "id": "spirit.v01.m03.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "保留能繼續研究的差異",
        "lines": [
          "兩紙各回原號夾。",
          "未知原因列問號不添近道。",
          "受傷者照護事項不因研究而延後。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.m03.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽簍工補證",
        "lines": [
          "餘簍把兩泥樣各封小袋。",
          "她邀請宋葉只核自己的簍。",
          "傷者資料按必要範圍保管。"
        ],
        "decisionNode": "spirit.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "宋葉重述時她只補泥層證據。",
            "私人藥地仍不公開。"
          ],
          "records": [
            "原記錄守住按號分開。",
            "紅砂字不再被另一人經歷蓋掉。"
          ]
        }
      },
      {
        "id": "spirit.v01.m03.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核分開記錄",
        "lines": [
          "存樣房留模擬空簍。",
          "真實藥簍歸還主人。",
          "研究不永久佔用人的日常用物。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "路線圖按本人所述核時刻。",
            "餘簍不補猜捷徑。"
          ],
          "records": [
            "兩種結果與樣袋同號。",
            "林策可查合併具體錯處。"
          ]
        }
      },
      {
        "id": "spirit.v01.m03.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認兩人經歷都留下",
        "lines": [
          "林策重新說明未知部分。",
          "宋葉能糾正也能拒談藥地。",
          "安全建議不靠抹掉不同經歷成立。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "她的行程原話保留。",
            "餘簍承認材料只能證部分。"
          ],
          "records": [
            "原記錄並列可查。",
            "受傷與平安都不被迫統一。"
          ]
        }
      }
    ]
  },
  "spirit.v01.m04": {
    "rooms": [
      "谷聞接應屋",
      "周算查證室",
      "值房印章工房",
      "道路樣籤室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "印工錢章",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.m04.deep-witness",
        "title": "查禁令章位置",
        "text": "禁令章壓在建議邊角。\n底下未留核定號格。\n章旁反而有值房自刻小記。"
      },
      {
        "id": "spirit.v01.m04.deep-second-object",
        "title": "核路樣時刻",
        "text": "道路樣籤只有晴日號。\n禁令釋出日期是雨後，雨樣袋卻空。\n替代路尺仍未有人籤量。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.m04.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "查禁令章位置",
        "lines": [
          "禁令章壓在建議邊角。",
          "底下未留核定號格。",
          "章旁反而有值房自刻小記。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.m04.deep-witness",
        "emphasis": [
          "禁令章壓在建議邊角。"
        ]
      },
      {
        "id": "spirit.v01.m04.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問印章的原用途",
        "lines": [
          "錢章替值房刻過便籤章。",
          "她說章用於收紙，不是釋出道路禁令。",
          "她拿原訂單說明刻章用途。"
        ]
      },
      {
        "id": "spirit.v01.m04.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "分開蓋章與核路",
        "lines": [
          "空章蓋在新紙仍能印禁止字。",
          "印字不連任何實路觀測。",
          "錢章停下，不再用漂亮印色作權威說明。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "spirit.v01.m04.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "核路樣時刻",
        "lines": [
          "道路樣籤只有晴日號。",
          "禁令釋出日期是雨後，雨樣袋卻空。",
          "替代路尺仍未有人籤量。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "spirit.v01.m04.deep-second-object",
        "emphasis": [
          "道路樣籤只有晴日號。"
        ]
      },
      {
        "id": "spirit.v01.m04.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "給未知一個明確位置",
        "lines": [
          "錢章請周算說清自己未測什麼。",
          "她不替他補一份雨樣。",
          "谷聞可以從樣袋空處安排實查。"
        ]
      },
      {
        "id": "spirit.v01.m04.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷禁令與實際風險",
        "lines": [
          "禁令印是便籤工具被擴用且缺雨測。",
          "撤令並不保證雨路安全。",
          "實查要另核樣籤而非只換印色。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "便籤章不能替代雨後道路依據"
          },
          {
            "id": "untested",
            "label": "撤禁令便代表全部道路已驗證安全"
          }
        ],
        "hint": "對章原訂單與雨後空樣袋。",
        "requiresEvidence": [
          "spirit.v01.m04.deep-witness",
          "spirit.v01.m04.deep-second-object"
        ]
      },
      {
        "id": "spirit.v01.m04.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "保持實際危險可查",
        "lines": [
          "便籤章裝進說明盒。",
          "值房新告示列待測路段。",
          "已知可達迴路先實量再公佈。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.m04.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽刻章人回應",
        "lines": [
          "錢章在值房說明原刻用途。",
          "她不替周算分擔未核命令的決定。",
          "原訂單與章各留號。"
        ],
        "decisionNode": "spirit.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "禁令撤後章停作禁字用途。",
            "谷聞可按實況核路。"
          ],
          "records": [
            "共同核路另用新樣籤。",
            "錢章不讓蓋章冒充已走過。"
          ]
        }
      },
      {
        "id": "spirit.v01.m04.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核路測證據",
        "lines": [
          "道路樣袋按雨晴分架。",
          "空袋仍留未測標。",
          "現場人員可指出還缺什麼。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "撤令公告附真實路況。",
            "未知不變成隱含準行保證。"
          ],
          "records": [
            "核路會記錄測段與雨況。",
            "不同意見有可追問依據。"
          ]
        }
      },
      {
        "id": "spirit.v01.m04.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認新的責任入口",
        "lines": [
          "周算把決定責任具名。",
          "谷聞核現場所見。",
          "星臺建議不替地方決定背書。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "村民能看已測與未測。",
            "錢章繼續監督工具用途。"
          ],
          "records": [
            "實況足夠才有對應安排。",
            "村民可追問為何限制。"
          ]
        }
      }
    ]
  },
  "spirit.v01.m05": {
    "rooms": [
      "柳稚接應屋",
      "望書查證室",
      "座位表裝訂間",
      "自由改答教室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "裝訂工蘭頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.m05.deep-object",
        "title": "查頁夾與新增用途",
        "text": "頁夾鎖片僅容一張活頁。\n第二答紙壓在夾後仍有日期。\n性情欄墨比座位欄新。"
      },
      {
        "id": "spirit.v01.m05.deep-second-object",
        "title": "核同意紙用途",
        "text": "同意紙只列座位安排。\n性情標籤片後來插在封面。\n標籤沒有獨立勾選或撤回格。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.m05.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問統計怎樣讀答案",
        "lines": [
          "蘭頁把第一次答案裝在最上。",
          "她說改單來時已鎖了頁夾。",
          "舊統計便總讀第一頁而不是現答。"
        ]
      },
      {
        "id": "spirit.v01.m05.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "查頁夾與新增用途",
        "lines": [
          "頁夾鎖片僅容一張活頁。",
          "第二答紙壓在夾後仍有日期。",
          "性情欄墨比座位欄新。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.m05.deep-object",
        "emphasis": [
          "頁夾鎖片僅容一張活頁。"
        ]
      },
      {
        "id": "spirit.v01.m05.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "測試更答入口",
        "lines": [
          "你用兩張空答紙試夾。",
          "不換鎖片便只能露第一紙。",
          "拿掉鎖片後可以按日期翻最新答。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "spirit.v01.m05.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "核同意紙用途",
        "lines": [
          "同意紙只列座位安排。",
          "性情標籤片後來插在封面。",
          "標籤沒有獨立勾選或撤回格。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "spirit.v01.m05.deep-second-object",
        "emphasis": [
          "同意紙只列座位安排。"
        ]
      },
      {
        "id": "spirit.v01.m05.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問舊答保留範圍",
        "lines": [
          "蘭頁承認裝訂法藏住了改答。",
          "她請孩子選自己願留哪些舊頁。",
          "她不要求說明變化是否出於真心。"
        ]
      },
      {
        "id": "spirit.v01.m05.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷兩種修正的界線",
        "lines": [
          "改答失效與用途擴張是兩項不同問題。",
          "修夾能讓現答顯示，不能自動授權性情分析。",
          "授權範圍必須另核。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "修現答入口同時獨立核用途授權"
          },
          {
            "id": "untested",
            "label": "換成最新答案便可繼續據此判性情"
          }
        ],
        "hint": "比鎖片功能與同意紙只列的座位用途。",
        "requiresEvidence": [
          "spirit.v01.m05.deep-object",
          "spirit.v01.m05.deep-second-object"
        ]
      },
      {
        "id": "spirit.v01.m05.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "讓明日還能改答",
        "lines": [
          "新夾正面標現答日期。",
          "舊頁可私存也可按授權撤回。",
          "空性情格不由工作人員補詞。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.m05.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽裝訂工確認",
        "lines": [
          "蘭頁拿可翻夾到教室。",
          "她邀請孩子試改明日空紙。",
          "第一次答案不再永遠站在最前。"
        ],
        "decisionNode": "spirit.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "用途限座位後性情片撤出。",
            "孩子改答可入現用頁。"
          ],
          "records": [
            "本人核記事時可選舊頁保留範圍。",
            "蘭頁照選裝夾。"
          ]
        }
      },
      {
        "id": "spirit.v01.m05.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核資料處理",
        "lines": [
          "裝訂間保原鎖片作樣。",
          "新夾每次收紙都試翻。",
          "實際能改比告示允許改更重要。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "只保座位必要數。",
            "蘭頁不另留暗藏性情索引。"
          ],
          "records": [
            "未授權用途逐項標撤。",
            "望書可查執行到哪裡。"
          ]
        }
      },
      {
        "id": "spirit.v01.m05.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到尚可改變的明天",
        "lines": [
          "柳稚請孩子看現答頁。",
          "陶星補聯絡而不替答。",
          "望書把改與撤回入口寫清。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "spirit.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "孩子明天可選不同座。",
            "舊答不再被叫真命。"
          ],
          "records": [
            "核定範圍可繼續變更。",
            "蘭頁不給拒答加性情標籤。"
          ]
        }
      }
    ]
  },
  "cloud.v01.m01": {
    "rooms": [
      "白潮接應屋",
      "江岫查證室",
      "雙向票模工房",
      "回程候亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "票模人任雙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.m01.deep-object",
        "title": "核雙向票碼",
        "text": "樣票雙碼都在同一票費線內。\n回程碼旁無遷居勾格。\n戶籍框只印在票房檢尺上。"
      },
      {
        "id": "cloud.v01.m01.deep-second-object",
        "title": "看加條與期限",
        "text": "檢尺加條膠跨原雙碼線。\n條背寫臨時查戶卻無結束日。\n未用原尺沒有這條遮擋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.m01.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問票模原設計",
        "lines": [
          "任雙做票時保留雙端碼。",
          "她不知道驗票尺後來加了戶欄。",
          "她拿未用樣票讓你從兩面讀。"
        ]
      },
      {
        "id": "cloud.v01.m01.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "核雙向票碼",
        "lines": [
          "樣票雙碼都在同一票費線內。",
          "回程碼旁無遷居勾格。",
          "戶籍框只印在票房檢尺上。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.m01.deep-object",
        "emphasis": [
          "樣票雙碼都在同一票費線內"
        ]
      },
      {
        "id": "cloud.v01.m01.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "實試檢尺遮擋",
        "lines": [
          "用空票貼舊檢尺。",
          "回碼被戶框擋住，去碼仍露。",
          "票本身沒改變而讀取範圍變了。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "cloud.v01.m01.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "看加條與期限",
        "lines": [
          "檢尺加條膠跨原雙碼線。",
          "條背寫臨時查戶卻無結束日。",
          "未用原尺沒有這條遮擋。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "cloud.v01.m01.deep-second-object",
        "emphasis": [
          "檢尺加條膠跨原雙碼線。"
        ]
      },
      {
        "id": "cloud.v01.m01.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "核旅人原付範圍",
        "lines": [
          "任雙說改票價不是解決辦法。",
          "白潮已經付兩程，不能再買一次回家。",
          "她願將檢尺錯誤說明給下一班。"
        ]
      },
      {
        "id": "cloud.v01.m01.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷原回票效力",
        "lines": [
          "回程被擋來自後加檢尺條件。",
          "票費已經包含返回不需遷居。",
          "修正規則還要改實物讀取入口。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "原雙向票仍有效且應移除後加檢尺條"
          },
          {
            "id": "untested",
            "label": "旅人需另買回票才可證明返回合法"
          }
        ],
        "hint": "對雙碼票費線與後加戶框膠條。",
        "requiresEvidence": [
          "cloud.v01.m01.deep-object",
          "cloud.v01.m01.deep-second-object"
        ]
      },
      {
        "id": "cloud.v01.m01.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "準備不再漏人的更正",
        "lines": [
          "原檢尺和加條各裝透明袋。",
          "新檢尺先讀空雙票。",
          "候亭有未放行票清單但不公開住址。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.m01.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽票模人複核",
        "lines": [
          "任雙在票窗試每張雙碼。",
          "她不靠口頭說明跳過實票。",
          "壞檢尺不再繼續上班。"
        ],
        "decisionNode": "cloud.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "受阻者返回按原票費。",
            "任雙先核候亭未走者。"
          ],
          "records": [
            "附加條件公開撤回。",
            "任雙註明這不是新收費用。"
          ]
        }
      },
      {
        "id": "cloud.v01.m01.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核票窗實際修正",
        "lines": [
          "票模工房保加條時序。",
          "雙碼樣貼到檢尺旁。",
          "新班可自己測試而非只記一條口令。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "返程入口直接讀雙碼。",
            "旅人不先被要求選戶籍。"
          ],
          "records": [
            "錯票更正附原價範圍。",
            "任雙不讓無錯原票也被強迫重辦。"
          ]
        }
      },
      {
        "id": "cloud.v01.m01.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認旅人能自行返回",
        "lines": [
          "白潮把票收回私袋。",
          "江岫分開已放行與仍待核。",
          "候亭更新只寫必要聯絡號。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "回自己的住處仍可追責。",
            "她不以先走等於原諒。"
          ],
          "records": [
            "先返鄉或留問皆可。",
            "更正入口沒有撤。"
          ]
        }
      }
    ]
  },
  "cloud.v01.m02": {
    "rooms": [
      "楊岸工料接應屋",
      "雲隼查證室",
      "雙端秤料棚",
      "私庫轉運檔案間"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "料秤人方實",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.m02.deep-witness",
        "title": "核淨重與折算籤",
        "text": "地面袋秤含袋重，上端空袋卻算全料。\n同一舊折算籤蓋住淨重欄。\n兩端數字無法直接相加。"
      },
      {
        "id": "cloud.v01.m02.deep-second-object",
        "title": "核料號流向",
        "text": "私庫轉籤帶同一袋結印。\n袋內石角有地面料號。\n轉籤日期晚於共同收料日。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.m02.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "核淨重與折算籤",
        "lines": [
          "地面袋秤含袋重，上端空袋卻算全料。",
          "同一舊折算籤蓋住淨重欄。",
          "兩端數字無法直接相加。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.m02.deep-witness",
        "emphasis": [
          "地面袋秤含袋重，上端空袋"
        ]
      },
      {
        "id": "cloud.v01.m02.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問稱料方法",
        "lines": [
          "方實平日只稱裝好的袋。",
          "他說空袋也有號，不能因有號當有料。",
          "他願先把秤校成零。"
        ]
      },
      {
        "id": "cloud.v01.m02.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "公開空袋與樣料稱量",
        "lines": [
          "空袋上秤只有半斤。",
          "樣石袋扣袋後得真實石重。",
          "舊上端折算數明顯不是秤得。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "cloud.v01.m02.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "核料號流向",
        "lines": [
          "私庫轉籤帶同一袋結印。",
          "袋內石角有地面料號。",
          "轉籤日期晚於共同收料日。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "cloud.v01.m02.deep-second-object",
        "emphasis": [
          "私庫轉籤帶同一袋結印。"
        ]
      },
      {
        "id": "cloud.v01.m02.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "讓雙方核實際數",
        "lines": [
          "方實請兩端各派一人看秤。",
          "他不讓楊岸多交料便多承擔證明。",
          "雲隼可以指出上端記錄哪裡也被改過。"
        ]
      },
      {
        "id": "cloud.v01.m02.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "區分三段工料責任",
        "lines": [
          "折算掩蓋淨料缺額且有轉入私庫的實線索。",
          "算責任要分交料、收料與轉運。",
          "任何一端的名號都不能代實際稱數。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "逐段核實料與轉運而非按名號折算"
          },
          {
            "id": "untested",
            "label": "全部材料不足都應由地面再補"
          }
        ],
        "hint": "對空袋淨數、石角號及轉籤日期。",
        "requiresEvidence": [
          "cloud.v01.m02.deep-witness",
          "cloud.v01.m02.deep-second-object"
        ]
      },
      {
        "id": "cloud.v01.m02.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "建立可重複的實料核對",
        "lines": [
          "方實寫三段空表。",
          "已核數落實欄，疑項留待核。",
          "下一車到來先記實際落點。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.m02.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽秤料人確認",
        "lines": [
          "方實站到兩端看得見的秤邊。",
          "每袋都先報皮重。",
          "旁觀者可自行對淨數。"
        ],
        "decisionNode": "cloud.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "實料並排後缺額歸責任段。",
            "地面不再補空折算。"
          ],
          "records": [
            "轉運封存後下一車留公棚。",
            "多交料逐筆核返還或抵扣。"
          ]
        }
      },
      {
        "id": "cloud.v01.m02.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核工料流向",
        "lines": [
          "料棚留空袋樣與舊籤。",
          "淨料數和計劃數分開。",
          "同號不再自動證明交付。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "雙方實料用同一秤法。",
            "方實籤的是所見淨重。"
          ],
          "records": [
            "私庫轉籤與結印同封。",
            "追查不靠重新編袋號。"
          ]
        }
      },
      {
        "id": "cloud.v01.m02.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認雙方可繼續追問",
        "lines": [
          "楊岸與雲隼分別核自己的聯。",
          "工錢與材料不混作命數恩惠。",
          "尚缺項有具名補交入口。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "缺額實際補後再驗橋。",
            "各端承擔真實份額。"
          ],
          "records": [
            "多交材料按本人選擇處置。",
            "返還不要求額外捐贈。"
          ]
        }
      }
    ]
  },
  "cloud.v01.m03": {
    "rooms": [
      "高婆接應屋",
      "宋雲查證室",
      "停靠椅工房",
      "全程步速試走間"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "步速人童緩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.m03.deep-object",
        "title": "核被剪的亭結",
        "text": "計步繩三個亭結被剪平。\n原結陰影仍在，行程紙只數繩長。\n高婆在同段需兩次實際停靠。"
      },
      {
        "id": "cloud.v01.m03.deep-second-object",
        "title": "查長椅實際可用性",
        "text": "長椅後腳在舊四點外。\n禁坐牌釘在座面邊，人即使獲准也會刺衣。\n工房原圖沒有牌釘孔。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.m03.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問最快班如何計時",
        "lines": [
          "童緩曾按少年連走排表。",
          "她沒把喝水與歇腳算進去。",
          "她拿原計步繩，願先查自己省了哪些時段。"
        ]
      },
      {
        "id": "cloud.v01.m03.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "核被剪的亭結",
        "lines": [
          "計步繩三個亭結被剪平。",
          "原結陰影仍在，行程紙只數繩長。",
          "高婆在同段需兩次實際停靠。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.m03.deep-object",
        "emphasis": [
          "計步繩三個亭結被剪平。"
        ]
      },
      {
        "id": "cloud.v01.m03.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "分開走路與休息模型",
        "lines": [
          "空木人沿繩移動時無停頓。",
          "你在亭結插停片，才有休息時間。",
          "快者旁道也仍可繼續通行。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "cloud.v01.m03.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "查長椅實際可用性",
        "lines": [
          "長椅後腳在舊四點外。",
          "禁坐牌釘在座面邊，人即使獲准也會刺衣。",
          "工房原圖沒有牌釘孔。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "cloud.v01.m03.deep-second-object",
        "emphasis": [
          "長椅後腳在舊四點外。"
        ]
      },
      {
        "id": "cloud.v01.m03.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽實際停靠選擇",
        "lines": [
          "童緩不再要高婆證明走得慢。",
          "她問今日想在哪亭停。",
          "高婆也能只休一次，不永久登記同一需求。"
        ]
      },
      {
        "id": "cloud.v01.m03.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷可用停靠條件",
        "lines": [
          "班表刪停頓且椅未在安全位置。",
          "停靠權需時間與實物兩處都可用。",
          "快慢分流不應把慢者擠成永遠末班。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "恢復實際停時並核椅位與快慢旁道"
          },
          {
            "id": "untested",
            "label": "只撤不得逗留牌便已恢復全部停靠"
          }
        ],
        "hint": "對被剪亭結、椅腳點與釘孔。",
        "requiresEvidence": [
          "cloud.v01.m03.deep-object",
          "cloud.v01.m03.deep-second-object"
        ]
      },
      {
        "id": "cloud.v01.m03.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "保留能改的實際班次",
        "lines": [
          "童緩在空表加停靠格。",
          "每格寫可改需求而非性格。",
          "宋雲核後班怎樣從旁道接續。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.m03.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽計步人說明",
        "lines": [
          "童緩把亭結接回計步繩。",
          "她讓高婆自己按今日需要試格。",
          "快行繩另擺一邊。"
        ],
        "decisionNode": "cloud.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "停靠恢復後後班繞旁道。",
            "高婆無需加快來證明方便別人。"
          ],
          "records": [
            "全程慢行實走計停時。",
            "快者也保獨立可走線。"
          ]
        }
      },
      {
        "id": "cloud.v01.m03.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核座位與路",
        "lines": [
          "椅工房拔掉座邊牌釘。",
          "四腳落穩才請人坐。",
          "舊釘與圖差保作維修依據。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "休息椅歸穩位。",
            "宋雲不再逐人審批歇腳。"
          ],
          "records": [
            "快慢班按實走時段核。",
            "空餘不靠催老人跑出。"
          ]
        }
      },
      {
        "id": "cloud.v01.m03.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到可實際休息的亭",
        "lines": [
          "高婆看當天接應表。",
          "今日慢不成為永久標籤。",
          "想改停靠還有入口。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "她坐下時後班有安排。",
            "不必先求亭守同意。"
          ],
          "records": [
            "宋雲留真實班表。",
            "旅人可選擇相合的一班。"
          ]
        }
      }
    ]
  },
  "cloud.v01.m04": {
    "rooms": [
      "陳雁家信接應屋",
      "許川查證室",
      "家屋代管住處",
      "雙端聯絡工房"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "信工郭遞",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.m04.deep-witness",
        "title": "對失聯與實訊號",
        "text": "失聯籤蓋在已簽收家訊號上。\n最近三封回執都對應有效代管。\n籤不能解釋為何仍可實際送達。"
      },
      {
        "id": "cloud.v01.m04.deep-second-object",
        "title": "查沒有接上的新欄",
        "text": "新戶表有返訪格但被舊流程片遮。\n家屋保管號也壓在背層。\n移流程片兩欄同時可讀。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.m04.deep-witness",
        "type": "inspect",
        "targetId": "deep-witness",
        "room": 2,
        "label": "對失聯與實訊號",
        "lines": [
          "失聯籤蓋在已簽收家訊號上。",
          "最近三封回執都對應有效代管。",
          "籤不能解釋為何仍可實際送達。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.m04.deep-witness",
        "emphasis": [
          "失聯籤蓋在已簽收家訊號上"
        ]
      },
      {
        "id": "cloud.v01.m04.deep-object",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問家信怎樣持續送達",
        "lines": [
          "郭遞每週送家信從未停。",
          "她說住處變了不是名字換了。",
          "她願核送達，私地址只給必要櫃工。"
        ]
      },
      {
        "id": "cloud.v01.m04.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "測試不公開地址的聯絡",
        "lines": [
          "你用空信按舊代管號投遞。",
          "聯絡櫃仍能走到代收口。",
          "戶簿失聯籤並未破壞這條實際路。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "cloud.v01.m04.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "查沒有接上的新欄",
        "lines": [
          "新戶表有返訪格但被舊流程片遮。",
          "家屋保管號也壓在背層。",
          "移流程片兩欄同時可讀。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "cloud.v01.m04.deep-second-object",
        "emphasis": [
          "新戶表有返訪格但被舊流程"
        ]
      },
      {
        "id": "cloud.v01.m04.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問本人保留範圍",
        "lines": [
          "郭遞問陳雁希望哪些聯絡繼續。",
          "她不把恢復全部當唯一好選擇。",
          "許川只需記錄本人核定的用途。"
        ]
      },
      {
        "id": "cloud.v01.m04.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷更正需要哪些範圍",
        "lines": [
          "戶簿誤籤來自舊流程遮新欄。",
          "持續送信證實失聯判斷不合實際。",
          "恢復聯絡仍需本人選範圍而非全公開。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "按實際聯絡糾正誤籤再核本人保留用途"
          },
          {
            "id": "untested",
            "label": "既然送信成功就可以公開兩端所有住址"
          }
        ],
        "hint": "對簽收號、新返訪格和被遮代管號。",
        "requiresEvidence": [
          "cloud.v01.m04.deep-witness",
          "cloud.v01.m04.deep-second-object"
        ]
      },
      {
        "id": "cloud.v01.m04.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "準備可獨立更改的聯絡頁",
        "lines": [
          "空樣表改成獨立聯絡頁。",
          "返訪與代管各有期限。",
          "陳雁能更新一項而不自動斷另一項。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.m04.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽送信工確認",
        "lines": [
          "郭遞把三封回執給陳雁核號。",
          "她不讀信文來證明人還在。",
          "聯絡只按已授權方式。"
        ],
        "decisionNode": "cloud.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "家屋保管與聯絡恢復。",
            "委託人仍由陳雁選。"
          ],
          "records": [
            "所有錯記者各核原回執。",
            "郭遞不把一人情況套給全部人。"
          ]
        }
      },
      {
        "id": "cloud.v01.m04.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核新的登記入口",
        "lines": [
          "聯絡工房拆舊流程片。",
          "新欄可在窗前看見。",
          "舊失聯籤保留更正標。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "有效保管號不再被遷居自動停用。",
            "返訪有原屋接應。"
          ],
          "records": [
            "逐人錯簽名單按最少資訊聯絡。",
            "沒人被逼公佈新住址。"
          ]
        }
      },
      {
        "id": "cloud.v01.m04.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "回到兩端的日常聯絡",
        "lines": [
          "許川請本人籤選擇範圍。",
          "家信送達不再被戶簿否認。",
          "去留與姓名是各自的事。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "陳雁保回訪地方。",
            "她也能更換代管人。"
          ],
          "records": [
            "其他遷居者可獨立更正。",
            "郭遞負責實送回執。"
          ]
        }
      }
    ]
  },
  "cloud.v01.m05": {
    "rooms": [
      "楊岸會前接應屋",
      "雲隼查證室",
      "下端提案工房",
      "雙端檢修議屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "議工沈共",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.m05.deep-object",
        "title": "核議席實際入口",
        "text": "入場夾缺停橋籤的槽。\n續行籤可進，停籤被夾齒頂出。\n議程底板留了原雙槽線。"
      },
      {
        "id": "cloud.v01.m05.deep-second-object",
        "title": "查檢修附件覆蓋範圍",
        "text": "裂件樣上有兩端測點。\n議程附件卻只貼上測點照。\n下測點灰線更深，需複測不能刪。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.m05.deep-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問提案怎樣被排除",
        "lines": [
          "沈共收過下端停橋紙。",
          "她說入場夾只收續行籤。",
          "她願把退回提案攤開，不怪提出者字寫得慢。"
        ]
      },
      {
        "id": "cloud.v01.m05.deep-object",
        "type": "inspect",
        "targetId": "deep-object",
        "room": 2,
        "label": "核議席實際入口",
        "lines": [
          "入場夾缺停橋籤的槽。",
          "續行籤可進，停籤被夾齒頂出。",
          "議程底板留了原雙槽線。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.m05.deep-object",
        "emphasis": [
          "入場夾缺停橋籤的槽。"
        ]
      },
      {
        "id": "cloud.v01.m05.deep-trial",
        "type": "event",
        "targetId": "deep-trial",
        "room": 3,
        "label": "實試雙端提案籤",
        "lines": [
          "用空樣雙籤試入夾。",
          "拆單槽擋片後兩籤都可留。",
          "不同意見並不妨礙記實際損況。"
        ],
        "position": [
          6,
          12
        ]
      },
      {
        "id": "cloud.v01.m05.deep-second-object",
        "type": "inspect",
        "targetId": "deep-second-object",
        "room": 3,
        "label": "查檢修附件覆蓋範圍",
        "lines": [
          "裂件樣上有兩端測點。",
          "議程附件卻只貼上測點照。",
          "下測點灰線更深，需複測不能刪。"
        ],
        "position": [
          25,
          12
        ],
        "evidenceId": "cloud.v01.m05.deep-second-object",
        "emphasis": [
          "裂件樣上有兩端測點。"
        ]
      },
      {
        "id": "cloud.v01.m05.deep-revisit",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "請雙方說明實際所見",
        "lines": [
          "沈共請兩端各指所見測點。",
          "她不預選一個才是真正愛橋的人。",
          "高婆的等待與回程也要納入停橋安排。"
        ]
      },
      {
        "id": "cloud.v01.m05.deep-deduction",
        "type": "deduce",
        "targetId": "deep-deduction",
        "room": 3,
        "label": "判斷共同維護的缺項",
        "lines": [
          "議程入口和附件都排除了下端危險資訊。",
          "同等停權還需兩端提案實際可入。",
          "現場核驗不能只看被篩過的上端照。"
        ],
        "position": [
          16,
          8
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "恢復兩端提案並核雙方原測點"
          },
          {
            "id": "untested",
            "label": "已有上端提案就無需再看下端測點"
          }
        ],
        "hint": "對單槽擋片與缺失的下端附件號。",
        "requiresEvidence": [
          "cloud.v01.m05.deep-object",
          "cloud.v01.m05.deep-second-object"
        ]
      },
      {
        "id": "cloud.v01.m05.deep-scene-change",
        "type": "event",
        "targetId": "deep-scene-change",
        "room": 1,
        "label": "準備可以真正共同討論的議程",
        "lines": [
          "沈共裝雙槽並列兩端照片。",
          "每項危險有獨立待核格。",
          "即使選現場核，也先保可提出停險的入口。"
        ],
        "position": [
          16,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.m05.deep-witness-consequence",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽議工確認入口",
        "lines": [
          "沈共把雙槽夾放到門邊。",
          "來人可先核自己的籤是否真入冊。",
          "反對續行不附人格評語。"
        ],
        "decisionNode": "cloud.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "兩端停權同等後各可具名提案。",
            "沈共收雙方真實籤。"
          ],
          "records": [
            "現場檢核帶兩端原照。",
            "篩選過的附件不代全況。"
          ]
        }
      },
      {
        "id": "cloud.v01.m05.deep-work-consequence",
        "type": "event",
        "targetId": "deep-work-consequence",
        "room": 3,
        "label": "核議屋實際安排",
        "lines": [
          "檢修議屋擺雙端樣件。",
          "一端測點不壓另一端。",
          "待核危險仍明確顯示。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "停橋決定有可查時刻。",
            "下端不必等被贊成才報險。"
          ],
          "records": [
            "實況安排列磨損與承重。",
            "不同判斷分別記其依據。"
          ]
        }
      },
      {
        "id": "cloud.v01.m05.deep-closure-consequence",
        "type": "event",
        "targetId": "deep-closure-consequence",
        "room": 0,
        "label": "確認兩端都能回應危險",
        "lines": [
          "楊岸與雲隼核下一班接手。",
          "高婆看到等待與回程入口。",
          "往來不以硬過危險來證明。"
        ],
        "position": [
          16,
          12
        ],
        "decisionNode": "cloud.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "任何端都可說不安全。",
            "備援條件仍需實查。"
          ],
          "records": [
            "會規按實況更新。",
            "高婆可自選等候或返家。"
          ]
        }
      }
    ]
  },
  "chain.v01.s01": {
    "rooms": [
      "蘇禾接應屋",
      "孩子試坐間",
      "小扣工房"
    ],
    "roomTypes": [
      "home",
      "inn",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "小扣匠童扣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.s01.deep-daily-test",
        "title": "小扣工房的留存物",
        "text": "小扣拉片被椅背遮住。\n紙手樣從坐姿夠不到。\n移片到扶側才能看見並握住。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.s01.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問小扣匠童扣",
        "lines": [
          "童扣帶來小號空椅。",
          "他請孩子先坐不綁索。",
          "手能伸多遠由孩子自己指。"
        ]
      },
      {
        "id": "chain.v01.s01.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看小扣工房實物",
        "lines": [
          "小扣拉片被椅背遮住。",
          "紙手樣從坐姿夠不到。",
          "移片到扶側才能看見並握住。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.s01.deep-daily-test",
        "emphasis": [
          "小扣拉片被椅背遮住。"
        ]
      },
      {
        "id": "chain.v01.s01.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空椅先試自己拉片。",
          "照護者站在求助處。",
          "無人被綁著證明會不會哭。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.s01.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽小扣匠童扣回應",
        "lines": [
          "童扣將樣扣交孩子摸。",
          "他問還需怎樣求助。",
          "試驗也可到此停止。"
        ],
        "decisionNode": "chain.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "扣換合尺寸後孩子自行開。",
            "童扣保留原盲角樣。"
          ],
          "records": [
            "協助訊號由孩子與照護者選。",
            "另有合尺寸扣可自行用。"
          ]
        }
      }
    ]
  },
  "chain.v01.s02": {
    "rooms": [
      "河滿候亭屋",
      "推車接應間",
      "接縫試推棚"
    ],
    "roomTypes": [
      "home",
      "inn",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "車工杜輪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.s02.deep-daily-test",
        "title": "接縫試推棚的留存物",
        "text": "輪痕停在高坎前。\n接縫釘頭略突出。\n窄輪與寬輪都留下不同卡痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.s02.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問車工杜輪",
        "lines": [
          "杜輪帶一輛日常載物車。",
          "他不讓河滿只推空車。",
          "他先固定空箱模擬日常重心。"
        ]
      },
      {
        "id": "chain.v01.s02.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看接縫試推棚實物",
        "lines": [
          "輪痕停在高坎前。",
          "接縫釘頭略突出。",
          "窄輪與寬輪都留下不同卡痕。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.s02.deep-daily-test",
        "emphasis": [
          "輪痕停在高坎前。"
        ]
      },
      {
        "id": "chain.v01.s02.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空箱車逐種輪距試。",
          "卡住便停不硬拖。",
          "杜輪記輪距而不是誰力氣小。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.s02.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽車工杜輪回應",
        "lines": [
          "杜輪收好輪痕紙。",
          "河滿核自己的車。",
          "下一班知道怎樣再試。"
        ],
        "decisionNode": "chain.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "實推記錄包括載物條件。",
            "杜輪把高釘另列修理。"
          ],
          "records": [
            "修縫後兩種輪都復推。",
            "有人願抬不再替設施驗收。"
          ]
        }
      }
    ]
  },
  "chain.v01.s03": {
    "rooms": [
      "苗錘接應屋",
      "回收問價間",
      "斷槽分料棚"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "回收工羅爐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.s03.deep-daily-test",
        "title": "斷槽分料棚的留存物",
        "text": "斷槽線裡留小橋筋。\n木片仍可接兩控制端。\n僅有切口不代表舊通路真斷。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.s03.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問回收工羅爐",
        "lines": [
          "羅爐只願收明確拆槽材。",
          "他把報價秤擺在桌外。",
          "他不讓舊刑用途加價藏在總額。"
        ]
      },
      {
        "id": "chain.v01.s03.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看斷槽分料棚實物",
        "lines": [
          "斷槽線裡留小橋筋。",
          "木片仍可接兩控制端。",
          "僅有切口不代表舊通路真斷。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.s03.deep-daily-test",
        "emphasis": [
          "斷槽線裡留小橋筋。"
        ]
      },
      {
        "id": "chain.v01.s03.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "苗錘用無載木樣追通路。",
          "橋筋須移除才斷。",
          "承重筋另驗不混拆。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.s03.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽回收工羅爐回應",
        "lines": [
          "羅爐重新看切口。",
          "他不催苗錘快賣。",
          "回收價按可用材料實重。"
        ],
        "decisionNode": "chain.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "拆清橋筋才回收。",
            "羅爐籤實際斷路檢查。"
          ],
          "records": [
            "樣本封存不再進爐。",
            "其餘工料無舊控制通路。"
          ]
        }
      }
    ]
  },
  "chain.v01.s04": {
    "rooms": [
      "陸生岸上屋",
      "候燈休坐間",
      "自行預約票房"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "票工施閒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v01.s04.deep-daily-test",
        "title": "自行預約票房的留存物",
        "text": "代排票沒有陸生籤號。\n票夾上的自動續渡齒未撤。\n空票進夾就會排明日舟。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v01.s04.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問票工施閒",
        "lines": [
          "施閒聽陸生說只想看燈。",
          "她先把代排票取回。",
          "她問要不要知道預約方法。"
        ]
      },
      {
        "id": "chain.v01.s04.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看自行預約票房實物",
        "lines": [
          "代排票沒有陸生籤號。",
          "票夾上的自動續渡齒未撤。",
          "空票進夾就會排明日舟。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v01.s04.deep-daily-test",
        "emphasis": [
          "代排票沒有陸生籤號。"
        ]
      },
      {
        "id": "chain.v01.s04.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "施閒用空票卸續渡齒。",
          "預約變成主動插籤。",
          "不插籤便無待走班。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v01.s04.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽票工施閒回應",
        "lines": [
          "施閒把預約夾放低。",
          "陸生想用時看得見。",
          "她不每晚來問為何仍不走。"
        ],
        "decisionNode": "chain.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "代排班取消並拆續渡齒。",
            "陸生繼續在岸上看燈。"
          ],
          "records": [
            "自行預約入口保留開放。",
            "陸生今天可以完全不插籤。"
          ]
        }
      }
    ]
  },
  "spirit.v01.s01": {
    "rooms": [
      "柳稚接應屋",
      "自由改答小桌",
      "現答裝訂間"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "記答人孟答",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.s01.deep-daily-test",
        "title": "現答裝訂間的留存物",
        "text": "紅圈蓋住第二答時刻。\n兩紙日期仍能獨立核。\n第二答並非無署號的添字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.s01.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問記答人孟答",
        "lines": [
          "孟答曾用紅圈第一答。",
          "她怕兩次答案不好歸檔。",
          "她願先問孩子要哪次作今日安排。"
        ]
      },
      {
        "id": "spirit.v01.s01.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看現答裝訂間實物",
        "lines": [
          "紅圈蓋住第二答時刻。",
          "兩紙日期仍能獨立核。",
          "第二答並非無署號的添字。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.s01.deep-daily-test",
        "emphasis": [
          "紅圈蓋住第二答時刻。"
        ]
      },
      {
        "id": "spirit.v01.s01.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空夾按日期翻現答。",
          "孩子能改也能不解釋。",
          "孟答不把翻頁當性情測驗。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.s01.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽記答人孟答回應",
        "lines": [
          "孟答將兩紙交孩子核。",
          "舊答保留範圍也可選。",
          "今天的安排只看當前有效答。"
        ],
        "decisionNode": "spirit.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "孩子可不說改因。",
            "新答仍進入有效安排。"
          ],
          "records": [
            "真意評語撤掉只列時刻。",
            "第一答不再預設比第二答真。"
          ]
        }
      }
    ]
  },
  "spirit.v01.s02": {
    "rooms": [
      "宋葉接應屋",
      "採藥問訊間",
      "花期樣枝房"
    ],
    "roomTypes": [
      "home",
      "study",
      "herbs"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "花記人江枝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.s02.deep-daily-test",
        "title": "花期樣枝房的留存物",
        "text": "樣枝旁溫籤比舊周高。\n當日雨筒無新增水。\n這組條件可補卻不能獨自定早花原因。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.s02.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問花記人江枝",
        "lines": [
          "江枝每天同一時刻看枝。",
          "她說早開是眼前事實。",
          "她不想為了星檯面子改花的日期。"
        ]
      },
      {
        "id": "spirit.v01.s02.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看花期樣枝房實物",
        "lines": [
          "樣枝旁溫籤比舊周高。",
          "當日雨筒無新增水。",
          "這組條件可補卻不能獨自定早花原因。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.s02.deep-daily-test",
        "emphasis": [
          "樣枝旁溫籤比舊周高。"
        ]
      },
      {
        "id": "spirit.v01.s02.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空花籤先寫真實見花時刻。",
          "溫雨分格留數。",
          "未知原因不換成遲兩日。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.s02.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽花記人江枝回應",
        "lines": [
          "江枝請宋葉核枝號。",
          "公開內容不含私人採藥地。",
          "記錄照真實日期進入索引。"
        ],
        "decisionNode": "spirit.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "真實花期保原時刻。",
            "舊預測留作可改記錄。"
          ],
          "records": [
            "環境條件與花期同號儲存。",
            "江枝明寫原因尚未驗證。"
          ]
        }
      }
    ]
  },
  "spirit.v01.s03": {
    "rooms": [
      "陶星接應屋",
      "授權問訊小桌",
      "雙櫃撤回室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "櫃工葉撤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.s03.deep-daily-test",
        "title": "雙櫃撤回室的留存物",
        "text": "副櫃仍有同號用途籤。\n主櫃停用號尚未傳來。\n雙櫃可按流水核而不讀私文。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.s03.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問櫃工葉撤",
        "lines": [
          "葉撤只刪主櫃不知還有副櫃。",
          "她請村民核撤回範圍。",
          "她不用樣本不完整勸人留下。"
        ]
      },
      {
        "id": "spirit.v01.s03.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看雙櫃撤回室實物",
        "lines": [
          "副櫃仍有同號用途籤。",
          "主櫃停用號尚未傳來。",
          "雙櫃可按流水核而不讀私文。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.s03.deep-daily-test",
        "emphasis": [
          "副櫃仍有同號用途籤。"
        ]
      },
      {
        "id": "spirit.v01.s03.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空號先走兩櫃停用。",
          "每櫃回一個執行戳。",
          "少一戳便仍列未完成。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.s03.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽櫃工葉撤回應",
        "lines": [
          "葉撤給村民看兩戳。",
          "她說明停止使用到哪。",
          "完整不當成保留私文的理由。"
        ],
        "decisionNode": "spirit.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "撤回範圍在雙櫃都停用。",
            "葉撤給真實執行回執。"
          ],
          "records": [
            "全撤決定同樣照辦。",
            "說明保留選項不變成勸留。"
          ]
        }
      }
    ]
  },
  "spirit.v01.s04": {
    "rooms": [
      "望書接應屋",
      "巡路問訊間",
      "晴雨測具房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "路測人陳雨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v01.s04.deep-daily-test",
        "title": "晴雨測具房的留存物",
        "text": "晴樣泥乾而雨袋無樣。\n儀器刻尺可用但尚未進雨路。\n可測不等於已經測過。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v01.s04.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問路測人陳雨",
        "lines": [
          "陳雨帶空雨樣袋來。",
          "她承認舊數全來自晴日。",
          "她問巡路人當下實際需要哪些資訊。"
        ]
      },
      {
        "id": "spirit.v01.s04.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看晴雨測具房實物",
        "lines": [
          "晴樣泥乾而雨袋無樣。",
          "儀器刻尺可用但尚未進雨路。",
          "可測不等於已經測過。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v01.s04.deep-daily-test",
        "emphasis": [
          "晴樣泥乾而雨袋無樣。"
        ]
      },
      {
        "id": "spirit.v01.s04.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空樣試泥尺確認測具。",
          "現場雨測另排實走。",
          "備援迴路同時核可達。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v01.s04.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽路測人陳雨回應",
        "lines": [
          "陳雨把空袋掛未知欄。",
          "巡路人可看到還缺哪段。",
          "沒有答案不等於自動封村。"
        ],
        "decisionNode": "spirit.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "無可靠建議清楚說明。",
            "陳雨只交已核事實。"
          ],
          "records": [
            "現測與備援同行安排。",
            "新建議待真實雨樣足夠。"
          ]
        }
      }
    ]
  },
  "cloud.v01.s01": {
    "rooms": [
      "高婆接應屋",
      "慢行接應間",
      "班次試走室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "接應人徐慢",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.s01.deep-daily-test",
        "title": "班次試走室的留存物",
        "text": "末班接應燈芯已收。\n中亭椅可用而到達無人。\n票允停靠與實際接應脫節。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.s01.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問接應人徐慢",
        "lines": [
          "徐慢只核出發沒核到亭時間。",
          "她請高婆自己選休息段。",
          "她不把慢行票固定排到最晚。"
        ]
      },
      {
        "id": "cloud.v01.s01.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看班次試走室實物",
        "lines": [
          "末班接應燈芯已收。",
          "中亭椅可用而到達無人。",
          "票允停靠與實際接應脫節。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.s01.deep-daily-test",
        "emphasis": [
          "末班接應燈芯已收。"
        ]
      },
      {
        "id": "cloud.v01.s01.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空班表補亭到達時刻。",
          "接應燈按實際班留。",
          "高婆可以選另一日也可今天走。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.s01.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽接應人徐慢回應",
        "lines": [
          "徐慢給高婆看實接應號。",
          "她不會只保證一定有人。",
          "下一班按號核燈與值守。"
        ],
        "decisionNode": "cloud.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "慢班改到有人接應時。",
            "票價與回程沒有被抬高。"
          ],
          "records": [
            "亭與時段由高婆選。",
            "徐慢核定能做到的接應。"
          ]
        }
      }
    ]
  },
  "cloud.v01.s02": {
    "rooms": [
      "陳雁接應屋",
      "家鑰問訊間",
      "代管籤工房"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鑰工李雙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.s02.deep-daily-test",
        "title": "代管籤工房的留存物",
        "text": "舊鑰孔磨痕合原屋鎖。\n代管期限仍有效。\n新居籤沒有交舊鑰條款。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.s02.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問鑰工李雙",
        "lines": [
          "李雙能配鑰卻不決定誰屬哪端。",
          "她請陳雁核舊委託號。",
          "她不剪斷兩端鑰串來配合舊表。"
        ]
      },
      {
        "id": "cloud.v01.s02.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看代管籤工房實物",
        "lines": [
          "舊鑰孔磨痕合原屋鎖。",
          "代管期限仍有效。",
          "新居籤沒有交舊鑰條款。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.s02.deep-daily-test",
        "emphasis": [
          "舊鑰孔磨痕合原屋鎖。"
        ]
      },
      {
        "id": "cloud.v01.s02.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空鑰串各掛用途籤。",
          "個人鑰與代管鑰分清。",
          "換委託人不需毀個人鑰。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.s02.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽鑰工李雙回應",
        "lines": [
          "李雙把原鑰交本人。",
          "她問哪副可複製。",
          "未授權副鑰不隨便留店裡。"
        ],
        "decisionNode": "cloud.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "本人選定家管繼續有效。",
            "陳雁仍保地面原鑰。"
          ],
          "records": [
            "委託人更換只改用途籤。",
            "兩端生活沒有因此被切斷。"
          ]
        }
      }
    ]
  },
  "cloud.v01.s03": {
    "rooms": [
      "雲隼接應屋",
      "楊岸核料間",
      "工單分項室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "工單人秦列",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.s03.deep-daily-test",
        "title": "工單分項室的留存物",
        "text": "未交項墨被總額線蓋住。\n日期欄仍留空。\n總數不能證明每根梁都已到場。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.s03.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問工單人秦列",
        "lines": [
          "秦列只抄總額沒核交付。",
          "她請雲隼把原分項給兩端看。",
          "她不替尚缺物料補一枚已收印。"
        ]
      },
      {
        "id": "cloud.v01.s03.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看工單分項室實物",
        "lines": [
          "未交項墨被總額線蓋住。",
          "日期欄仍留空。",
          "總數不能證明每根梁都已到場。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.s03.deep-daily-test",
        "emphasis": [
          "未交項墨被總額線蓋住。"
        ]
      },
      {
        "id": "cloud.v01.s03.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空總表分列計劃與實收。",
          "楊岸可逐件對實物號。",
          "未交數留在待補不算已付。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.s03.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽工單人秦列回應",
        "lines": [
          "秦列把分項放同號夾。",
          "總額旁保明細入口。",
          "兩端可繼續查每次補交。"
        ],
        "decisionNode": "cloud.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "逐項原單兩端同看。",
            "差異有具名負責者。"
          ],
          "records": [
            "未交項移出實付數。",
            "雲隼給可核補交安排。"
          ]
        }
      }
    ]
  },
  "cloud.v01.s04": {
    "rooms": [
      "白潮接應屋",
      "私人訪談問訊間",
      "公開稿核定室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "稿工餘字",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v01.s04.deep-daily-test",
        "title": "公開稿核定室的留存物",
        "text": "公開稿缺兩句去留。\n原稿剪口仍可拼合。\n引路工作和未來遷居本來是分段。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v01.s04.deep-daily-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "詢問稿工餘字",
        "lines": [
          "餘字收過白潮原稿。",
          "她說刪去暫留不是修錯字。",
          "她請本人核想公開哪段。"
        ]
      },
      {
        "id": "cloud.v01.s04.deep-daily-object",
        "type": "inspect",
        "targetId": "deep-daily-object",
        "room": 2,
        "label": "查看公開稿核定室實物",
        "lines": [
          "公開稿缺兩句去留。",
          "原稿剪口仍可拼合。",
          "引路工作和未來遷居本來是分段。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v01.s04.deep-daily-test",
        "emphasis": [
          "公開稿缺兩句去留。"
        ]
      },
      {
        "id": "cloud.v01.s04.deep-daily-trial",
        "type": "event",
        "targetId": "deep-daily-trial",
        "room": 2,
        "label": "當場核對生活上的需要",
        "lines": [
          "空公開頁只放獲准段。",
          "去留段可完全不刊。",
          "以後想改還有核定入口。"
        ],
        "position": [
          25,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v01.s04.deep-daily-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽稿工餘字回應",
        "lines": [
          "餘字交回被剪原句。",
          "白潮不需要講新故鄉來換更正。",
          "白潮的引路日常仍可照做。"
        ],
        "decisionNode": "cloud.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "冊中去留說法更正。",
            "白潮繼續地面引路。"
          ],
          "records": [
            "公開僅留獲准工作段。",
            "私人去留不變成宣傳結尾。"
          ]
        }
      }
    ]
  },
  "chain.v02.m01": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "漆工杜漆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.m01.deep-test-exhibit",
        "title": "罩邊乾漆印",
        "text": "罩邊乾漆比原漆硬，壓住了檢修螺孔。\n揭開罩邊，螺孔內沒有工具轉動的亮痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問漆工杜漆",
        "lines": [
          "杜漆說底漆是他上的，第二次封邊卻沒有叫他。",
          "他留了一罐原漆，讓你比黏度而不是猜誰說謊。"
        ]
      },
      {
        "id": "chain.v02.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "罩邊乾漆印",
        "lines": [
          "罩邊乾漆比原漆硬，壓住了檢修螺孔。",
          "揭開罩邊，螺孔內沒有工具轉動的亮痕。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.m01.deep-test-exhibit",
        "emphasis": [
          "罩邊乾漆比原漆硬，壓住了"
        ]
      },
      {
        "id": "chain.v02.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "這批封罩後未再開孔檢修。",
          "漆層只能限定最後檢修時序，不能認出操作者。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "這批封罩後未再開孔檢修。"
          },
          {
            "id": "untested",
            "label": "罩下螺孔完好就表示曾檢修"
          }
        ],
        "hint": "比螺孔內壁與罩邊封漆的先後。",
        "requiresEvidence": [
          "chain.v02.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽漆工杜漆回應處理結果",
        "lines": [
          "杜漆把檢修刷留在門外。",
          "今後刷漆之前得先看開孔記號。"
        ],
        "decisionNode": "chain.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "拆下的槽片不再補漆，他另做透明罩供覆核。",
            "透明罩讓刮槽處可再核。"
          ],
          "records": [
            "整批停用後，他把封漆日期逐箱補上，免得混入備品。",
            "備品與封箱不得混堆。"
          ]
        }
      }
    ]
  },
  "chain.v02.m02": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "紙匠邱楮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.m02.deep-test-exhibit",
        "title": "裁邊針孔",
        "text": "殘紙第三孔被刀截斷，摺痕下留同號線。\n拿空白底頁比孔距，兩張能疊合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "裁邊針孔",
        "lines": [
          "殘紙第三孔被刀截斷，摺痕下留同號線。",
          "拿空白底頁比孔距，兩張能疊合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.m02.deep-test-exhibit",
        "emphasis": [
          "殘紙第三孔被刀截斷，摺痕"
        ]
      },
      {
        "id": "chain.v02.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問紙匠邱楮",
        "lines": [
          "邱楮替工房裝過圖冊，針眼是三孔，不是四孔。",
          "他指著油布說這張紙從裝訂冊抽出，並非散圖。"
        ]
      },
      {
        "id": "chain.v02.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "剪掉的註記可向同冊底頁追查。",
          "孔距定點陣圖冊，尚不能證明工匠同意改圖。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "剪掉的註記可向同冊底頁追查。"
          },
          {
            "id": "untested",
            "label": "剪紙就足以證明苗錘批准改圖"
          }
        ],
        "hint": "把殘邊針孔對到底冊裝訂線。",
        "requiresEvidence": [
          "chain.v02.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽紙匠邱楮回應處理結果",
        "lines": [
          "邱楮替殘角壓上平板。",
          "他不肯把破紙修成看不出缺頁的新圖。"
        ],
        "decisionNode": "chain.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "查工房時他帶孔距樣片，底稿不用靠口述認領。",
            "邱楮陪查底頁不代認改圖。"
          ],
          "records": [
            "公開的殘角另附裝訂位置，旁觀者能自行覆比。",
            "殘角仍留斷邊可對孔。"
          ]
        }
      }
    ]
  },
  "chain.v02.m03": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "籠工田輪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.m03.deep-test-exhibit",
        "title": "冷卻砂與齒屑",
        "text": "砂盤上層是細齒屑，下層冷卻砂未結塊。\n卸下一顆同型齒輪試磨，屑形吻合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問籠工田輪",
        "lines": [
          "田輪聽見磨齒聲在交班後，不是吊籠升起時。",
          "他怕說錯時刻，請你看尚未掃走的砂盤。"
        ]
      },
      {
        "id": "chain.v02.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "冷卻砂與齒屑",
        "lines": [
          "砂盤上層是細齒屑，下層冷卻砂未結塊。",
          "卸下一顆同型齒輪試磨，屑形吻合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.m03.deep-test-exhibit",
        "emphasis": [
          "砂盤上層是細齒屑，下層冷"
        ]
      },
      {
        "id": "chain.v02.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "齒輪在未承載時已被磨短。",
          "受困時的拉扯不是齒缺的充分原因。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "齒輪在未承載時已被磨短。"
          },
          {
            "id": "untested",
            "label": "乘客掙扎才磨斷解釦齒"
          }
        ],
        "hint": "檢視齒屑下方是否有受熱結塊。",
        "requiresEvidence": [
          "chain.v02.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽籠工田輪回應處理結果",
        "lines": [
          "田輪把試磨齒輪掛到籠外。",
          "他願重新教乘客辨認完好的退扣行程。"
        ],
        "decisionNode": "chain.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "人先離籠，他才接近砂盤，不把取證拖成解救等待。",
            "田輪先清空安全踏板。"
          ],
          "records": [
            "切線後他用手輪固定籠底，齒屑在無載狀態封存。",
            "手輪固定不靠乘客撐籠。"
          ]
        }
      }
    ]
  },
  "chain.v02.m04": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "倉工喬庫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.m04.deep-test-exhibit",
        "title": "箱底木墊",
        "text": "木墊一面乾淨，另一面留下規整圓壓痕。\n圓痕間距與新鎖背柱吻合，灰邊沒有搬動磨紋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "箱底木墊",
        "lines": [
          "木墊一面乾淨，另一面留下規整圓壓痕。",
          "圓痕間距與新鎖背柱吻合，灰邊沒有搬動磨紋。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.m04.deep-test-exhibit",
        "emphasis": [
          "木墊一面乾淨，另一面留下"
        ]
      },
      {
        "id": "chain.v02.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問倉工喬庫",
        "lines": [
          "喬庫認得貨箱聲，空箱與墊了鐵件的聲音不同。",
          "他不能憑聲音報件數，願開啟尚未封好的樣箱。"
        ]
      },
      {
        "id": "chain.v02.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "墊木可連起貨箱與鎖件裝箱。",
          "私印辨買家，壓痕辨所裝物，兩種證明不互相取代。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "墊木可連起貨箱與鎖件裝箱。"
          },
          {
            "id": "untested",
            "label": "有私印的箱子必然裝滿槽件"
          }
        ],
        "hint": "對照背柱間距，再檢視圓痕是否散亂。",
        "requiresEvidence": [
          "chain.v02.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽倉工喬庫回應處理結果",
        "lines": [
          "喬庫把空箱另堆，不再用數箱當數件。",
          "箱蓋開封須留下兩人的核數。"
        ],
        "decisionNode": "chain.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "守庫時他先保留墊木，後續換箱也仍能查物。",
            "空箱與實件分列核數。"
          ],
          "records": [
            "印主離庫作證，他代管樣箱，不代寫買家的名字。",
            "新領單另列實際買家。"
          ]
        }
      }
    ]
  },
  "chain.v02.m05": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "測力人白秤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.m05.deep-test-exhibit",
        "title": "濕手拉力尺",
        "text": "尺面乾手刻線三格，濕手同扣滑到六格。\n清潔扣重測仍滑，換粗紋拉片才回三格。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問測力人白秤",
        "lines": [
          "白秤說空手能拉，不代表礦工戴濕手套也能。",
          "他帶來沾泥的舊手套，不肯只用表演用的新扣。"
        ]
      },
      {
        "id": "chain.v02.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "濕手拉力尺",
        "lines": [
          "尺面乾手刻線三格，濕手同扣滑到六格。",
          "清潔扣重測仍滑，換粗紋拉片才回三格。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.m05.deep-test-exhibit",
        "emphasis": [
          "尺面乾手刻線三格，濕手同"
        ]
      },
      {
        "id": "chain.v02.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "退出測試還需納入濕手握持。",
          "承重合格不能代替真實握持條件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "退出測試還需納入濕手握持。"
          },
          {
            "id": "untested",
            "label": "濕手較弱所以不應使用吊籠"
          }
        ],
        "hint": "依序比同扣乾濕手及粗紋拉片結果。",
        "requiresEvidence": [
          "chain.v02.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽測力人白秤回應處理結果",
        "lines": [
          "白秤收下泥手套留作測具。",
          "每次清洗後都要重新沾濕，不能把條件洗掉。"
        ],
        "decisionNode": "chain.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "礦工試解釦時，他先列濕手限制，結果才可公示。",
            "濕手結果和乾手並列。"
          ],
          "records": [
            "獨立停機位添粗紋拉片，手滑者可改用另一個握點。",
            "停柄不只歸控制盤持有人。"
          ]
        }
      }
    ]
  },
  "chain.v02.s01": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "補帶人谷縫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.s01.deep-daily-object",
        "title": "腰帶內縫",
        "text": "帶內縫凸在坐姿折線。\n用紙腰樣坐下，凸邊正壓住舊傷位置。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "腰帶內縫",
        "lines": [
          "帶內縫凸在坐姿折線。",
          "用紙腰樣坐下，凸邊正壓住舊傷位置。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.s01.deep-daily-object",
        "emphasis": [
          "帶內縫凸在坐姿折線。"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽補帶人谷縫回應處理結果",
        "lines": [
          "谷縫請孟石先坐穩再量。",
          "站著的腰圍不能替代吊籠裡的姿勢。"
        ],
        "decisionNode": "chain.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "加長帶後她把凸縫移到外側，請孟石再試坐。",
            "孟石坐下後重新量帶。"
          ],
          "records": [
            "借寬扣時她先墊平內縫，舊帶另包還給孟石。",
            "寬扣試好才留下領用號。"
          ]
        }
      }
    ]
  },
  "chain.v02.s02": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "燈工耿明",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.s02.deep-daily-object",
        "title": "紅燈遮片",
        "text": "遮片向下，站在吊籠內看不到燈芯。\n移一張眼高紙樣，盲區從籠門延到後角。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "紅燈遮片",
        "lines": [
          "遮片向下，站在吊籠內看不到燈芯。",
          "移一張眼高紙樣，盲區從籠門延到後角。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.s02.deep-daily-object",
        "emphasis": [
          "遮片向下，站在吊籠內看不"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽燈工耿明回應處理結果",
        "lines": [
          "耿明把紙樣交給聾工自己移動。",
          "他先聽哪個位置最難看到，再選裝燈高度。"
        ],
        "decisionNode": "chain.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "手勢板放到籠內看得到的正面，燈盲區也標出。",
            "每班先演示可見手勢。"
          ],
          "records": [
            "紅燈改雙面，耿明保留手勢作燈壞時的訊號。",
            "燈壞時仍可用停機手勢。"
          ]
        }
      }
    ]
  },
  "chain.v02.s03": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "午飯攤主包姐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.s03.deep-daily-object",
        "title": "飯盒繫繩",
        "text": "飯盒繫繩斷端留在岸邊欄杆。\n同一結頭仍掛在離場衣袋，表明下籠時扯斷。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "飯盒繫繩",
        "lines": [
          "飯盒繫繩斷端留在岸邊欄杆。",
          "同一結頭仍掛在離場衣袋，表明下籠時扯斷。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.s03.deep-daily-object",
        "emphasis": [
          "飯盒繫繩斷端留在岸邊欄杆"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽午飯攤主包姐回應處理結果",
        "lines": [
          "包姐替失主留一碗飯。",
          "她記得他下班來買湯，卻不把記得當正式離場印。"
        ],
        "decisionNode": "chain.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "更正欄位時，她補上岸邊取湯時刻供哨工核對。",
            "失主不用補一個虛構班。"
          ],
          "records": [
            "取回飯盒後她替換繫繩，失主不用再進籠重演離場。",
            "領飯盒不算重新復工。"
          ]
        }
      }
    ]
  },
  "chain.v02.s04": {
    "rooms": [
      "礦索檢修棚",
      "符槽庫",
      "礦底轉車間"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "磨工單砂",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v02.s04.deep-daily-object",
        "title": "鏈片紙套",
        "text": "鏈片放入紙套便刺穿兩角。\n磨平後再套新紙，邊緣未留破洞。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v02.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鏈片紙套",
        "lines": [
          "鏈片放入紙套便刺穿兩角。",
          "磨平後再套新紙，邊緣未留破洞。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v02.s04.deep-daily-object",
        "emphasis": [
          "鏈片放入紙套便刺穿兩角。"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽磨工單砂回應處理結果",
        "lines": [
          "單砂讓學徒摸紙套外面。",
          "他不讓孩子用手指找刺，驗邊可以先用紙。"
        ],
        "decisionNode": "chain.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "展示片附上紙套測法，學徒能自己檢查銳邊。",
            "學徒以新紙再驗邊。"
          ],
          "records": [
            "封存前他留兩張紙套，圖上標出刺穿的位置。",
            "原鏈片不再帶出封存箱。"
          ]
        }
      }
    ]
  },
  "chain.v03.m01": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "根護人慄根",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.m01.deep-test-exhibit",
        "title": "雨後沉線",
        "text": "沉線上有雨水沖出的細砂，東側泥仍平。\n空橋放回相同木箱，軟土先沉而不是索先伸。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問根護人慄根",
        "lines": [
          "慄根記得裂根最深處在雨後才貼近地面。",
          "他怕卸貨仍傷根，請你看樹旁的泥刻。"
        ]
      },
      {
        "id": "chain.v03.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雨後沉線",
        "lines": [
          "沉線上有雨水沖出的細砂，東側泥仍平。",
          "空橋放回相同木箱，軟土先沉而不是索先伸。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.m01.deep-test-exhibit",
        "emphasis": [
          "沉線上有雨水沖出的細砂，"
        ]
      },
      {
        "id": "chain.v03.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "濕土沉陷放大了原有偏力。",
          "卸重與副錨還須避開雨後軟土。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "濕土沉陷放大了原有偏力。"
          },
          {
            "id": "untested",
            "label": "只換更硬錨釘便可不理濕土"
          }
        ],
        "hint": "比泥刻高低，重放木箱看哪處先動。",
        "requiresEvidence": [
          "chain.v03.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽根護人慄根回應處理結果",
        "lines": [
          "慄根在軟土外插低旗。",
          "旗只標測點，不把整片林地當禁區。"
        ],
        "decisionNode": "chain.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "卸貨改放硬地，他每天雨後復看原沉線。",
            "雨後軟土仍保留複查旗。"
          ],
          "records": [
            "副錨落在硬地，慄根留下舊泥刻供重測。",
            "舊根不再承擔副錨拉力。"
          ]
        }
      }
    ]
  },
  "chain.v03.m02": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "秤童小砝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.m02.deep-test-exhibit",
        "title": "秤盤擦痕",
        "text": "盤面新亮而軸座仍黏，空秤回不到零。\n掛一枚定砝再卸下，指標停在不同位置。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "秤盤擦痕",
        "lines": [
          "盤面新亮而軸座仍黏，空秤回不到零。",
          "掛一枚定砝再卸下，指標停在不同位置。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.m02.deep-test-exhibit",
        "emphasis": [
          "盤面新亮而軸座仍黏，空秤"
        ]
      },
      {
        "id": "chain.v03.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問秤童小砝",
        "lines": [
          "小砝搬得動小秤，推不動主軸。",
          "他說昨天有人擦盤，沒有擦被罩住的軸座。"
        ]
      },
      {
        "id": "chain.v03.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "黏軸還會造成回程遲滯，非單純固定少秤。",
          "只加三擔補值仍可能錯算後車。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "黏軸還會造成回程遲滯，非單純固定少秤。"
          },
          {
            "id": "untested",
            "label": "把每車重量加三擔便能永久修正"
          }
        ],
        "hint": "掛砝後卸下，比兩次空秤零點。",
        "requiresEvidence": [
          "chain.v03.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽秤童小砝回應處理結果",
        "lines": [
          "小砝把零位紙貼到罩外。",
          "每日開秤前先讓空盤來回一次。"
        ],
        "decisionNode": "chain.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "校準後加回程測試，他敢指出指標仍未歸零。",
            "每次掛砝都核回零。"
          ],
          "records": [
            "分箱秤避開黏軸，主秤封起等清洗而非靠補值使用。",
            "箱重不再由黏軸估數。"
          ]
        }
      }
    ]
  },
  "chain.v03.m03": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "車把式焦轅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.m03.deep-test-exhibit",
        "title": "輪轅擦槽",
        "text": "轅木一側擦槽新白，另一側未擦。\n用短索輕推空車，杖卡住時轅木扭向人站的一側。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問車把式焦轅",
        "lines": [
          "焦轅說那車剎車時轅尾先偏。",
          "他想保住車，仍肯把自己的轅木卸給你看。"
        ]
      },
      {
        "id": "chain.v03.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "輪轅擦槽",
        "lines": [
          "轅木一側擦槽新白，另一側未擦。",
          "用短索輕推空車，杖卡住時轅木扭向人站的一側。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.m03.deep-test-exhibit",
        "emphasis": [
          "轅木一側擦槽新白，另一側"
        ]
      },
      {
        "id": "chain.v03.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "卸貨的人還面對側翻方向的危險。",
          "停推後需先穩轅，不能只看輪子停止。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "卸貨的人還面對側翻方向的危險。"
          },
          {
            "id": "untested",
            "label": "車輪不轉就不會側翻"
          }
        ],
        "hint": "將空車轅尾做輕推試驗，觀察擦槽側。",
        "requiresEvidence": [
          "chain.v03.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽車把式焦轅回應處理結果",
        "lines": [
          "焦轅在卸貨側架起支木。",
          "支木落地後才叫人靠近車身。"
        ],
        "decisionNode": "chain.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "護工時他讓工人從無擦槽側卸重，避開扭轅口。",
            "工人不站在扭轅口。"
          ],
          "records": [
            "推車索切斷後他仍加支木，讓河滿不必獨撐車身。",
            "河滿不用獨撐不穩車身。"
          ]
        }
      }
    ]
  },
  "chain.v03.m04": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "修料工榆刨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.m04.deep-test-exhibit",
        "title": "牌背木榫",
        "text": "新字面貼在舊榫上，止深線只到西側段落。\n牌後積灰被刮成窄條，位置合於西段修料。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "牌背木榫",
        "lines": [
          "新字面貼在舊榫上，止深線只到西側段落。",
          "牌後積灰被刮成窄條，位置合於西段修料。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.m04.deep-test-exhibit",
        "emphasis": [
          "新字面貼在舊榫上，止深線"
        ]
      },
      {
        "id": "chain.v03.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問修料工榆刨",
        "lines": [
          "榆刨認得自己刨的舊牌榫，背面有止深線。",
          "他說新牌不是整座橋重做，只換了字面。"
        ]
      },
      {
        "id": "chain.v03.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "牌的更換範圍沒有證明東段也已修復。",
          "新字面覆蓋了舊段落界線。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "牌的更換範圍沒有證明東段也已修復。"
          },
          {
            "id": "untested",
            "label": "新牌表面完整代表全橋都已重修"
          }
        ],
        "hint": "比牌背止深線與修料堆的區段。",
        "requiresEvidence": [
          "chain.v03.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽修料工榆刨回應處理結果",
        "lines": [
          "榆刨不再先刨掉舊字。",
          "每塊換牌先拓背面，保留修理範圍。"
        ],
        "decisionNode": "chain.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "舊牌留下，他用拓片把區段線貼在旁邊。",
            "旅人可看分段原線。"
          ],
          "records": [
            "修橋人作證時帶榫樣，說清自己只做哪一段。",
            "兩岸收到實際封閉段。"
          ]
        }
      }
    ]
  },
  "chain.v03.m05": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "會車人聞車",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.m05.deep-test-exhibit",
        "title": "雙車停線",
        "text": "兩車輪印先在彎口並行，再壓過中段。\n從入口拉直視線，林葉擋住對面停線。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問會車人聞車",
        "lines": [
          "聞車說兩車相遇不是偶然，趕集時總在同一處。",
          "他把轉彎看不見對車的位置圈給你。"
        ]
      },
      {
        "id": "chain.v03.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙車停線",
        "lines": [
          "兩車輪印先在彎口並行，再壓過中段。",
          "從入口拉直視線，林葉擋住對面停線。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.m05.deep-test-exhibit",
        "emphasis": [
          "兩車輪印先在彎口並行，再"
        ]
      },
      {
        "id": "chain.v03.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "避車安排還需提前告知看不見的來車。",
          "中段畫線太晚，入口要能互相放行。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "避車安排還需提前告知看不見的來車。"
          },
          {
            "id": "untested",
            "label": "只在中段畫停線即可避免所有會車"
          }
        ],
        "hint": "從入口實看中段停線是否在視野內。",
        "requiresEvidence": [
          "chain.v03.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽會車人聞車回應處理結果",
        "lines": [
          "聞車清掉擋牌的枝葉。",
          "他請兩岸用實車再試一次傳訊。"
        ],
        "decisionNode": "chain.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "避車位多了一面入口牌，車夫可以先看懂再入橋。",
            "入口牌先確認對岸。"
          ],
          "records": [
            "區段放車有兩岸回示，沒有收到便在岸邊等候。",
            "未收到回示不先放車。"
          ]
        }
      }
    ]
  },
  "chain.v03.s01": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "梯匠篾青",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.s01.deep-daily-object",
        "title": "踏板尾釘",
        "text": "缺板旁的尾釘突出，手握低扶索也會碰到。\n紙手套掠過釘尾，留一道撕口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "踏板尾釘",
        "lines": [
          "缺板旁的尾釘突出，手握低扶索也會碰到。",
          "紙手套掠過釘尾，留一道撕口。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.s01.deep-daily-object",
        "emphasis": [
          "缺板旁的尾釘突出，手握低"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽梯匠篾青回應處理結果",
        "lines": [
          "篾青先把釘尾拔出再請孩子靠近。",
          "她讓孩子指喜歡握哪段，不替他決定步幅。"
        ],
        "decisionNode": "chain.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "補細踏步時她藏平新釘，舊釘包紙帶走。",
            "新踏板按孩子步幅實試。"
          ],
          "records": [
            "低扶索避開釘尾區，梯板也補上臨時護片。",
            "孩子可選請人同行。"
          ]
        }
      }
    ]
  },
  "chain.v03.s02": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "畫牌人唐彩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.s02.deep-daily-object",
        "title": "畫稿背影",
        "text": "畫稿背面壓出裂根輪廓，紅點並非塗錯。\n拿透光紙對到實根，三處尖角相同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "畫稿背影",
        "lines": [
          "畫稿背面壓出裂根輪廓，紅點並非塗錯。",
          "拿透光紙對到實根，三處尖角相同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.s02.deep-daily-object",
        "emphasis": [
          "畫稿背面壓出裂根輪廓，紅"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽畫牌人唐彩回應處理結果",
        "lines": [
          "唐彩承認自己也想畫得漂亮。",
          "她仍請蘇禾把最難看的裂口畫清楚。"
        ],
        "decisionNode": "chain.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "畫稿先貼，她添對照輪廓讓旅人認得實物。",
            "旅人可對裂根輪廓。"
          ],
          "records": [
            "短旗旁附一張小圖，旗倒了仍能找到裂根。",
            "旗倒仍有小圖可查。"
          ]
        }
      }
    ]
  },
  "chain.v03.s03": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "護巢童林雀",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.s03.deep-daily-object",
        "title": "落羽線",
        "text": "落羽沿舊索線排開，空樹下沒有新羽。\n按羽線抬頭看，母鳥進巢不需越過空樹。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "落羽線",
        "lines": [
          "落羽沿舊索線排開，空樹下沒有新羽。",
          "按羽線抬頭看，母鳥進巢不需越過空樹。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.s03.deep-daily-object",
        "emphasis": [
          "落羽沿舊索線排開，空樹下"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽護巢童林雀回應處理結果",
        "lines": [
          "林雀不讓人搬幼鳥來證明安穩。",
          "他從地面看母鳥能不能照舊回巢。"
        ],
        "decisionNode": "chain.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "改走空樹後，他連看兩次回巢，未擋原飛路。",
            "幼鳥不被搬走示範安全。"
          ],
          "records": [
            "錨架離開羽線，葉青將觀察位置留給工人。",
            "根區受壓另列復測。"
          ]
        }
      }
    ]
  },
  "chain.v03.s04": {
    "rooms": [
      "林橋西亭",
      "樹根錨座",
      "林中工棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "同工周榫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v03.s04.deep-daily-object",
        "title": "錘柄油紋",
        "text": "油紋覆在編號外，洗淨後可見舊修理日。\n那一天橋秤尚未換罩，錘只記固定錨釘。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v03.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "錘柄油紋",
        "lines": [
          "油紋覆在編號外，洗淨後可見舊修理日。",
          "那一天橋秤尚未換罩，錘只記固定錨釘。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v03.s04.deep-daily-object",
        "emphasis": [
          "油紋覆在編號外，洗淨後可"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽同工周榫回應處理結果",
        "lines": [
          "周榫把自己的錘一起放下。",
          "他說署名可以分清工作，不必寫成替人認錯。"
        ],
        "decisionNode": "chain.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "補簿時他寫固定錨釘工序，秤校正另欄另記。",
            "校秤責任不混進修錨欄。"
          ],
          "records": [
            "共同署名分別列操作與目擊，不合成一個含糊責任。",
            "每人只核自己的操作。"
          ]
        }
      }
    ]
  },
  "chain.v04.m01": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "泊岸人蒲岸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.m01.deep-test-exhibit",
        "title": "船腹泥線",
        "text": "船腹下泥黑黏，上層是起岸黃砂。\n對岸白砂未附，黑泥與中途舊泊位相合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問泊岸人蒲岸",
        "lines": [
          "蒲岸夜裡只見船腹，沒看清票上名字。",
          "他留下泊位泥樣，願比泥不願補猜人數。"
        ]
      },
      {
        "id": "chain.v04.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "船腹泥線",
        "lines": [
          "船腹下泥黑黏，上層是起岸黃砂。",
          "對岸白砂未附，黑泥與中途舊泊位相合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.m01.deep-test-exhibit",
        "emphasis": [
          "船腹下泥黑黏，上層是起岸"
        ]
      },
      {
        "id": "chain.v04.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "回舟曾停過中途舊泊位。",
          "沒有對岸砂不能獨自證明每名乘客的去向。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "回舟曾停過中途舊泊位。"
          },
          {
            "id": "untested",
            "label": "船回原岸代表一路都未停靠"
          }
        ],
        "hint": "按泥層先後比三個泊位泥樣。",
        "requiresEvidence": [
          "chain.v04.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽泊岸人蒲岸回應處理結果",
        "lines": [
          "蒲岸把舊泊位也畫入查詢圖。",
          "今後折返不只填回原岸一格。"
        ],
        "decisionNode": "chain.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "詢旅人時他指中途泊位，請各人核對停留。",
            "中途停靠列入詢問範圍。"
          ],
          "records": [
            "查燈班時加問中途照岸燈，補齊折返線路。",
            "折返不再只剩原岸一格。"
          ]
        }
      }
    ]
  },
  "chain.v04.m02": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "繩師伏結",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.m02.deep-test-exhibit",
        "title": "結芯染線",
        "text": "外結藍白正確，芯線兩色在中段互換。\n無載短索拉試時，反拽從互換處開始。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "結芯染線",
        "lines": [
          "外結藍白正確，芯線兩色在中段互換。",
          "無載短索拉試時，反拽從互換處開始。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.m02.deep-test-exhibit",
        "emphasis": [
          "外結藍白正確，芯線兩色在"
        ]
      },
      {
        "id": "chain.v04.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問繩師伏結",
        "lines": [
          "伏結習慣把上游股染藍，下游股染白。",
          "他認得外結，卻要你抽看結芯是否換過。"
        ]
      },
      {
        "id": "chain.v04.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "錯向藏在結芯接股而非只在外結。",
          "修外結仍會保留逆拉點。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "錯向藏在結芯接股而非只在外結。"
          },
          {
            "id": "untested",
            "label": "外結重新轉向即可全部修好"
          }
        ],
        "hint": "抽看中段芯線，比較藍白接股。",
        "requiresEvidence": [
          "chain.v04.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽繩師伏結回應處理結果",
        "lines": [
          "伏結留下兩段短索展示芯線。",
          "舊逆接件封住，不作可用備品。"
        ],
        "decisionNode": "chain.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "重接時連芯股一併換向，晏渡先做無載回索。",
            "舊逆接件不再作備品。"
          ],
          "records": [
            "獨立回索不用舊芯，伏結另列新接股示意。",
            "主索待核才重新啟用。"
          ]
        }
      }
    ]
  },
  "chain.v04.m03": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "岸工冉樁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.m03.deep-test-exhibit",
        "title": "樁底磨環",
        "text": "樁底磨環偏向岸內，空浮被拉離安全舷。\n鬆開樁索後空浮回正，腰釦位置沒有變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問岸工冉樁",
        "lines": [
          "冉樁說樁曾拉船向內，不只是擋船。",
          "他不願再綁人示範，改綁一個空木浮。"
        ]
      },
      {
        "id": "chain.v04.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "樁底磨環",
        "lines": [
          "樁底磨環偏向岸內，空浮被拉離安全舷。",
          "鬆開樁索後空浮回正，腰釦位置沒有變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.m03.deep-test-exhibit",
        "emphasis": [
          "樁底磨環偏向岸內，空浮被"
        ]
      },
      {
        "id": "chain.v04.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "乘客即使能解腰釦仍可能無安全落腳處。",
          "離舟方案必須避開被拉偏的舷邊。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "乘客即使能解腰釦仍可能無安全落腳處。"
          },
          {
            "id": "untested",
            "label": "腰釦能開就可從任何舷邊跳下"
          }
        ],
        "hint": "用空浮比樁索收緊前後的舷距。",
        "requiresEvidence": [
          "chain.v04.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽岸工冉樁回應處理結果",
        "lines": [
          "冉樁先清出安全踏板。",
          "他把破樁環留在踏板外，不擋人走。"
        ],
        "decisionNode": "chain.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "守離舟時他標無偏拉的舷口，孩童先走平板。",
            "孩子從平板安全離舟。"
          ],
          "records": [
            "拆樁後再測舷距，防止殘索繼續拉偏泊船。",
            "殘索不留在泊船受力端。"
          ]
        }
      }
    ]
  },
  "chain.v04.m04": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "燈罩匠薄光",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.m04.deep-test-exhibit",
        "title": "第三燈罩影",
        "text": "罩片的煙黑只覆左邊，右格有新刮痕。\n空燈映牆，右格正投向私岸入口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "第三燈罩影",
        "lines": [
          "罩片的煙黑只覆左邊，右格有新刮痕。",
          "空燈映牆，右格正投向私岸入口。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.m04.deep-test-exhibit",
        "emphasis": [
          "罩片的煙黑只覆左邊，右格"
        ]
      },
      {
        "id": "chain.v04.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問燈罩匠薄光",
        "lines": [
          "薄光認得三格罩片，是給窄灣用的。",
          "他說燈號相同還不夠，要比照向。"
        ]
      },
      {
        "id": "chain.v04.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "第三燈有定向引到私岸的遮罩。",
          "燈號殘頁與實際照向須分開儲存。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "第三燈有定向引到私岸的遮罩。"
          },
          {
            "id": "untested",
            "label": "第三燈只是全岸通用的照明"
          }
        ],
        "hint": "用空燈映牆觀察未燻黑的那一格。",
        "requiresEvidence": [
          "chain.v04.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽燈罩匠薄光回應處理結果",
        "lines": [
          "薄光把罩片朝向刻在封盒上。",
          "移盒時不會把左右顛倒。"
        ],
        "decisionNode": "chain.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "護殘頁後他補畫罩影，兩岸可核對真正指向。",
            "罩影與燈號一同覆核。"
          ],
          "records": [
            "守解索口時把定向燈撤到安全臺，真泊岸另亮清晰燈。",
            "乘客不用付贖費才解索。"
          ]
        }
      }
    ]
  },
  "chain.v04.m05": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "尋舟人宋泊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.m05.deep-test-exhibit",
        "title": "重複回訊齒",
        "text": "回訊牌缺角完全重合，墨漬底層已乾。\n袋口新封，牌背卻沒有最新停泊刻線。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問尋舟人宋泊",
        "lines": [
          "宋泊每次收到同一張平安牌，覺得不是新訊。",
          "他把兩次封袋交給你，不要求立刻宣告失聯。"
        ]
      },
      {
        "id": "chain.v04.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "重複回訊齒",
        "lines": [
          "回訊牌缺角完全重合，墨漬底層已乾。",
          "袋口新封，牌背卻沒有最新停泊刻線。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.m05.deep-test-exhibit",
        "emphasis": [
          "回訊牌缺角完全重合，墨漬"
        ]
      },
      {
        "id": "chain.v04.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "同一張舊訊被重送，不能當成新的到岸證明。",
          "查舟需另取當班具名回覆。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "同一張舊訊被重送，不能當成新的到岸證明。"
          },
          {
            "id": "untested",
            "label": "封袋是新的所以訊息一定最新"
          }
        ],
        "hint": "對缺角與墨層，再找本次停泊刻線。",
        "requiresEvidence": [
          "chain.v04.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽尋舟人宋泊回應處理結果",
        "lines": [
          "宋泊將舊訊放到已查欄。",
          "留空的最新欄讓家屬知道還在查什麼。"
        ],
        "decisionNode": "chain.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "追舟視窗分列舊訊與新訊，不再把收袋當結案。",
            "舊訊不當新一輪結案。"
          ],
          "records": [
            "聯絡牌註明訊息時刻，接應人能要求新回覆。",
            "家屬能要求當班回覆。"
          ]
        }
      }
    ]
  },
  "chain.v04.s01": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "票畫人韋字",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.s01.deep-daily-object",
        "title": "票面擦孔",
        "text": "改名處擦薄紙面，舊名並未錯字。\n拿原票對照，改魂號不影響本人識別記號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "票面擦孔",
        "lines": [
          "改名處擦薄紙面，舊名並未錯字。",
          "拿原票對照，改魂號不影響本人識別記號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.s01.deep-daily-object",
        "emphasis": [
          "改名處擦薄紙面，舊名並未"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽票畫人韋字回應處理結果",
        "lines": [
          "韋字先問旅人票想給誰看。",
          "她不把改票當成新的身份審問。"
        ],
        "decisionNode": "chain.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "舊名重寫用內襯紙，原票不再被反覆刮薄。",
            "本人核新票可讀名字。"
          ],
          "records": [
            "代號另籤核記號，對外票面不留舊名透影。",
            "私索引不向候者公示。"
          ]
        }
      }
    ]
  },
  "chain.v04.s02": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "粥攤小葵",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.s02.deep-daily-object",
        "title": "鍋底餘炭",
        "text": "餘炭只夠煮一輪，溼柴在外棚淋雨。\n分出乾炭後，暖粥可續但不能靠溼柴數量報足。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鍋底餘炭",
        "lines": [
          "餘炭只夠煮一輪，溼柴在外棚淋雨。",
          "分出乾炭後，暖粥可續但不能靠溼柴數量報足。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.s02.deep-daily-object",
        "emphasis": [
          "餘炭只夠煮一輪，溼柴在外"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽粥攤小葵回應處理結果",
        "lines": [
          "小葵把盛粥時間寫在鍋旁。",
          "她問候者能不能端碗，不用交魂籍才分湯。"
        ],
        "decisionNode": "chain.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "暖粥站用乾炭續火，缺柴數另報值守。",
            "候者無需報魂籍取湯。"
          ],
          "records": [
            "送粥用帶蓋罐，岸邊留一小鍋給後來候者。",
            "鍋具次晨核回原攤。"
          ]
        }
      }
    ]
  },
  "chain.v04.s03": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "木匠柏芯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.s03.deep-daily-object",
        "title": "槳芯敲聲",
        "text": "握柄敲聲發空，裂縫止於漆層下。\n新短木片同敲聲實，能比出腐芯範圍。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "槳芯敲聲",
        "lines": [
          "握柄敲聲發空，裂縫止於漆層下。",
          "新短木片同敲聲實，能比出腐芯範圍。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.s03.deep-daily-object",
        "emphasis": [
          "握柄敲聲發空，裂縫止於漆"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽木匠柏芯回應處理結果",
        "lines": [
          "柏芯請晏渡先休手。",
          "他用空舟試槳，不讓裂手繼續充當測具。"
        ],
        "decisionNode": "chain.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "新芯裝妥後先劃空舟，再請晏渡握持。",
            "晏渡握持不再有裂響。"
          ],
          "records": [
            "短槳借用單註緩岸用途，長渡另安排完好舟。",
            "短槳不拿去作長渡保證。"
          ]
        }
      }
    ]
  },
  "chain.v04.s04": {
    "rooms": [
      "魂渡泊岸",
      "折返訊號臺",
      "對岸回執屋"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "寄物人盛包",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v04.s04.deep-daily-object",
        "title": "行李紅帶",
        "text": "行李紅帶系在握柄而非船上固定孔。\n票號寫在可拆小片，解下不會損壞袋身。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v04.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "行李紅帶",
        "lines": [
          "行李紅帶系在握柄而非船上固定孔。",
          "票號寫在可拆小片，解下不會損壞袋身。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v04.s04.deep-daily-object",
        "emphasis": [
          "行李紅帶系在握柄而非船上"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽寄物人盛包回應處理結果",
        "lines": [
          "盛包把待渡行李與寄存行李分開。",
          "他不問旅人為何不走，只問想放多久。"
        ],
        "decisionNode": "chain.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "行李解帶歸本人，船班單劃掉自動裝舟。",
            "自動裝舟項明確劃去。"
          ],
          "records": [
            "岸上寄存換中性木籤，不把寄物視為預約續渡。",
            "寄存期由旅人再核。"
          ]
        }
      }
    ]
  },
  "chain.v05.m01": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "手套匠秦皮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.m01.deep-test-exhibit",
        "title": "罩口泥模",
        "text": "罩口泥模留下指節外圈，拉環痕在更深處。\n同戴手套的木手伸入，碰罩仍夠不到環。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問手套匠秦皮",
        "lines": [
          "秦皮把自己的厚手套翻到內側，讓你看凍僵的摺痕。",
          "她說手套不會在出發前忽然變薄。"
        ]
      },
      {
        "id": "chain.v05.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "罩口泥模",
        "lines": [
          "罩口泥模留下指節外圈，拉環痕在更深處。",
          "同戴手套的木手伸入，碰罩仍夠不到環。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.m01.deep-test-exhibit",
        "emphasis": [
          "罩口泥模留下指節外圈，拉"
        ]
      },
      {
        "id": "chain.v05.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "護罩深度與拉環距共同使握持失敗。",
          "只加寬入口未必夠得著深環。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "護罩深度與拉環距共同使握持失敗。"
          },
          {
            "id": "untested",
            "label": "只擴大罩口寬度便一定可解釦"
          }
        ],
        "hint": "比泥模的指節止點與拉環深度。",
        "requiresEvidence": [
          "chain.v05.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽手套匠秦皮回應處理結果",
        "lines": [
          "秦皮將泥模掛到試驗架。",
          "再送一副冬班手套給紀旋留存。"
        ],
        "decisionNode": "chain.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "開口護罩減少深度，她確認環仍有防撞邊。",
            "防撞邊也要實際測試。"
          ],
          "records": [
            "厚手套測試增加觸及深度項，不只測拉力。",
            "厚指不只測入口寬度。"
          ]
        }
      }
    ]
  },
  "chain.v05.m02": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "驗扣工程簧",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.m02.deep-test-exhibit",
        "title": "旁路導片",
        "text": "臺座導片直連燈座，扣內回線懸空。\n拿木片隔旁路燈即滅，接好扣內才再亮。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "旁路導片",
        "lines": [
          "臺座導片直連燈座，扣內回線懸空。",
          "拿木片隔旁路燈即滅，接好扣內才再亮。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.m02.deep-test-exhibit",
        "emphasis": [
          "臺座導片直連燈座，扣內回"
        ]
      },
      {
        "id": "chain.v05.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問驗扣工程簧",
        "lines": [
          "程簧拆過臺座，知道電流可繞過扣內。",
          "他請你先斷旁路，不急著更換整盞燈。"
        ]
      },
      {
        "id": "chain.v05.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "燈電路須串入扣內才能呈現連線狀態。",
          "外臺供電本身並不是故障，旁路才掩蓋斷線。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "燈電路須串入扣內才能呈現連線狀態。"
          },
          {
            "id": "untested",
            "label": "臺座供電就代表所有燈必然不可信"
          }
        ],
        "hint": "隔開導片，比較接回扣內前後燈色。",
        "requiresEvidence": [
          "chain.v05.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽驗扣工程簧回應處理結果",
        "lines": [
          "程簧把導片圖畫在罩內。",
          "日後拆罩可直接查是否又被旁接。"
        ],
        "decisionNode": "chain.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "通路測試新增旁路隔離，舊臺逐件標校驗。",
            "舊臺逐一查有無旁接。"
          ],
          "records": [
            "手動驗扣位附導片圖，乘客能對照實際閉合。",
            "燈色仍只作輔助訊息。"
          ]
        }
      }
    ]
  },
  "chain.v05.m03": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "備坪人蔚坪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.m03.deep-test-exhibit",
        "title": "繩槽細砂",
        "text": "外繩槽是粗砂，臺內是細灰，兩者不混。\n空盤緩轉時粗砂沿峽口一側堆起。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問備坪人蔚坪",
        "lines": [
          "蔚坪昨天掃過備降臺，今天槽裡又出砂。",
          "他不認得貨商印，但認得山口風帶來的粗砂。"
        ]
      },
      {
        "id": "chain.v05.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "繩槽細砂",
        "lines": [
          "外繩槽是粗砂，臺內是細灰，兩者不混。",
          "空盤緩轉時粗砂沿峽口一側堆起。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.m03.deep-test-exhibit",
        "emphasis": [
          "外繩槽是粗砂，臺內是細灰"
        ]
      },
      {
        "id": "chain.v05.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "外拉方向能由入砂側核驗。",
          "安全降落應選粗砂對面的備坪。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "外拉方向能由入砂側核驗。"
          },
          {
            "id": "untested",
            "label": "印記在哪面就從哪面下降"
          }
        ],
        "hint": "看粗砂堆積側，試轉空盤核方向。",
        "requiresEvidence": [
          "chain.v05.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽備坪人蔚坪回應處理結果",
        "lines": [
          "蔚坪在無粗砂一側清出落坪。",
          "他先鋪穩腳板，再招呼人下來。"
        ],
        "decisionNode": "chain.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "旅人解釦向安全坪，他在下方接住卸下的空索。",
            "卸索不擋後續下降線。"
          ],
          "records": [
            "切外索後先穩盤，粗砂封袋不讓風吹散。",
            "砂袋記明取樣方向。"
          ]
        }
      }
    ]
  },
  "chain.v05.m04": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "訂貨抄工柳單",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.m04.deep-test-exhibit",
        "title": "訂單壓寫痕",
        "text": "墊紙壓痕先寫可退出，後行被劃並改寫不脫。\n斜光照見改行跨過價目，墨色不是她那瓶。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "訂單壓寫痕",
        "lines": [
          "墊紙壓痕先寫可退出，後行被劃並改寫不脫。",
          "斜光照見改行跨過價目，墨色不是她那瓶。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.m04.deep-test-exhibit",
        "emphasis": [
          "墊紙壓痕先寫可退出，後行"
        ]
      },
      {
        "id": "chain.v05.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問訂貨抄工柳單",
        "lines": [
          "柳單只抄價目，不負責解釦圖。",
          "她保留墊紙，怕兩份正單都被拿走便沒法說明。"
        ]
      },
      {
        "id": "chain.v05.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "訂貨要求在抄價後變更了退出條件。",
          "改要求的時序不能靠最終單面日期判定。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "訂貨要求在抄價後變更了退出條件。"
          },
          {
            "id": "untested",
            "label": "末單日期一致表示兩單從未修改"
          }
        ],
        "hint": "用斜光找划行下的壓寫字。",
        "requiresEvidence": [
          "chain.v05.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽訂貨抄工柳單回應處理結果",
        "lines": [
          "柳單把墊紙另編序號。",
          "她只核抄價時間，不替匠人認下全部設計。"
        ],
        "decisionNode": "chain.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "兩份訂單雙存墊紙，追查能分清原要求與變更。",
            "價目與改要求各留時刻。"
          ],
          "records": [
            "公開試解時她講明退出條件原先存在，買主無法說一直沒有。",
            "封門不遮公開操作牌。"
          ]
        }
      }
    ]
  },
  "chain.v05.m05": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "夜降工夜穩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.m05.deep-test-exhibit",
        "title": "坪邊反光片",
        "text": "反光片低放時能照出坪階，高放只照雲層。\n用空吊架緩降，最後半丈才露原高牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問夜降工夜穩",
        "lines": [
          "夜穩夜裡看得到高燈，看不到腳下坪邊。",
          "他請你把燈留著，只將反光片放低。"
        ]
      },
      {
        "id": "chain.v05.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "坪邊反光片",
        "lines": [
          "反光片低放時能照出坪階，高放只照雲層。",
          "用空吊架緩降，最後半丈才露原高牌。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.m05.deep-test-exhibit",
        "emphasis": [
          "反光片低放時能照出坪階，"
        ]
      },
      {
        "id": "chain.v05.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "夜間出口標識須在下降過程可辨。",
          "落地後看見不算途中可選的出口。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "夜間出口標識須在下降過程可辨。"
          },
          {
            "id": "untested",
            "label": "高燈越亮下降時就一定看清坪邊"
          }
        ],
        "hint": "緩降空架，比兩種片高首次可見的位置。",
        "requiresEvidence": [
          "chain.v05.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽夜降工夜穩回應處理結果",
        "lines": [
          "夜穩記下首次看清坪邊的高度。",
          "他不把落地後找對牌寫作透過。"
        ],
        "decisionNode": "chain.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "夜標改低，他沿下降線複測每一坪。",
            "每坪記首次可見高度。"
          ],
          "records": [
            "陪降線有低標與可退出結，夜穩讓乘客先認出口。",
            "陪降者不能扣住乘客。"
          ]
        }
      }
    ]
  },
  "chain.v05.s01": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "皮剪人岑剪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.s01.deep-daily-object",
        "title": "手套袖鉤",
        "text": "拉片樣品可摸到，卻鉤住長袖縫。\n換圓尾樣片再拉，袖口沒有被拖緊。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "手套袖鉤",
        "lines": [
          "拉片樣品可摸到，卻鉤住長袖縫。",
          "換圓尾樣片再拉，袖口沒有被拖緊。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.s01.deep-daily-object",
        "emphasis": [
          "拉片樣品可摸到，卻鉤住長"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽皮剪人岑剪回應處理結果",
        "lines": [
          "岑剪請梁羽帶日常外衣試。",
          "桌上裸手樣品不能替代高空穿著。"
        ],
        "decisionNode": "chain.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "擴環保留圓邊，長袖可拉環也可收手。",
            "手套厚度寫在測試單。"
          ],
          "records": [
            "新拉片改圓尾，岑剪把鉤袖樣封存作警示。",
            "換片後再試一次收手。"
          ]
        }
      }
    ]
  },
  "chain.v05.s02": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "椅匠羅椅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.s02.deep-daily-object",
        "title": "扶帶回彈",
        "text": "原快拆扣回彈不足，被厚坐墊壓住。\n移薄墊試解便順，椅架本身未變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "扶帶回彈",
        "lines": [
          "原快拆扣回彈不足，被厚坐墊壓住。",
          "移薄墊試解便順，椅架本身未變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.s02.deep-daily-object",
        "emphasis": [
          "原快拆扣回彈不足，被厚坐"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽椅匠羅椅回應處理結果",
        "lines": [
          "羅椅請旅人坐上日常坐墊。",
          "他不為了讓扣開得漂亮先撤所有軟物。"
        ],
        "decisionNode": "chain.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "快拆扣移到墊外，厚墊坐姿仍可開。",
            "剪刀僅留緊急備用。"
          ],
          "records": [
            "側扶手不擠坐墊，羅椅留快拆樣給其他椅檢修。",
            "離席不必先解繩結。"
          ]
        }
      }
    ]
  },
  "chain.v05.s03": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "排班人向班",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.s03.deep-daily-object",
        "title": "地勤滑籤",
        "text": "地勤籤滑在兩張舊表之間，日期仍有效。\n與短班牌對看，有空位卻未寫申請處。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "地勤滑籤",
        "lines": [
          "地勤籤滑在兩張舊表之間，日期仍有效。",
          "與短班牌對看，有空位卻未寫申請處。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.s03.deep-daily-object",
        "emphasis": [
          "地勤籤滑在兩張舊表之間，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽排班人向班回應處理結果",
        "lines": [
          "向班不替應潮公開醫囑。",
          "她先請應潮選願意讓哪位領班知道。"
        ],
        "decisionNode": "chain.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "地勤申請附可用空位，醫囑用封袋轉交必要人員。",
            "工資與醫囑分開私存。"
          ],
          "records": [
            "短空班有地面接手籤，向班確認暈眩時能立即替換。",
            "應潮仍可當場停工。"
          ]
        }
      }
    ]
  },
  "chain.v05.s04": {
    "rooms": [
      "天索轉臺",
      "解釦試驗室",
      "雲下備降坪"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "矮牌匠阿矮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v05.s04.deep-daily-object",
        "title": "箭牌露水",
        "text": "矮牌沾露後墨會暈，高牌漆面仍清楚。\n淋溼樣板再看，需加薄罩才能辨箭頭。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v05.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "箭牌露水",
        "lines": [
          "矮牌沾露後墨會暈，高牌漆面仍清楚。",
          "淋溼樣板再看，需加薄罩才能辨箭頭。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v05.s04.deep-daily-object",
        "emphasis": [
          "矮牌沾露後墨會暈，高牌漆"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽矮牌匠阿矮回應處理結果",
        "lines": [
          "阿矮請孩子隔一臂遠認方向。",
          "他不把指著箭給孩子看算成自行認路。"
        ],
        "decisionNode": "chain.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "矮箭加防露罩，孩子雨後仍能讀方向。",
            "孩子能獨自指出箭向。"
          ],
          "records": [
            "地面導線加觸感邊，阿矮留溼樣說明維護條件。",
            "雨夜也有可摸邊線。"
          ]
        }
      }
    ]
  },
  "chain.v06.m01": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "料驗人石淬",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.m01.deep-test-exhibit",
        "title": "冷鐵彎片",
        "text": "冷彎片有橫裂，溫彎片可成環。\n兩片魂價標相同，材料反應卻不同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問料驗人石淬",
        "lines": [
          "石淬不認魂價，只願報鐵的脆性。",
          "他把兩塊同重廢鏈放臺上，敲一塊便出現細裂。"
        ]
      },
      {
        "id": "chain.v06.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "冷鐵彎片",
        "lines": [
          "冷彎片有橫裂，溫彎片可成環。",
          "兩片魂價標相同，材料反應卻不同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.m01.deep-test-exhibit",
        "emphasis": [
          "冷彎片有橫裂，溫彎片可成"
        ]
      },
      {
        "id": "chain.v06.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "同魂價不能預測新料能否承重。",
          "回收分級需納入重新冶煉與彎曲測驗。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "同魂價不能預測新料能否承重。"
          },
          {
            "id": "untested",
            "label": "高魂價廢鏈自然更適合新索"
          }
        ],
        "hint": "對照同價兩片的冷彎裂紋。",
        "requiresEvidence": [
          "chain.v06.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽料驗人石淬回應處理結果",
        "lines": [
          "石淬留彎片，不讓熔爐把失敗樣也吞掉。",
          "可用料與待驗料分兩個筐。"
        ],
        "decisionNode": "chain.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "材料分級寫入裂紋條件，舊魂價只留歷史欄。",
            "待驗料不放進可用筐。"
          ],
          "records": [
            "控制件退回封箱，他另驗剩餘鐵料，不整批猜好壞。",
            "剩料仍須實測材料強度。"
          ]
        }
      }
    ]
  },
  "chain.v06.m02": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "爐邊人溫灰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.m02.deep-test-exhibit",
        "title": "銘片邊層",
        "text": "銘片邊附兩層爐灰，中間夾一圈新蠟。\n同爐普通鐵片無蠟環，表明後來另做過包裹。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "銘片邊層",
        "lines": [
          "銘片邊附兩層爐灰，中間夾一圈新蠟。",
          "同爐普通鐵片無蠟環，表明後來另做過包裹。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.m02.deep-test-exhibit",
        "emphasis": [
          "銘片邊附兩層爐灰，中間夾"
        ]
      },
      {
        "id": "chain.v06.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問爐邊人溫灰",
        "lines": [
          "溫灰說銘片昨天被丟兩次，第一次沒燒開。",
          "她夾出冷灰，不要你伸手翻熱爐。"
        ]
      },
      {
        "id": "chain.v06.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "銘片曾從爐裡取回並重新包裹。",
          "未熔不是沒有人碰過，辨認還需保留蠟環。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "銘片曾從爐裡取回並重新包裹。"
          },
          {
            "id": "untested",
            "label": "銘片未熔所以從投入後一直原封不動"
          }
        ],
        "hint": "看兩層灰之間的蠟環是否連續。",
        "requiresEvidence": [
          "chain.v06.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽爐邊人溫灰回應處理結果",
        "lines": [
          "溫灰把冷灰與銘片分袋。",
          "她願見證分離過程，不替生還者決定留什麼。"
        ],
        "decisionNode": "chain.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "先分離的銘片連蠟環儲存，可查此前取回動作。",
            "鐵料與銘片分號儲存。"
          ],
          "records": [
            "辨片時用冷托盤，生還者可只看字而不碰爐灰。",
            "辨片不要求重述受役經歷。"
          ]
        }
      }
    ]
  },
  "chain.v06.m03": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "車軸工牛軸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.m03.deep-test-exhibit",
        "title": "車底隔板痕",
        "text": "隔板螺孔被新壓壞，板下藏著實際整扣。\n穩車後取出整扣與上層廢鐵分別過秤；廢鐵符合票重，整扣另重四十斤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問車軸工牛軸",
        "lines": [
          "牛軸修過軸，沒碰上層貨。",
          "他說底板這次比原車重，空車也貼著地。"
        ]
      },
      {
        "id": "chain.v06.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "車底隔板痕",
        "lines": [
          "隔板螺孔被新壓壞，板下藏著實際整扣。",
          "穩車後取出整扣與上層廢鐵分別過秤；廢鐵符合票重，整扣另重四十斤。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.m03.deep-test-exhibit",
        "emphasis": [
          "隔板螺孔被新壓壞，板下藏"
        ]
      },
      {
        "id": "chain.v06.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "分秤證明票重只列上層廢鐵，漏列暗層整扣四十斤。",
          "貨物總重應把兩次實秤相加，不能拿上層票代替。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "分秤證明票重只列上層廢鐵，漏列暗層整扣四十斤。"
          },
          {
            "id": "untested",
            "label": "廢鐵票重量就是整車實際重量"
          }
        ],
        "hint": "回看分秤兩項實物與重量，再核票上只列的廢鐵數。",
        "requiresEvidence": [
          "chain.v06.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽車軸工牛軸回應處理結果",
        "lines": [
          "牛軸墊起車軸，不讓它在取證時壓傷人。",
          "空車重量另留一欄。"
        ],
        "decisionNode": "chain.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "截箱後他核暗層載重，防止另車照舊夾運。",
            "後續出車先核空車重。"
          ],
          "records": [
            "工人先退場，他穩車再取樣，不逼人鑽不穩的車底。",
            "取樣不需鑽進不穩車底。"
          ]
        }
      }
    ]
  },
  "chain.v06.m04": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "臺檢人甘砧",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.m04.deep-test-exhibit",
        "title": "臺柱新楔",
        "text": "新楔邊角未沾舊灰，木面壓痕很淺。\n解除外拉後楔略退，說明臨時固定未作穩載。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "臺柱新楔",
        "lines": [
          "新楔邊角未沾舊灰，木面壓痕很淺。",
          "解除外拉後楔略退，說明臨時固定未作穩載。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.m04.deep-test-exhibit",
        "emphasis": [
          "新楔邊角未沾舊灰，木面壓"
        ]
      },
      {
        "id": "chain.v06.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問臺檢人甘砧",
        "lines": [
          "甘砧認得舊刑臺的一根歪柱，今天卻立正了。",
          "他指出柱腳新楔，不願靠近正在拉緊的索頭。"
        ]
      },
      {
        "id": "chain.v06.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "重開的試索臺也未具備安全受力條件。",
          "停止試索同時須穩柱，不能任楔彈出。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "重開的試索臺也未具備安全受力條件。"
          },
          {
            "id": "untested",
            "label": "舊刑臺多年不倒就可繼續試索"
          }
        ],
        "hint": "看新楔灰層與解除外拉時的退距。",
        "requiresEvidence": [
          "chain.v06.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽臺檢人甘砧回應處理結果",
        "lines": [
          "甘砧加一根獨立支柱。",
          "即使舊索解除，臺也不會把證物壓碎。"
        ],
        "decisionNode": "chain.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "保全名牌工單時，支柱隔開人員與索頭。",
            "人不靠近尚未穩定索頭。"
          ],
          "records": [
            "試索停止後鎖定新楔，舊臺保持原狀待查。",
            "控制端斷開再封試索臺。"
          ]
        }
      }
    ]
  },
  "chain.v06.m05": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "留物人簡存",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.m05.deep-test-exhibit",
        "title": "斷鏈記號",
        "text": "手刻痕跨斷口，後一節無字且有新磨亮面。\n斷口並不上，亮段來自另一條鏈。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問留物人簡存",
        "lines": [
          "簡存說餘霜想留的是手刻那節，不是最亮的一段。",
          "他請你先分出刻痕再搬料，別按品相替她挑。"
        ]
      },
      {
        "id": "chain.v06.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "斷鏈記號",
        "lines": [
          "手刻痕跨斷口，後一節無字且有新磨亮面。",
          "斷口並不上，亮段來自另一條鏈。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.m05.deep-test-exhibit",
        "emphasis": [
          "手刻痕跨斷口，後一節無字"
        ]
      },
      {
        "id": "chain.v06.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "紀念物需按本人記號認領，不能以亮度配對。",
          "材料批號仍須和個人留物編號分開。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "紀念物需按本人記號認領，不能以亮度配對。"
          },
          {
            "id": "untested",
            "label": "同樣亮的鏈段就是原來那一條"
          }
        ],
        "hint": "把手刻痕跨斷口的位置相對。",
        "requiresEvidence": [
          "chain.v06.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽留物人簡存回應處理結果",
        "lines": [
          "簡存替留物盒裝軟託。",
          "盒面不寫受役故事，只寫授權編號。"
        ],
        "decisionNode": "chain.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "料冊另開留物索引，鐵料流向可查卻不曝光個人。",
            "公開料冊不曝光個人。"
          ],
          "records": [
            "餘霜選定刻位元組，簡存先試磨銳邊再歸還。",
            "餘霜選物不被寫成復役。"
          ]
        }
      }
    ]
  },
  "chain.v06.s01": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "學徒許芽",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.s01.deep-daily-object",
        "title": "槽圖擦線",
        "text": "課圖上的斷槽線被橡擦掉，紙底仍留壓痕。\n壓痕連線兩個控制端，和承重筋並不相交。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "槽圖擦線",
        "lines": [
          "課圖上的斷槽線被橡擦掉，紙底仍留壓痕。",
          "壓痕連線兩個控制端，和承重筋並不相交。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.s01.deep-daily-object",
        "emphasis": [
          "課圖上的斷槽線被橡擦掉，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽學徒許芽回應處理結果",
        "lines": [
          "許芽問切線會不會把索變弱。",
          "她願先畫受力筋，再看哪條線屬於控制。"
        ],
        "decisionNode": "chain.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "斷槽課展示兩條獨立路徑，許芽能說出為何禁用。",
            "學徒能指出控制端。"
          ],
          "records": [
            "新圖用不同線形區分，壓痕舊頁保留供核。",
            "拆除線不壓住承重筋。"
          ]
        }
      }
    ]
  },
  "chain.v06.s02": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "展工池幕",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.s02.deep-daily-object",
        "title": "照片背紙",
        "text": "刑牌照片背面寫私下辨認，膠點是後來新增。\n揭膠紙不損原照片，也能保留授權字樣。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "照片背紙",
        "lines": [
          "刑牌照片背面寫私下辨認，膠點是後來新增。",
          "揭膠紙不損原照片，也能保留授權字樣。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.s02.deep-daily-object",
        "emphasis": [
          "刑牌照片背面寫私下辨認，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽展工池幕回應處理結果",
        "lines": [
          "池幕把展牆空位先蓋布。",
          "她問餘霜的是保管地點，不是要不要再講一遍。"
        ],
        "decisionNode": "chain.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "刑牌與照片轉私存，膠紙記錄錯誤上牆過程。",
            "本人可另選是否取回。"
          ],
          "records": [
            "匿名構造不沿原牌尺寸排人形，避免旁人認出所屬。",
            "匿名牆不留下可猜身份。"
          ]
        }
      }
    ]
  },
  "chain.v06.s03": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鞋工羅底",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.s03.deep-daily-object",
        "title": "鞋底熱砂",
        "text": "舊鞋洞邊有凝結熱砂，非普通磨薄。\n用同砂放隔熱樣底上，底面沒有穿孔。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鞋底熱砂",
        "lines": [
          "舊鞋洞邊有凝結熱砂，非普通磨薄。",
          "用同砂放隔熱樣底上，底面沒有穿孔。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.s03.deep-daily-object",
        "emphasis": [
          "舊鞋洞邊有凝結熱砂，非普"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽鞋工羅底回應處理結果",
        "lines": [
          "羅底帶三種尺寸，不讓搬料人勉強穿最大碼。",
          "試鞋須抱一塊冷料走彎道。"
        ],
        "decisionNode": "chain.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "隔熱鞋按搬料需求領，尺寸不合可以換。",
            "借鞋不扣搬料工錢。"
          ],
          "records": [
            "冷卻搬運設樣砂溫牌，羅底仍提供防割鞋底。",
            "冷區核定仍提供防割鞋。"
          ]
        }
      }
    ]
  },
  "chain.v06.s04": {
    "rooms": [
      "仙墟回收場",
      "熔鏈工房",
      "舊刑臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "棚匠嶽柱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v06.s04.deep-daily-object",
        "title": "柱芯鑿屑",
        "text": "鑿屑實白而銘面黑脆，芯與字層腐損不同。\n淺敲樣點，承棚芯沒有隨銘面脫落。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v06.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "柱芯鑿屑",
        "lines": [
          "鑿屑實白而銘面黑脆，芯與字層腐損不同。",
          "淺敲樣點，承棚芯沒有隨銘面脫落。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v06.s04.deep-daily-object",
        "emphasis": [
          "鑿屑實白而銘面黑脆，芯與"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽棚匠嶽柱回應處理結果",
        "lines": [
          "嶽柱怕留下斷字像偷工。",
          "他願寫維修範圍，讓後來的人知道哪裡承重。"
        ],
        "decisionNode": "chain.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "斷銘旁註芯材驗況，不靠重雕舊令遮掉裂字。",
            "舊令廢止註記可讀。"
          ],
          "records": [
            "轉內銘面留檢視入口，公棚外側只記安全維修。",
            "檢視原銘另有檔案入口。"
          ]
        }
      }
    ]
  },
  "chain.v07.m01": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "外舟人江帆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.m01.deep-test-exhibit",
        "title": "旗角試讀",
        "text": "兩岸試讀紙都把圓畫對，動作欄卻一停一走。\n加寫泊岸二字後，三地舟人都指向同處。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問外舟人江帆",
        "lines": [
          "江帆從東灣來，見圓牌便停舟，險些撞岸。",
          "他帶東灣圖例，請你在不說答案時讓兩岸各讀一次。"
        ]
      },
      {
        "id": "chain.v07.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "旗角試讀",
        "lines": [
          "兩岸試讀紙都把圓畫對，動作欄卻一停一走。",
          "加寫泊岸二字後，三地舟人都指向同處。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.m01.deep-test-exhibit",
        "emphasis": [
          "兩岸試讀紙都把圓畫對，動"
        ]
      },
      {
        "id": "chain.v07.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "文字可先消除動作歧義，圖形還需共同試讀。",
          "圖畫相同不等於使用習慣相同。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "文字可先消除動作歧義，圖形還需共同試讀。"
          },
          {
            "id": "untested",
            "label": "圓畫得一樣就說明大家理解一致"
          }
        ],
        "hint": "比試讀紙的動作欄，不只比圖形。",
        "requiresEvidence": [
          "chain.v07.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽外舟人江帆回應處理結果",
        "lines": [
          "江帆把東灣圖例留下。",
          "他願參加新版試讀，仍保留自己的航線習慣。"
        ],
        "decisionNode": "chain.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "文字牌先掛，他用外舟走一次核對。",
            "外來舟也能按字核泊。"
          ],
          "records": [
            "共做圖例時他指出動作差別，新版附來源與適用港。",
            "圖例不抹掉地方差別。"
          ]
        }
      }
    ]
  },
  "chain.v07.m02": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "測星人於角",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.m02.deep-test-exhibit",
        "title": "三腳架腳印",
        "text": "三足舊印在新亭外，現架足踩在松灰上。\n移回穩石測角，讀數擺動變小但零點仍偏。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "三腳架腳印",
        "lines": [
          "三足舊印在新亭外，現架足踩在松灰上。",
          "移回穩石測角，讀數擺動變小但零點仍偏。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.m02.deep-test-exhibit",
        "emphasis": [
          "三足舊印在新亭外，現架足"
        ]
      },
      {
        "id": "chain.v07.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問測星人於角",
        "lines": [
          "於角總把鏡架放舊石槽，不知道亭已移。",
          "他承認只核鏡片，從沒核過腳下三足。"
        ]
      },
      {
        "id": "chain.v07.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "重測需要穩定鏡架與更新錨位兩項。",
          "消掉擺動不能當零點已正確。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "重測需要穩定鏡架與更新錨位兩項。"
          },
          {
            "id": "untested",
            "label": "讀數不晃就表示錨位尺完全正確"
          }
        ],
        "hint": "分別比松灰與穩石的擺動，再查零點。",
        "requiresEvidence": [
          "chain.v07.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽測星人於角回應處理結果",
        "lines": [
          "於角在穩石劃腳位。",
          "他把舊腳印拓下，不用新線遮蓋錯位史。"
        ],
        "decisionNode": "chain.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "新錨尺同時寫穩架位置，後班可重複測量。",
            "每班先核鏡架腳位。"
          ],
          "records": [
            "雙站測量分別檢查腳位，誤差可歸到具體條件。",
            "角差照實並列儲存。"
          ]
        }
      }
    ]
  },
  "chain.v07.m03": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "補牌人伏牌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.m03.deep-test-exhibit",
        "title": "假牌孔粉",
        "text": "舊孔封粉深，新孔粉薄，孔距合礁邊鐵架。\n真正泊岸木柱孔距較窄，假牌不能原位固定。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問補牌人伏牌",
        "lines": [
          "伏牌曾替人鑽板，沒見後刻私碼。",
          "他認得孔旁紅粉，請你查假牌是否換孔才上岸。"
        ]
      },
      {
        "id": "chain.v07.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "假牌孔粉",
        "lines": [
          "舊孔封粉深，新孔粉薄，孔距合礁邊鐵架。",
          "真正泊岸木柱孔距較窄，假牌不能原位固定。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.m03.deep-test-exhibit",
        "emphasis": [
          "舊孔封粉深，新孔粉薄，孔"
        ]
      },
      {
        "id": "chain.v07.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "假牌是為礁邊架另加工的引導板。",
          "能連場所與加工，不足以證明鑽孔者知悉勒索。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "假牌是為礁邊架另加工的引導板。"
          },
          {
            "id": "untested",
            "label": "鑽板人就必定負責收救費"
          }
        ],
        "hint": "對照兩處柱架孔距與孔粉深淺。",
        "requiresEvidence": [
          "chain.v07.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽補牌人伏牌回應處理結果",
        "lines": [
          "伏牌把鑽板單攤開。",
          "他願說明加工時間，不為後來用途編理由。"
        ],
        "decisionNode": "chain.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "舟返真岸後他補正確孔位牌，破板另留查證。",
            "真牌不要求受困者付費。"
          ],
          "records": [
            "私碼封存附孔距樣，收救費地點可實物核對。",
            "假孔樣與救費票同號封存。"
          ]
        }
      }
    ]
  },
  "chain.v07.m04": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "抄角人井頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.m04.deep-test-exhibit",
        "title": "撕頁背印",
        "text": "反印能對出轉角線，但收費欄只剩半筆。\n透明片翻轉可合到割頁斷線，無法恢復金額。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "撕頁背印",
        "lines": [
          "反印能對出轉角線，但收費欄只剩半筆。",
          "透明片翻轉可合到割頁斷線，無法恢復金額。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.m04.deep-test-exhibit",
        "emphasis": [
          "反印能對出轉角線，但收費"
        ]
      },
      {
        "id": "chain.v07.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問抄角人井頁",
        "lines": [
          "井頁抄頁時墊了薄布，墨在下一頁留下反印。",
          "他怕反印不夠清楚，請你別先把殘字補全。"
        ]
      },
      {
        "id": "chain.v07.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "反印可恢復航線部分，金額仍須另證。",
          "不能把一半字當完整收費記錄。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "反印可恢復航線部分，金額仍須另證。"
          },
          {
            "id": "untested",
            "label": "反印能辨方向就可補寫全部款項"
          }
        ],
        "hint": "翻轉透明片對斷線，並保留未辨清處。",
        "requiresEvidence": [
          "chain.v07.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽抄角人井頁回應處理結果",
        "lines": [
          "井頁把不可辨處留白。",
          "他承認抄簿遺漏，不給殘字編一筆方便的數。"
        ],
        "decisionNode": "chain.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "原簿守住後反印附旁頁，查線不必再撕開。",
            "反印不補猜金額。"
          ],
          "records": [
            "鹿衡公開圖時圈出未辨金額，完整線路仍可供安全航行。",
            "封房者不得撤換完整圖。"
          ]
        }
      }
    ]
  },
  "chain.v07.m05": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "潮標人段水",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.m05.deep-test-exhibit",
        "title": "雙岸水痕",
        "text": "兩片水痕差一尺，片底座高度也差一尺。\n扣除底座後水面一致，正負號卻相反。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問潮標人段水",
        "lines": [
          "段水每天擦牌，卻留不下水線起點。",
          "他拿兩岸同一時刻的木片請你對高差。"
        ]
      },
      {
        "id": "chain.v07.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙岸水痕",
        "lines": [
          "兩片水痕差一尺，片底座高度也差一尺。",
          "扣除底座後水面一致，正負號卻相反。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.m05.deep-test-exhibit",
        "emphasis": [
          "兩片水痕差一尺，片底座高"
        ]
      },
      {
        "id": "chain.v07.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "潮位值必須附基準高度才能比較。",
          "符號衝突可能來自起點而非水流異常。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "潮位值必須附基準高度才能比較。"
          },
          {
            "id": "untested",
            "label": "正負相反代表兩岸必有一方說謊"
          }
        ],
        "hint": "先扣除木片底座差，再比較水痕。",
        "requiresEvidence": [
          "chain.v07.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽潮標人段水回應處理結果",
        "lines": [
          "段水在片上保留底座高度。",
          "他不再先擦舊水痕才畫新線。"
        ],
        "decisionNode": "chain.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "基準圖附片底高度，旅人可換算到同一水面。",
            "旅人能換算到同一水面。"
          ],
          "records": [
            "雙岸牌並列說明起點，兩個數各自可查而不硬合併。",
            "基準不同仍各自可查。"
          ]
        }
      }
    ]
  },
  "chain.v07.s01": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "哨童竹哨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.s01.deep-daily-object",
        "title": "哨管堵砂",
        "text": "三短哨第二聲悶，哨管裡塞了一粒溼砂。\n清砂重吹仍為三短，只是音量恢復。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "哨管堵砂",
        "lines": [
          "三短哨第二聲悶，哨管裡塞了一粒溼砂。",
          "清砂重吹仍為三短，只是音量恢復。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.s01.deep-daily-object",
        "emphasis": [
          "三短哨第二聲悶，哨管裡塞"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽哨童竹哨回應處理結果",
        "lines": [
          "竹哨把請求停泊寫在旗邊。",
          "他請北站先問用途，再問哨管有沒有壞。"
        ],
        "decisionNode": "chain.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "旗面確認後不誤派救舟，壞哨另留維修。",
            "急救訊號另列醒目欄。"
          ],
          "records": [
            "互換圖時標音長與停頓，堵砂不改變請求本意。",
            "三短哨意義由雙方核定。"
          ]
        }
      }
    ]
  },
  "chain.v07.s02": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "夜牌人銀粉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.s02.deep-daily-object",
        "title": "螢粉潮樣",
        "text": "溼粉樣亮過後發黑，罩內乾樣仍清。\n把兩樣同時放暗處，能看出雨夜耐久差。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "螢粉潮樣",
        "lines": [
          "溼粉樣亮過後發黑，罩內乾樣仍清。",
          "把兩樣同時放暗處，能看出雨夜耐久差。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.s02.deep-daily-object",
        "emphasis": [
          "溼粉樣亮過後發黑，罩內乾"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽夜牌人銀粉回應處理結果",
        "lines": [
          "銀粉讓蘇禾帶畫稿到暗棚試讀。",
          "他說白日漂亮不能代夜裡的眼睛。"
        ],
        "decisionNode": "chain.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "加罩粉牌留乾燥角，雨後由夜班實讀。",
            "夜班從候岸實讀。"
          ],
          "records": [
            "刻槽反光片不吸潮，銀粉保留溼粉樣解釋換法。",
            "刻槽樣也保留雨夜條件。"
          ]
        }
      }
    ]
  },
  "chain.v07.s03": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鏡匠清鏡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.s03.deep-daily-object",
        "title": "鏡框暗裂",
        "text": "裂從框角延到片邊，鏡中央讀點未散。\n輕轉框角讀點就分開，靜放會遮住故障。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鏡框暗裂",
        "lines": [
          "裂從框角延到片邊，鏡中央讀點未散。",
          "輕轉框角讀點就分開，靜放會遮住故障。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.s03.deep-daily-object",
        "emphasis": [
          "裂從框角延到片邊，鏡中央"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽鏡匠清鏡回應處理結果",
        "lines": [
          "清鏡請鹿衡別自己付裂鏡錢。",
          "借用表先記實際損壞，不猜他摔過。"
        ],
        "decisionNode": "chain.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "共同查裂時轉框重測，損壞條件具名寫明。",
            "借用責任照實分清。"
          ],
          "records": [
            "換鏡後同角重測，舊鏡封框保留而不責怪借用人。",
            "新鏡結果不擦掉舊故障。"
          ]
        }
      }
    ]
  },
  "chain.v07.s04": {
    "rooms": [
      "星渡北站",
      "南站記號房",
      "漂移錨亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "茶工汀壺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v07.s04.deep-daily-object",
        "title": "壺嘴茶垢",
        "text": "壺嘴茶垢厚，壺底沒有商貨打號。\n舊茶單只記兩岸輪值自飲，不列售賣價。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v07.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "壺嘴茶垢",
        "lines": [
          "壺嘴茶垢厚，壺底沒有商貨打號。",
          "舊茶單只記兩岸輪值自飲，不列售賣價。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v07.s04.deep-daily-object",
        "emphasis": [
          "壺嘴茶垢厚，壺底沒有商貨"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽茶工汀壺回應處理結果",
        "lines": [
          "汀壺聞到熟茶才笑。",
          "她說歸壺之後還要讓下一班知道自用放哪。"
        ],
        "decisionNode": "chain.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "壺還河滿自用，汀壺另備共飲水不擋渡口。",
            "河滿可繼續兩岸飲茶。"
          ],
          "records": [
            "自用欄寫茶壺用途，汀壺不讓下班人重複申報。",
            "下班人不用再次證明自用。"
          ]
        }
      }
    ]
  },
  "chain.v08.m01": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "付工人銀算",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.m01.deep-test-exhibit",
        "title": "雙聯墨點",
        "text": "兩聯墨點同位置，一張反映原聯拓抄。\n錢串結只有一次拆痕，第二聯無交款指紋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問付工人銀算",
        "lines": [
          "銀算付過一次整錢，第二張寫尾款卻無第一次號。",
          "他拿錢串結頭作比，不只口說自己已付。"
        ]
      },
      {
        "id": "chain.v08.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙聯墨點",
        "lines": [
          "兩聯墨點同位置，一張反映原聯拓抄。",
          "錢串結只有一次拆痕，第二聯無交款指紋。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.m01.deep-test-exhibit",
        "emphasis": [
          "兩聯墨點同位置，一張反映"
        ]
      },
      {
        "id": "chain.v08.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "第二聯可能是抄件，須先核實際交款再認重複支付。",
          "單面列兩筆不等於兩次錢已出去。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "第二聯可能是抄件，須先核實際交款再認重複支付。"
          },
          {
            "id": "untested",
            "label": "兩張聯有金額就代表錢實際付過兩次"
          }
        ],
        "hint": "比拓墨點及錢串拆結痕。",
        "requiresEvidence": [
          "chain.v08.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽付工人銀算回應處理結果",
        "lines": [
          "銀算把正聯與抄聯分格。",
          "不再讓影印聯自動進入實付總額。"
        ],
        "decisionNode": "chain.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "查流向時先追實款，疑似重複項標待核而不補造。",
            "疑項留待核不補造款。"
          ],
          "records": [
            "退款先按確認實付退，抄聯記更正不發不存在的款。",
            "已確認實款才進退款數。"
          ]
        }
      }
    ]
  },
  "chain.v08.m02": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "換扣工陶換",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.m02.deep-test-exhibit",
        "title": "舊扣疲痕",
        "text": "細線成圈而無撞點，同批未用扣沒有線。\n舊換件刻期早於本次旅人的到岸票。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "舊扣疲痕",
        "lines": [
          "細線成圈而無撞點，同批未用扣沒有線。",
          "舊換件刻期早於本次旅人的到岸票。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.m02.deep-test-exhibit",
        "emphasis": [
          "細線成圈而無撞點，同批未"
        ]
      },
      {
        "id": "chain.v08.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問換扣工陶換",
        "lines": [
          "陶換說扣還未斷，環內卻已有灰白細線。",
          "他請你在不載入的燈下查線，不把乘客掛上去試。"
        ]
      },
      {
        "id": "chain.v08.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "磨損已在乘客本次使用前形成。",
          "索材壽命不能挪成這次旅人的損壞費。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "磨損已在乘客本次使用前形成。"
          },
          {
            "id": "untested",
            "label": "最後使用者一定造成全部疲損"
          }
        ],
        "hint": "比較換件刻期與本次到岸票時刻。",
        "requiresEvidence": [
          "chain.v08.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽換扣工陶換回應處理結果",
        "lines": [
          "陶換給舊扣套透明盒。",
          "核壽命的人看得到灰線，不能磨亮後再賣。"
        ],
        "decisionNode": "chain.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "乘客賠償欄撤去，他把壽命責任留在維護項。",
            "壽命責任回到維護項。"
          ],
          "records": [
            "換件單公開附刻期，旅人可查先後不用自證沒碰。",
            "旅人不用證明未碰過扣。"
          ]
        }
      }
    ]
  },
  "chain.v08.m03": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "備索人周備",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.m03.deep-test-exhibit",
        "title": "庫門壓塵",
        "text": "壓塵線繞過出庫秤，通到後車門。\n索軸側槽仍粘庫內粉，未有正式稱重印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問備索人周備",
        "lines": [
          "周備昨日核庫，門檻鋪了一層校驗粉。",
          "他說搬索者踩出外拖線，願同你找索去向。"
        ]
      },
      {
        "id": "chain.v08.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "庫門壓塵",
        "lines": [
          "壓塵線繞過出庫秤，通到後車門。",
          "索軸側槽仍粘庫內粉，未有正式稱重印。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.m03.deep-test-exhibit",
        "emphasis": [
          "壓塵線繞過出庫秤，通到後"
        ]
      },
      {
        "id": "chain.v08.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "備索出庫繞過庫存核驗。",
          "稱重空欄不能被補成事前批准。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "備索出庫繞過庫存核驗。"
          },
          {
            "id": "untested",
            "label": "沒稱重表示備索本來就不存在"
          }
        ],
        "hint": "沿粉線查軸槽，再核出庫秤印。",
        "requiresEvidence": [
          "chain.v08.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽備索人周備回應處理結果",
        "lines": [
          "周備封住後車門登記口。",
          "正式門仍給維修人通行，不讓封庫變成全停工。"
        ],
        "decisionNode": "chain.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "守備庫後他重核可用索，告示不再只寫有庫存。",
            "可用備索另有實檢欄。"
          ],
          "records": [
            "護停渡通知時寫明備索暫不可用，乘客可另選舟次。",
            "停渡時說明真備援能力。"
          ]
        }
      }
    ]
  },
  "chain.v08.m04": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "紙秤人何衡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.m04.deep-test-exhibit",
        "title": "賬簿砂釘",
        "text": "薄鉛蓋住頁碼一角，鉛下兩欄順序連續。\n前後頁可合，新增頁卻跳號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "賬簿砂釘",
        "lines": [
          "薄鉛蓋住頁碼一角，鉛下兩欄順序連續。",
          "前後頁可合，新增頁卻跳號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.m04.deep-test-exhibit",
        "emphasis": [
          "薄鉛蓋住頁碼一角，鉛下兩"
        ]
      },
      {
        "id": "chain.v08.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問紙秤人何衡",
        "lines": [
          "何衡秤錢也秤紙，厚頁夾多了一片薄鉛。",
          "他說額外重量不是新紙，讓你拆線而不撕賬。"
        ]
      },
      {
        "id": "chain.v08.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "新增費用頁插入了舊賬冊。",
          "原賬與插頁都要留，不能只留看起來整齊的版本。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "新增費用頁插入了舊賬冊。"
          },
          {
            "id": "untested",
            "label": "賬冊裝訂完整說明每頁同日核定"
          }
        ],
        "hint": "拆線看鉛下頁碼與插頁跳號。",
        "requiresEvidence": [
          "chain.v08.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽紙秤人何衡回應處理結果",
        "lines": [
          "何衡把拆下裝訂線也儲存。",
          "他到庭上可示範夾頁，卻不替金額作估計。"
        ],
        "decisionNode": "chain.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "舊賬保全連插頁封存，兩種時序同時可查。",
            "插頁與原頁都保原樣。"
          ],
          "records": [
            "秤人出庭拿紙重記錄，說明為何發現異常夾頁。",
            "紙重不代替金額證據。"
          ]
        }
      }
    ]
  },
  "chain.v08.m05": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "候渡人季候",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.m05.deep-test-exhibit",
        "title": "備索曝日牌",
        "text": "曝日牌註明只准陰乾，索皮卻硬裂。\n彎一塊棄樣便掉屑，新存樣仍柔軟。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問候渡人季候",
        "lines": [
          "季候記得備索曬在外面，雨來沒有收。",
          "他問預算裡有索，是不是也算它還能用。"
        ]
      },
      {
        "id": "chain.v08.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "備索曝日牌",
        "lines": [
          "曝日牌註明只准陰乾，索皮卻硬裂。",
          "彎一塊棄樣便掉屑，新存樣仍柔軟。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.m05.deep-test-exhibit",
        "emphasis": [
          "曝日牌註明只准陰乾，索皮"
        ]
      },
      {
        "id": "chain.v08.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "賬上的備索還需核保管後可用性。",
          "追加錢或減少開索都應以實檢庫存為起點。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "賬上的備索還需核保管後可用性。"
          },
          {
            "id": "untested",
            "label": "備索已經買到就可按賬數全部呼叫"
          }
        ],
        "hint": "輕彎棄樣，比較新存樣和索皮掉屑。",
        "requiresEvidence": [
          "chain.v08.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽候渡人季候回應處理結果",
        "lines": [
          "季候將不能用的索數抄到候渡牌。",
          "他不替維護人決定開多久，只請說真實能力。"
        ],
        "decisionNode": "chain.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "補預算包含正確存放架，錢不只買同樣會壞的索。",
            "保管架也列驗收項。"
          ],
          "records": [
            "按負擔時段開索先扣除壞索，候者得到可靠班表。",
            "開索能力按實物更新。"
          ]
        }
      }
    ]
  },
  "chain.v08.s01": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "找錢人金碎",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.s01.deep-daily-object",
        "title": "半錢缺口",
        "text": "半錢缺口與收款盤碎屑相合，不是來客剪掉。\n把碎屑拼回，重量接近應找的整半錢。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "半錢缺口",
        "lines": [
          "半錢缺口與收款盤碎屑相合，不是來客剪掉。",
          "把碎屑拼回，重量接近應找的整半錢。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.s01.deep-daily-object",
        "emphasis": [
          "半錢缺口與收款盤碎屑相合"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽找錢人金碎回應處理結果",
        "lines": [
          "金碎把盤底掃屑交花秤看。",
          "她不讓來客為半錢再排一次長隊。"
        ],
        "decisionNode": "chain.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "差額補足後盤屑封存，找錢人承擔漏檢過程。",
            "花秤不用再排第二輪。"
          ],
          "records": [
            "更賬註明盤損及補數，花秤無需簽收不存在的整錢。",
            "盤損記明不推給來客。"
          ]
        }
      }
    ]
  },
  "chain.v08.s02": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "費目人柳列",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.s02.deep-daily-object",
        "title": "空印模",
        "text": "所謂清潔費下只有空章圈，沒有實際工作日。\n印模仍在抽屜，未使用便能留下同樣圈。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空印模",
        "lines": [
          "所謂清潔費下只有空章圈，沒有實際工作日。",
          "印模仍在抽屜，未使用便能留下同樣圈。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.s02.deep-daily-object",
        "emphasis": [
          "所謂清潔費下只有空章圈，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽費目人柳列回應處理結果",
        "lines": [
          "柳列請蘇禾把每項問完。",
          "她先拆開名目，不用總價壓住來客的問題。"
        ],
        "decisionNode": "chain.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "費用列出工作日與交付人，空印圈不算服務證明。",
            "來客能核實際工作日。"
          ],
          "records": [
            "未交項撤下退費，柳列把空模標停用以免再蓋。",
            "空印模不再作交付證據。"
          ]
        }
      }
    ]
  },
  "chain.v08.s03": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "領料人周填",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.s03.deep-daily-object",
        "title": "空單針孔",
        "text": "空單針孔在金額格，舊批卻紮在頁邊。\n夾起來金額被背紙遮住，不必拆便無法核數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空單針孔",
        "lines": [
          "空單針孔在金額格，舊批卻紮在頁邊。",
          "夾起來金額被背紙遮住，不必拆便無法核數。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.s03.deep-daily-object",
        "emphasis": [
          "空單針孔在金額格，舊批卻"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽領料人周填回應處理結果",
        "lines": [
          "周填自己先拆背紙。",
          "他承認方便裝訂也會讓簽名人看不清數。"
        ],
        "decisionNode": "chain.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "拒籤後換頁邊裝訂，卓火可完整檢視才落名。",
            "卓火可以看清再落名。"
          ],
          "records": [
            "現場填數再裝訂，周填把遮格舊單留作錯誤樣。",
            "背紙不再遮住數量格。"
          ]
        }
      }
    ]
  },
  "chain.v08.s04": {
    "rooms": [
      "仙庭護索帳房",
      "公料堆場",
      "催款庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "坐窗人田矮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v08.s04.deep-daily-object",
        "title": "窗臺肘印",
        "text": "肘印集中在窗外高邊，低凳腳下留拖痕。\n坐下伸手試遞紙，紙角碰臺便折回。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v08.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "窗臺肘印",
        "lines": [
          "肘印集中在窗外高邊，低凳腳下留拖痕。",
          "坐下伸手試遞紙，紙角碰臺便折回。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v08.s04.deep-daily-object",
        "emphasis": [
          "肘印集中在窗外高邊，低凳"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽坐窗人田矮回應處理結果",
        "lines": [
          "田矮不願再請每個來客站起來。",
          "她把收紙籃先放到膝高試一次。"
        ],
        "decisionNode": "chain.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "低窗移籃後可平遞紙，田矮讓矮身來客複試。",
            "矮身來客可自行遞紙。"
          ],
          "records": [
            "坐席旁加可達紙籃，站窗仍留給願意站的人。",
            "坐者不用重新站隊。"
          ]
        }
      }
    ]
  },
  "chain.v09.m01": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "牌工紅木",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.m01.deep-test-exhibit",
        "title": "殘繩紅粉",
        "text": "粗繩殘頭在檢修箱，斷口平齊無拉毛。\n鉤上細絲有刃口紋，與風折樣不同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問牌工紅木",
        "lines": [
          "紅木掛紅牌時用粗繩，現鉤上只剩細絲。",
          "他不確定誰換繩，卻記得粗繩下結有紅粉。"
        ]
      },
      {
        "id": "chain.v09.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "殘繩紅粉",
        "lines": [
          "粗繩殘頭在檢修箱，斷口平齊無拉毛。",
          "鉤上細絲有刃口紋，與風折樣不同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.m01.deep-test-exhibit",
        "emphasis": [
          "粗繩殘頭在檢修箱，斷口平"
        ]
      },
      {
        "id": "chain.v09.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "紅牌是被割落，不是風吹脫。",
          "停渡依據來自磨損，割牌證據另查。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "紅牌是被割落，不是風吹脫。"
          },
          {
            "id": "untested",
            "label": "風大就能解釋紅牌所有斷口"
          }
        ],
        "hint": "比平齊刃紋和風折樣的拉毛。",
        "requiresEvidence": [
          "chain.v09.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽牌工紅木回應處理結果",
        "lines": [
          "紅木換可封籤掛繩。",
          "他仍讓維護人能當場取牌，封籤只留更換記錄。"
        ],
        "decisionNode": "chain.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "危險索封住後，割牌殘繩單獨封袋。",
            "割牌殘繩不當磨損件。"
          ],
          "records": [
            "先開備舟也同步掛新牌，舊割口留供追查。",
            "新紅牌不因備舟開而撤。"
          ]
        }
      }
    ]
  },
  "chain.v09.m02": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "考評人解分",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.m02.deep-test-exhibit",
        "title": "考評覆寫板",
        "text": "板底停渡時刻被白灰蓋過，邊緣留磨損標。\n擦一處測試可見檢修號早於罰點墨。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "考評覆寫板",
        "lines": [
          "板底停渡時刻被白灰蓋過，邊緣留磨損標。",
          "擦一處測試可見檢修號早於罰點墨。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.m02.deep-test-exhibit",
        "emphasis": [
          "板底停渡時刻被白灰蓋過，"
        ]
      },
      {
        "id": "chain.v09.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問考評人解分",
        "lines": [
          "解分曾只看班次數，沒看停渡原因。",
          "他交出自己寫的舊板，承認不是工人填錯。"
        ]
      },
      {
        "id": "chain.v09.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "罰點是在已有檢修依據後另加。",
          "撤分還要查考評怎樣忽略原因欄。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "罰點是在已有檢修依據後另加。"
          },
          {
            "id": "untested",
            "label": "維護人事後才補檢修號逃罰"
          }
        ],
        "hint": "看白灰下檢修號與墨層先後。",
        "requiresEvidence": [
          "chain.v09.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽考評人解分回應處理結果",
        "lines": [
          "解分先把舊板拍拓。",
          "以後總班數旁必須有停渡原因欄。"
        ],
        "decisionNode": "chain.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "罰點撤後他通知已受影響的班組，不只改今天一頁。",
            "舊受影響班組都獲通知。"
          ],
          "records": [
            "安全考評改看發現與交接，停危險索不再扣為失職。",
            "停險不再記成失職。"
          ]
        }
      }
    ]
  },
  "chain.v09.m03": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "錘匠烏響",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.m03.deep-test-exhibit",
        "title": "錘頭松楔",
        "text": "舊錘楔已松，錘頭與柄有滑移粉。\n換楔後試鐵聲恢復，裂索本身仍有異響。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問錘匠烏響",
        "lines": [
          "烏響聽出錘不實，督行者說是維護人手弱。",
          "他借一隻完好錘，敲同塊試鐵給你聽。"
        ]
      },
      {
        "id": "chain.v09.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "錘頭松楔",
        "lines": [
          "舊錘楔已松，錘頭與柄有滑移粉。",
          "換楔後試鐵聲恢復，裂索本身仍有異響。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.m03.deep-test-exhibit",
        "emphasis": [
          "舊錘楔已松，錘頭與柄有滑"
        ]
      },
      {
        "id": "chain.v09.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "被奪檢修錘需要先覆校，故障工具不能否定裂索。",
          "聲差同時有工具與索件兩個來源。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "被奪檢修錘需要先覆校，故障工具不能否定裂索。"
          },
          {
            "id": "untested",
            "label": "敲聲變了就說明裂索沒有問題"
          }
        ],
        "hint": "先比兩錘同塊試鐵，再比索件。",
        "requiresEvidence": [
          "chain.v09.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽錘匠烏響回應處理結果",
        "lines": [
          "烏響把試鐵固定到檢查架。",
          "每班敲索前可先核錘聲。"
        ],
        "decisionNode": "chain.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "維護人獲護後用完好錘複核，舊松楔封存。",
            "舊松楔也列工具故障。"
          ],
          "records": [
            "動力關後才換楔近索，復聽裂聲不必在執行中冒險。",
            "檢修時不靠運轉聲猜裂。"
          ]
        }
      }
    ]
  },
  "chain.v09.m04": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "泊舟人滿舷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.m04.deep-test-exhibit",
        "title": "舷邊水尺",
        "text": "水尺安全線下只有半寸餘量，浪跡越過低舷。\n卸一筐溼貨便回升，派令未列貨重。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "舷邊水尺",
        "lines": [
          "水尺安全線下只有半寸餘量，浪跡越過低舷。",
          "卸一筐溼貨便回升，派令未列貨重。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.m04.deep-test-exhibit",
        "emphasis": [
          "水尺安全線下只有半寸餘量"
        ]
      },
      {
        "id": "chain.v09.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問泊舟人滿舷",
        "lines": [
          "滿舷拒載多一人，被說沒有同情心。",
          "他讓你看上一船滿載時的水尺，而不臨時裝人做險試。"
        ]
      },
      {
        "id": "chain.v09.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "限載須同時計人和溼貨。",
          "只按人頭數可能讓備舟在浪中失穩。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "限載須同時計人和溼貨。"
          },
          {
            "id": "untested",
            "label": "只要人數沒超限就可加所有貨物"
          }
        ],
        "hint": "比卸溼貨前後的水尺高度。",
        "requiresEvidence": [
          "chain.v09.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽泊舟人滿舷回應處理結果",
        "lines": [
          "滿舷把溼貨列入裝舟紙。",
          "候者看見限制來自水線，不只是船工拒絕。"
        ],
        "decisionNode": "chain.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "備舟守限載先移溼貨，旅人分班安全走。",
            "候者知道貨重也佔載重。"
          ],
          "records": [
            "派令底稿補核貨重，原缺項儲存作覆查依據。",
            "缺貨重派令不能強逼滿載。"
          ]
        }
      }
    ]
  },
  "chain.v09.m05": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "夜檢人安檢",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.m05.deep-test-exhibit",
        "title": "停渡柄回彈",
        "text": "停柄拉下燈滅，鬆手後齒自動復位。\n插獨立止片可保持停止，需手動確認才續行。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問夜檢人安檢",
        "lines": [
          "安檢夜裡獨班，擔心拉停後會被自動續開。",
          "她請你不載人試柄，自己站在第二控制口看燈。"
        ]
      },
      {
        "id": "chain.v09.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "停渡柄回彈",
        "lines": [
          "停柄拉下燈滅，鬆手後齒自動復位。",
          "插獨立止片可保持停止，需手動確認才續行。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.m05.deep-test-exhibit",
        "emphasis": [
          "停柄拉下燈滅，鬆手後齒自"
        ]
      },
      {
        "id": "chain.v09.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "現場停權需要持續鎖定停止狀態。",
          "兩人覆核不能要求危險未解除便恢復執行。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "現場停權需要持續鎖定停止狀態。"
          },
          {
            "id": "untested",
            "label": "拉過停柄就算已經永久停住"
          }
        ],
        "hint": "鬆手試齒是否復位，再比較止片效果。",
        "requiresEvidence": [
          "chain.v09.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽夜檢人安檢回應處理結果",
        "lines": [
          "安檢把止片掛在可達處。",
          "復開籤與停渡籤分開，夜班不用等對岸才停。"
        ],
        "decisionNode": "chain.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "現場停渡後由她鎖定狀態，後班具名複核才開。",
            "復開仍需獨立核驗。"
          ],
          "records": [
            "雙人獨立覆核各有止片，任一人見險都可先鎖停。",
            "任一維護人可先鎖停。"
          ]
        }
      }
    ]
  },
  "chain.v09.s01": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "量規匠細規",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.s01.deep-daily-object",
        "title": "凸緣觸點",
        "text": "放大圖看出裂口，手指仍分不出深淺。\n觸規凸緣卡在裂口而不過完整槽，能供觸控比對。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "凸緣觸點",
        "lines": [
          "放大圖看出裂口，手指仍分不出深淺。",
          "觸規凸緣卡在裂口而不過完整槽，能供觸控比對。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.s01.deep-daily-object",
        "emphasis": [
          "放大圖看出裂口，手指仍分"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽量規匠細規回應處理結果",
        "lines": [
          "細規讓翁繩自己選順手握柄。",
          "她不把放大鏡當人人唯一可用的方法。"
        ],
        "decisionNode": "chain.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "放大鏡附無載照明位，翁繩可按需要改用觸規。",
            "放大鏡與觸規都可選。"
          ],
          "records": [
            "觸規標過與不過兩種邊緣，翁繩能獨立核裂深。",
            "測深不要求裸手摸裂。"
          ]
        }
      }
    ]
  },
  "chain.v09.s02": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "湯童葉杯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.s02.deep-daily-object",
        "title": "杯蓋氣孔",
        "text": "帶蓋杯氣孔太大，晃動便濺湯。\n冷水搖樣留溼點，換小孔後無外濺。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "杯蓋氣孔",
        "lines": [
          "帶蓋杯氣孔太大，晃動便濺湯。",
          "冷水搖樣留溼點，換小孔後無外濺。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.s02.deep-daily-object",
        "emphasis": [
          "帶蓋杯氣孔太大，晃動便濺"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽湯童葉杯回應處理結果",
        "lines": [
          "葉杯先把湯降到能入口的溫度。",
          "他給候者選擇桌喝或拿杯，不催他們邊走邊飲。"
        ],
        "decisionNode": "chain.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "熱湯桌移開候舟隊線，坐者能慢慢喝。",
            "坐喝位置不擋候舟線。"
          ],
          "records": [
            "帶蓋杯換小孔並標溫，拿杯者不因趕班燙手。",
            "杯溫不因趕班略過。"
          ]
        }
      }
    ]
  },
  "chain.v09.s03": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "替班人梁交",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.s03.deep-daily-object",
        "title": "資格背戳",
        "text": "資格頁背戳未乾，正面日期卻已到前班。\n背戳標的是送達不是取得，不能據此說徒弟才學會。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "資格背戳",
        "lines": [
          "資格頁背戳未乾，正面日期卻已到前班。",
          "背戳標的是送達不是取得，不能據此說徒弟才學會。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.s03.deep-daily-object",
        "emphasis": [
          "資格頁背戳未乾，正面日期"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽替班人梁交回應處理結果",
        "lines": [
          "梁交願接班也想知道實際職責。",
          "他請盛扣先交正在查的裂件，不只交資格紙。"
        ],
        "decisionNode": "chain.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "資格補送同時交未結清單，盛扣能安心去家宴。",
            "盛扣能按時去家宴。"
          ],
          "records": [
            "共同交班先查一件實索，梁交隨後獨立複核。",
            "梁交獨立接下下一班。"
          ]
        }
      }
    ]
  },
  "chain.v09.s04": {
    "rooms": [
      "九霄停渡臺",
      "磨損檢查室",
      "備舟泊位"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聽鈴人聞靜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v09.s04.deep-daily-object",
        "title": "鈴壁雙痕",
        "text": "連續響的鈴壁有重疊錘痕，短停頓無法辨。\n移錘回彈距後分段聲清楚，仍需別的可見訊號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v09.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鈴壁雙痕",
        "lines": [
          "連續響的鈴壁有重疊錘痕，短停頓無法辨。",
          "移錘回彈距後分段聲清楚，仍需別的可見訊號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v09.s04.deep-daily-object",
        "emphasis": [
          "連續響的鈴壁有重疊錘痕，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽聽鈴人聞靜回應處理結果",
        "lines": [
          "聞靜請蘇禾在候亭試聽。",
          "她不把近鈴聽清算遠處也聽清。"
        ],
        "decisionNode": "chain.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "分段鈴按候亭實聽調整，停渡告示同步更新。",
            "候亭遠處也試聽清楚。"
          ],
          "records": [
            "文字手勢放到視野中，聞靜教後班不用靠猜鈴。",
            "聾工不用靠猜鈴才能停渡。"
          ]
        }
      }
    ]
  },
  "chain.v10.m01": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "銷匠衡銷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.m01.deep-test-exhibit",
        "title": "活動銷鹽晶",
        "text": "銷槽積鹽而銷身未彎，洗淨空載即滑出。\n舊焊環洗後仍固定，二者不能混為同種鎖死。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問銷匠衡銷",
        "lines": [
          "衡銷見活動銷卡住，擔心新式還不如舊死扣。",
          "他願用清水洗棄樣，辨是設計還是鹽泥。"
        ]
      },
      {
        "id": "chain.v10.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "活動銷鹽晶",
        "lines": [
          "銷槽積鹽而銷身未彎，洗淨空載即滑出。",
          "舊焊環洗後仍固定，二者不能混為同種鎖死。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.m01.deep-test-exhibit",
        "emphasis": [
          "銷槽積鹽而銷身未彎，洗淨"
        ]
      },
      {
        "id": "chain.v10.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "活動銷需清鹽維護，焊死環則需結構改動。",
          "不脫不一定同源，要先辨故障條件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "活動銷需清鹽維護，焊死環則需結構改動。"
          },
          {
            "id": "untested",
            "label": "所有卡扣都靠洗鹽便可解除"
          }
        ],
        "hint": "比洗淨後的活動銷和焊環。",
        "requiresEvidence": [
          "chain.v10.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽銷匠衡銷回應處理結果",
        "lines": [
          "衡銷留一支鹽堵樣銷。",
          "維護牌寫清清鹽頻率，退出仍可用備柄。"
        ],
        "decisionNode": "chain.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "割焊環後換可維護銷，鹽堵樣留作日常檢修示範。",
            "活動銷仍有清鹽責任。"
          ],
          "records": [
            "活動銷裝前試清鹽與備柄，不用新名掩蓋保養需要。",
            "備柄也列退出測試。"
          ]
        }
      }
    ]
  },
  "chain.v10.m02": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "艙抄人藍艙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.m02.deep-test-exhibit",
        "title": "人數字頁針線",
        "text": "主冊線灰舊，人數頁新線穿在舊孔旁。\n回票流水號在主冊已結，附頁沒有本人核印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "人數字頁針線",
        "lines": [
          "主冊線灰舊，人數頁新線穿在舊孔旁。",
          "回票流水號在主冊已結，附頁沒有本人核印。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.m02.deep-test-exhibit",
        "emphasis": [
          "主冊線灰舊，人數頁新線穿"
        ]
      },
      {
        "id": "chain.v10.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問艙抄人藍艙",
        "lines": [
          "藍艙抄貨數時沒見人數字頁，後來訂線多了兩股。",
          "她願拆開自己的簿，看看附頁何時加入。"
        ]
      },
      {
        "id": "chain.v10.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "抵押人數頁在結票後外加，不能繫結回票。",
          "原貨務與人身附頁要分開處理。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "抵押人數頁在結票後外加，不能繫結回票。"
          },
          {
            "id": "untested",
            "label": "附頁訂進冊子就自動成為回票條件"
          }
        ],
        "hint": "比兩股線灰層與回票結算號。",
        "requiresEvidence": [
          "chain.v10.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽艙抄人藍艙回應處理結果",
        "lines": [
          "藍艙把拆線封存。",
          "以後新增條件另頁確認，不能借訂本隱藏。"
        ],
        "decisionNode": "chain.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "回票返還用原流水號，人數字頁封袋待查。",
            "抵押附頁不得再流轉。"
          ],
          "records": [
            "人數附頁退出有效冊，藍艙通知每個受影響的船班。",
            "原貨務帳仍照實儲存。"
          ]
        }
      }
    ]
  },
  "chain.v10.m03": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "浮岸工陸浮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.m03.deep-test-exhibit",
        "title": "岸鉤應力痕",
        "text": "岸鉤壓痕兩向交錯，外絞盤索卻只向內拉。\n斷開空樣外索，浮岸可隨兩向浪微移。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問浮岸工陸浮",
        "lines": [
          "陸浮知道浪向會變，不肯憑一瞬平靜說能上岸。",
          "他留前潮木標，想比今天鉤點受力方向。"
        ]
      },
      {
        "id": "chain.v10.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "岸鉤應力痕",
        "lines": [
          "岸鉤壓痕兩向交錯，外絞盤索卻只向內拉。",
          "斷開空樣外索，浮岸可隨兩向浪微移。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.m03.deep-test-exhibit",
        "emphasis": [
          "岸鉤壓痕兩向交錯，外絞盤"
        ]
      },
      {
        "id": "chain.v10.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "外拉限制浮岸隨浪緩衝，擴大離船風險。",
          "接應要恢復活動範圍再認舷門可用。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "外拉限制浮岸隨浪緩衝，擴大離船風險。"
          },
          {
            "id": "untested",
            "label": "海平一刻就說明舷門長期安全"
          }
        ],
        "hint": "比雙向鉤痕與外索單向拉痕。",
        "requiresEvidence": [
          "chain.v10.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽浮岸工陸浮回應處理結果",
        "lines": [
          "陸浮在岸邊標出活動餘量。",
          "每次潮變先查間隙，不給永遠安全的牌。"
        ],
        "decisionNode": "chain.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "護舷門時他先穩活動岸，旅人不用跳過拉緊的縫。",
            "乘客不跳過拉緊的縫。"
          ],
          "records": [
            "截絞盤後複測活動餘量，殘索不拖進接應線。",
            "潮變時重新量岸隙。"
          ]
        }
      }
    ]
  },
  "chain.v10.m04": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "補銷人伍孔",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.m04.deep-test-exhibit",
        "title": "銷袋孔尺",
        "text": "短銷只穿一側耳，滿深尺露出另一側空孔。\n原袋內長銷有雙耳磨痕，才可承擔活動環。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "銷袋孔尺",
        "lines": [
          "短銷只穿一側耳，滿深尺露出另一側空孔。",
          "原袋內長銷有雙耳磨痕，才可承擔活動環。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.m04.deep-test-exhibit",
        "emphasis": [
          "短銷只穿一側耳，滿深尺露"
        ]
      },
      {
        "id": "chain.v10.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問補銷人伍孔",
        "lines": [
          "伍孔少一袋銷，現有銷又比槽短。",
          "他怕急補讓人拿錯，請你先用木尺比孔深。"
        ]
      },
      {
        "id": "chain.v10.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "補銷須核雙耳貫穿，不能只計銷數。",
          "追回袋也要辨尺寸，不把任一鐵銷當可用件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "補銷須核雙耳貫穿，不能只計銷數。"
          },
          {
            "id": "untested",
            "label": "銷能插入一側就算完整修好"
          }
        ],
        "hint": "比短銷伸出長度與雙耳孔深。",
        "requiresEvidence": [
          "chain.v10.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽補銷人伍孔回應處理結果",
        "lines": [
          "伍孔把孔尺綁在修架邊。",
          "補件入庫先過尺，不在海浪中臨時試錯。"
        ],
        "decisionNode": "chain.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "補銷工獲護先按孔尺挑長銷，剩件另類入庫。",
            "短件不混作可用長銷。"
          ],
          "records": [
            "銷袋儲存尺寸記錄，奪回後長短逐支核定。",
            "雙耳厚度寫進封袋單。"
          ]
        }
      }
    ]
  },
  "chain.v10.m05": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "改航人莫灣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.m05.deep-test-exhibit",
        "title": "浮岸繩距圖",
        "text": "漂尺當天刻線比舊圖長兩格，接應繩僅餘半格。\n空繩試拉到新點即繃直，沒有緩衝餘量。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問改航人莫灣",
        "lines": [
          "莫灣在圖上量得很近，實走岸邊繩卻不夠長。",
          "他交出自己尺子，承認圖忽略潮後漂距。"
        ]
      },
      {
        "id": "chain.v10.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "浮岸繩距圖",
        "lines": [
          "漂尺當天刻線比舊圖長兩格，接應繩僅餘半格。",
          "空繩試拉到新點即繃直，沒有緩衝餘量。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.m05.deep-test-exhibit",
        "emphasis": [
          "漂尺當天刻線比舊圖長兩格"
        ]
      },
      {
        "id": "chain.v10.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "可達岸點須按當前漂距與繩餘量核定。",
          "改航不能只比較舊圖最近岸。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "可達岸點須按當前漂距與繩餘量核定。"
          },
          {
            "id": "untested",
            "label": "圖上最近的岸必然是最好出口"
          }
        ],
        "hint": "把漂尺新刻線對接應繩剩餘長度。",
        "requiresEvidence": [
          "chain.v10.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽改航人莫灣回應處理結果",
        "lines": [
          "莫灣給各岸加實測時刻。",
          "他不把改航寫成旅人怕浪的性格。"
        ],
        "decisionNode": "chain.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "多岸接應先選餘量足的點，另岸待換長繩。",
            "待換長繩岸點明列限制。"
          ],
          "records": [
            "乘客看到各岸條件，莫灣按其選項核可達性再安排。",
            "莫灣不替乘客決定去留。"
          ]
        }
      }
    ]
  },
  "chain.v10.s01": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "貨工馬箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.s01.deep-daily-object",
        "title": "箱內溼重",
        "text": "箱紙按乾貨重，底層吸水已漲。\n提取一小包復秤，實際重比紙上多。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "箱內溼重",
        "lines": [
          "箱紙按乾貨重，底層吸水已漲。",
          "提取一小包復秤，實際重比紙上多。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.s01.deep-daily-object",
        "emphasis": [
          "箱紙按乾貨重，底層吸水已"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽貨工馬箱回應處理結果",
        "lines": [
          "馬箱先問塗帆能承哪種拆法。",
          "他不拿整箱貴重逼船主超載。"
        ],
        "decisionNode": "chain.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "拆箱分運先晾溼貨重秤，塗帆每趟載數可查。",
            "每趟載數按濕重核。"
          ],
          "records": [
            "整箱退回寫實溼重，貨主不能說是船主臨時反悔。",
            "退貨不稱船主毀約。"
          ]
        }
      }
    ]
  },
  "chain.v10.s02": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "椅繩人白編",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.s02.deep-daily-object",
        "title": "橫杆舊裂",
        "text": "橫杆裂藏在編繩下，外層椅繩仍穩。\n鬆開一圈見裂尖，修坡道無法修這根橫杆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "橫杆舊裂",
        "lines": [
          "橫杆裂藏在編繩下，外層椅繩仍穩。",
          "鬆開一圈見裂尖，修坡道無法修這根橫杆。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.s02.deep-daily-object",
        "emphasis": [
          "橫杆裂藏在編繩下，外層椅"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽椅繩人白編回應處理結果",
        "lines": [
          "白編讓老人先換到穩凳。",
          "她要同時聽腳下路與坐下後支撐的問題。"
        ],
        "decisionNode": "chain.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "坡道修平仍封舊橫杆，老人另有穩凳可用。",
            "舊杆另留查不繼續坐。"
          ],
          "records": [
            "新橫杆裝好空載試壓，編繩回包前留核驗照。",
            "椅空載透過後再請人試。"
          ]
        }
      }
    ]
  },
  "chain.v10.s03": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "養草人苗舟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.s03.deep-daily-object",
        "title": "草箱通孔",
        "text": "箱通孔被泊票貼住，土面結一層溼苔。\n揭票後水能排出，草根未腐可暫留。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "草箱通孔",
        "lines": [
          "箱通孔被泊票貼住，土面結一層溼苔。",
          "揭票後水能排出，草根未腐可暫留。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.s03.deep-daily-object",
        "emphasis": [
          "箱通孔被泊票貼住，土面結"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽養草人苗舟回應處理結果",
        "lines": [
          "苗舟問河滿願意放哪一側。",
          "她不把船尾綠意登記成必須維持的示範景。"
        ],
        "decisionNode": "chain.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "草箱保留並露通孔，泊票移到不會擋水的木板。",
            "泊票與通孔不再互擋。"
          ],
          "records": [
            "透氣艙先試光照，河滿決定哪幾盆移進去。",
            "草箱位置仍由河滿選。"
          ]
        }
      }
    ]
  },
  "chain.v10.s04": {
    "rooms": [
      "界海活動纜港",
      "船上解索艙",
      "浮岸接應臺"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "回執匠寧紙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v10.s04.deep-daily-object",
        "title": "防水膜錯口",
        "text": "新膜錯口遮住時刻一位，紙內字仍清。\n透光比副聯可讀真時刻，不能憑膜上影子猜。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v10.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "防水膜錯口",
        "lines": [
          "新膜錯口遮住時刻一位，紙內字仍清。",
          "透光比副聯可讀真時刻，不能憑膜上影子猜。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v10.s04.deep-daily-object",
        "emphasis": [
          "新膜錯口遮住時刻一位，紙"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽回執匠寧紙回應處理結果",
        "lines": [
          "寧紙拆下一片壞膜給程燈看。",
          "她承認工序錯，不要求候者重新證明到岸。"
        ],
        "decisionNode": "chain.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "交叉核執寫明膜錯口，真到岸時刻仍按原聯。",
            "真到岸時刻不改猜數。"
          ],
          "records": [
            "補新執保留舊膜樣，程燈不再把紙損當旅人失信。",
            "同號新執不另收渡費。"
          ]
        }
      }
    ]
  },
  "chain.v11.m01": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "編扣人齊號",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.m01.deep-test-exhibit",
        "title": "扣號沖模",
        "text": "模紋同號但邊框不同，深框屬礦批淺框屬海批。\n同號磨損件只合深框，不能在另批賬裡銷掉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問編扣人齊號",
        "lines": [
          "齊號從礦村來，舊沖模從不帶批字。",
          "他攤兩枚同號模，鐵料色卻一深一淺。"
        ]
      },
      {
        "id": "chain.v11.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "扣號沖模",
        "lines": [
          "模紋同號但邊框不同，深框屬礦批淺框屬海批。",
          "同號磨損件只合深框，不能在另批賬裡銷掉。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.m01.deep-test-exhibit",
        "emphasis": [
          "模紋同號但邊框不同，深框"
        ]
      },
      {
        "id": "chain.v11.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "批次邊框能恢復重複號的來源索引。",
          "統一新號前須保留舊號對應，免得維修史斷開。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "批次邊框能恢復重複號的來源索引。"
          },
          {
            "id": "untested",
            "label": "重複號就表示其中一件是假貨"
          }
        ],
        "hint": "比沖模邊框和實際磨損件的配合。",
        "requiresEvidence": [
          "chain.v11.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽編扣人齊號回應處理結果",
        "lines": [
          "齊號留舊模不再繼續打新件。",
          "對應紙存兩地，各批都能找到自己的舊賬。"
        ],
        "decisionNode": "chain.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "新批字首附舊邊框對應，使用者不丟過往維修。",
            "兩地都保舊號對應。"
          ],
          "records": [
            "材質索引另保留邊框，不能僅憑鐵色推舊來源。",
            "鐵色不獨自決定來源。"
          ]
        }
      }
    ]
  },
  "chain.v11.m02": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "送訊人吳更",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.m02.deep-test-exhibit",
        "title": "信袋陰影",
        "text": "信袋晷影記在正午，潮鐘錶將該刻列半潮後。\n換同一基準仍差一刻，袋封有二次轉送印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "信袋陰影",
        "lines": [
          "信袋晷影記在正午，潮鐘錶將該刻列半潮後。",
          "換同一基準仍差一刻，袋封有二次轉送印。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.m02.deep-test-exhibit",
        "emphasis": [
          "信袋晷影記在正午，潮鐘錶"
        ]
      },
      {
        "id": "chain.v11.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送訊人吳更",
        "lines": [
          "吳更按日晷寫時刻，另一岸用潮鍾。",
          "他承認半日差有些來自計時法，願拿當天對照表。"
        ]
      },
      {
        "id": "chain.v11.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "時刻差包含基準差與真實轉送延誤。",
          "換算不能把剩餘延誤一起抹掉。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "時刻差包含基準差與真實轉送延誤。"
          },
          {
            "id": "untested",
            "label": "統一鍾法就能消掉全部晚信問題"
          }
        ],
        "hint": "先換算晷影，再查二次轉送印間隔。",
        "requiresEvidence": [
          "chain.v11.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽送訊人吳更回應處理結果",
        "lines": [
          "吳更把兩種時刻並列。",
          "他不倒改舊送達戳來讓路線顯得快。"
        ],
        "decisionNode": "chain.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "雙向回執寫換算表與實延誤，未到信可追具體站。",
            "剩餘延誤仍追轉送站。"
          ],
          "records": [
            "現場聯絡位用共同刻尺，舊晷時刻仍供查原程。",
            "舊晷值仍可查原程。"
          ]
        }
      }
    ]
  },
  "chain.v11.m03": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "樣扣工何樣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.m03.deep-test-exhibit",
        "title": "樣扣禁載片",
        "text": "樣扣耳環只有半厚，內貼禁載小片。\n實扣雙耳厚度足，測試尺無法套進樣扣框。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問樣扣工何樣",
        "lines": [
          "何樣造的是示教空扣，想不到各岸搶著安裝。",
          "他拿薄片說明樣扣不能承船，願交一件實扣比較。"
        ]
      },
      {
        "id": "chain.v11.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "樣扣禁載片",
        "lines": [
          "樣扣耳環只有半厚，內貼禁載小片。",
          "實扣雙耳厚度足，測試尺無法套進樣扣框。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.m03.deep-test-exhibit",
        "emphasis": [
          "樣扣耳環只有半厚，內貼禁"
        ]
      },
      {
        "id": "chain.v11.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "唯一樣扣只適合檢修演示，不是各岸可用供貨。",
          "共同維修需各岸核實真承重件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "唯一樣扣只適合檢修演示，不是各岸可用供貨。"
          },
          {
            "id": "untested",
            "label": "搶到唯一樣扣就能立刻恢復各岸載渡"
          }
        ],
        "hint": "量耳環厚度，檢視框內禁載片。",
        "requiresEvidence": [
          "chain.v11.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽樣扣工何樣回應處理結果",
        "lines": [
          "何樣將禁載片移到外側。",
          "示教件仍可借，必須和實扣分箱。"
        ],
        "decisionNode": "chain.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "維修工先獲護，何樣按實扣規格重列缺件。",
            "各岸缺件按真規格補。"
          ],
          "records": [
            "樣扣奪回後封作教材，各岸不再搶裝薄耳件。",
            "薄耳樣不準拿去載人。"
          ]
        }
      }
    ]
  },
  "chain.v11.m04": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "救舟人秦返",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.m04.deep-test-exhibit",
        "title": "救舟短索",
        "text": "短索接頭添了私綁長股，舷邊留勒緊白痕。\n解開空位長股，救舟恢復各自掉頭空間。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "救舟短索",
        "lines": [
          "短索接頭添了私綁長股，舷邊留勒緊白痕。",
          "解開空位長股，救舟恢復各自掉頭空間。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.m04.deep-test-exhibit",
        "emphasis": [
          "短索接頭添了私綁長股，舷"
        ]
      },
      {
        "id": "chain.v11.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問救舟人秦返",
        "lines": [
          "秦返救舟用短索，封鎖線卻把每艘首尾串緊。",
          "他說回函有同意互援，沒有同意變成攔路欄。"
        ]
      },
      {
        "id": "chain.v11.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "救舟被串接後失去獨立返航能力。",
          "互援回函不能被解作同意封鎖。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "救舟被串接後失去獨立返航能力。"
          },
          {
            "id": "untested",
            "label": "有互援回函就可把舟永久串成牆"
          }
        ],
        "hint": "比原短索與新增長股的掉頭範圍。",
        "requiresEvidence": [
          "chain.v11.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽救舟人秦返回應處理結果",
        "lines": [
          "秦返把每舟短索歸原位。",
          "共同值守不等於所有船只能同進同退。"
        ],
        "decisionNode": "chain.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "四岸回函守住並附短索圖，私接用途另行調查。",
            "互援不等於封岸授權。"
          ],
          "records": [
            "解鎖後各舟空載掉頭試走，秦返先核返航再接客。",
            "每舟仍能獨立返航。"
          ]
        }
      }
    ]
  },
  "chain.v11.m05": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "跨岸工林接",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.m05.deep-test-exhibit",
        "title": "交接孔卡",
        "text": "礦孔卡寬於星渡細扣，舊統一規只能測礦件。\n換細規後發現星扣一處磨薄，原規碰不到。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問跨岸工林接",
        "lines": [
          "林接每岸只收簽名，漏了工具適配。",
          "他帶不同寬度孔卡，說一位師傅到另一岸會無工具可用。"
        ]
      },
      {
        "id": "chain.v11.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "交接孔卡",
        "lines": [
          "礦孔卡寬於星渡細扣，舊統一規只能測礦件。",
          "換細規後發現星扣一處磨薄，原規碰不到。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.m05.deep-test-exhibit",
        "emphasis": [
          "礦孔卡寬於星渡細扣，舊統"
        ]
      },
      {
        "id": "chain.v11.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "互援要交接本地規格與可用量具。",
          "具名不代表用同一把尺就能查全岸件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "互援要交接本地規格與可用量具。"
          },
          {
            "id": "untested",
            "label": "各岸都簽名便可只留一把統一尺"
          }
        ],
        "hint": "把統一規套進細扣孔看是否接觸測點。",
        "requiresEvidence": [
          "chain.v11.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽跨岸工林接回應處理結果",
        "lines": [
          "林接列本地工具盒。",
          "求援時先報扣規格，不再只說來一個高手。"
        ],
        "decisionNode": "chain.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "各岸交接附孔卡，下一班知道該用哪把規。",
            "後班知道該用哪把規。"
          ],
          "records": [
            "互援組帶雙規，現場記錄無法測的部分再補工具。",
            "無法測項先明列待補。"
          ]
        }
      }
    ]
  },
  "chain.v11.s01": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "引路人山步",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.s01.deep-daily-object",
        "title": "聯程圖舊門",
        "text": "小圖指向已封的舊門，路邊新門有寬坡。\n按礦工推車寬度量，新門可走舊門不可走。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "聯程圖舊門",
        "lines": [
          "小圖指向已封的舊門，路邊新門有寬坡。",
          "按礦工推車寬度量，新門可走舊門不可走。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.s01.deep-daily-object",
        "emphasis": [
          "小圖指向已封的舊門，路邊"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽引路人山步回應處理結果",
        "lines": [
          "山步請來客用自己的步速。",
          "他不拿初來走慢評成不會渡。"
        ],
        "decisionNode": "chain.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "行程圖換新門與坡寬，礦工可獨立走下一趟。",
            "來客下次可獨立找門。"
          ],
          "records": [
            "先引路走新門，山步把實走差異交回製圖者。",
            "實走差異回交制圖處。"
          ]
        }
      }
    ]
  },
  "chain.v11.s02": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "海尺人杭尺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.s02.deep-daily-object",
        "title": "尺頭浮鹽",
        "text": "海尺頭浮鹽增厚，礦尺刻度仍細平。\n洗掉鹽再貼同片量件，兩尺讀數才一致。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "尺頭浮鹽",
        "lines": [
          "海尺頭浮鹽增厚，礦尺刻度仍細平。",
          "洗掉鹽再貼同片量件，兩尺讀數才一致。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.s02.deep-daily-object",
        "emphasis": [
          "海尺頭浮鹽增厚，礦尺刻度"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽海尺人杭尺回應處理結果",
        "lines": [
          "杭尺不讓借尺人自賠誤讀。",
          "他說送出之前沒寫保養條件，是自己該補。"
        ],
        "decisionNode": "chain.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "條件標籤寫清除鹽步驟，借尺人先校後測。",
            "借尺條件不再靠猜。"
          ],
          "records": [
            "雙尺並測先清鹽，杭尺保留未洗讀數供解釋。",
            "清鹽前後數分開儲存。"
          ]
        }
      }
    ]
  },
  "chain.v11.s03": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "課工梅扣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.s03.deep-daily-object",
        "title": "練習扣彈簧",
        "text": "練習扣彈簧較輕，真扣戴手套需更大力。\n並排試拉，能學會動作不代表已試過實際力。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "練習扣彈簧",
        "lines": [
          "練習扣彈簧較輕，真扣戴手套需更大力。",
          "並排試拉，能學會動作不代表已試過實際力。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.s03.deep-daily-object",
        "emphasis": [
          "練習扣彈簧較輕，真扣戴手"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽課工梅扣回應處理結果",
        "lines": [
          "梅扣讓蘇禾先問學員平日用哪種扣。",
          "她不拿唯一成功動作判所有人合格。"
        ],
        "decisionNode": "chain.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "多種解釦都附真力條件，輕彈簧樣標示教用。",
            "示教輕扣標真力限制。"
          ],
          "records": [
            "跨岸實作每人選日用扣，真拉力與動作分別記錄。",
            "學員可選本地日用扣。"
          ]
        }
      }
    ]
  },
  "chain.v11.s04": {
    "rooms": [
      "跨岸聯絡所",
      "四區工料站",
      "聯渡接應港"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "旗字人高筆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v11.s04.deep-daily-object",
        "title": "旗邊空白",
        "text": "英雄旗邊空白恰能補三位工名，舊稿只留主角。\n對照交接牆，三個名字都有實際維修項。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v11.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "旗邊空白",
        "lines": [
          "英雄旗邊空白恰能補三位工名，舊稿只留主角。",
          "對照交接牆，三個名字都有實際維修項。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v11.s04.deep-daily-object",
        "emphasis": [
          "英雄旗邊空白恰能補三位工"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽旗字人高筆回應處理結果",
        "lines": [
          "高筆請河滿先看自己的工作也在不在。",
          "他不為補名又抹掉船工的真實一份。"
        ],
        "decisionNode": "chain.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "旗改具名工作次序，高筆不按名望縮小工人字。",
            "旗字不按名望分大小。"
          ],
          "records": [
            "撤旗後牆留各項接手人，河滿可把一班安心交出。",
            "河滿能放心交出下一班。"
          ]
        }
      }
    ]
  },
  "chain.v12.m01": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "驗扣人唐驗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.m01.deep-test-exhibit",
        "title": "試架偏槽",
        "text": "試架左槽墊片較厚，兩批扣都偏向右邊。\n取下墊片空架回正，實扣仍需再做拉力測。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問驗扣人唐驗",
        "lines": [
          "唐驗說未籤扣放入新架總歪，不願先蓋透過。",
          "他拿上一批合格扣試，仍壓同一個邊。"
        ]
      },
      {
        "id": "chain.v12.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "試架偏槽",
        "lines": [
          "試架左槽墊片較厚，兩批扣都偏向右邊。",
          "取下墊片空架回正，實扣仍需再做拉力測。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.m01.deep-test-exhibit",
        "emphasis": [
          "試架左槽墊片較厚，兩批扣"
        ]
      },
      {
        "id": "chain.v12.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "先校試架才能判斷未籤扣是否合格。",
          "糾正架偏不是扣件已經驗收的證據。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "先校試架才能判斷未籤扣是否合格。"
          },
          {
            "id": "untested",
            "label": "試架校正後所有未籤扣自動合格"
          }
        ],
        "hint": "比較兩批同偏，並在取墊後重做載測。",
        "requiresEvidence": [
          "chain.v12.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽驗扣人唐驗回應處理結果",
        "lines": [
          "唐驗把墊片封在檢具盒。",
          "新約的第一張籤不為趕開渡省略檢具校準。"
        ],
        "decisionNode": "chain.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "拉力實測先校架，唐驗留原偏讀數與新讀數。",
            "原偏讀數仍留可查。"
          ],
          "records": [
            "條件限用註明檢具校準與尚待測試，不蓋全面合格。",
            "限用簽不冒充全面合格。"
          ]
        }
      }
    ]
  },
  "chain.v12.m02": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "陪解人沈幫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.m02.deep-test-exhibit",
        "title": "求助柄盲角",
        "text": "末位紙眼樣被椅背截住，低延長柄露出扶手。\n延長柄拉力與原柄相同，仍接獨立求助鈴。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "求助柄盲角",
        "lines": [
          "末位紙眼樣被椅背截住，低延長柄露出扶手。",
          "延長柄拉力與原柄相同，仍接獨立求助鈴。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.m02.deep-test-exhibit",
        "emphasis": [
          "末位紙眼樣被椅背截住，低"
        ]
      },
      {
        "id": "chain.v12.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問陪解人沈幫",
        "lines": [
          "沈幫站旅人旁邊能見柄，坐在末位就被椅背擋住。",
          "他願換到每個座位逐一看，不勸旅人先學技術。"
        ]
      },
      {
        "id": "chain.v12.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "求助必須從每個實際座位可見可達。",
          "自願不學不該轉成無求助出口。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "求助必須從每個實際座位可見可達。"
          },
          {
            "id": "untested",
            "label": "只在入口看得到求助柄就夠"
          }
        ],
        "hint": "按末位眼高紙樣比原柄與延長柄。",
        "requiresEvidence": [
          "chain.v12.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽陪解人沈幫回應處理結果",
        "lines": [
          "沈幫保留逐座核驗紙。",
          "陪解值守換人也照紙複查，不靠熟客口信。"
        ],
        "decisionNode": "chain.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "自願陪解先介紹求助柄，旅人可隨時呼叫。",
            "陪解不搶旅人操作。"
          ],
          "records": [
            "可見柄加低延長位，沈幫把鈴響應與拉力一起驗。",
            "末位也能獨立拉求助鈴。"
          ]
        }
      }
    ]
  },
  "chain.v12.m03": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "小坊工侯環",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.m03.deep-test-exhibit",
        "title": "暗槽量片",
        "text": "標準環量片可穿，加鎖環在內側多了一圈齒。\n外徑一樣而內徑縮窄，包裝照看不出差別。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問小坊工侯環",
        "lines": [
          "侯環做承重環，不知另一工位加鎖。",
          "他願停下自己的車床，給你看未出坊的標準環。"
        ]
      },
      {
        "id": "chain.v12.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "暗槽量片",
        "lines": [
          "標準環量片可穿，加鎖環在內側多了一圈齒。",
          "外徑一樣而內徑縮窄，包裝照看不出差別。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.m03.deep-test-exhibit",
        "emphasis": [
          "標準環量片可穿，加鎖環在"
        ]
      },
      {
        "id": "chain.v12.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "內徑檢驗能區分偷偷加鎖的交付件。",
          "僅看外觀合格印不足以驗收新索。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "內徑檢驗能區分偷偷加鎖的交付件。"
          },
          {
            "id": "untested",
            "label": "外徑與標準相同就沒有加鎖"
          }
        ],
        "hint": "用同片量內徑，再數內側新增齒。",
        "requiresEvidence": [
          "chain.v12.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽小坊工侯環回應處理結果",
        "lines": [
          "侯環把內徑量片擺在出貨處。",
          "他不憑新約招牌替全坊擔保，也不讓暗槽件繼續混裝。"
        ],
        "decisionNode": "chain.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "買家退出帶未鎖標準樣，退貨可當場比較內徑。",
            "退貨不必聽信外觀印。"
          ],
          "records": [
            "加鎖工位拆除封存，侯環對剩餘環逐件過量片。",
            "剩餘環逐件過內量片。"
          ]
        }
      }
    ]
  },
  "chain.v12.m04": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "拓碑人顧拓",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.m04.deep-test-exhibit",
        "title": "碑邊新釘",
        "text": "附木新釘淺入舊石縫，背紙留短期停渡字。\n表面永封兩字壓在後來貼條，墨層清楚分開。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "碑邊新釘",
        "lines": [
          "附木新釘淺入舊石縫，背紙留短期停渡字。",
          "表面永封兩字壓在後來貼條，墨層清楚分開。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.m04.deep-test-exhibit",
        "emphasis": [
          "附木新釘淺入舊石縫，背紙"
        ]
      },
      {
        "id": "chain.v12.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拓碑人顧拓",
        "lines": [
          "顧拓拓過誓碑，原文沒有封岸字句。",
          "他指附木釘痕，願把舊拓卷展開給圍岸者看。"
        ]
      },
      {
        "id": "chain.v12.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "封岸主張借貼條擴大臨時停渡。",
          "舊碑與附木文字不能混作同一條誓約。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "封岸主張借貼條擴大臨時停渡。"
          },
          {
            "id": "untested",
            "label": "附木釘在碑邊就與原誓同樣有效"
          }
        ],
        "hint": "看背紙短期字與表面貼條墨層。",
        "requiresEvidence": [
          "chain.v12.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽拓碑人顧拓回應處理結果",
        "lines": [
          "顧拓在碑邊放兩種文字對照。",
          "他仍準人查拓，不替每個人解釋自己要去哪裡。"
        ],
        "decisionNode": "chain.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "原拓守住後附木也封存，臨時停渡理由另審。",
            "臨停理由另查不混誓文。"
          ],
          "records": [
            "現場解索繼續，顧拓把貼條取下免再誤導來客。",
            "旅人去向不由拓碑人代選。"
          ]
        }
      }
    ]
  },
  "chain.v12.m05": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "後班人餘班",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.m05.deep-test-exhibit",
        "title": "交班空載繩",
        "text": "空載繩的停止結做對，回程端卻少一支備銷。\n檢查箱裡有備銷，但標籤仍寫前任名字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問後班人餘班",
        "lines": [
          "餘班能換件卻沒接過旅人，擔心你走就出事。",
          "他請你只旁看一次，讓他自己說每步為何要做。"
        ]
      },
      {
        "id": "chain.v12.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "交班空載繩",
        "lines": [
          "空載繩的停止結做對，回程端卻少一支備銷。",
          "檢查箱裡有備銷，但標籤仍寫前任名字。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.m05.deep-test-exhibit",
        "emphasis": [
          "空載繩的停止結做對，回程"
        ]
      },
      {
        "id": "chain.v12.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "交班須讓後班認得共享備件與回程職責。",
          "會修扣還不等於整個渡務已能獨立接手。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "交班須讓後班認得共享備件與回程職責。"
          },
          {
            "id": "untested",
            "label": "後班會換扣就無需試回程交接"
          }
        ],
        "hint": "查空載繩兩端與備銷箱的標籤對應。",
        "requiresEvidence": [
          "chain.v12.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽後班人餘班回應處理結果",
        "lines": [
          "餘班換上值班用途標籤。",
          "他能請人互援，也能獨立簽下這次回程檢查。"
        ],
        "decisionNode": "chain.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "留任護索師改作輪值一員，餘班仍實際接手本班。",
            "餘班實接本班回程。"
          ],
          "records": [
            "你行旅前他完成空渡回程，備銷責任寫到當班而非前任。",
            "公備銷不只歸前任姓名。"
          ]
        }
      }
    ]
  },
  "chain.v12.s01": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "舊印人斐印",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.s01.deep-daily-object",
        "title": "印面裂蠟",
        "text": "舊印覆蠟裂開，凹槽仍能壓出役號。\n試印只用無名樣紙，結果說明未失去控制用途。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "印面裂蠟",
        "lines": [
          "舊印覆蠟裂開，凹槽仍能壓出役號。",
          "試印只用無名樣紙，結果說明未失去控制用途。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.s01.deep-daily-object",
        "emphasis": [
          "舊印覆蠟裂開，凹槽仍能壓"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽舊印人斐印回應處理結果",
        "lines": [
          "斐印問卓火保留的是哪段歷史。",
          "她不把複製舊印等同複製役號給別人。"
        ],
        "decisionNode": "chain.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "舊印封存連蠟樣留查，卓火不用擔心被誤拿蓋新單。",
            "新單不能再用舊役號。"
          ],
          "records": [
            "授權複製只取外形不復制役號槽，原印仍封袋。",
            "原印仍只供授權查證。"
          ]
        }
      }
    ]
  },
  "chain.v12.s02": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "圖匠陸線",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.s02.deep-daily-object",
        "title": "摺頁藏字",
        "text": "摺頁把適用條件折在背面，正面像無條件通用。\n攤成全頁看，蘇禾原稿並沒有刪條件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "摺頁藏字",
        "lines": [
          "摺頁把適用條件折在背面，正面像無條件通用。",
          "攤成全頁看，蘇禾原稿並沒有刪條件。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.s02.deep-daily-object",
        "emphasis": [
          "摺頁把適用條件折在背面，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽圖匠陸線回應處理結果",
        "lines": [
          "陸線承認排版圖快忽略背面。",
          "她願將常見錯誤畫在讀者先看到的地方。"
        ],
        "decisionNode": "chain.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "條件圖改為正面同見，摺頁不再把限制藏起來。",
            "折頁正面也能讀限制。"
          ],
          "records": [
            "檢修故事附真實失效情境，陸線不把事故寫成英雄傳奇。",
            "故事不把事故美化成神蹟。"
          ]
        }
      }
    ]
  },
  "chain.v12.s03": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "紅牌工寧牌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.s03.deep-daily-object",
        "title": "紅漆剝屑",
        "text": "舊紅牌脫漆屑粘手，底木仍可用。\n輕磨樣角不掉屑後，才可作徒弟的教材。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "紅漆剝屑",
        "lines": [
          "舊紅牌脫漆屑粘手，底木仍可用。",
          "輕磨樣角不掉屑後，才可作徒弟的教材。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.s03.deep-daily-object",
        "emphasis": [
          "舊紅牌脫漆屑粘手，底木仍"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽紅牌工寧牌回應處理結果",
        "lines": [
          "寧牌把紅牌所報的危險也抄下。",
          "她問盛扣希望留實物還是留在工作現場。"
        ],
        "decisionNode": "chain.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "磨平牌給徒弟連同危險判準，紀念不變成繼續發令。",
            "教材附實際危險判準。"
          ],
          "records": [
            "牌留檢修所配防屑框，寧牌給盛扣一張實物拓印。",
            "所內框不讓漆屑沾手。"
          ]
        }
      }
    ]
  },
  "chain.v12.s04": {
    "rooms": [
      "新約檢修所",
      "自由解索臺",
      "護界渡索兩岸"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "替船工傅舟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "chain.v12.s04.deep-daily-object",
        "title": "船槳高差",
        "text": "替班槳長合身，踏板卻沿河滿的腿長固定。\n空船試坐腳夠不到，移動踏板後才可穩撐。"
      }
    ],
    "beforeDecision": [
      {
        "id": "chain.v12.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "船槳高差",
        "lines": [
          "替班槳長合身，踏板卻沿河滿的腿長固定。",
          "空船試坐腳夠不到，移動踏板後才可穩撐。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "chain.v12.s04.deep-daily-object",
        "emphasis": [
          "替班槳長合身，踏板卻沿河"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "chain.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽替船工傅舟回應處理結果",
        "lines": [
          "傅舟願說自己不熟的步驟。",
          "他請河滿指一次就讓自己操作，不代替他撐完整班。"
        ],
        "decisionNode": "chain.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "替班時段公佈後先調踏板，傅舟按自身姿勢開舟。",
            "傅舟可說不熟的步驟。"
          ],
          "records": [
            "陪渡只旁看一程，河滿下船後傅舟再做獨立回程。",
            "獨立回程再留接手簽。"
          ]
        }
      }
    ]
  },
  "spirit.v02.m01": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "礦醫助鄭脈",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.m01.deep-test-exhibit",
        "title": "聽診器冷凝",
        "text": "器管留水珠，空管吹氣也發出雜音。\n晾乾後雜音消失，兩位工人仍須另作診察。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問礦醫助鄭脈",
        "lines": [
          "鄭脈說病字圈了整班，她只聽過兩個人的肺音。",
          "她把器管遞來，要求先核管裡是否積水。"
        ]
      },
      {
        "id": "spirit.v02.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "聽診器冷凝",
        "lines": [
          "器管留水珠，空管吹氣也發出雜音。",
          "晾乾後雜音消失，兩位工人仍須另作診察。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.m01.deep-test-exhibit",
        "emphasis": [
          "器管留水珠，空管吹氣也發"
        ]
      },
      {
        "id": "spirit.v02.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "原雜音可能混入器具冷凝聲。",
          "清管不能證明工人無病，更不能診斷未受檢整班。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "原雜音可能混入器具冷凝聲。"
          },
          {
            "id": "untested",
            "label": "冷凝消失就說明全班都沒有病"
          }
        ],
        "hint": "比較空管乾溼聲，不把器具試驗當人體診斷。",
        "requiresEvidence": [
          "spirit.v02.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽礦醫助鄭脈回應處理結果",
        "lines": [
          "鄭脈把器具維護另寫一欄。",
          "她願照實記自己只查過兩人。"
        ],
        "decisionNode": "spirit.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "病字撤去後她提供自願診察，整班無需先證明健康才改班。",
            "診察不成改班資格試。"
          ],
          "records": [
            "礦醫複核先清管，結論逐人私存不公開圈名。",
            "結論按必要用途私存。"
          ]
        }
      }
    ]
  },
  "spirit.v02.m02": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "風箱工岑風",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.m02.deep-test-exhibit",
        "title": "溼紙車軸",
        "text": "溼紙車軸黏邊，風停後仍慢慢倒旋。\n乾軸車在同處正轉，井內壓差尺也未反號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "溼紙車軸",
        "lines": [
          "溼紙車軸黏邊，風停後仍慢慢倒旋。",
          "乾軸車在同處正轉，井內壓差尺也未反號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.m02.deep-test-exhibit",
        "emphasis": [
          "溼紙車軸黏邊，風停後仍慢"
        ]
      },
      {
        "id": "spirit.v02.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問風箱工岑風",
        "lines": [
          "岑風發現紙車朝反向，卻聽風聲沒有轉。",
          "他拿乾軸紙車來，不想立即否定整條井道。"
        ]
      },
      {
        "id": "spirit.v02.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "紙車倒旋混入回彈，風向判斷需獨立測具。",
          "風管模型可錯，單一溼車也可能先失效。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "紙車倒旋混入回彈，風向判斷需獨立測具。"
          },
          {
            "id": "untested",
            "label": "一隻紙車倒旋就證明風管全部逆流"
          }
        ],
        "hint": "對照乾軸車與壓差尺，不只看溼車。",
        "requiresEvidence": [
          "spirit.v02.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽風箱工岑風回應處理結果",
        "lines": [
          "岑風把溼車封作故障樣。",
          "每段風測先驗軸自由轉動。"
        ],
        "decisionNode": "spirit.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "模型更新附獨立壓差資料，回彈不再算真實逆風。",
            "回彈不當真風數。"
          ],
          "records": [
            "逐段測風換乾軸具，岑風標仍缺讀數的位置。",
            "缺讀段仍留待測。"
          ]
        }
      }
    ]
  },
  "spirit.v02.m03": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "離班工葉喘",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.m03.deep-test-exhibit",
        "title": "圈簿炭轉印",
        "text": "圈簿字背有炭紙細點，點名籤背無點。\n擺炭紙試寫能複製簽名，圈名旁不是同次書寫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問離班工葉喘",
        "lines": [
          "葉喘從未寫夢紙，圈簿卻有他相似筆跡。",
          "他留下自己的點名籤，願比紙不願再答私人夢事。"
        ]
      },
      {
        "id": "spirit.v02.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "圈簿炭轉印",
        "lines": [
          "圈簿字背有炭紙細點，點名籤背無點。",
          "擺炭紙試寫能複製簽名，圈名旁不是同次書寫。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.m03.deep-test-exhibit",
        "emphasis": [
          "圈簿字背有炭紙細點，點名"
        ]
      },
      {
        "id": "spirit.v02.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "圈簿姓名可能從點名轉抄，不是授權病況資料。",
          "筆跡相似不能代表本人同意被圈。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "圈簿姓名可能從點名轉抄，不是授權病況資料。"
          },
          {
            "id": "untested",
            "label": "簽名長得像就表示本人同意圈名"
          }
        ],
        "hint": "看字背炭點，再核圈字與簽名墨層。",
        "requiresEvidence": [
          "spirit.v02.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽離班工葉喘回應處理結果",
        "lines": [
          "葉喘取回原點名副聯。",
          "他仍願收到風況公告，不願被描述為不配合。"
        ],
        "decisionNode": "spirit.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "離班獲護後點名籤歸本人，圈簿來源繼續核查。",
            "離班不附不配合評語。"
          ],
          "records": [
            "原簿取回連炭紙封存，不能刪掉圈字假裝從未做過。",
            "圈名來源留可追查。"
          ]
        }
      }
    ]
  },
  "spirit.v02.m04": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "井門工錢閥",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.m04.deep-test-exhibit",
        "title": "門後差壓片",
        "text": "旁孔薄片向外鼓，開一指縫後迅速回平。\n井內風尺卻持續低值，說明門差壓與深井弱風有別。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "門後差壓片",
        "lines": [
          "旁孔薄片向外鼓，開一指縫後迅速回平。",
          "井內風尺卻持續低值，說明門差壓與深井弱風有別。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.m04.deep-test-exhibit",
        "emphasis": [
          "旁孔薄片向外鼓，開一指縫"
        ]
      },
      {
        "id": "spirit.v02.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問井門工錢閥",
        "lines": [
          "錢閥關門怕粉塵擴散，不知道井門也是測風入口。",
          "他請你先試小旁孔，避免驟開吹亂整段粉。"
        ]
      },
      {
        "id": "spirit.v02.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "開門影響區域性差壓，不足以解釋深井所有弱風。",
          "保紙與入井都需按位置分段判斷。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "開門影響區域性差壓，不足以解釋深井所有弱風。"
          },
          {
            "id": "untested",
            "label": "門開啟後薄片平了表示全井風量正常"
          }
        ],
        "hint": "比門邊薄片與深井尺同時讀數。",
        "requiresEvidence": [
          "spirit.v02.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽井門工錢閥回應處理結果",
        "lines": [
          "錢閥在門外加差壓觀察口。",
          "後來值班者可先核，不用盲開或盲鎖。"
        ],
        "decisionNode": "spirit.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "測風紙保全註明門邊條件，低值段繼續複測。",
            "門邊值不代深井值。"
          ],
          "records": [
            "周苓入井先查旁孔，錢閥讓深段測具保持原位。",
            "觀察口保供後班查。"
          ]
        }
      }
    ]
  },
  "spirit.v02.m05": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "改班人莫晝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.m05.deep-test-exhibit",
        "title": "滑籤卡槽",
        "text": "擋片只留夜班一格，新籤進日格即彈出。\n拆下擋片，兩格都可停而原人數計數不變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問改班人莫晝",
        "lines": [
          "莫晝昨天想改班，籤移了又被舊擋片彈回。",
          "他說填新表沒用，入口的卡槽才讓選擇回去。"
        ]
      },
      {
        "id": "spirit.v02.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "滑籤卡槽",
        "lines": [
          "擋片只留夜班一格，新籤進日格即彈出。",
          "拆下擋片，兩格都可停而原人數計數不變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.m05.deep-test-exhibit",
        "emphasis": [
          "擋片只留夜班一格，新籤進"
        ]
      },
      {
        "id": "spirit.v02.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "改班要修實際登記入口，不只釋出允許改班的紙。",
          "環境公告無需保留卡槽裡的個人偏好史。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "改班要修實際登記入口，不只釋出允許改班的紙。"
          },
          {
            "id": "untested",
            "label": "告示允許改班就表示所有籤都能改"
          }
        ],
        "hint": "把一張新籤分別推入兩個班格。",
        "requiresEvidence": [
          "spirit.v02.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽改班人莫晝回應處理結果",
        "lines": [
          "莫晝拿自己的籤重試。",
          "他說可選便要現場真能留下，不必解釋改班的心情。"
        ],
        "decisionNode": "spirit.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "每日入口修擋片並給改簽回執，莫晝當天選日班。",
            "莫晝拿到現班回執。"
          ],
          "records": [
            "只留環境公告後個人舊籤歸還，卡槽轉為自願臨時安排。",
            "個人偏好不留公開名冊。"
          ]
        }
      }
    ]
  },
  "spirit.v02.s01": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "石課人趙紋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.s01.deep-daily-object",
        "title": "石子磁屑",
        "text": "石子黑點被小磁片吸走，內層仍是普通石。\n擦淨後紋路不再像星符，可見外沾鐵屑。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "石子磁屑",
        "lines": [
          "石子黑點被小磁片吸走，內層仍是普通石。",
          "擦淨後紋路不再像星符，可見外沾鐵屑。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.s01.deep-daily-object",
        "emphasis": [
          "石子黑點被小磁片吸走，內"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽石課人趙紋回應處理結果",
        "lines": [
          "趙紋請陶星孩子自己用磁片。",
          "她問的是材料變化，不問這代表哪種性格。"
        ],
        "decisionNode": "spirit.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "擦石後孩子留前後拓紋，趙紋不替變化命名吉凶。",
            "前後拓紋都歸孩子。"
          ],
          "records": [
            "材料課加磁屑比較，孩子可自己提出下一項試驗。",
            "石色不被當性格符號。"
          ]
        }
      }
    ]
  },
  "spirit.v02.s02": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "統計人袁記",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.s02.deep-daily-object",
        "title": "咳簿窄行",
        "text": "去名簿只留一名夜班女工，細節仍可猜到她。\n合併班時後才不再指向唯一工作者。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "咳簿窄行",
        "lines": [
          "去名簿只留一名夜班女工，細節仍可猜到她。",
          "合併班時後才不再指向唯一工作者。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.s02.deep-daily-object",
        "emphasis": [
          "去名簿只留一名夜班女工，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽統計人袁記回應處理結果",
        "lines": [
          "袁記請周苓先確認公開需要。",
          "她承認只抹姓名不一定足夠隱去身份。"
        ],
        "decisionNode": "spirit.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "姓名隱去同時減少唯一班別，咳聲用於總體觀察。",
            "唯一班別同步縮減。"
          ],
          "records": [
            "診療另櫃私存，統計頁不留下可辨人的時刻組合。",
            "統計不帶診療姓名。"
          ]
        }
      }
    ]
  },
  "spirit.v02.s03": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "礦課工杜晶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.s03.deep-daily-object",
        "title": "觀察頁預圈",
        "text": "觀察頁按石色預圈孩子名字，空白組在底頁。\n翻開空白頁才可自己寫實際發現。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "觀察頁預圈",
        "lines": [
          "觀察頁按石色預圈孩子名字，空白組在底頁。",
          "翻開空白頁才可自己寫實際發現。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.s03.deep-daily-object",
        "emphasis": [
          "觀察頁按石色預圈孩子名字"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽礦課工杜晶回應處理結果",
        "lines": [
          "杜晶把石樣隨機換位。",
          "她請柳稚看孩子怎麼觀察，不按舊名字分石。"
        ],
        "decisionNode": "spirit.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "自選分組拿空白頁，舊預圈頁標為作廢樣。",
            "觀察頁記自己所見。"
          ],
          "records": [
            "重寫觀察頁先記可見特徵，杜晶不再預填性格。",
            "分組不按預圈姓名。"
          ]
        }
      }
    ]
  },
  "spirit.v02.s04": {
    "rooms": [
      "礦村測記屋",
      "排班庫",
      "通風井臺"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "收紙人明收",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v02.s04.deep-daily-object",
        "title": "夢紙油印",
        "text": "夢紙角有藥包油印，收紙盒原用於醫囑。\n盒標改成排班但舊隔板仍寫私診。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v02.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "夢紙油印",
        "lines": [
          "夢紙角有藥包油印，收紙盒原用於醫囑。",
          "盒標改成排班但舊隔板仍寫私診。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v02.s04.deep-daily-object",
        "emphasis": [
          "夢紙角有藥包油印，收紙盒"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽收紙人明收回應處理結果",
        "lines": [
          "明收說自己照盒收紙沒問用途。",
          "她願開啟空盒展示流向，不讀方巖的夢。"
        ],
        "decisionNode": "spirit.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "夢紙要求撤後舊盒封起，醫囑轉回診室私交。",
            "夢紙不再送排班口。"
          ],
          "records": [
            "用途依據公開包含盒流向，方巖可見哪些要求缺授權。",
            "用途流向明列可查。"
          ]
        }
      }
    ]
  },
  "spirit.v03.m01": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "種圃人魏溫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.m01.deep-test-exhibit",
        "title": "土溫套層",
        "text": "淺土比深土暖，白藤根層正合淺計深度。\n夜裡深計變化小，淺計隨棚膜蓄熱。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問種圃人魏溫",
        "lines": [
          "魏溫溫計埋得深，花根卻在淺層。",
          "她留兩支同型計，請你同時插入而不拔花根。"
        ]
      },
      {
        "id": "spirit.v03.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "土溫套層",
        "lines": [
          "淺土比深土暖，白藤根層正合淺計深度。",
          "夜裡深計變化小，淺計隨棚膜蓄熱。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.m01.deep-test-exhibit",
        "emphasis": [
          "淺土比深土暖，白藤根層正"
        ]
      },
      {
        "id": "spirit.v03.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "早花可能受根層溫度影響，深土數不能代根層。",
          "還需留多日記錄才能認原因。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "早花可能受根層溫度影響，深土數不能代根層。"
          },
          {
            "id": "untested",
            "label": "深計正常所以早花只可能記錯日期"
          }
        ],
        "hint": "核根深與兩計層位，再比較棚膜內外。",
        "requiresEvidence": [
          "spirit.v03.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽種圃人魏溫回應處理結果",
        "lines": [
          "魏溫給兩計各掛深度片。",
          "她不讓早花被改晚來挽救舊模型。"
        ],
        "decisionNode": "spirit.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "重測加根層計，深土舊值仍保留作對照。",
            "深淺土值分別儲存。"
          ],
          "records": [
            "先公告已開花也寫尚未驗證原因，採集者能按現況行動。",
            "採者按真正開花時刻走。"
          ]
        }
      }
    ]
  },
  "spirit.v03.m02": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "林段工顧圃",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.m02.deep-test-exhibit",
        "title": "取樣籃泥",
        "text": "三籃泥都有黑細砂，乾坡樣是紅粗砂。\n原表寫全林卻無任何乾坡取樣籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "取樣籃泥",
        "lines": [
          "三籃泥都有黑細砂，乾坡樣是紅粗砂。",
          "原表寫全林卻無任何乾坡取樣籤。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.m02.deep-test-exhibit",
        "emphasis": [
          "三籃泥都有黑細砂，乾坡樣"
        ]
      },
      {
        "id": "spirit.v03.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問林段工顧圃",
        "lines": [
          "顧圃認得三株都來自同一溼溝。",
          "他把籃底泥給你，願再走乾坡而非擴大同溝數量。"
        ]
      },
      {
        "id": "spirit.v03.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "這次樣本未覆蓋不同土段。",
          "增加同溝株數仍不能支援全林花期。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "這次樣本未覆蓋不同土段。"
          },
          {
            "id": "untested",
            "label": "同一溝多采幾株即可代表全林"
          }
        ],
        "hint": "對比籃泥型別與取樣籤地點。",
        "requiresEvidence": [
          "spirit.v03.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽林段工顧圃回應處理結果",
        "lines": [
          "顧圃在籃柄掛土段牌。",
          "後來採者不會把同地點數量當覆蓋範圍。"
        ],
        "decisionNode": "spirit.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "分段補採用不同籃牌，舊溝樣不偽裝成新段樣。",
            "土段牌防止重複充數。"
          ],
          "records": [
            "擴大結論退回只寫溼溝，乾坡未知仍明確留空。",
            "乾坡未知不硬補花期。"
          ]
        }
      }
    ]
  },
  "spirit.v03.m03": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "移花人盛芽",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.m03.deep-test-exhibit",
        "title": "樣株朝向繩",
        "text": "朝向繩系在南枝，現盆南枝卻貼北牆。\n光尺示新位少光，土溼度與舊盆相近。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問移花人盛芽",
        "lines": [
          "盛芽記得植株朝南，護報人搬後葉背對日。",
          "她怕移保又改條件，先讓你看原盆繩標。"
        ]
      },
      {
        "id": "spirit.v03.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "樣株朝向繩",
        "lines": [
          "朝向繩系在南枝，現盆南枝卻貼北牆。",
          "光尺示新位少光，土溼度與舊盆相近。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.m03.deep-test-exhibit",
        "emphasis": [
          "朝向繩系在南枝，現盆南枝"
        ]
      },
      {
        "id": "spirit.v03.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "封圃後的樣株環境已經改變。",
          "新位置的花況不能直接當原預測正確或錯誤。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "封圃後的樣株環境已經改變。"
          },
          {
            "id": "untested",
            "label": "移到牆下花慢就證明原來不該早開"
          }
        ],
        "hint": "比較朝向繩及兩處光尺，記錄搬動時刻。",
        "requiresEvidence": [
          "spirit.v03.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽移花人盛芽回應處理結果",
        "lines": [
          "盛芽將朝向繩留在盆上。",
          "移保只為免受破壞，不把移後結果混作原位記錄。"
        ],
        "decisionNode": "spirit.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "守活花標牌增加搬動註記，觀測時序不斷裂。",
            "移動時刻與盆號同存。"
          ],
          "records": [
            "玉苔移保按原朝向放盆，少光差仍單列供解釋。",
            "移後條件不混原位數。"
          ]
        }
      }
    ]
  },
  "spirit.v03.m04": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "蜜工嚴蜂",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.m04.deep-test-exhibit",
        "title": "蜂箱腳粉",
        "text": "空箱腳粉與原圃四點吻合，現位有一腳懸空。\n扶平後箱不搖，蜂路圖的出入口也換向。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "蜂箱腳粉",
        "lines": [
          "空箱腳粉與原圃四點吻合，現位有一腳懸空。",
          "扶平後箱不搖，蜂路圖的出入口也換向。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.m04.deep-test-exhibit",
        "emphasis": [
          "空箱腳粉與原圃四點吻合，"
        ]
      },
      {
        "id": "spirit.v03.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問蜜工嚴蜂",
        "lines": [
          "嚴蜂說箱被搬，箱底腳粉能留下原位。",
          "他不願趕蜂做演示，拿空箱比腳架即可。"
        ]
      },
      {
        "id": "spirit.v03.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "搬箱同時改變箱穩與出入口，蜂行為變化不能只歸花期。",
          "復位需先核箱腳而非只畫原路線。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "搬箱同時改變箱穩與出入口，蜂行為變化不能只歸花期。"
          },
          {
            "id": "untested",
            "label": "蜂飛得不同只能說明花期預測正確"
          }
        ],
        "hint": "檢視四腳落點與箱門朝向。",
        "requiresEvidence": [
          "spirit.v03.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽蜜工嚴蜂回應處理結果",
        "lines": [
          "嚴蜂在空箱畫復位順序。",
          "活箱不被反覆搬來配合取證。"
        ],
        "decisionNode": "spirit.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "取回蜂箱先平腳定門，蜂自己恢復出入。",
            "活箱不反覆演示搬動。"
          ],
          "records": [
            "蜂路圖保全附搬箱差異，嚴蜂不讓舊圖冒充新條件。",
            "圖上新條件清楚另列。"
          ]
        }
      }
    ]
  },
  "spirit.v03.m05": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "季節人羅候",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.m05.deep-test-exhibit",
        "title": "林段雨筒",
        "text": "冠下筒口半遮，開地筒同雨多一截水。\n清葉重置還要等新雨，不能直接補上猜數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問季節人羅候",
        "lines": [
          "羅候兩隻雨筒一隻在樹冠下，舊表卻合總量。",
          "她請你看筒口落葉，不先把數字平均。"
        ]
      },
      {
        "id": "spirit.v03.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "林段雨筒",
        "lines": [
          "冠下筒口半遮，開地筒同雨多一截水。",
          "清葉重置還要等新雨，不能直接補上猜數。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.m05.deep-test-exhibit",
        "emphasis": [
          "冠下筒口半遮，開地筒同雨"
        ]
      },
      {
        "id": "spirit.v03.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "花期說明須分地點與雨筒狀態。",
          "已有偏測值可標限制，不能憑推測改成真值。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "花期說明須分地點與雨筒狀態。"
          },
          {
            "id": "untested",
            "label": "把兩筒平均便消掉全部環境偏差"
          }
        ],
        "hint": "先比筒口遮葉與所在林段。",
        "requiresEvidence": [
          "spirit.v03.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽季節人羅候回應處理結果",
        "lines": [
          "羅候把舊雨數圈為有限可用。",
          "等新雨再補觀測，採集說明不假裝資料完整。"
        ],
        "decisionNode": "spirit.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "條件範圍註明筒口問題，新版分段提供現況。",
            "舊偏測數不猜補真值。"
          ],
          "records": [
            "觀察札記保留原數與遮葉事實，未來可再檢驗關聯。",
            "下一雨再補可核觀測。"
          ]
        }
      }
    ]
  },
  "spirit.v03.s01": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "芽圃人韓土",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.s01.deep-daily-object",
        "title": "枯芽切片",
        "text": "枯芽芯仍綠而外皮失水，活芽外皮完整。\n同放溼紙半日，枯芽不恢復原形但色變清楚。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "枯芽切片",
        "lines": [
          "枯芽芯仍綠而外皮失水，活芽外皮完整。",
          "同放溼紙半日，枯芽不恢復原形但色變清楚。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.s01.deep-daily-object",
        "emphasis": [
          "枯芽芯仍綠而外皮失水，活"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽芽圃人韓土回應處理結果",
        "lines": [
          "韓土請玉苔選要留多少。",
          "她不把每個失敗樣都變成必須展出的教材。"
        ],
        "decisionNode": "spirit.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "枯芽比較片標不可當活芽計數，玉苔可隨時停止展示。",
            "枯芽不混入活芽數。"
          ],
          "records": [
            "畫完後枯芽回土，切片圖註明處理過程。",
            "回土圖留處理過程。"
          ]
        }
      }
    ]
  },
  "spirit.v03.s02": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "採路人周岔",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.s02.deep-daily-object",
        "title": "鞋底兩土",
        "text": "宋葉鞋底先黏溼黑土，外沿再壓乾紅土。\n兩土層可支援換路，但無法讀出她換路原因。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "鞋底兩土",
        "lines": [
          "宋葉鞋底先黏溼黑土，外沿再壓乾紅土。",
          "兩土層可支援換路，但無法讀出她換路原因。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.s02.deep-daily-object",
        "emphasis": [
          "宋葉鞋底先黏溼黑土，外沿"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽採路人周岔回應處理結果",
        "lines": [
          "周岔請宋葉指一次地圖。",
          "他願記錄改路時刻，不把土層當心意判斷。"
        ],
        "decisionNode": "spirit.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "措辭改為實際換路，原因只收宋葉願說的部分。",
            "改路不判性情好壞。"
          ],
          "records": [
            "宋葉自己重述並核鞋土說明，周岔不補她未說的捷徑。",
            "私人理由可不公開。"
          ]
        }
      }
    ]
  },
  "spirit.v03.s03": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "色卡工池藍",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.s03.deep-daily-object",
        "title": "色卡褪角",
        "text": "卡片曬角淡色，遮住的中心仍深。\n同花放兩處讀色不同，不宜按角判斷。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "色卡褪角",
        "lines": [
          "卡片曬角淡色，遮住的中心仍深。",
          "同花放兩處讀色不同，不宜按角判斷。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.s03.deep-daily-object",
        "emphasis": [
          "卡片曬角淡色，遮住的中心"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽色卡工池藍回應處理結果",
        "lines": [
          "池藍請孩子把卡翻到保護面。",
          "她說工具會失效，孩子不必替舊卡配出答案。"
        ],
        "decisionNode": "spirit.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "辨花卡換保護面，日曬舊角留作工具故障樣。",
            "褪角留作故障樣。"
          ],
          "records": [
            "孩子改課表增加卡片校驗，柳稚支援先質疑工具。",
            "孩子有權質疑工具。"
          ]
        }
      }
    ]
  },
  "spirit.v03.s04": {
    "rooms": [
      "古林觀察圃",
      "花期記錄房",
      "林中採集站"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "蝶課人胡翅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v03.s04.deep-daily-object",
        "title": "翅樣膠滴",
        "text": "翅樣膠滴蓋住斑點，活蝶斑點完整。\n圖上所謂缺斑只出現在黏膠樣裡。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v03.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "翅樣膠滴",
        "lines": [
          "翅樣膠滴蓋住斑點，活蝶斑點完整。",
          "圖上所謂缺斑只出現在黏膠樣裡。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v03.s04.deep-daily-object",
        "emphasis": [
          "翅樣膠滴蓋住斑點，活蝶斑"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽蝶課人胡翅回應處理結果",
        "lines": [
          "胡翅放下針板請林策看窗邊活蝶。",
          "她承認標本處理也會製造特徵。"
        ],
        "decisionNode": "spirit.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "活蝶結果補入註明膠滴，原缺斑推論撤出有效欄。",
            "膠遮斑證據仍保留。"
          ],
          "records": [
            "推測暫停並封膠樣，胡翅先設計不遮斑的觀察法。",
            "觀察法先修再推論。"
          ]
        }
      }
    ]
  },
  "spirit.v04.m01": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "燈紙人白日期",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.m01.deep-test-exhibit",
        "title": "告示覆膜",
        "text": "膜內白霧遮日期，揭角可見字跡未褪。\n乾膜樣不遮字，舊報缺更新入口仍是另一問題。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問燈紙人白日期",
        "lines": [
          "白日期說日期不是忘印，是覆膜起霧。",
          "她遞來同批空膜，請你不要刮破原告示。"
        ]
      },
      {
        "id": "spirit.v04.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "告示覆膜",
        "lines": [
          "膜內白霧遮日期，揭角可見字跡未褪。",
          "乾膜樣不遮字，舊報缺更新入口仍是另一問題。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.m01.deep-test-exhibit",
        "emphasis": [
          "膜內白霧遮日期，揭角可見"
        ]
      },
      {
        "id": "spirit.v04.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "日期難讀含覆膜缺陷，需同時修可讀性與更新流程。",
          "揭膜認日期不能讓過期報重新有效。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "日期難讀含覆膜缺陷，需同時修可讀性與更新流程。"
          },
          {
            "id": "untested",
            "label": "日期讀出來就可繼續使用原舊報"
          }
        ],
        "hint": "比揭膜後日期與當前修橋時刻。",
        "requiresEvidence": [
          "spirit.v04.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽燈紙人白日期回應處理結果",
        "lines": [
          "白日期改用側邊日期窗。",
          "她讓候舟者站遠一步試讀，而非在桌邊認字。"
        ],
        "decisionNode": "spirit.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "換現報附日期窗，舊膜樣留檔免再同錯。",
            "新日期由候者遠讀。"
          ],
          "records": [
            "先查橋樁時舊報標待核，白日期不開一個假有效期。",
            "待核不編新有效期。"
          ]
        }
      }
    ]
  },
  "spirit.v04.m02": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "送報人谷遞",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.m02.deep-test-exhibit",
        "title": "民渡封袋",
        "text": "灰袋退戳寫無櫃，亭下卻有同號收報夾。\n夾邊新漆蓋了號，白袋櫃號未被遮。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "民渡封袋",
        "lines": [
          "灰袋退戳寫無櫃，亭下卻有同號收報夾。",
          "夾邊新漆蓋了號，白袋櫃號未被遮。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.m02.deep-test-exhibit",
        "emphasis": [
          "灰袋退戳寫無櫃，亭下卻有"
        ]
      },
      {
        "id": "spirit.v04.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送報人谷遞",
        "lines": [
          "谷遞按袋色投信，官燈用白袋民渡用灰袋。",
          "她說灰袋被退回，不是今天沒寫新版。"
        ]
      },
      {
        "id": "spirit.v04.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "民渡送達失敗可追到收報夾識別缺失。",
          "釋出新版不等於已把新版送到所有讀者。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "民渡送達失敗可追到收報夾識別缺失。"
          },
          {
            "id": "untested",
            "label": "總檯印了新版代表每個渡口都收到"
          }
        ],
        "hint": "比退戳櫃號與夾邊被漆住的號碼。",
        "requiresEvidence": [
          "spirit.v04.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽送報人谷遞回應處理結果",
        "lines": [
          "谷遞把灰袋入口畫到送報圖。",
          "下一班必須取到回執才算送達。"
        ],
        "decisionNode": "spirit.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "新版補送民渡先露出夾號，逐處留真實回執。",
            "未送點有真實清單。"
          ],
          "records": [
            "公開取報點收灰白兩袋，谷遞附未送達列表便於追查。",
            "總檯出報與接收分記。"
          ]
        }
      }
    ]
  },
  "spirit.v04.m03": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "舟票人易舟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.m03.deep-test-exhibit",
        "title": "鎖符受潮層",
        "text": "舊報貼層黃軟，新鎖符膠仍透明。\n符日期晚於修橋後新版，舊危險詞未重查。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問舟票人易舟",
        "lines": [
          "易舟的票夾溼，鎖符上日期卻乾亮。",
          "他疑有人貼新符借舊報攔人，請你分看紙層。"
        ]
      },
      {
        "id": "spirit.v04.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鎖符受潮層",
        "lines": [
          "舊報貼層黃軟，新鎖符膠仍透明。",
          "符日期晚於修橋後新版，舊危險詞未重查。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.m03.deep-test-exhibit",
        "emphasis": [
          "舊報貼層黃軟，新鎖符膠仍"
        ]
      },
      {
        "id": "spirit.v04.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "攔舟是新版之後另作決定，不是被舊報自動束縛。",
          "需核當時誰決定及其實際依據。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "攔舟是新版之後另作決定，不是被舊報自動束縛。"
          },
          {
            "id": "untested",
            "label": "鎖符有舊危險詞便是原預報直接命令"
          }
        ],
        "hint": "比較鎖符日期與新版時間，分開紙層。",
        "requiresEvidence": [
          "spirit.v04.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽舟票人易舟回應處理結果",
        "lines": [
          "易舟把回岸票收入乾袋。",
          "他不願因拒絕舊報被寫成拒絕安全。"
        ],
        "decisionNode": "spirit.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "民舟回岸後符紙封存，易舟留實際停靠回執。",
            "拒舊報不叫拒安全。"
          ],
          "records": [
            "票據保全附新舊時序，燈衛不能推說只是照舊報辦事。",
            "燈衛須解釋自己的新決定。"
          ]
        }
      }
    ]
  },
  "spirit.v04.m04": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "潮瓶工沈瓶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.m04.deep-test-exhibit",
        "title": "瓶架鹽圈",
        "text": "鹽圈在舊架腳四周，新腳位置只剩斷圈。\n備用潮樣仍在舊架下，標籤與取樣時刻吻合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "瓶架鹽圈",
        "lines": [
          "鹽圈在舊架腳四周，新腳位置只剩斷圈。",
          "備用潮樣仍在舊架下，標籤與取樣時刻吻合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.m04.deep-test-exhibit",
        "emphasis": [
          "鹽圈在舊架腳四周，新腳位"
        ]
      },
      {
        "id": "spirit.v04.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問潮瓶工沈瓶",
        "lines": [
          "沈瓶昨夜搬瓶架，今晨碎瓶位置像重擺過。",
          "他只敢報架腳，不替人猜破瓶動機。"
        ]
      },
      {
        "id": "spirit.v04.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "現場瓶架移動後會混淆碎瓶原位。",
          "取備用樣要記錄來源，不能用新擺位解釋原潮。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "現場瓶架移動後會混淆碎瓶原位。"
          },
          {
            "id": "untested",
            "label": "碎瓶所在新架必是原取樣位置"
          }
        ],
        "hint": "對照鹽圈與架腳，找原位備用樣籤。",
        "requiresEvidence": [
          "spirit.v04.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽潮瓶工沈瓶回應處理結果",
        "lines": [
          "沈瓶在地上圈舊架位。",
          "複測用新瓶，碎片仍按原鹽圈位置封裝。"
        ],
        "decisionNode": "spirit.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "備樣守住附舊點陣圖，樣本來源可獨立核查。",
            "備樣保原取樣時刻。"
          ],
          "records": [
            "謝螢複測先記錄搬架，沈瓶保留完整碎片方位。",
            "碎片按舊位封裝。"
          ]
        }
      }
    ]
  },
  "spirit.v04.m05": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "報候人寧重",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.m05.deep-test-exhibit",
        "title": "更新鈴斷簧",
        "text": "鈴簧斷在回彈處，拉繩會動卻不發第二聲。\n修後兩段聲清楚，告示仍須文字更新入口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問報候人寧重",
        "lines": [
          "寧重沒聽重查鈴，以為舊報仍有效。",
          "他允許拆空鈴，檢查不是拿自己的記性當證據。"
        ]
      },
      {
        "id": "spirit.v04.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "更新鈴斷簧",
        "lines": [
          "鈴簧斷在回彈處，拉繩會動卻不發第二聲。",
          "修後兩段聲清楚，告示仍須文字更新入口。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.m05.deep-test-exhibit",
        "emphasis": [
          "鈴簧斷在回彈處，拉繩會動"
        ]
      },
      {
        "id": "spirit.v04.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "重查觸發不能只依賴一隻可能失效的鈴。",
          "當前燈牌也需明確更新責任與檢視位置。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "重查觸發不能只依賴一隻可能失效的鈴。"
          },
          {
            "id": "untested",
            "label": "繩能拉動就說明所有人收到重查通知"
          }
        ],
        "hint": "拉空鈴比較回彈與第二聲，再核文字入口。",
        "requiresEvidence": [
          "spirit.v04.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽報候人寧重回應處理結果",
        "lines": [
          "寧重把鈴修理號寫到牌邊。",
          "聲音與文字互相補充，不要求候者一直守鈴聽。"
        ],
        "decisionNode": "spirit.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "觸發條件列雨漲與鈴故障，重查入口可獨立查詢。",
            "鈴壞仍可獨立查文字。"
          ],
          "records": [
            "每日燈牌具名換版，鈴壞時也能查當日現況。",
            "日牌由當班具名換版。"
          ]
        }
      }
    ]
  },
  "spirit.v04.s01": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "檔工時櫃",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.s01.deep-daily-object",
        "title": "舊版藍紙",
        "text": "舊版背紙藍，新版背紙白，正面卻同一醒目字。\n收進查檔盒仍露藍角，能在拿取時分辨。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "舊版藍紙",
        "lines": [
          "舊版背紙藍，新版背紙白，正面卻同一醒目字。",
          "收進查檔盒仍露藍角，能在拿取時分辨。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.s01.deep-daily-object",
        "emphasis": [
          "舊版背紙藍，新版背紙白，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽檔工時櫃回應處理結果",
        "lines": [
          "時櫃請程燈從候者位置看盒標。",
          "他不把收藏舊版當錯，錯在讓舊版仍像今日指示。"
        ],
        "decisionNode": "spirit.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "舊版入查檔盒加藍角標，現用位置只留新版。",
            "現用位只留新版。"
          ],
          "records": [
            "大失效記號不遮原字，時櫃讓後來人仍能查更正緣由。",
            "舊文仍可查更正理由。"
          ]
        }
      }
    ]
  },
  "spirit.v04.s02": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "輪班人阮眠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.s02.deep-daily-object",
        "title": "窗簾漏光",
        "text": "謝螢休息位窗簾破口正對夜燈，枕邊仍亮。\n遮破口後明顯暗下，未證明所有失眠都同因。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "窗簾漏光",
        "lines": [
          "謝螢休息位窗簾破口正對夜燈，枕邊仍亮。",
          "遮破口後明顯暗下，未證明所有失眠都同因。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.s02.deep-daily-object",
        "emphasis": [
          "謝螢休息位窗簾破口正對夜"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽輪班人阮眠回應處理結果",
        "lines": [
          "阮眠先問謝螢要換班還是先修簾。",
          "她不拿一次睡不好判定所謂災星。"
        ],
        "decisionNode": "spirit.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "合理班次保留白日安靜間，謝螢的選擇不用公開解釋。",
            "謝螢可選休息辦法。"
          ],
          "records": [
            "災星評語撤後修簾另記，阮眠把環境問題和個人標籤分開。",
            "環境修理不代個人標籤。"
          ]
        }
      }
    ]
  },
  "spirit.v04.s03": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "家訪人沈門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.s03.deep-daily-object",
        "title": "協助紙退戳",
        "text": "協助紙退戳寫未問星臺，實際申請只有借燈。\n原清單沒有先諮詢條件，母親也未申請預測。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "協助紙退戳",
        "lines": [
          "協助紙退戳寫未問星臺，實際申請只有借燈。",
          "原清單沒有先諮詢條件，母親也未申請預測。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.s03.deep-daily-object",
        "emphasis": [
          "協助紙退戳寫未問星臺，實"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽家訪人沈門回應處理結果",
        "lines": [
          "沈門將借燈樣拿到門邊。",
          "她問需要哪種照明，不問為什麼不相信星臺。"
        ],
        "decisionNode": "spirit.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "責任註記撤去按借燈需求受理，母親不用先做諮詢。",
            "只借燈也正常受理。"
          ],
          "records": [
            "可選協助說明附實際燈樣，沈門接受只借一盞的回答。",
            "母親不被要求先問星。"
          ]
        }
      }
    ]
  },
  "spirit.v04.s04": {
    "rooms": [
      "冥燈更新臺",
      "渡口告示亭",
      "暗潮觀測屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "樣燈工陸燭",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v04.s04.deep-daily-object",
        "title": "無字燈雙底",
        "text": "燈底是雙層，內底印被外底蓋住。\n冷拆空燈可見工房批號，外底無另刻凶兆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v04.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "無字燈雙底",
        "lines": [
          "燈底是雙層，內底印被外底蓋住。",
          "冷拆空燈可見工房批號，外底無另刻凶兆。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v04.s04.deep-daily-object",
        "emphasis": [
          "燈底是雙層，內底印被外底"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽樣燈工陸燭回應處理結果",
        "lines": [
          "陸燭請宋葉看拆開次序。",
          "他說找製造來源靠結構，不把空白當神秘預言。"
        ],
        "decisionNode": "spirit.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "查樣燈用雙底批號核工序，宋葉可自己確認來源。",
            "來源按結構核定。"
          ],
          "records": [
            "拓片公開同時示雙底位置，陸燭不讓缺字又變傳聞。",
            "空白不再被編成凶兆。"
          ]
        }
      }
    ]
  },
  "spirit.v05.m01": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "路測人顧霧",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.m01.deep-test-exhibit",
        "title": "坡面溼砂",
        "text": "主坡溼砂結團，支坡砂可散開且無腳滑線。\n兩樣標籤同雨時，遮棚位置不同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問路測人顧霧",
        "lines": [
          "顧霧走過主路也走過支路，兩邊溼度不同。",
          "他帶同日砂樣，請你別把一張雨報擴成全路判斷。"
        ]
      },
      {
        "id": "spirit.v05.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "坡面溼砂",
        "lines": [
          "主坡溼砂結團，支坡砂可散開且無腳滑線。",
          "兩樣標籤同雨時，遮棚位置不同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.m01.deep-test-exhibit",
        "emphasis": [
          "主坡溼砂結團，支坡砂可散"
        ]
      },
      {
        "id": "spirit.v05.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "風險條件至少還含遮棚與坡面，不能只用有雨二字。",
          "支路可測不等於所有道路可保證安全。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "風險條件至少還含遮棚與坡面，不能只用有雨二字。"
          },
          {
            "id": "untested",
            "label": "同一天有雨就代表全部路況相同"
          }
        ],
        "hint": "比同日砂樣與遮棚位置。",
        "requiresEvidence": [
          "spirit.v05.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽路測人顧霧回應處理結果",
        "lines": [
          "顧霧把遮棚線補到路圖。",
          "每次建議列地點，不用全域一詞省掉差別。"
        ],
        "decisionNode": "spirit.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "禁令撤後標具體溼坡，旅人可看支路實況。",
            "範圍不擴成所有路。"
          ],
          "records": [
            "替代路實查先核棚與砂，結果只覆蓋測過路段。",
            "未測段照實留空。"
          ]
        }
      }
    ]
  },
  "spirit.v05.m02": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "抄稿人文縫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.m02.deep-test-exhibit",
        "title": "缺字折線",
        "text": "折線正好壓在條件句前，墨並未剪走。\n攤平後後半句還有限時字，抄本同樣漏掉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "缺字折線",
        "lines": [
          "折線正好壓在條件句前，墨並未剪走。",
          "攤平後後半句還有限時字，抄本同樣漏掉。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.m02.deep-test-exhibit",
        "emphasis": [
          "折線正好壓在條件句前，墨"
        ]
      },
      {
        "id": "spirit.v05.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問抄稿人文縫",
        "lines": [
          "文縫抄稿時沿折線擺紙，看不到如果兩字。",
          "她承認順手展開不足，願把原折稿給你。"
        ]
      },
      {
        "id": "spirit.v05.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "漏抄同時去掉觸發條件與期限。",
          "僅補如果而漏時限仍會擴大建議。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "漏抄同時去掉觸發條件與期限。"
          },
          {
            "id": "untested",
            "label": "補回如果兩字就能恢復全部原意"
          }
        ],
        "hint": "把折線前後兩段完整對抄本。",
        "requiresEvidence": [
          "spirit.v05.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽抄稿人文縫回應處理結果",
        "lines": [
          "文縫換平夾而不用折稿抄。",
          "每版核條件與時限，不只查標題錯字。"
        ],
        "decisionNode": "spirit.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "完整條件連時限補回，文縫向舊讀者說明改處。",
            "舊讀者獲具體更正。"
          ],
          "records": [
            "逐句核抄本逐行籤記，漏時限頁保留作錯誤樣。",
            "條件時限一起復核。"
          ]
        }
      }
    ]
  },
  "spirit.v05.m03": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "隊繩工餘路",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.m03.deep-test-exhibit",
        "title": "攔繩腳結",
        "text": "原擦痕在路側，新橫拉端勒在支口中央。\n鬆開空繩能恢復側線，不封通路仍可供隊伍辨向。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問隊繩工餘路",
        "lines": [
          "餘路把隊繩系在路邊，本為防迷隊。",
          "雲兵拉橫後，腳結位置尚留原木柱擦痕。"
        ]
      },
      {
        "id": "spirit.v05.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "攔繩腳結",
        "lines": [
          "原擦痕在路側，新橫拉端勒在支口中央。",
          "鬆開空繩能恢復側線，不封通路仍可供隊伍辨向。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.m03.deep-test-exhibit",
        "emphasis": [
          "原擦痕在路側，新橫拉端勒"
        ]
      },
      {
        "id": "spirit.v05.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "隊伍導線被改作攔路線，安全標記與封路用途不同。",
          "實查隊可保導線同時恢復支路。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "隊伍導線被改作攔路線，安全標記與封路用途不同。"
          },
          {
            "id": "untested",
            "label": "用的是安全繩便說明攔路必然安全必要"
          }
        ],
        "hint": "比較路側擦痕和中央新勒痕。",
        "requiresEvidence": [
          "spirit.v05.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽隊繩工餘路回應處理結果",
        "lines": [
          "餘路把導線重新貼側。",
          "每個改用用途的人都得另記，不能用器材名代替依據。"
        ],
        "decisionNode": "spirit.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "實查隊沿側繩上路，餘路留橫拉位置圖。",
            "導線留路側可見。"
          ],
          "records": [
            "支路通口守住仍保側線，旅人能辨方向也能離隊。",
            "離隊不等於走非法路。"
          ]
        }
      }
    ]
  },
  "spirit.v05.m04": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "巖樣人羅巖",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.m04.deep-test-exhibit",
        "title": "樣盒曬色",
        "text": "深樣盒內有炭粒，淺樣留潮泥。\n炭燒邊有均勻裂紋，野外新裂則不均且帶砂。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "樣盒曬色",
        "lines": [
          "深樣盒內有炭粒，淺樣留潮泥。",
          "炭燒邊有均勻裂紋，野外新裂則不均且帶砂。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.m04.deep-test-exhibit",
        "emphasis": [
          "深樣盒內有炭粒，淺樣留潮"
        ]
      },
      {
        "id": "spirit.v05.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問巖樣人羅巖",
        "lines": [
          "羅巖說兩個巖樣都是真的石頭，問題是一個曬過火。",
          "他給你原盒說明儲存方式，避免只憑顏色稱假。"
        ]
      },
      {
        "id": "spirit.v05.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "樣品處理差異會製造貌似道路差異的顏色。",
          "真假報告應核取樣與處理鏈，不看一眼便判產地。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "樣品處理差異會製造貌似道路差異的顏色。"
          },
          {
            "id": "untested",
            "label": "顏色不同就證明兩個樣本必來自不同道路"
          }
        ],
        "hint": "核盒內炭粒及處理裂紋，再查標籤。",
        "requiresEvidence": [
          "spirit.v05.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽巖樣人羅巖回應處理結果",
        "lines": [
          "羅巖把處理步驟寫到樣籤。",
          "他願說明自己的樣也可能被人二次燒過。"
        ],
        "decisionNode": "spirit.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "兩樣保全連盒，報告可追取樣與處理先後。",
            "處理鏈與樣盒同存。"
          ],
          "records": [
            "祁問更正公開炭燒限制，石樣顏色不再直接當路況證據。",
            "石色不直接算道路等級。"
          ]
        }
      }
    ]
  },
  "spirit.v05.m05": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "諮詢人寧問",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.m05.deep-test-exhibit",
        "title": "入口閘片",
        "text": "入口閘只認同孔片，未諮詢旅人有有效票也過不了。\n移除諮詢孔擋片後有效路票單獨可通。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問諮詢人寧問",
        "lines": [
          "寧問填諮詢紙便收到準行片，以為非問不可走。",
          "她把兩種片給你看，諮詢號與路票號混在同孔。"
        ]
      },
      {
        "id": "spirit.v05.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "入口閘片",
        "lines": [
          "入口閘只認同孔片，未諮詢旅人有有效票也過不了。",
          "移除諮詢孔擋片後有效路票單獨可通。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.m05.deep-test-exhibit",
        "emphasis": [
          "入口閘只認同孔片，未諮詢"
        ]
      },
      {
        "id": "spirit.v05.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "自願諮詢需與實際通行入口分開。",
          "紙上寫自願不足以消除閘口強制。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "自願諮詢需與實際通行入口分開。"
          },
          {
            "id": "untested",
            "label": "諮詢告示寫自願就無需檢查入口"
          }
        ],
        "hint": "用有效路票在未諮詢狀態試閘片。",
        "requiresEvidence": [
          "spirit.v05.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽諮詢人寧問回應處理結果",
        "lines": [
          "寧問保留一張未諮詢路票。",
          "她願讓後班實試，不要求每個人口頭保證自願。"
        ],
        "decisionNode": "spirit.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "逐次批准撤後路票獨立有效，諮詢不再成為閘鑰。",
            "路票不再等諮詢批准。"
          ],
          "records": [
            "自願席給出條件資料，寧問可拿票直接走也可留下問。",
            "寧問也可不入諮詢席。"
          ]
        }
      }
    ]
  },
  "spirit.v05.s01": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "記問人陳缺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.s01.deep-daily-object",
        "title": "問板留空",
        "text": "問板後有空資料袋，袋簽寫尚未到樣。\n舊建議表卻已印數值，兩者時序不合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "問板留空",
        "lines": [
          "問板後有空資料袋，袋簽寫尚未到樣。",
          "舊建議表卻已印數值，兩者時序不合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.s01.deep-daily-object",
        "emphasis": [
          "問板後有空資料袋，袋簽寫"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽記問人陳缺回應處理結果",
        "lines": [
          "陳缺請祁問把缺樣說清。",
          "她不拿沒有數字逼他給一個聽來圓滿的答案。"
        ],
        "decisionNode": "spirit.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "資料不足記到問板，舊預印數劃待核不冒充實測。",
            "預印值不冒充實測。"
          ],
          "records": [
            "可補觀測寫具體樣袋，陳缺負責把到樣時間回報。",
            "到樣時間由陳缺回報。"
          ]
        }
      }
    ]
  },
  "spirit.v05.s02": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "同行人封友",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.s02.deep-daily-object",
        "title": "人數雙聯",
        "text": "公開聯印出同行人全名，私聯反只寫兩人。\n紙模左右裝反，交換位置不需丟失聯絡途徑。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "人數雙聯",
        "lines": [
          "公開聯印出同行人全名，私聯反只寫兩人。",
          "紙模左右裝反，交換位置不需丟失聯絡途徑。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.s02.deep-daily-object",
        "emphasis": [
          "公開聯印出同行人全名，私"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽同行人封友回應處理結果",
        "lines": [
          "封友先把公開聯收進袋。",
          "她問谷聞願公開什麼，不把換模當預設同意公佈。"
        ],
        "decisionNode": "spirit.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "只記人數用正確公開模，姓名聯按授權私存。",
            "公開聯不露同行全名。"
          ],
          "records": [
            "私卡設封口與使用範圍，谷聞能獨立撤換聯絡人。",
            "私聯授權可另撤換。"
          ]
        }
      }
    ]
  },
  "spirit.v05.s03": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "票工童白",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.s03.deep-daily-object",
        "title": "三票色層",
        "text": "三票色來自倉房批次，不是孩子挑的顏色。\n拆票背批標可見同一時段只發藍紙。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "三票色層",
        "lines": [
          "三票色來自倉房批次，不是孩子挑的顏色。",
          "拆票背批標可見同一時段只發藍紙。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.s03.deep-daily-object",
        "emphasis": [
          "三票色來自倉房批次，不是"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽票工童白回應處理結果",
        "lines": [
          "童白讓孩子用三張無色樣先選行程。",
          "她不把庫存紙色猜成天生性格。"
        ],
        "decisionNode": "spirit.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "性格欄去掉後顏色只記批次，行程仍由孩子選。",
            "紙色僅記庫存批次。"
          ],
          "records": [
            "孩子核記事附紙色來源，童白撤掉曾由顏色填的標籤。",
            "孩子行程仍自己核。"
          ]
        }
      }
    ]
  },
  "spirit.v05.s04": {
    "rooms": [
      "天域建議署",
      "道路實查臺",
      "行旅覆問席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "受援人齊傷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v05.s04.deep-daily-object",
        "title": "免責牌新孔",
        "text": "免責牌釘孔新而求援鈴孔舊，牌原先不在桌前。\n舊接診紙仍寫受理傷者，與牌說法衝突。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v05.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "免責牌新孔",
        "lines": [
          "免責牌釘孔新而求援鈴孔舊，牌原先不在桌前。",
          "舊接診紙仍寫受理傷者，與牌說法衝突。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v05.s04.deep-daily-object",
        "emphasis": [
          "免責牌釘孔新而求援鈴孔舊"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽受援人齊傷回應處理結果",
        "lines": [
          "齊傷把求援鈴放到可夠處。",
          "她請周算先見傷者，不讓一塊牌替他拒人。"
        ],
        "decisionNode": "spirit.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "私牌撤下封存，舊鈴恢復可達入口。",
            "舊鈴入口重新可達。"
          ],
          "records": [
            "傷者先受援再核責任，齊傷不把籤免責當就診條件。",
            "傷者不先簽免責。"
          ]
        }
      }
    ]
  },
  "spirit.v06.m01": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "冊修人金頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.m01.deep-test-exhibit",
        "title": "病冊補縫",
        "text": "診頁舊縫在邊，夢頁新縫穿進授權格。\n兩頁用途籤不同，拼在一起不會合成一份授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問冊修人金頁",
        "lines": [
          "金頁補紙沒看姓名，後來發現夢頁插在診頁旁。",
          "她願示補縫位置，不朗讀任何人的夢。"
        ]
      },
      {
        "id": "spirit.v06.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "病冊補縫",
        "lines": [
          "診頁舊縫在邊，夢頁新縫穿進授權格。",
          "兩頁用途籤不同，拼在一起不會合成一份授權。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.m01.deep-test-exhibit",
        "emphasis": [
          "診頁舊縫在邊，夢頁新縫穿"
        ]
      },
      {
        "id": "spirit.v06.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "裝訂相鄰不代表授權範圍相同。",
          "醫療授權不能自動覆蓋夢名研究。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "裝訂相鄰不代表授權範圍相同。"
          },
          {
            "id": "untested",
            "label": "紙頁同冊就共享全部使用同意"
          }
        ],
        "hint": "對照縫位與兩頁用途籤。",
        "requiresEvidence": [
          "spirit.v06.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽冊修人金頁回應處理結果",
        "lines": [
          "金頁把用途籤翻到頁外。",
          "修冊工只接封頁，不再為了補紙先讀內容。"
        ],
        "decisionNode": "spirit.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "研究全名撤後夢頁另櫃，診療連結保留私存。",
            "醫療連結仍限私存。"
          ],
          "records": [
            "逐項授權先分夢與診頁，金頁按範圍重灌封籤。",
            "各用途逐頁核授權。"
          ]
        }
      }
    ]
  },
  "spirit.v06.m02": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "影描人簡影",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.m02.deep-test-exhibit",
        "title": "匿名頁尺印",
        "text": "疤形旁還有獨有斷指尺距，合起來指向單人。\n去掉姓名的頁角仍留同年同工坊號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "匿名頁尺印",
        "lines": [
          "疤形旁還有獨有斷指尺距，合起來指向單人。",
          "去掉姓名的頁角仍留同年同工坊號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.m02.deep-test-exhibit",
        "emphasis": [
          "疤形旁還有獨有斷指尺距，"
        ]
      },
      {
        "id": "spirit.v06.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問影描人簡影",
        "lines": [
          "簡影畫疤形時加了尺，卻沒想尺會認出人。",
          "她帶空尺印說明只是繪圖，不請餘霜露傷。"
        ]
      },
      {
        "id": "spirit.v06.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "匿名須檢查細節組合而非只刪名字。",
          "尺寸與工坊同時保留仍可能重新識別。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "匿名須檢查細節組合而非只刪名字。"
          },
          {
            "id": "untested",
            "label": "沒有名字的頁必然無法辨認本人"
          }
        ],
        "hint": "把尺距、年次與工坊號一起核對。",
        "requiresEvidence": [
          "spirit.v06.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽影描人簡影回應處理結果",
        "lines": [
          "簡影收起尺寸樣。",
          "公開圖只示通用結構，不能讓人從組合猜患者。"
        ],
        "decisionNode": "spirit.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "辨識細節撤後先重查組合風險，不急著再貼。",
            "組合細節再查風險。"
          ],
          "records": [
            "全頁停發保原籤私存，簡影登記已發位置逐處收回。",
            "已發位置逐處收回。"
          ]
        }
      }
    ]
  },
  "spirit.v06.m03": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "私存工仇鎖",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.m03.deep-test-exhibit",
        "title": "鎖舌二次屑",
        "text": "新屑邊銳，舊屑已暗，舌邊多一道細試孔。\n空鑰試孔可見外撬不需原鑰，封條尚未裂。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問私存工仇鎖",
        "lines": [
          "仇鎖鎖門後收過屑，今晨又有新銅屑。",
          "他不是名冊主人，只能說明門鎖狀態。"
        ]
      },
      {
        "id": "spirit.v06.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鎖舌二次屑",
        "lines": [
          "新屑邊銳，舊屑已暗，舌邊多一道細試孔。",
          "空鑰試孔可見外撬不需原鑰，封條尚未裂。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.m03.deep-test-exhibit",
        "emphasis": [
          "新屑邊銳，舊屑已暗，舌邊"
        ]
      },
      {
        "id": "spirit.v06.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "封條完整不能獨自證明私櫃未被試開。",
          "病冊與當事人保護都須核鎖體實際痕跡。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "封條完整不能獨自證明私櫃未被試開。"
          },
          {
            "id": "untested",
            "label": "封條沒裂就說明沒人接近病冊"
          }
        ],
        "hint": "比鎖舌新屑與試孔，不只看外封條。",
        "requiresEvidence": [
          "spirit.v06.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽私存工仇鎖回應處理結果",
        "lines": [
          "仇鎖換護孔片並保舊鎖。",
          "他不會把新痕解釋成主人自己開過來免責。"
        ],
        "decisionNode": "spirit.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "病冊封存先轉無試孔櫃，舊鎖原位留查。",
            "私頁移入可靠櫃。"
          ],
          "records": [
            "餘霜離場前私頁轉可靠櫃，仇鎖不追問她的去向。",
            "餘霜離開不被追問去向。"
          ]
        }
      }
    ]
  },
  "spirit.v06.m04": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "印工周停",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.m04.deep-test-exhibit",
        "title": "印機排頁鉤",
        "text": "排頁鉤上名單標一，授權標三，舊順序籤反之。\n撤回副本有早於改鉤的收件戳。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "印機排頁鉤",
        "lines": [
          "排頁鉤上名單標一，授權標三，舊順序籤反之。",
          "撤回副本有早於改鉤的收件戳。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.m04.deep-test-exhibit",
        "emphasis": [
          "排頁鉤上名單標一，授權標"
        ]
      },
      {
        "id": "spirit.v06.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問印工周停",
        "lines": [
          "周停看見名單先於授權頁入機，鉤序被人換了。",
          "他關停空機給你看，不復印名單作演示。"
        ]
      },
      {
        "id": "spirit.v06.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "排印流程在收到撤回後仍調整為先印名單。",
          "不能稱授權頁丟失便視撤回不存在。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "排印流程在收到撤回後仍調整為先印名單。"
          },
          {
            "id": "untested",
            "label": "授權頁不在機上就可照舊印名單"
          }
        ],
        "hint": "比撤回收件戳與改鉤時刻。",
        "requiresEvidence": [
          "spirit.v06.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽印工周停回應處理結果",
        "lines": [
          "周停用空白樣頁試鉤序。",
          "印工只核授權編號，不需要閱讀私密經歷。"
        ],
        "decisionNode": "spirit.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "撤回副本保全連改鉤籤，周停具名說明時序。",
            "撤回戳和改鉤同查。"
          ],
          "records": [
            "名單送印止住先拆鉤，已印紙封存記錄不流入公開冊。",
            "已印私紙不進公開冊。"
          ]
        }
      }
    ]
  },
  "spirit.v06.m05": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "查閱人葉閱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.m05.deep-test-exhibit",
        "title": "撤回窗紙層",
        "text": "正聯有字而下聯空白，碳紙反裝導致不轉印。\n換正確碳紙可出同號副聯，不需重籤擴大用途。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問查閱人葉閱",
        "lines": [
          "葉閱填寫撤回紙，下聯被厚碳紙隔住看不見。",
          "她把未顯字的副聯交給你，怕沒憑據再被說沒申請。"
        ]
      },
      {
        "id": "spirit.v06.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "撤回窗紙層",
        "lines": [
          "正聯有字而下聯空白，碳紙反裝導致不轉印。",
          "換正確碳紙可出同號副聯，不需重籤擴大用途。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.m05.deep-test-exhibit",
        "emphasis": [
          "正聯有字而下聯空白，碳紙"
        ]
      },
      {
        "id": "spirit.v06.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "撤回入口需可持的受理憑據。",
          "下聯空白是工序問題，不是否認本人撤回的理由。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "撤回入口需可持的受理憑據。"
          },
          {
            "id": "untested",
            "label": "副聯空白說明她沒有提出撤回"
          }
        ],
        "hint": "核正聯同號與碳紙朝向。",
        "requiresEvidence": [
          "spirit.v06.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽查閱人葉閱回應處理結果",
        "lines": [
          "葉閱保留原正聯拓號。",
          "她希望下次不用記住受理人的臉才算辦過。"
        ],
        "decisionNode": "spirit.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "逐用途授權加每項副聯，撤回也能逐項核對。",
            "每項都有可持副聯。"
          ],
          "records": [
            "查閱撤回窗修碳紙，葉閱當場拿到真實受理號。",
            "葉閱查號不必認櫃工臉。"
          ]
        }
      }
    ]
  },
  "spirit.v06.s01": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "傳話人林安",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.s01.deep-daily-object",
        "title": "平安紙邊碼",
        "text": "平安紙邊碼會露寄信地區，正文沒地址。\n剪除邊碼仍可核接收號，不影響平安訊息送達。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "平安紙邊碼",
        "lines": [
          "平安紙邊碼會露寄信地區，正文沒地址。",
          "剪除邊碼仍可核接收號，不影響平安訊息送達。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.s01.deep-daily-object",
        "emphasis": [
          "平安紙邊碼會露寄信地區，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽傳話人林安回應處理結果",
        "lines": [
          "林安先問聞葉要轉哪些字。",
          "她不向親屬提供方便找人的隱含線索。"
        ],
        "decisionNode": "spirit.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "平安紙轉交去邊碼，聞葉的新地點不被順帶曝光。",
            "寄區碼也不隨訊公開。"
          ],
          "records": [
            "會面邀請先回本人，林安只傳已同意的地點時間。",
            "會面先由本人同意。"
          ]
        }
      }
    ]
  },
  "spirit.v06.s02": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "藥袋工許袋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.s02.deep-daily-object",
        "title": "舊號透墨",
        "text": "新號貼在舊號上，背光仍可認舊編號。\n雙層紙樣遮光後才不透，私索引另可保留。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "舊號透墨",
        "lines": [
          "新號貼在舊號上，背光仍可認舊編號。",
          "雙層紙樣遮光後才不透，私索引另可保留。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.s02.deep-daily-object",
        "emphasis": [
          "新號貼在舊號上，背光仍可"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽藥袋工許袋回應處理結果",
        "lines": [
          "許袋讓周苓在街口光下看樣。",
          "她不把桌上看不見當公開時也看不見。"
        ],
        "decisionNode": "spirit.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "公開藥袋用不透紙，舊號只留診室索引。",
            "街口光下再驗透字。"
          ],
          "records": [
            "本人選標識另印新袋，許袋不給舊號添可辨外紋。",
            "舊號只留必要私索引。"
          ]
        }
      }
    ]
  },
  "spirit.v06.s03": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "廢稿工田碎",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.s03.deep-daily-object",
        "title": "碎紙拼邊",
        "text": "廢稿碎成長條仍能順邊拼回姓名。\n橫切空白樣再混封，字序難以連續恢復。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "碎紙拼邊",
        "lines": [
          "廢稿碎成長條仍能順邊拼回姓名。",
          "橫切空白樣再混封，字序難以連續恢復。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.s03.deep-daily-object",
        "emphasis": [
          "廢稿碎成長條仍能順邊拼回"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽廢稿工田碎回應處理結果",
        "lines": [
          "田碎不在林策面前拼私文。",
          "她用空白字樣演示，選擇仍由稿件主人核定。"
        ],
        "decisionNode": "spirit.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "私存檔封長條並限取閱，林策可查保管責任。",
            "長條稿不向外借。"
          ],
          "records": [
            "按意願銷燬改交叉碎切，田碎記數量而不抄內容。",
            "只記銷燬量不抄內容。"
          ]
        }
      }
    ]
  },
  "spirit.v06.s04": {
    "rooms": [
      "仙墟私存室",
      "授權核對屋",
      "資料用途庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "訪談工吳空",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v06.s04.deep-daily-object",
        "title": "空頁鉛痕",
        "text": "空白頁底留未擦淨鉛名，旁人能拓出一個字。\n換無寫痕新頁才不留下拒訪者身分。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v06.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空頁鉛痕",
        "lines": [
          "空白頁底留未擦淨鉛名，旁人能拓出一個字。",
          "換無寫痕新頁才不留下拒訪者身分。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v06.s04.deep-daily-object",
        "emphasis": [
          "空白頁底留未擦淨鉛名，旁"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽訪談工吳空回應處理結果",
        "lines": [
          "吳空請餘霜只核空白是否合意。",
          "她不把核頁變成再訪談的一次機會。"
        ],
        "decisionNode": "spirit.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "明確空白用新頁不留鉛名，舊痕頁轉私存。",
            "空白頁不留鉛名。"
          ],
          "records": [
            "整段訪談撤回同步撤鉛名頁，吳空登記範圍不記拒因。",
            "撤回範圍不包含拒因。"
          ]
        }
      }
    ]
  },
  "spirit.v07.m01": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鏡師平光",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.m01.deep-test-exhibit",
        "title": "雙鏡遮沿",
        "text": "共沿鏡兩點同偏，無遮鏡保留第一點而第二點移位。\n鏡溫相近，可先排除這次溫差解釋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鏡師平光",
        "lines": [
          "平光說兩線共用一塊遮沿，可能還不是獨立觀測。",
          "他給你另一塊無遮沿鏡，先不說自己偏信哪條線。"
        ]
      },
      {
        "id": "spirit.v07.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙鏡遮沿",
        "lines": [
          "共沿鏡兩點同偏，無遮鏡保留第一點而第二點移位。",
          "鏡溫相近，可先排除這次溫差解釋。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.m01.deep-test-exhibit",
        "emphasis": [
          "共沿鏡兩點同偏，無遮鏡保"
        ]
      },
      {
        "id": "spirit.v07.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "兩解有一項共用器具誤差，須區分模型與測具。",
          "這次移動不能獨自宣判另一解永遠正確。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "兩解有一項共用器具誤差，須區分模型與測具。"
          },
          {
            "id": "untested",
            "label": "兩解都合舊圖就無需核測具"
          }
        ],
        "hint": "比共沿與無遮鏡的第二點，保留鏡溫記錄。",
        "requiresEvidence": [
          "spirit.v07.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽鏡師平光回應處理結果",
        "lines": [
          "平光把鏡沿編號寫清。",
          "以後稱獨立觀測先查有沒有共用部件。"
        ],
        "decisionNode": "spirit.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "兩解公開附共沿限制，旅人不被要求挑一條當信仰。",
            "共用部件限制寫清。"
          ],
          "records": [
            "獨立觀測改用無遮鏡，兩解依新點繼續檢驗。",
            "新點仍可支援繼續檢驗。"
          ]
        }
      }
    ]
  },
  "spirit.v07.m02": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "側港人海回",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.m02.deep-test-exhibit",
        "title": "側港水標",
        "text": "小港標尺高過主港一尺，舊圖沒有該基準。\n同舟到主港會觸淺，側港卻餘水足夠。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "側港水標",
        "lines": [
          "小港標尺高過主港一尺，舊圖沒有該基準。",
          "同舟到主港會觸淺，側港卻餘水足夠。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.m02.deep-test-exhibit",
        "emphasis": [
          "小港標尺高過主港一尺，舊"
        ]
      },
      {
        "id": "spirit.v07.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問側港人海回",
        "lines": [
          "海回夜裡由小港回來，主圖從未印小港。",
          "她願說停靠，不願被寫成偷偷走運的例外。"
        ]
      },
      {
        "id": "spirit.v07.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "回舟結果部分取決於港深與基準。",
          "同航線不代表選擇了同一停泊條件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "回舟結果部分取決於港深與基準。"
          },
          {
            "id": "untested",
            "label": "同一天回舟都應算同一種結果"
          }
        ],
        "hint": "比較兩港尺的起點和當日餘水。",
        "requiresEvidence": [
          "spirit.v07.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽側港人海回回應處理結果",
        "lines": [
          "海回把自己的停靠點畫進圖。",
          "她保留不說明私人行程的部分。"
        ],
        "decisionNode": "spirit.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "側港資料補入附基準，主港淺水風險仍清楚列出。",
            "主港淺水風險不被刪。"
          ],
          "records": [
            "訪談先問停泊條件，海回核定自己實際走的路線。",
            "海回可不講私人行程。"
          ]
        }
      }
    ]
  },
  "spirit.v07.m03": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鏡片工溫碎",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.m03.deep-test-exhibit",
        "title": "碎片貼面",
        "text": "邊片貼面朝反側，安裝痕與舊座圖不合。\n同片空膜透光變暗，第二解鏡可能受安裝影響。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鏡片工溫碎",
        "lines": [
          "溫碎認得被砸片仍帶貼膜，裂前已換鏡座。",
          "她收集邊片，不從碎鏡裡憑空復原全部星圖。"
        ]
      },
      {
        "id": "spirit.v07.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "碎片貼面",
        "lines": [
          "邊片貼面朝反側，安裝痕與舊座圖不合。",
          "同片空膜透光變暗，第二解鏡可能受安裝影響。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.m03.deep-test-exhibit",
        "emphasis": [
          "邊片貼面朝反側，安裝痕與"
        ]
      },
      {
        "id": "spirit.v07.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "被毀觀測仍有安裝狀態證據。",
          "保方位時須記貼膜朝向，不能把損毀等同結論失效。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "被毀觀測仍有安裝狀態證據。"
          },
          {
            "id": "untested",
            "label": "鏡被砸就說明第二解原先沒有價值"
          }
        ],
        "hint": "核邊片貼膜與舊座圖的朝向。",
        "requiresEvidence": [
          "spirit.v07.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽鏡片工溫碎回應處理結果",
        "lines": [
          "溫碎把邊片夾在有方向的框裡。",
          "她不磨掉貼膜來讓鏡片更漂亮。"
        ],
        "decisionNode": "spirit.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "備用臺裝鏡先核貼面，觀測有完整器具狀態。",
            "貼面狀態跟隨鏡號。"
          ],
          "records": [
            "碎片方位保全連座圖，後續可查安裝與破壞兩件事。",
            "邊片不磨掉真實膜。"
          ]
        }
      }
    ]
  },
  "spirit.v07.m04": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "問卷人答青",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.m04.deep-test-exhibit",
        "title": "雙欄折口",
        "text": "折口遮不符合格，背面卻有她勾選的壓痕。\n現場空紙同折便會製造單一可見答案。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙欄折口",
        "lines": [
          "折口遮不符合格，背面卻有她勾選的壓痕。",
          "現場空紙同折便會製造單一可見答案。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.m04.deep-test-exhibit",
        "emphasis": [
          "折口遮不符合格，背面卻有"
        ]
      },
      {
        "id": "spirit.v07.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問問卷人答青",
        "lines": [
          "答青填過不符合，紙被折後只露符合欄。",
          "她把原紙攤開，不願再接受一次引導提問。"
        ]
      },
      {
        "id": "spirit.v07.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "問卷展示方式會隱藏反例。",
          "有效答案應回到完整原紙，不看折後那一欄。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "問卷展示方式會隱藏反例。"
          },
          {
            "id": "untested",
            "label": "看得見的符合欄就是唯一有效回答"
          }
        ],
        "hint": "攤開折口看另一格及壓痕。",
        "requiresEvidence": [
          "spirit.v07.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽問卷人答青回應處理結果",
        "lines": [
          "答青選擇保留原答不再解釋。",
          "她要的是出席自由，不是再次被審真心。"
        ],
        "decisionNode": "spirit.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "離席獲護後原卷仍記不符合，不把人走了當撤答。",
            "離席不算撤回原答。"
          ],
          "records": [
            "刪改問卷封存攤平，答青拿到自己勾選的副聯。",
            "答青保有自己副聯。"
          ]
        }
      }
    ]
  },
  "spirit.v07.m05": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "分路人侯途",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.m05.deep-test-exhibit",
        "title": "路籤舟型",
        "text": "短船籤轉彎半徑小，長船尺多出兩丈。\n同水位空模型過灣，長船碰壁而短船可過。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問分路人侯途",
        "lines": [
          "侯途照短船圖開長船，在轉灣卡過一次。",
          "他請你先看舟型籤，不願被說成太膽小。"
        ]
      },
      {
        "id": "spirit.v07.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "路籤舟型",
        "lines": [
          "短船籤轉彎半徑小，長船尺多出兩丈。",
          "同水位空模型過灣，長船碰壁而短船可過。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.m05.deep-test-exhibit",
        "emphasis": [
          "短船籤轉彎半徑小，長船尺"
        ]
      },
      {
        "id": "spirit.v07.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "推薦分路還需按舟型區分。",
          "保留研究時也要公開已知轉彎限制。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "推薦分路還需按舟型區分。"
          },
          {
            "id": "untested",
            "label": "同水位的所有船都適用同一條路"
          }
        ],
        "hint": "比較舟型尺與灣寬，不只核潮位。",
        "requiresEvidence": [
          "spirit.v07.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽分路人侯途回應處理結果",
        "lines": [
          "侯途給自己的長船掛尺寸籤。",
          "他願共享尺寸，不接受由此排名勇敢。"
        ],
        "decisionNode": "spirit.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "分路說明增舟型，長船旅人可選寬灣。",
            "推薦附舟型差別。"
          ],
          "records": [
            "不發推薦仍公佈灣寬事實，侯途能按已知限制安排。",
            "已知灣寬仍照實提供。"
          ]
        }
      }
    ]
  },
  "spirit.v07.s01": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "點圖人魏點",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.s01.deep-daily-object",
        "title": "圖紙針點",
        "text": "漏點被針孔穿掉，背墊留下墨圈。\n翻背墊可辨是紙損不是觀測者沒看見。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "圖紙針點",
        "lines": [
          "漏點被針孔穿掉，背墊留下墨圈。",
          "翻背墊可辨是紙損不是觀測者沒看見。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.s01.deep-daily-object",
        "emphasis": [
          "漏點被針孔穿掉，背墊留下"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽點圖人魏點回應處理結果",
        "lines": [
          "魏點向白弧說明自己裝紙不穩。",
          "她願核錯因，不替學徒收回發現。"
        ],
        "decisionNode": "spirit.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "漏點更正附針孔原因，白弧保留原觀測字。",
            "學徒發現仍留原字。"
          ],
          "records": [
            "學徒核法展示背墊，魏點下次先校固定紙角。",
            "固定紙角先行校驗。"
          ]
        }
      }
    ]
  },
  "spirit.v07.s02": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "舟型匠杜翼",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.s02.deep-daily-object",
        "title": "逆風帆肋",
        "text": "雀青舟帆肋可轉，普通舟肋固定。\n無載風箱試兩肋，轉肋能收小迎風面。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "逆風帆肋",
        "lines": [
          "雀青舟帆肋可轉，普通舟肋固定。",
          "無載風箱試兩肋，轉肋能收小迎風面。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.s02.deep-daily-object",
        "emphasis": [
          "雀青舟帆肋可轉，普通舟肋"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽舟型匠杜翼回應處理結果",
        "lines": [
          "杜翼請雀青說舟的用途。",
          "他不把選擇逆風路解釋成天生愛冒險。"
        ],
        "decisionNode": "spirit.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "舟型條件補轉肋限制，普通舟不照抄同一路。",
            "普通舟不硬套逆風路。"
          ],
          "records": [
            "個性異常欄撤去留船型，雀青能繼續選合適航線。",
            "雀青可繼續選合適航線。"
          ]
        }
      }
    ]
  },
  "spirit.v07.s03": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "種箱人薄土",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.s03.deep-daily-object",
        "title": "花箱兩土",
        "text": "星路花箱上層新土，下層仍古林根團。\n只比表面兩種土會漏掉根實際處的土層。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "花箱兩土",
        "lines": [
          "星路花箱上層新土，下層仍古林根團。",
          "只比表面兩種土會漏掉根實際處的土層。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.s03.deep-daily-object",
        "emphasis": [
          "星路花箱上層新土，下層仍"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽種箱人薄土回應處理結果",
        "lines": [
          "薄土請宋葉保留根團不急拆。",
          "她承認目前不知哪層影響花，先畫結構。"
        ],
        "decisionNode": "spirit.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "兩土比較記錄層位，宋葉不把箱面土當全部環境。",
            "根層狀態仍保原樣。"
          ],
          "records": [
            "未知原因留根層圖，薄土等可重複試驗再作解釋。",
            "未知不等於先驗失敗。"
          ]
        }
      }
    ]
  },
  "spirit.v07.s04": {
    "rooms": [
      "星河測量臺",
      "雙解草稿室",
      "旅人詢問亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "榜工林序",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v07.s04.deep-daily-object",
        "title": "排名漏聯",
        "text": "服從榜缺諮詢後自行離開的人，編號並非連續。\n受付聯裡有這些人，說明漏錄不是無人求助。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v07.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "排名漏聯",
        "lines": [
          "服從榜缺諮詢後自行離開的人，編號並非連續。",
          "受付聯裡有這些人，說明漏錄不是無人求助。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v07.s04.deep-daily-object",
        "emphasis": [
          "服從榜缺諮詢後自行離開的"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽榜工林序回應處理結果",
        "lines": [
          "林序先把漏聯攤給林策。",
          "她想統計服務不足，不想換個名字繼續給人排名。"
        ],
        "decisionNode": "spirit.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "服從榜撤下封存，漏聯補為實際服務記錄。",
            "實際求助補入服務數。"
          ],
          "records": [
            "需求統計分列未服務項，林序不把離開寫成不配合。",
            "離開不記不配合。"
          ]
        }
      }
    ]
  },
  "spirit.v08.m01": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "分派人金席",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.m01.deep-test-exhibit",
        "title": "座籤轉槽",
        "text": "兩槽共用一條導軌，座籤號自動壓在學籍聯。\n斷開導軌，座位仍可安排而學籍聯不再出號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問分派人金席",
        "lines": [
          "金席只負責擺椅，卻見座籤插進學籍槽。",
          "她把兩隻槽盤並放，座籤無需另籤便可滑過去。"
        ]
      },
      {
        "id": "spirit.v08.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "座籤轉槽",
        "lines": [
          "兩槽共用一條導軌，座籤號自動壓在學籍聯。",
          "斷開導軌，座位仍可安排而學籍聯不再出號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.m01.deep-test-exhibit",
        "emphasis": [
          "兩槽共用一條導軌，座籤號"
        ]
      },
      {
        "id": "spirit.v08.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "用途擴張有具體轉寫入口。",
          "撤預填還要斷開未經許可的流轉。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "用途擴張有具體轉寫入口。"
          },
          {
            "id": "untested",
            "label": "刪今天學籍頁就算徹底阻止擴大用途"
          }
        ],
        "hint": "看座籤導軌是否仍通學籍槽。",
        "requiresEvidence": [
          "spirit.v08.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽分派人金席回應處理結果",
        "lines": [
          "金席把分離導軌示在前臺。",
          "來客能確認自己只選座位沒有入學籍。"
        ],
        "decisionNode": "spirit.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "職業預填撤併斷軌，座籤不再替本人選職業。",
            "座籤不再帶入學籍。"
          ],
          "records": [
            "逐人核用途先說明軌道，願選學籍者另行確認。",
            "願選學籍者另行確認。"
          ]
        }
      }
    ]
  },
  "spirit.v08.m02": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "茶試人甘葉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.m02.deep-test-exhibit",
        "title": "茶盞溫籤",
        "text": "冷盞苦味弱，熱盞濃，而仕途表未記溫度。\n同葉同人換溫答案不同，現有分數無法排除溫差。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "茶盞溫籤",
        "lines": [
          "冷盞苦味弱，熱盞濃，而仕途表未記溫度。",
          "同葉同人換溫答案不同，現有分數無法排除溫差。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.m02.deep-test-exhibit",
        "emphasis": [
          "冷盞苦味弱，熱盞濃，而仕"
        ]
      },
      {
        "id": "spirit.v08.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問茶試人甘葉",
        "lines": [
          "甘葉每天換茶溫，同一人喝的味道會不同。",
          "她請你先讀溫籤，不以茶名推斷人生。"
        ]
      },
      {
        "id": "spirit.v08.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "茶味偏好記錄缺控制條件，不能推出穩定仕途特徵。",
          "此試驗只指出缺口，未證明任何職業適合誰。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "茶味偏好記錄缺控制條件，不能推出穩定仕途特徵。"
          },
          {
            "id": "untested",
            "label": "喝同一種茶就能直接計算適合的職業"
          }
        ],
        "hint": "比較同葉兩溫與分數表缺溫欄。",
        "requiresEvidence": [
          "spirit.v08.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽茶試人甘葉回應處理結果",
        "lines": [
          "甘葉讓溫籤留在桌上。",
          "她願繼續談茶，不願杯子變成定職試卷。"
        ],
        "decisionNode": "spirit.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "仕途分撤去保茶味選項，來客仍可自由點茶。",
            "喝茶仍可自由點選。"
          ],
          "records": [
            "驗證缺口公開列溫差，甘葉拒提供一個新職業標籤。",
            "不補新的職業標籤。"
          ]
        }
      }
    ]
  },
  "spirit.v08.m03": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "改答人段改",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.m03.deep-test-exhibit",
        "title": "受理印深淺",
        "text": "舊墊缺墨，同號正聯仍清晰。\n兩聯邊齒相合，可核是同次受理而非後來仿造。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問改答人段改",
        "lines": [
          "段改拿到回執，卻被說印淺無效。",
          "她請你核空印墊，不願重新答一遍來換深印。"
        ]
      },
      {
        "id": "spirit.v08.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "受理印深淺",
        "lines": [
          "舊墊缺墨，同號正聯仍清晰。",
          "兩聯邊齒相合，可核是同次受理而非後來仿造。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.m03.deep-test-exhibit",
        "emphasis": [
          "舊墊缺墨，同號正聯仍清晰"
        ]
      },
      {
        "id": "spirit.v08.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "回執淺印來自工具，不使改答失效。",
          "受理完成應按同號正聯核，不能要求重複暴露心意。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "回執淺印來自工具，不使改答失效。"
          },
          {
            "id": "untested",
            "label": "印不夠深就說明當事人未提交改答"
          }
        ],
        "hint": "對正聯號與邊齒，再試舊墊墨量。",
        "requiresEvidence": [
          "spirit.v08.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽改答人段改回應處理結果",
        "lines": [
          "段改把回執留在透明袋。",
          "她要能查進度，不想因為缺墨不斷解釋新答案。"
        ],
        "decisionNode": "spirit.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "改答獲護按原受理日生效，段改不被逼回舊答。",
            "改答沿原受理日。"
          ],
          "records": [
            "回執守住連缺墨墊樣，受理人補登記而非改日期。",
            "淺印不被說成未申請。"
          ]
        }
      }
    ]
  },
  "spirit.v08.m04": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "標籤工馮貼",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.m04.deep-test-exhibit",
        "title": "卷標庫存線",
        "text": "庫存線每十張重複同版，名位才後印。\n抽三張相距十號，所謂命格詞完全相同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "卷標庫存線",
        "lines": [
          "庫存線每十張重複同版，名位才後印。",
          "抽三張相距十號，所謂命格詞完全相同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.m04.deep-test-exhibit",
        "emphasis": [
          "庫存線每十張重複同版，名"
        ]
      },
      {
        "id": "spirit.v08.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問標籤工馮貼",
        "lines": [
          "馮貼卷標時留過空白角，今批連號全是同標籤。",
          "她懷疑不是個人測算，願查剩卷而不查來客隱私。"
        ]
      },
      {
        "id": "spirit.v08.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "交易標籤按版量印並非逐人驗證。",
          "仍須儲存交易流向，不把量印當買者有錯。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "交易標籤按版量印並非逐人驗證。"
          },
          {
            "id": "untested",
            "label": "印有個人姓名就代表內容由本人情況算出"
          }
        ],
        "hint": "比相距十號的版詞與後印名位。",
        "requiresEvidence": [
          "spirit.v08.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽標籤工馮貼回應處理結果",
        "lines": [
          "馮貼把空白卷封起。",
          "她不再接將同版詞包裝為終身結論的印單。"
        ],
        "decisionNode": "spirit.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "標籤交易止住收整卷，已買者可查同版事實。",
            "買者不承擔量印錯。"
          ],
          "records": [
            "申訴給出連號副本，馮貼不公開買者姓名。",
            "申訴材料隱去買者名。"
          ]
        }
      }
    ]
  },
  "spirit.v08.m05": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "勾選人何項",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.m05.deep-test-exhibit",
        "title": "勾選紙重影",
        "text": "凸點正落研究格，前聯無筆墨。\n移板後壓紙不留勾，主動筆跡可與壓痕分辨。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問勾選人何項",
        "lines": [
          "何項只勾收信，背聯卻壓出願研究一勾。",
          "她指出背板凸點，空紙壓上也會留下痕。"
        ]
      },
      {
        "id": "spirit.v08.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "勾選紙重影",
        "lines": [
          "凸點正落研究格，前聯無筆墨。",
          "移板後壓紙不留勾，主動筆跡可與壓痕分辨。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.m05.deep-test-exhibit",
        "emphasis": [
          "凸點正落研究格，前聯無筆"
        ]
      },
      {
        "id": "spirit.v08.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "確認用途應辨主動勾與機械壓痕。",
          "簡短說明不能彌補錯誤勾選工具。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "確認用途應辨主動勾與機械壓痕。"
          },
          {
            "id": "untested",
            "label": "背聯有勾就一定是本人主動同意"
          }
        ],
        "hint": "看是否有筆墨，再用空紙壓凸點。",
        "requiresEvidence": [
          "spirit.v08.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽勾選人何項回應處理結果",
        "lines": [
          "何項重填只勾收信。",
          "她請受理者把不選研究保留為有效狀態。"
        ],
        "decisionNode": "spirit.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "逐項勾選換平板，舊機械勾不進入授權表。",
            "機械壓勾不作授權。"
          ],
          "records": [
            "現場短說明後核前聯墨跡，何項當面確認自己的範圍。",
            "不選研究仍是有效回答。"
          ]
        }
      }
    ]
  },
  "spirit.v08.s01": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "更字工秦對",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.s01.deep-daily-object",
        "title": "刮字薄層",
        "text": "錯字刮薄後下一頁名字透上來。\n兩頁隔開才能看清誰被錯誤關聯。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "刮字薄層",
        "lines": [
          "錯字刮薄後下一頁名字透上來。",
          "兩頁隔開才能看清誰被錯誤關聯。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.s01.deep-daily-object",
        "emphasis": [
          "錯字刮薄後下一頁名字透上"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽更字工秦對回應處理結果",
        "lines": [
          "秦對請關璧保原錯頁。",
          "她不把修得看不見誤寫當成已經通知到人。"
        ],
        "decisionNode": "spirit.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "更正對照用新頁留舊層，關璧可查原誤寫位置。",
            "薄舊頁另存可核。"
          ],
          "records": [
            "受影響人通知附清楚新頁，秦對不轉送透字舊紙。",
            "清新頁送給受影響人。"
          ]
        }
      }
    ]
  },
  "spirit.v08.s02": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "桌工許坐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.s02.deep-daily-object",
        "title": "桌下提袋鉤",
        "text": "自由座位下有提袋鉤卻被問卷箱擋住。\n移開箱後可自行取袋離席，不需從值守背後繞行。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "桌下提袋鉤",
        "lines": [
          "自由座位下有提袋鉤卻被問卷箱擋住。",
          "移開箱後可自行取袋離席，不需從值守背後繞行。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.s02.deep-daily-object",
        "emphasis": [
          "自由座位下有提袋鉤卻被問"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽桌工許坐回應處理結果",
        "lines": [
          "許坐讓柳稚先坐下再試離席。",
          "她不把開著門就當每人都能帶物走。"
        ],
        "decisionNode": "spirit.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "自由座位保留可達鉤，拒答者也可安放提袋。",
            "拒答者也能放提袋。"
          ],
          "records": [
            "離席入口移箱開路，資料歸還不需先補答。",
            "離席不需補答換物。"
          ]
        }
      }
    ]
  },
  "spirit.v08.s03": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "刪檔工陳刪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.s03.deep-daily-object",
        "title": "雙櫃號牌",
        "text": "主櫃刪號但備櫃仍掛同號，舊索引可尋到。\n兩櫃號對齊，才知道撤回沒有傳到備櫃。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "雙櫃號牌",
        "lines": [
          "主櫃刪號但備櫃仍掛同號，舊索引可尋到。",
          "兩櫃號對齊，才知道撤回沒有傳到備櫃。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.s03.deep-daily-object",
        "emphasis": [
          "主櫃刪號但備櫃仍掛同號，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽刪檔工陳刪回應處理結果",
        "lines": [
          "陳刪請孩子核範圍不看全部私頁。",
          "她說明哪些是備份，不把複雜當不能刪的理由。"
        ],
        "decisionNode": "spirit.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "本人撤回傳至雙櫃，孩子拿同號執行回執。",
            "雙櫃執行回執齊給。"
          ],
          "records": [
            "必要項逐項核授權，未獲準的備櫃頁同樣停止使用。",
            "必要項也要獨立獲准。"
          ]
        }
      }
    ]
  },
  "spirit.v08.s04": {
    "rooms": [
      "仙庭用途審席",
      "分派表房",
      "個體覆問屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "繪圖人石線",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v08.s04.deep-daily-object",
        "title": "統計圖座標",
        "text": "總圖點落平均值，旁註卻配一個姓名。\n原資料多個點都在附近，無法推出唯一是誰。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v08.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "統計圖座標",
        "lines": [
          "總圖點落平均值，旁註卻配一個姓名。",
          "原資料多個點都在附近，無法推出唯一是誰。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v08.s04.deep-daily-object",
        "emphasis": [
          "總圖點落平均值，旁註卻配"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽繪圖人石線回應處理結果",
        "lines": [
          "石線請林策看離散點而非添新名。",
          "她願分享整體趨勢，不把畫圖便利當識人能力。"
        ],
        "decisionNode": "spirit.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "猜名名單撤回，總圖保留無名分佈。",
            "總圖保真實分佈。"
          ],
          "records": [
            "限制說明寫平均非個體，石線提醒借圖者不要反推姓名。",
            "平均不反推到個體。"
          ]
        }
      }
    ]
  },
  "spirit.v09.m01": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "分類人盧界",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.m01.deep-test-exhibit",
        "title": "分欄窄尺",
        "text": "窄尺只容固定詞，新答案多半截留在欄外。\n加不適用格能完整放紙，不必剪掉後半句。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問分類人盧界",
        "lines": [
          "盧界試把來客答案塞進兩格，紙尺卻比答句短。",
          "他說一直沒留空格，願先承認表是自己做窄的。"
        ]
      },
      {
        "id": "spirit.v09.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "分欄窄尺",
        "lines": [
          "窄尺只容固定詞，新答案多半截留在欄外。",
          "加不適用格能完整放紙，不必剪掉後半句。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.m01.deep-test-exhibit",
        "emphasis": [
          "窄尺只容固定詞，新答案多"
        ]
      },
      {
        "id": "spirit.v09.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "分欄結構在丟失答案，不是來客缺少有效回答。",
          "擴大分類須先保原句，不能為填格改人話。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "分欄結構在丟失答案，不是來客缺少有效回答。"
          },
          {
            "id": "untested",
            "label": "放不進兩格說明本人回答沒有意義"
          }
        ],
        "hint": "把完整答句對窄尺，觀察被截的後半句。",
        "requiresEvidence": [
          "spirit.v09.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽分類人盧界回應處理結果",
        "lines": [
          "盧界把原長紙裝平夾。",
          "未知與不適用分開，不用一個異常詞蓋住全部。"
        ],
        "decisionNode": "spirit.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "不適用格留原句，來客可不選任何舊類。",
            "空格仍留本人原句。"
          ],
          "records": [
            "分類條件重核用完整答句，盧界保留舊窄尺作錯誤樣。",
            "舊窄尺保錯誤原因。"
          ]
        }
      }
    ]
  },
  "spirit.v09.m02": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "覆測人許雙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.m02.deep-test-exhibit",
        "title": "鏡座共繩",
        "text": "兩鏡同時偏，斷開空樣共繩後各自穩定。\n反例點在兩鏡解除共繩後仍出現。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鏡座共繩",
        "lines": [
          "兩鏡同時偏，斷開空樣共繩後各自穩定。",
          "反例點在兩鏡解除共繩後仍出現。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.m02.deep-test-exhibit",
        "emphasis": [
          "兩鏡同時偏，斷開空樣共繩"
        ]
      },
      {
        "id": "spirit.v09.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問覆測人許雙",
        "lines": [
          "許雙以為兩鏡獨立，看到它們同綁一根緊繩。",
          "她請你看繩隨風牽鏡，不急著保證哪個讀數真。"
        ]
      },
      {
        "id": "spirit.v09.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "反例不能以共繩誤差完全解釋。",
          "須保解除前後兩組資料再獨立覆測。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "反例不能以共繩誤差完全解釋。"
          },
          {
            "id": "untested",
            "label": "兩鏡曾共繩就能丟棄全部反例"
          }
        ],
        "hint": "比解除共繩前後反例點是否保留。",
        "requiresEvidence": [
          "spirit.v09.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽覆測人許雙回應處理結果",
        "lines": [
          "許雙把繫結狀態列進測頁。",
          "她承認所謂雙鏡可能共用故障，不抹去仍出現的點。"
        ],
        "decisionNode": "spirit.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "雙鏡資料連繩狀態儲存，反例有可核時序。",
            "綁繩狀態不被省略。"
          ],
          "records": [
            "獨立覆測用不同固定座，舊共繩樣另標限制。",
            "覆測改用獨立固定座。"
          ]
        }
      }
    ]
  },
  "spirit.v09.m03": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "箱護人簡箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.m03.deep-test-exhibit",
        "title": "箱角焦線",
        "text": "內封袋溫籤未變，原紙中心字未糊。\n外焦線與鎖封邊分離，內頁尚可按號核讀。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問箱護人簡箱",
        "lines": [
          "簡箱看到箱角受熱，原紙只在外緣捲起。",
          "他說不能把焦箱裡的所有字都稱無效。"
        ]
      },
      {
        "id": "spirit.v09.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "箱角焦線",
        "lines": [
          "內封袋溫籤未變，原紙中心字未糊。",
          "外焦線與鎖封邊分離，內頁尚可按號核讀。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.m03.deep-test-exhibit",
        "emphasis": [
          "內封袋溫籤未變，原紙中心"
        ]
      },
      {
        "id": "spirit.v09.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "受火箱要逐頁辨損範圍，不能整箱宣告失去價值。",
          "轉存須保原袋與熱狀態。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "受火箱要逐頁辨損範圍，不能整箱宣告失去價值。"
          },
          {
            "id": "untested",
            "label": "箱外燒黑就說明裡面全部資料已毀"
          }
        ],
        "hint": "核內袋溫籤與紙中心字，不只看箱角。",
        "requiresEvidence": [
          "spirit.v09.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽箱護人簡箱回應處理結果",
        "lines": [
          "簡箱按號裝新外箱。",
          "舊焦角留下，不能用新箱假裝未發生破壞。"
        ],
        "decisionNode": "spirit.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "原紙箱守住逐頁記損，可讀頁繼續供覆核。",
            "可讀頁繼續供覆核。"
          ],
          "records": [
            "沈微轉存保原內袋，簡箱籤明只是換外箱。",
            "新外箱不偽稱未遇火。"
          ]
        }
      }
    ]
  },
  "spirit.v09.m04": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "門告人夏入",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.m04.deep-test-exhibit",
        "title": "告牌覆條",
        "text": "覆條寫永久不適，舊底只寫短期危況。\n兩層膠色不同，覆條沒有核定號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "告牌覆條",
        "lines": [
          "覆條寫永久不適，舊底只寫短期危況。",
          "兩層膠色不同，覆條沒有核定號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.m04.deep-test-exhibit",
        "emphasis": [
          "覆條寫永久不適，舊底只寫"
        ]
      },
      {
        "id": "spirit.v09.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問門告人夏入",
        "lines": [
          "夏入看到異常者被阻，原城約其實允許臨時來客。",
          "她指出告牌下露出的舊字，不替守衛猜一條新法。"
        ]
      },
      {
        "id": "spirit.v09.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "逐人排除來自未經核定的擴大貼條。",
          "城約與臨時危況需分別核，而非憑異常標籤趕人。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "逐人排除來自未經核定的擴大貼條。"
          },
          {
            "id": "untested",
            "label": "告牌新字覆蓋舊字就自動成為正式城約"
          }
        ],
        "hint": "對覆條核定號與底層期限。",
        "requiresEvidence": [
          "spirit.v09.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽門告人夏入回應處理結果",
        "lines": [
          "夏入把原約放到可讀窗。",
          "來客有疑問能核字，不必先被評為正常。"
        ],
        "decisionNode": "spirit.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "入城獲護後貼條撤下封存，實際危況另公告。",
            "實際危況仍另公告。"
          ],
          "records": [
            "原約保全對照兩層，夏入通知曾被誤拒的來客。",
            "曾誤拒來客得到通知。"
          ]
        }
      }
    ]
  },
  "spirit.v09.m05": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "解釋人袁多",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.m05.deep-test-exhibit",
        "title": "例外頁頁籤",
        "text": "索引箭指主說頁，沒有一支箭到例外籤。\n添頁籤後能同次借到，原觀測無需改字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問解釋人袁多",
        "lines": [
          "袁多發現例外頁只放最後一格，借閱者常拿不到。",
          "她把整冊拿出，請你試按索引找例外而不看正文。"
        ]
      },
      {
        "id": "spirit.v09.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "例外頁頁籤",
        "lines": [
          "索引箭指主說頁，沒有一支箭到例外籤。",
          "添頁籤後能同次借到，原觀測無需改字。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.m05.deep-test-exhibit",
        "emphasis": [
          "索引箭指主說頁，沒有一支"
        ]
      },
      {
        "id": "spirit.v09.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "公開限制需同樣可查，不能把例外藏在無索引處。",
          "多種解釋也需標各自尚未覆蓋的事實。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "公開限制需同樣可查，不能把例外藏在無索引處。"
          },
          {
            "id": "untested",
            "label": "例外存在冊尾就等於所有讀者已看見"
          }
        ],
        "hint": "按原索引找例外，檢查是否有可達頁籤。",
        "requiresEvidence": [
          "spirit.v09.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽解釋人袁多回應處理結果",
        "lines": [
          "袁多把例外籤放到書脊。",
          "她不把讀者漏看怪成不會研究。"
        ],
        "decisionNode": "spirit.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "條件與例外同次借出，借閱者能對比範圍。",
            "例外隨主文同借。"
          ],
          "records": [
            "多解各附未覆蓋頁籤，袁多不宣稱任一說全能。",
            "多解各記未覆蓋事實。"
          ]
        }
      }
    ]
  },
  "spirit.v09.s01": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "行動記工楚記",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.s01.deep-daily-object",
        "title": "評語騎縫",
        "text": "評語壓過實際行程格，紙下仍有回程時刻。\n揭開騎縫片能見宋葉完成兩段工作，不是空缺。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "評語騎縫",
        "lines": [
          "評語壓過實際行程格，紙下仍有回程時刻。",
          "揭開騎縫片能見宋葉完成兩段工作，不是空缺。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.s01.deep-daily-object",
        "emphasis": [
          "評語壓過實際行程格，紙下"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽行動記工楚記回應處理結果",
        "lines": [
          "楚記請宋葉先核動作。",
          "她不替當事人換一個聽來更好的性格詞。"
        ],
        "decisionNode": "spirit.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "行動補記留時刻，舊評語標撤不蓋住路線。",
            "路線原時刻仍可查。"
          ],
          "records": [
            "宋葉核定評語只保願公開的動作，楚記不增加人格判斷。",
            "本人可限制公開動作。"
          ]
        }
      }
    ]
  },
  "spirit.v09.s02": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "筆工孟筆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.s02.deep-daily-object",
        "title": "兩筆吸墨",
        "text": "星筆細尖易斷，粗筆能寫溼紙但畫細點困難。\n同紙試兩筆，各自有可查用途。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "兩筆吸墨",
        "lines": [
          "星筆細尖易斷，粗筆能寫溼紙但畫細點困難。",
          "同紙試兩筆，各自有可查用途。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.s02.deep-daily-object",
        "emphasis": [
          "星筆細尖易斷，粗筆能寫溼"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽筆工孟筆回應處理結果",
        "lines": [
          "孟筆先問沈微明天要做哪項記錄。",
          "他不按傳統筆的名望決定哪支才合身份。"
        ],
        "decisionNode": "spirit.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "按實用選筆註明任務，沈微可隨任務再換。",
            "工具隨任務再換。"
          ],
          "records": [
            "兩筆並存各標限制，孟筆不把換筆記作背棄師承。",
            "換筆不記背師承。"
          ]
        }
      }
    ]
  },
  "spirit.v09.s03": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "展榜人池畫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.s03.deep-daily-object",
        "title": "榜會入口題",
        "text": "入口題只收名次，作品尺寸格卻空著。\n不參加者仍有作品送件紙，缺的是合用入口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "榜會入口題",
        "lines": [
          "入口題只收名次，作品尺寸格卻空著。",
          "不參加者仍有作品送件紙，缺的是合用入口。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.s03.deep-daily-object",
        "emphasis": [
          "入口題只收名次，作品尺寸"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽展榜人池畫回應處理結果",
        "lines": [
          "池畫請陶星選公開或私看。",
          "她不把不上榜當沒有創作。"
        ],
        "decisionNode": "spirit.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "榜評語撤後按送件事實記，陶星不需另獲一個名次。",
            "作品事實不需上榜。"
          ],
          "records": [
            "私下作品席有尺寸入口，池畫只向本人同意的人開放。",
            "私席只向獲准者開放。"
          ]
        }
      }
    ]
  },
  "spirit.v09.s04": {
    "rooms": [
      "九霄例外室",
      "原始觀測臺",
      "諮議廣場"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "名牌人童名",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v09.s04.deep-daily-object",
        "title": "舊名透刻",
        "text": "新名牌背面刻舊名，翻轉便可辨原號。\n貼薄紙仍透刻，需重新制無刻底牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v09.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "舊名透刻",
        "lines": [
          "新名牌背面刻舊名，翻轉便可辨原號。",
          "貼薄紙仍透刻，需重新制無刻底牌。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v09.s04.deep-daily-object",
        "emphasis": [
          "新名牌背面刻舊名，翻轉便"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽名牌人童名回應處理結果",
        "lines": [
          "童名請關璧核新牌兩面。",
          "她不以追溯便利要求舊名永遠公開。"
        ],
        "decisionNode": "spirit.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "顯示名換無刻底牌，舊名只留必要私索引。",
            "新牌兩面本人核。"
          ],
          "records": [
            "本人代號也用新底牌，童名不添可猜舊號的紋路。",
            "不添猜舊號的外紋。"
          ]
        }
      }
    ]
  },
  "spirit.v10.m01": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "潮計人湛波",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.m01.deep-test-exhibit",
        "title": "星盤軸砂",
        "text": "清軸後指標順轉，真實潮尺仍兩次反向。\n舊模型從無這種折返，機械修好未消除未知。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問潮計人湛波",
        "lines": [
          "湛波說盤停一會又走，擔心是軸砂卡住。",
          "他拿空盤給你清軸，不把海潮當機械故障就好。"
        ]
      },
      {
        "id": "spirit.v10.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "星盤軸砂",
        "lines": [
          "清軸後指標順轉，真實潮尺仍兩次反向。",
          "舊模型從無這種折返，機械修好未消除未知。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.m01.deep-test-exhibit",
        "emphasis": [
          "清軸後指標順轉，真實潮尺"
        ]
      },
      {
        "id": "spirit.v10.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "器具故障修復後仍有模型未覆蓋的潮況。",
          "不能由盤恢復轉動就恢復預測建議。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "器具故障修復後仍有模型未覆蓋的潮況。"
          },
          {
            "id": "untested",
            "label": "星盤順轉便可照原模型繼續預報"
          }
        ],
        "hint": "比清軸後讀針與獨立潮尺的折返。",
        "requiresEvidence": [
          "spirit.v10.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽潮計人湛波回應處理結果",
        "lines": [
          "湛波把軸砂裝小袋。",
          "潮況另記原數，不拿清軸過程替未來作擔保。"
        ],
        "decisionNode": "spirit.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "星盤建議暫停並列修軸結果，未知仍明確保留。",
            "修軸不等於模型適用。"
          ],
          "records": [
            "只報現況按潮尺時刻，湛波不填算不出的下一潮。",
            "下一潮仍明確留未知。"
          ]
        }
      }
    ]
  },
  "spirit.v10.m02": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "船約人沈航",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.m02.deep-test-exhibit",
        "title": "改航頁留口",
        "text": "改航頁有船型與風況欄，日期欄允許重議。\n預印吉日紙卻封住空口，無法改當天實際條件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "改航頁留口",
        "lines": [
          "改航頁有船型與風況欄，日期欄允許重議。",
          "預印吉日紙卻封住空口，無法改當天實際條件。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.m02.deep-test-exhibit",
        "emphasis": [
          "改航頁有船型與風況欄，日"
        ]
      },
      {
        "id": "spirit.v10.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問船約人沈航",
        "lines": [
          "沈航想選吉日，卻沒看到契約留了改航空口。",
          "她說自己要可執行安排，不一定非得命定日子。"
        ]
      },
      {
        "id": "spirit.v10.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "可更改條件比未獲證據的固定吉日更可執行。",
          "延期也要保雙方可重新議程的入口。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "可更改條件比未獲證據的固定吉日更可執行。"
          },
          {
            "id": "untested",
            "label": "寫一個吉日就能免除所有改航需要"
          }
        ],
        "hint": "開啟契約空口，核風況欄和可重議日期。",
        "requiresEvidence": [
          "spirit.v10.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽船約人沈航回應處理結果",
        "lines": [
          "沈航把改航頁折到前面。",
          "她願等資料，不願只拿一句等天意回港。"
        ],
        "decisionNode": "spirit.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "未知說明後延期保改議口，雙方知道何時再聯絡。",
            "雙方留可重新議程口。"
          ],
          "records": [
            "可行條件寫到開放頁，沈航按實風況調整不是按吉凶。",
            "改航依實際風況再核。"
          ]
        }
      }
    ]
  },
  "spirit.v10.m03": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "報刻人何空",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.m03.deep-test-exhibit",
        "title": "預令空白槽",
        "text": "令日期已刻，依據槽空白，改印痕卻在後層。\n報告紙最早取樣號晚於刻令日期。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問報刻人何空",
        "lines": [
          "何空收到開港令時潮報告還沒寫。",
          "他留下印版槽，能看見一空一滿兩種預置。"
        ]
      },
      {
        "id": "spirit.v10.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "預令空白槽",
        "lines": [
          "令日期已刻，依據槽空白，改印痕卻在後層。",
          "報告紙最早取樣號晚於刻令日期。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.m03.deep-test-exhibit",
        "emphasis": [
          "令日期已刻，依據槽空白，"
        ]
      },
      {
        "id": "spirit.v10.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "開港令先於觀測依據形成。",
          "不得為配合已刻日期補造一份報告。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "開港令先於觀測依據形成。"
          },
          {
            "id": "untested",
            "label": "令上有日期代表已經測夠資料"
          }
        ],
        "hint": "比刻令日與最早取樣號。",
        "requiresEvidence": [
          "spirit.v10.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽報刻人何空回應處理結果",
        "lines": [
          "何空封住現刻版。",
          "下一令按實際報告編號出，不先留一個必須填滿的吉兆槽。"
        ],
        "decisionNode": "spirit.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "觀者拒造報獲護，何空具名保空槽事實。",
            "空槽不被補寫早有據。"
          ],
          "records": [
            "預令保全連取樣流水，後來不能補刻成早有依據。",
            "取樣流水保真實時序。"
          ]
        }
      }
    ]
  },
  "spirit.v10.m04": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "樣瓶人季瓶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.m04.deep-test-exhibit",
        "title": "換標膠色",
        "text": "原籤耐鹽，新籤一浸便掉且背面號不同。\n本海樣瓶口封號仍合原籤，換標籤未改封口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "換標膠色",
        "lines": [
          "原籤耐鹽，新籤一浸便掉且背面號不同。",
          "本海樣瓶口封號仍合原籤，換標籤未改封口。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.m04.deep-test-exhibit",
        "emphasis": [
          "原籤耐鹽，新籤一浸便掉且"
        ]
      },
      {
        "id": "spirit.v10.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問樣瓶人季瓶",
        "lines": [
          "季瓶替瓶洗外壁，發現新膠不耐鹽水。",
          "他請你用空標籤試鹽，不開啟真實潮樣。"
        ]
      },
      {
        "id": "spirit.v10.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "可由膠與封號恢復樣本原來源。",
          "標籤新不等於樣品新，核換標要保完整封口。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "可由膠與封號恢復樣本原來源。"
          },
          {
            "id": "untested",
            "label": "瓶上最新標籤就是唯一可信來源"
          }
        ],
        "hint": "比較耐鹽膠與瓶口原封號。",
        "requiresEvidence": [
          "spirit.v10.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽樣瓶人季瓶回應處理結果",
        "lines": [
          "季瓶把兩種籤壓進乾盒。",
          "真實樣不為演示反覆開瓶，來源鏈繼續保留。"
        ],
        "decisionNode": "spirit.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "本海樣守住按封號查原籤，外籤另作換標證物。",
            "真樣不因示教反覆開。"
          ],
          "records": [
            "換標證物追回連膠樣，季瓶不把錯標籤丟掉了事。",
            "錯標籤保留不丟棄。"
          ]
        }
      }
    ]
  },
  "spirit.v10.m05": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "諮詢舟人柳港",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.m05.deep-test-exhibit",
        "title": "現況卡潮痕",
        "text": "卡時刻在前潮，刻尺新痕已超舊欄。\n新增空格可寫本潮而不蓋掉昨日讀數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問諮詢舟人柳港",
        "lines": [
          "柳港拿昨日現況卡來，今天岸邊潮痕高了一格。",
          "她問能否繼續用，不要求你承諾明日安全。"
        ]
      },
      {
        "id": "spirit.v10.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "現況卡潮痕",
        "lines": [
          "卡時刻在前潮，刻尺新痕已超舊欄。",
          "新增空格可寫本潮而不蓋掉昨日讀數。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.m05.deep-test-exhibit",
        "emphasis": [
          "卡時刻在前潮，刻尺新痕已"
        ]
      },
      {
        "id": "spirit.v10.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "現況諮詢也需時刻與更新邊界。",
          "開放檔案須保舊值，讓讀者辨何時不再適用。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "現況諮詢也需時刻與更新邊界。"
          },
          {
            "id": "untested",
            "label": "沒有預測就不需要給現況標日期"
          }
        ],
        "hint": "比卡時刻與新潮痕，再看舊值是否保留。",
        "requiresEvidence": [
          "spirit.v10.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽諮詢舟人柳港回應處理結果",
        "lines": [
          "柳港自己寫本潮時刻。",
          "她把舊卡留下作對照，不當永不失效的船符。"
        ],
        "decisionNode": "spirit.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "現況諮詢改卡分潮，柳港出發前可查最近一格。",
            "最近現況有時刻。"
          ],
          "records": [
            "開放檔保前後潮並列，未知未來仍留空不補數。",
            "前後潮並列不猜未來。"
          ]
        }
      }
    ]
  },
  "spirit.v10.s01": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "報紙工傅欄",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.s01.deep-daily-object",
        "title": "空欄遮版",
        "text": "空頁本有尚無可靠資料字，印版邊擋住了。\n去擋空印可顯全句，讀者不必猜沉默緣由。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空欄遮版",
        "lines": [
          "空頁本有尚無可靠資料字，印版邊擋住了。",
          "去擋空印可顯全句，讀者不必猜沉默緣由。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.s01.deep-daily-object",
        "emphasis": [
          "空頁本有尚無可靠資料字，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽報紙工傅欄回應處理結果",
        "lines": [
          "傅欄請聞汐選要加哪些現況。",
          "他不以版面空了為由塞進一個吉日。"
        ],
        "decisionNode": "spirit.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "理由刊出修版邊，傅欄保留未知說明原句。",
            "未知理由完整可讀。"
          ],
          "records": [
            "實觀記錄另欄有時刻，空預測欄不被混當已經有解。",
            "現觀與預測分欄。"
          ]
        }
      }
    ]
  },
  "spirit.v10.s02": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "符袋人姚符",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.s02.deep-daily-object",
        "title": "符紙遇溼",
        "text": "星符遇溼墨移，舊字無法作為觀潮記錄核讀。\n同紙空樣淋溼，也會生成像潮紋的痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "符紙遇溼",
        "lines": [
          "星符遇溼墨移，舊字無法作為觀潮記錄核讀。",
          "同紙空樣淋溼，也會生成像潮紋的痕。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.s02.deep-daily-object",
        "emphasis": [
          "星符遇溼墨移，舊字無法作"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽符袋人姚符回應處理結果",
        "lines": [
          "姚符給塗帆一個防水私袋。",
          "她問留符有什麼意義，不把它當港口通行憑證。"
        ],
        "decisionNode": "spirit.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "自願留符放私袋，塗帆照實際潮況安排航行。",
            "私人紀念用途仍尊重。"
          ],
          "records": [
            "說明符不作證據附溼樣，姚符仍尊重私人紀念用途。",
            "溼紋不當潮測證據。"
          ]
        }
      }
    ]
  },
  "spirit.v10.s03": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "後訪人安休",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.s03.deep-daily-object",
        "title": "問椅硬角",
        "text": "候椅硬角壓在傷背，坐下無法休息。\n轉到軟椅後才可安穩放包，訪談紙不用立刻填寫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "問椅硬角",
        "lines": [
          "候椅硬角壓在傷背，坐下無法休息。",
          "轉到軟椅後才可安穩放包，訪談紙不用立刻填寫。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.s03.deep-daily-object",
        "emphasis": [
          "候椅硬角壓在傷背，坐下無"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽後訪人安休回應處理結果",
        "lines": [
          "安休先問舟客要水還是安靜。",
          "她讓林策知道留入口可以不緊貼著人等答案。"
        ],
        "decisionNode": "spirit.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "舟客先休息得安靜椅，林策只留可選聯絡紙。",
            "休息不附後訪義務。"
          ],
          "records": [
            "後訪入口在離開時可自行取，安休不替舟客預約。",
            "來客可自行取聯絡紙。"
          ]
        }
      }
    ]
  },
  "spirit.v10.s04": {
    "rooms": [
      "界海觀潮臺",
      "未知樣本室",
      "自願諮詢港"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "試瓶工趙析",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v10.s04.deep-daily-object",
        "title": "瓶塞滲線",
        "text": "同法試瓶一塞漏氣一塞不漏，結果不能直接合成。\n塞旁滲線留下不同處理狀態，須逐瓶標。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v10.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "瓶塞滲線",
        "lines": [
          "同法試瓶一塞漏氣一塞不漏，結果不能直接合成。",
          "塞旁滲線留下不同處理狀態，須逐瓶標。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v10.s04.deep-daily-object",
        "emphasis": [
          "同法試瓶一塞漏氣一塞不漏"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽試瓶工趙析回應處理結果",
        "lines": [
          "趙析將瓶擺開不先挑漂亮的一隻。",
          "她請沈微說哪些條件仍不清楚。"
        ],
        "decisionNode": "spirit.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "全部試瓶展示附滲線，觀者能看到失敗條件。",
            "失敗條件也清楚顯示。"
          ],
          "records": [
            "方法推薦停止直到核塞，趙析保原結果不補成功結論。",
            "原結果不補成功結論。"
          ]
        }
      }
    ]
  },
  "spirit.v11.m01": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "索引人葛分",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.m01.deep-test-exhibit",
        "title": "合櫃串頁繩",
        "text": "一條繩跨四種籤，只有天氣籤準共享。\n分繩不影響天氣總數，個人診頁可獨立私存。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問索引人葛分",
        "lines": [
          "葛分收到四區表，串頁繩把診頁和天氣頁綁一起。",
          "她承認只按姓名合櫃，願拆出各自用途籤。"
        ]
      },
      {
        "id": "spirit.v11.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "合櫃串頁繩",
        "lines": [
          "一條繩跨四種籤，只有天氣籤準共享。",
          "分繩不影響天氣總數，個人診頁可獨立私存。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.m01.deep-test-exhibit",
        "emphasis": [
          "一條繩跨四種籤，只有天氣"
        ]
      },
      {
        "id": "spirit.v11.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "共用索引不能把不同授權綁成共同命格。",
          "環境共享與個人記錄應有分開的流轉線。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "共用索引不能把不同授權綁成共同命格。"
          },
          {
            "id": "untested",
            "label": "同名出現在四表就表示都能共享用途"
          }
        ],
        "hint": "對四種用途籤，再核共享限項。",
        "requiresEvidence": [
          "spirit.v11.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽索引人葛分回應處理結果",
        "lines": [
          "葛分把四種繩分別掛號。",
          "共享件只核來源，不再按名字連出個人命格。"
        ],
        "decisionNode": "spirit.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "用途索引分開保原籤，天氣可共享診頁不隨行。",
            "診頁不跟共享天氣走。"
          ],
          "records": [
            "命格欄撤掉斷合繩，葛分通知各區停止舊串頁流轉。",
            "各區停止舊合繩流轉。"
          ]
        }
      }
    ]
  },
  "spirit.v11.m02": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "跨區測工秋程",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.m02.deep-test-exhibit",
        "title": "雨值單位片",
        "text": "同高水杯在礦尺讀一寸，海尺讀十分。\n換單位後仍有鹽潮偏差，雨量不能直接代海潮。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雨值單位片",
        "lines": [
          "同高水杯在礦尺讀一寸，海尺讀十分。",
          "換單位後仍有鹽潮偏差，雨量不能直接代海潮。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.m02.deep-test-exhibit",
        "emphasis": [
          "同高水杯在礦尺讀一寸，海"
        ]
      },
      {
        "id": "spirit.v11.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問跨區測工秋程",
        "lines": [
          "秋程礦區記寸，界海記分，聯報只寫數字。",
          "她帶兩區刻尺，不讓名字相同的單位騙人。"
        ]
      },
      {
        "id": "spirit.v11.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "轉用資料既需單位一致也需現象適用。",
          "單位換對仍不證明雨值可預測潮。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "轉用資料既需單位一致也需現象適用。"
          },
          {
            "id": "untested",
            "label": "把單位統一就能將雨林報告套到界海"
          }
        ],
        "hint": "先換尺，再問兩區實際測的是雨還是潮。",
        "requiresEvidence": [
          "spirit.v11.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽跨區測工秋程回應處理結果",
        "lines": [
          "秋程在每表頭寫現象與單位。",
          "她不給聯報一個看似方便的通用環境數。"
        ],
        "decisionNode": "spirit.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "逐區範圍註明雨與潮，舊套值頁保留警示。",
            "雨與潮各自標範圍。"
          ],
          "records": [
            "各地檢驗分別測實際現象，秋程不拿同單位當同條件。",
            "同單位仍不當同現象。"
          ]
        }
      }
    ]
  },
  "spirit.v11.m03": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "拒答站人白拒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.m03.deep-test-exhibit",
        "title": "拒答牌壓槽",
        "text": "槽寬合拒答牌，封片加後只能插同意牌。\n卸空樣封片即可插回兩牌，櫃內流程仍可執行。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拒答站人白拒",
        "lines": [
          "白拒的牌被說沒用，站口槽其實剛被封。",
          "她帶原槽圖，請你核封片不是個人態度。"
        ]
      },
      {
        "id": "spirit.v11.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "拒答牌壓槽",
        "lines": [
          "槽寬合拒答牌，封片加後只能插同意牌。",
          "卸空樣封片即可插回兩牌，櫃內流程仍可執行。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.m03.deep-test-exhibit",
        "emphasis": [
          "槽寬合拒答牌，封片加後只"
        ]
      },
      {
        "id": "spirit.v11.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "拒答入口被實際封窄，自願須修站口設施。",
          "地方協議不該只留在口號欄。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "拒答入口被實際封窄，自願須修站口設施。"
          },
          {
            "id": "untested",
            "label": "告示允許拒答就表示站口無須改動"
          }
        ],
        "hint": "用兩牌試封片前後槽寬。",
        "requiresEvidence": [
          "spirit.v11.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽拒答站人白拒回應處理結果",
        "lines": [
          "白拒把兩牌並列給新值守。",
          "每班開站先試拒答牌是否真能入。"
        ],
        "decisionNode": "spirit.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "各站入口獲護後拆封片，拒答也領真實受理號。",
            "拒答領取真實受理號。"
          ],
          "records": [
            "地方協議保全附槽圖，白拒說明硬體限制如何發生。",
            "地方協議附實際槽圖。"
          ]
        }
      }
    ]
  },
  "spirit.v11.m04": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "轉班人聞出",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.m04.deep-test-exhibit",
        "title": "名聯三次戳",
        "text": "第一戳是開放課，第二戳改異常，第三戳才封閉。\n改戳無本人核號，地方申請紙仍有效。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "名聯三次戳",
        "lines": [
          "第一戳是開放課，第二戳改異常，第三戳才封閉。",
          "改戳無本人核號，地方申請紙仍有效。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.m04.deep-test-exhibit",
        "emphasis": [
          "第一戳是開放課，第二戳改"
        ]
      },
      {
        "id": "spirit.v11.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問轉班人聞出",
        "lines": [
          "聞出申請普通課程，名單卻送封閉班。",
          "她留每次轉送回執，願查流向不願重新做命格試。"
        ]
      },
      {
        "id": "spirit.v11.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "名單在中轉站擅改用途，而非本人選封閉課程。",
          "退出處理與追流轉鏈須保三次原戳。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "名單在中轉站擅改用途，而非本人選封閉課程。"
          },
          {
            "id": "untested",
            "label": "最後戳寫封閉就代表本人最初申請封閉"
          }
        ],
        "hint": "按三戳時序核原申請用途。",
        "requiresEvidence": [
          "spirit.v11.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽轉班人聞出回應處理結果",
        "lines": [
          "聞出拿回開放課聯。",
          "她不因退出封閉班就被剝奪所有學習入口。"
        ],
        "decisionNode": "spirit.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "退出獲護後恢復開放申請，三次戳保作來源記錄。",
            "開放申請仍可繼續。"
          ],
          "records": [
            "流轉鏈截下查第二站，聞出收到不再轉送的憑據。",
            "本人得不再轉送憑據。"
          ]
        }
      }
    ]
  },
  "spirit.v11.m05": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "限制檔人許限",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.m05.deep-test-exhibit",
        "title": "檔案缺邊籤",
        "text": "主圖能單獨取走，窄籤留夾底無人核點。\n繫結同號夾後兩頁同出，舊限制文字無需重寫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問限制檔人許限",
        "lines": [
          "許限把限制頁剪成窄籤，借閱常漏拿。",
          "她拿完整對照頁，請你試只抽主圖會留下什麼。"
        ]
      },
      {
        "id": "spirit.v11.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "檔案缺邊籤",
        "lines": [
          "主圖能單獨取走，窄籤留夾底無人核點。",
          "繫結同號夾後兩頁同出，舊限制文字無需重寫。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.m05.deep-test-exhibit",
        "emphasis": [
          "主圖能單獨取走，窄籤留夾"
        ]
      },
      {
        "id": "spirit.v11.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "共享限制應和對應資料一起可取得。",
          "自主諮詢也須能查該地實際條件，而非照抄總圖。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "共享限制應和對應資料一起可取得。"
          },
          {
            "id": "untested",
            "label": "限制檔有存就不用確認諮詢者拿得到"
          }
        ],
        "hint": "按原借法抽主圖，核窄籤是否隨行。",
        "requiresEvidence": [
          "spirit.v11.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽限制檔人許限回應處理結果",
        "lines": [
          "許限改為同號夾核兩頁。",
          "她不要求來客會讀隱蔽索引才配得完整資料。"
        ],
        "decisionNode": "spirit.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "各地自主席用本地同號夾，限制隨詢問內容同行。",
            "本地限頁同號隨詢。"
          ],
          "records": [
            "共享限制檔建立雙頁點收，借者能核自己取得範圍。",
            "雙頁取件可自行核範圍。"
          ]
        }
      }
    ]
  },
  "spirit.v11.s01": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "故事人餘夢",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.s01.deep-daily-object",
        "title": "夢畫折邊",
        "text": "夢畫背面寫可講故事，正面卻被蓋觀測章。\n折邊原字未改，故事未獲預測用途授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "夢畫折邊",
        "lines": [
          "夢畫背面寫可講故事，正面卻被蓋觀測章。",
          "折邊原字未改，故事未獲預測用途授權。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.s01.deep-daily-object",
        "emphasis": [
          "夢畫背面寫可講故事，正面"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽故事人餘夢回應處理結果",
        "lines": [
          "餘夢請礦工先選講到哪裡。",
          "他不把生動的夢自動當科學樣本。"
        ],
        "decisionNode": "spirit.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "只作口述故事退觀測章，聽者知道是個人敘述。",
            "夢仍屬個人口述。"
          ],
          "records": [
            "徵詢聽眾記不記同時問講者，餘夢不靠一個同意覆蓋所有人。",
            "兩方同意不互相替代。"
          ]
        }
      }
    ]
  },
  "spirit.v11.s02": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "環境記工傅風",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.s02.deep-daily-object",
        "title": "空名單接線",
        "text": "環境表可獨立匯風數，名單插口原是可選件。\n拔空名單接線，風總數仍照常記錄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空名單接線",
        "lines": [
          "環境表可獨立匯風數，名單插口原是可選件。",
          "拔空名單接線，風總數仍照常記錄。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.s02.deep-daily-object",
        "emphasis": [
          "環境表可獨立匯風數，名單"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽環境記工傅風回應處理結果",
        "lines": [
          "傅風把空冊交給聞葉。",
          "他讓總署自己說明姓名為何必要，不替它編需求。"
        ],
        "decisionNode": "spirit.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "環境資料受理用獨立線路，空名冊不算不完整。",
            "空名冊不記缺件。"
          ],
          "records": [
            "需求依據公開前不收姓名，傅風保可用環境數。",
            "未明需求不收姓名。"
          ]
        }
      }
    ]
  },
  "spirit.v11.s03": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "分歧課人羅試",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.s03.deep-daily-object",
        "title": "雙說分界籤",
        "text": "兩假設在低鹽時預測一樣，高鹽時才分開。\n原試瓶全低鹽，無論結果都分不出誰更合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "雙說分界籤",
        "lines": [
          "兩假設在低鹽時預測一樣，高鹽時才分開。",
          "原試瓶全低鹽，無論結果都分不出誰更合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.s03.deep-daily-object",
        "emphasis": [
          "兩假設在低鹽時預測一樣，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽分歧課人羅試回應處理結果",
        "lines": [
          "羅試邀請聞汐和沈微各標可分條件。",
          "她不把爭論先投票成一個正確答案。"
        ],
        "decisionNode": "spirit.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "兩假設並列標低鹽不可分，讀者知道目前證據限度。",
            "低鹽不可分明確註明。"
          ],
          "records": [
            "共試改高鹽對照，羅試先記錄兩人各自預期再測。",
            "先寫兩種預期再實測。"
          ]
        }
      }
    ]
  },
  "spirit.v11.s04": {
    "rooms": [
      "跨區用途廳",
      "共同觀測室",
      "各地拒答接應站"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "獎紙人林課",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v11.s04.deep-daily-object",
        "title": "獎狀壓名",
        "text": "獎狀名單壓在共同作業之上，柳稚名字遮了學員。\n移開紙籤可見每頁都有獨立觀察貢獻。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v11.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "獎狀壓名",
        "lines": [
          "獎狀名單壓在共同作業之上，柳稚名字遮了學員。",
          "移開紙籤可見每頁都有獨立觀察貢獻。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v11.s04.deep-daily-object",
        "emphasis": [
          "獎狀名單壓在共同作業之上"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽獎紙人林課回應處理結果",
        "lines": [
          "林課讓學員自己指自己的頁。",
          "她不把拒收命定獎改成另一張獨佔功勞的獎。"
        ],
        "decisionNode": "spirit.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "開教學獎狀註明共同貢獻，柳稚不被寫作早知結局。",
            "共同貢獻按授權署名。"
          ],
          "records": [
            "課程作品替代單人獎，林課保每個獲准署名的來源。",
            "作品不變單人預知獎。"
          ]
        }
      }
    ]
  },
  "spirit.v12.m01": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "門試人齊門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.m01.deep-test-exhibit",
        "title": "門題翻板",
        "text": "背軸卡片只准正面，取卡後需求面可翻出。\n兩面字同批刻，禁翻片是後來附加。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問門試人齊門",
        "lines": [
          "齊門做翻板本供詢問需求，今板固定在信念面。",
          "她願開背軸，看看另一面是否仍能使用。"
        ]
      },
      {
        "id": "spirit.v12.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "門題翻板",
        "lines": [
          "背軸卡片只准正面，取卡後需求面可翻出。",
          "兩面字同批刻，禁翻片是後來附加。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.m01.deep-test-exhibit",
        "emphasis": [
          "背軸卡片只准正面，取卡後"
        ]
      },
      {
        "id": "spirit.v12.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "准入信念試來自後加固定片，不是星臺唯一設計。",
          "改需求詢問要讓實際入口能自由翻面。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "准入信念試來自後加固定片，不是星臺唯一設計。"
          },
          {
            "id": "untested",
            "label": "正面刻信念就說明本來只准信者進入"
          }
        ],
        "hint": "核背軸附片與兩面刻字時序。",
        "requiresEvidence": [
          "spirit.v12.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽門試人齊門回應處理結果",
        "lines": [
          "齊門把翻面把手移到來客側。",
          "她讓值守說明功能，不檢查誰相信哪一面字。"
        ],
        "decisionNode": "spirit.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "信念試撤後拆禁片，來客直接進入問答席。",
            "來客不先證明信念。"
          ],
          "records": [
            "需求面啟用仍容不回答，齊門不把需求變另一項資格。",
            "需求也可選擇不答。"
          ]
        }
      }
    ]
  },
  "spirit.v12.m02": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "核答人若白",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.m02.deep-test-exhibit",
        "title": "空格筆壓",
        "text": "硬尖壓痕深於原軟字，底墊印另留一行代填號。\n代填時刻晚於本人封頁，未有再授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "空格筆壓",
        "lines": [
          "硬尖壓痕深於原軟字，底墊印另留一行代填號。",
          "代填時刻晚於本人封頁，未有再授權。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.m02.deep-test-exhibit",
        "emphasis": [
          "硬尖壓痕深於原軟字，底墊"
        ]
      },
      {
        "id": "spirit.v12.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問核答人若白",
        "lines": [
          "若白沒填職業，空格卻有別人的筆壓。",
          "她帶自己用的軟筆，新添字是硬尖筆寫下。"
        ]
      },
      {
        "id": "spirit.v12.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "代答發生在本人封頁後，不能當默許補全。",
          "核欄需展示真實代填來源，不要求本人解釋空白。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "代答發生在本人封頁後，不能當默許補全。"
          },
          {
            "id": "untested",
            "label": "空格後來有字就表示本人最終選了那個答案"
          }
        ],
        "hint": "比筆壓與封頁時刻，再查代填號。",
        "requiresEvidence": [
          "spirit.v12.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽核答人若白回應處理結果",
        "lines": [
          "若白堅持空格仍為空。",
          "她願核哪些字是自己寫，不願被問什麼時候才決定。"
        ],
        "decisionNode": "spirit.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "未授權代答清掉保硬壓原頁，空白在有效聯保留。",
            "空白繼續在有效聯。"
          ],
          "records": [
            "逐欄核定只收本人確認項，若白可以繼續不填職業。",
            "若白不需承諾何時決定。"
          ]
        }
      }
    ]
  },
  "spirit.v12.m03": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "籤紙工溫印",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.m03.deep-test-exhibit",
        "title": "偽印缺齒",
        "text": "公開新模雙齒對稱，偽模一邊缺且號碼重複。\n三張不同名籤同流水號，不合逐件核定規則。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問籤紙工溫印",
        "lines": [
          "溫印發現命籤印模少一齒，外臺說是新版。",
          "他拿公開空模圖比，不訪問籤主私人答案。"
        ]
      },
      {
        "id": "spirit.v12.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "偽印缺齒",
        "lines": [
          "公開新模雙齒對稱，偽模一邊缺且號碼重複。",
          "三張不同名籤同流水號，不合逐件核定規則。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.m03.deep-test-exhibit",
        "emphasis": [
          "公開新模雙齒對稱，偽模一"
        ]
      },
      {
        "id": "spirit.v12.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "偽籤可由模齒和重複流水查證。",
          "籤主退出不需先證明自己不相信它。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "偽籤可由模齒和重複流水查證。"
          },
          {
            "id": "untested",
            "label": "籤寫姓名就必定是星臺正式終身結論"
          }
        ],
        "hint": "比公開模齒與三籤流水號。",
        "requiresEvidence": [
          "spirit.v12.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽籤紙工溫印回應處理結果",
        "lines": [
          "溫印把偽模圖貼在核驗處。",
          "他說明印驗只能查來源，星臺也不發終生命定。"
        ],
        "decisionNode": "spirit.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "籤主退出獲護帶原票憑據，外臺不能扣作不信罰金。",
            "退出不另收不信罰金。"
          ],
          "records": [
            "偽印票據保全按號串案，溫印不公開受騙者姓名。",
            "受騙者姓名不公開。"
          ]
        }
      }
    ]
  },
  "spirit.v12.m04": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "檔護人初檔",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.m04.deep-test-exhibit",
        "title": "未知頁試蠟",
        "text": "封蠟只在頁邊，中央未知字仍可看。\n啟空樣須毀一次封號，原檔沒有被另寫完整答案的痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "未知頁試蠟",
        "lines": [
          "封蠟只在頁邊，中央未知字仍可看。",
          "啟空樣須毀一次封號，原檔沒有被另寫完整答案的痕。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.m04.deep-test-exhibit",
        "emphasis": [
          "封蠟只在頁邊，中央未知字"
        ]
      },
      {
        "id": "spirit.v12.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問檔護人初檔",
        "lines": [
          "初檔封頁防潮，圍檔者說蠟封就是隱藏答案。",
          "她準備空頁封樣，不讀私密問答來反駁。"
        ]
      },
      {
        "id": "spirit.v12.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "防潮封邊不是有隱藏結論的證據。",
          "公開限制可用授權副頁，原檔仍須防護。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "防潮封邊不是有隱藏結論的證據。"
          },
          {
            "id": "untested",
            "label": "頁邊封蠟就證明中央藏有確定答案"
          }
        ],
        "hint": "看蠟位置與中央文字，核封號是否改動。",
        "requiresEvidence": [
          "spirit.v12.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽檔護人初檔回應處理結果",
        "lines": [
          "初檔把空封樣放到桌上。",
          "她解釋儲存方法，不用編一個答案平息圍觀。"
        ],
        "decisionNode": "spirit.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "未知原檔守住保封號，授權讀者仍可檢視現有字。",
            "授權讀者仍可查原字。"
          ],
          "records": [
            "限制副頁公開說明未知，初檔不為證明開放毀掉原檔。",
            "防潮原檔不為證明開放而毀。"
          ]
        }
      }
    ]
  },
  "spirit.v12.m05": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "後席人明翌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.m05.deep-test-exhibit",
        "title": "問答席值牌",
        "text": "三牌一有新測一舊測一無樣，值牌卻統一寫已答。\n分開樣時刻後只能第一牌給當前資料。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問後席人明翌",
        "lines": [
          "明翌願接班卻不知哪些題能給現況哪些要留空。",
          "她給你看未結問牌，想學判斷邊界而非學神諭。"
        ]
      },
      {
        "id": "spirit.v12.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "問答席值牌",
        "lines": [
          "三牌一有新測一舊測一無樣，值牌卻統一寫已答。",
          "分開樣時刻後只能第一牌給當前資料。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.m05.deep-test-exhibit",
        "emphasis": [
          "三牌一有新測一舊測一無樣"
        ]
      },
      {
        "id": "spirit.v12.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "交班需要傳遞證據狀態與未答專案。",
          "接手的人可以說未知，不應只繼承一塊已答牌。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "交班需要傳遞證據狀態與未答專案。"
          },
          {
            "id": "untested",
            "label": "前任寫已答就無需查三牌證據狀態"
          }
        ],
        "hint": "對三牌樣時刻和無樣袋，再核值牌。",
        "requiresEvidence": [
          "spirit.v12.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽後席人明翌回應處理結果",
        "lines": [
          "明翌換三格狀態牌。",
          "她能給當前資訊，也能具名留下還不知道的問題。"
        ],
        "decisionNode": "spirit.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "留臺守諮詢時明翌仍輪值接問，你不壟斷判斷權。",
            "明翌仍實際輪值接問。"
          ],
          "records": [
            "離臺走訪前交未結牌與聯絡口，明翌獨立說明證據限度。",
            "未答牌沿交接繼續查。"
          ]
        }
      }
    ]
  },
  "spirit.v12.s01": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "慶典人周白",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.s01.deep-daily-object",
        "title": "職欄空牌",
        "text": "空職牌被慶典員預夾花匠字，背面仍未籤。\n拆夾片不破牌，可恢復孩子原來的空白。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "職欄空牌",
        "lines": [
          "空職牌被慶典員預夾花匠字，背面仍未籤。",
          "拆夾片不破牌，可恢復孩子原來的空白。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.s01.deep-daily-object",
        "emphasis": [
          "空職牌被慶典員預夾花匠字"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽慶典人周白回應處理結果",
        "lines": [
          "周白請孩子決定要不要站上臺。",
          "她不拿全場等著當必須宣佈職業的理由。"
        ],
        "decisionNode": "spirit.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "代宣取消還空牌，主持按孩子願公開的內容介紹。",
            "空牌歸孩子保管。"
          ],
          "records": [
            "孩子說尚未決定後不被追加問答，周白把空牌留給本人。",
            "不上臺也不受責問。"
          ]
        }
      }
    ]
  },
  "spirit.v12.s02": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "改稿工董句",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.s02.deep-daily-object",
        "title": "必然字墊印",
        "text": "必然兩字劃掉仍印在下聯，讀者可能只拿下聯。\n隔開兩聯才見更正沒有傳到副本。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "必然字墊印",
        "lines": [
          "必然兩字劃掉仍印在下聯，讀者可能只拿下聯。",
          "隔開兩聯才見更正沒有傳到副本。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.s02.deep-daily-object",
        "emphasis": [
          "必然兩字劃掉仍印在下聯，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽改稿工董句回應處理結果",
        "lines": [
          "董句帶新碳紙請望書核句。",
          "她知道公開更正還要確認每一份真的改了。"
        ],
        "decisionNode": "spirit.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "改稿過程公開示雙聯差，董句召回舊副本更正。",
            "舊副本被主動召回。"
          ],
          "records": [
            "條件說明補發同號副聯，望書不再讓必然透在背頁。",
            "必然不留透墨背影。"
          ]
        }
      }
    ]
  },
  "spirit.v12.s03": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "學徒池問",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.s03.deep-daily-object",
        "title": "空鏡裝孔",
        "text": "空鏡孔距對應兩種星片，沒有唯一內定位置。\n裝任一種均需先校方向，留言也未標答案。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空鏡裝孔",
        "lines": [
          "空鏡孔距對應兩種星片，沒有唯一內定位置。",
          "裝任一種均需先校方向，留言也未標答案。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.s03.deep-daily-object",
        "emphasis": [
          "空鏡孔距對應兩種星片，沒"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽學徒池問回應處理結果",
        "lines": [
          "池問把自己猜的答案放一邊。",
          "他請沈微先教校鏡，而不是問老師暗示什麼。"
        ],
        "decisionNode": "spirit.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "一起實測先標片號與方向，池問保自己的原猜作比較。",
            "原猜保作可對照項。"
          ],
          "records": [
            "先列可問題目再選片，空鏡不被當成藏答案的謎題。",
            "空鏡不當命定謎題。"
          ]
        }
      }
    ]
  },
  "spirit.v12.s04": {
    "rooms": [
      "新星臺問答席",
      "未知檔案室",
      "自由改答庭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "友人夏信",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "spirit.v12.s04.deep-daily-object",
        "title": "會面紙可改線",
        "text": "會面紙日期格有可改線，聯絡格獨立留著。\n改日期不切斷聯絡，遠行無需靠固定歸期證明友情。"
      }
    ],
    "beforeDecision": [
      {
        "id": "spirit.v12.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "會面紙可改線",
        "lines": [
          "會面紙日期格有可改線，聯絡格獨立留著。",
          "改日期不切斷聯絡，遠行無需靠固定歸期證明友情。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "spirit.v12.s04.deep-daily-object",
        "emphasis": [
          "會面紙日期格有可改線，聯"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "spirit.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽友人夏信回應處理結果",
        "lines": [
          "夏信請聞汐選希望多久聯絡。",
          "她願等變化的安排，不要求星臺替朋友算歸期。"
        ],
        "decisionNode": "spirit.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "自願報平安只留聯絡約，夏信不因未定歸期追問。",
            "未定歸期不證明疏遠。"
          ],
          "records": [
            "可改會面日附更換入口，聞汐能按真實行程重議。",
            "真實行程可再改會面。"
          ]
        }
      }
    ]
  },
  "cloud.v02.m01": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "車工齊轍",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.m01.deep-test-exhibit",
        "title": "私園車轍",
        "text": "私園泥中雙轍一寬一窄，合第三車補換輪。\n橋邊兩車印均同寬，貨角刻號又與轉單合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問車工齊轍",
        "lines": [
          "齊轍拉兩車到橋，只見第三車轉過岔口。",
          "他留下輪緣樣，請你認車不認傳聞。"
        ]
      },
      {
        "id": "cloud.v02.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "私園車轍",
        "lines": [
          "私園泥中雙轍一寬一窄，合第三車補換輪。",
          "橋邊兩車印均同寬，貨角刻號又與轉單合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.m01.deep-test-exhibit",
        "emphasis": [
          "私園泥中雙轍一寬一窄，合"
        ]
      },
      {
        "id": "cloud.v02.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "第三車轉運路徑可由輪差與貨號交叉核。",
          "三次收印不全是橋料實際到場。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "第三車轉運路徑可由輪差與貨號交叉核。"
          },
          {
            "id": "untested",
            "label": "蓋三次印便說明橋邊收了三車"
          }
        ],
        "hint": "比兩處輪距，再核石角號。",
        "requiresEvidence": [
          "cloud.v02.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽車工齊轍回應處理結果",
        "lines": [
          "齊轍把補輪日寫進車冊。",
          "此後收料須記實落地點。"
        ],
        "decisionNode": "cloud.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "兩端點料分別列橋邊與園內，缺額不再只向下端催。",
            "橋邊與私園分列淨數。"
          ],
          "records": [
            "私園轉單封存附車轍圖，齊轍具名說自己見到的岔口。",
            "車轍只核實際路徑。"
          ]
        }
      }
    ]
  },
  "cloud.v02.m02": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "木尺工孟尺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.m02.deep-test-exhibit",
        "title": "舊章遮數",
        "text": "章下八字仍有壓痕，表面寫永久供應。\n樑架只留八孔，舊章未對應新增修理點。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "舊章遮數",
        "lines": [
          "章下八字仍有壓痕，表面寫永久供應。",
          "樑架只留八孔，舊章未對應新增修理點。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.m02.deep-test-exhibit",
        "emphasis": [
          "章下八字仍有壓痕，表面寫"
        ]
      },
      {
        "id": "cloud.v02.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問木尺工孟尺",
        "lines": [
          "孟尺量八根梁，卻見木單用章蓋住數量。",
          "他拿量尺來，願逐根核用途。"
        ]
      },
      {
        "id": "cloud.v02.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "實需可由梁孔與底數核定，永久名目沒有同等工程依據。",
          "改單要保原遮數以追查誰擴大要求。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "實需可由梁孔與底數核定，永久名目沒有同等工程依據。"
          },
          {
            "id": "untested",
            "label": "章大於數字就表示可以無限索木"
          }
        ],
        "hint": "看章下壓痕與樑架實際孔數。",
        "requiresEvidence": [
          "cloud.v02.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽木尺工孟尺回應處理結果",
        "lines": [
          "孟尺把梁孔圖掛在領料處。",
          "新需求要另驗損點，不能沿舊章續收。"
        ],
        "decisionNode": "cloud.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "實需單按八孔出料，餘木不自動計入欠額。",
            "餘木不自動算欠料。"
          ],
          "records": [
            "舊章撤用連原單儲存，孟尺負責實尺核下一次需求。",
            "新需求另驗真實損點。"
          ]
        }
      }
    ]
  },
  "cloud.v02.m03": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "回岸人謝回",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.m03.deep-test-exhibit",
        "title": "催料欄新增線",
        "text": "出發聯無新增行，催料聯底膠壓過結算戳。\n揭膠可見原零欠額，新增線晚於付款。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問回岸人謝回",
        "lines": [
          "謝回票款結了，催料人卻指出另一行命數。",
          "她保留出發副聯，請你別要求她先交了再申訴。"
        ]
      },
      {
        "id": "cloud.v02.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "催料欄新增線",
        "lines": [
          "出發聯無新增行，催料聯底膠壓過結算戳。",
          "揭膠可見原零欠額，新增線晚於付款。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.m03.deep-test-exhibit",
        "emphasis": [
          "出發聯無新增行，催料聯底"
        ]
      },
      {
        "id": "cloud.v02.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "攔回程的條件是在結算後貼加。",
          "旅費與橋料核算不能用這行強連。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "攔回程的條件是在結算後貼加。"
          },
          {
            "id": "untested",
            "label": "最後紙上有命數就代表從出發已同意"
          }
        ],
        "hint": "比膠層與結算戳，再對出發聯。",
        "requiresEvidence": [
          "cloud.v02.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽回岸人謝回回應處理結果",
        "lines": [
          "謝回把出發聯放進乾袋。",
          "她能回岸也能繼續追問，不靠放棄申訴換通行。"
        ],
        "decisionNode": "cloud.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "回程獲護按原零額放行，謝回不籤新增行。",
            "拒命數不失原回程。"
          ],
          "records": [
            "折抵票保全連出發聯，收票處必須說明貼加時序。",
            "貼加時序不能倒改。"
          ]
        }
      }
    ]
  },
  "cloud.v02.m04": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "料棚人楚棚",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.m04.deep-test-exhibit",
        "title": "棚角輪繩",
        "text": "新繩包住兩種角號，原牌只列其中一種。\n拆空繩樣會分成兩堆，實際批次可逐塊核。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "棚角輪繩",
        "lines": [
          "新繩包住兩種角號，原牌只列其中一種。",
          "拆空繩樣會分成兩堆，實際批次可逐塊核。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.m04.deep-test-exhibit",
        "emphasis": [
          "新繩包住兩種角號，原牌只"
        ]
      },
      {
        "id": "cloud.v02.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問料棚人楚棚",
        "lines": [
          "楚棚看見石料角綁新繩，舊收料牌掛在繩下。",
          "他願看清每角號，不從大堆外觀估數量。"
        ]
      },
      {
        "id": "cloud.v02.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "棚中混批不能按單塊樣本概括全部料。",
          "車單和石料要逐批對應，避免多收被藏入舊批。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "棚中混批不能按單塊樣本概括全部料。"
          },
          {
            "id": "untested",
            "label": "棚裡有下端記號就代表整棚皆為同批"
          }
        ],
        "hint": "按新繩內兩種角號分別數料。",
        "requiresEvidence": [
          "cloud.v02.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽料棚人楚棚回應處理結果",
        "lines": [
          "楚棚在空地畫兩批邊界。",
          "料不搬走也能核，棚門另留安全出口。"
        ],
        "decisionNode": "cloud.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "車單石料獲守後分批封號，舊批不替新批沖銷。",
            "舊批不替新批沖銷。"
          ],
          "records": [
            "雲隼清點時楚棚逐角指號，不替管事補缺單。",
            "管事缺單不被代補。"
          ]
        }
      }
    ]
  },
  "cloud.v02.m05": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "驗橋人曾榫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.m05.deep-test-exhibit",
        "title": "驗收插籤槽",
        "text": "下籤窄，底擋留縫讓它滑下；上籤正好停住。\n加等高底擋後兩籤都可停，橋身條件未變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問驗橋人曾榫",
        "lines": [
          "曾榫下端驗籤總掉落，槽只按上籤寬度做。",
          "他拿兩端空籤試槽，問題可在桌上覆現。"
        ]
      },
      {
        "id": "cloud.v02.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "驗收插籤槽",
        "lines": [
          "下籤窄，底擋留縫讓它滑下；上籤正好停住。",
          "加等高底擋後兩籤都可停，橋身條件未變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.m05.deep-test-exhibit",
        "emphasis": [
          "下籤窄，底擋留縫讓它滑下"
        ]
      },
      {
        "id": "cloud.v02.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "雙端驗收需兩端籤都能實際入冊。",
          "現橋試行也要先修記錄入口免漏下端判斷。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "雙端驗收需兩端籤都能實際入冊。"
          },
          {
            "id": "untested",
            "label": "表上寫雙端驗收就表示兩端籤已同等有效"
          }
        ],
        "hint": "用兩種空籤試底擋高度。",
        "requiresEvidence": [
          "cloud.v02.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽驗橋人曾榫回應處理結果",
        "lines": [
          "曾榫把兩籤樣掛到入口。",
          "值班驗槽後才開，不再稱下籤自己掉了便沒意見。"
        ],
        "decisionNode": "cloud.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "雙端籤槽改平擋，兩邊都領同號副聯。",
            "下端收到同號副聯。"
          ],
          "records": [
            "現場試行先收兩種實測籤，曾榫公佈仍待核的點。",
            "試行未核點公開留空。"
          ]
        }
      }
    ]
  },
  "cloud.v02.s01": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "舊棚人餘釘",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.s01.deep-daily-object",
        "title": "餘木舊釘孔",
        "text": "餘木有舊棚成排釘孔，橋料新木無孔。\n按採購號逐根比，餘木未佔公料數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "餘木舊釘孔",
        "lines": [
          "餘木有舊棚成排釘孔，橋料新木無孔。",
          "按採購號逐根比，餘木未佔公料數。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.s01.deep-daily-object",
        "emphasis": [
          "餘木有舊棚成排釘孔，橋料"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽舊棚人餘釘回應處理結果",
        "lines": [
          "餘釘請餘溪自己選留幾根。",
          "他不以歸還為條件要她順便捐掉全部。"
        ],
        "decisionNode": "cloud.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "私木返還連舊孔牌，餘溪留作修自家棚。",
            "餘溪仍可留料修棚。"
          ],
          "records": [
            "自願捐數另籤新聯，未捐部分不再列欠料。",
            "未捐部分不再追繳。"
          ]
        }
      }
    ]
  },
  "cloud.v02.s02": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "坡工石緩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.s02.deep-daily-object",
        "title": "碎坡雨溝",
        "text": "雨溝把碎石推到坡中，防滑欄尾端無落水口。\n冷水試流仍衝同處，不只缺幾根欄杆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "碎坡雨溝",
        "lines": [
          "雨溝把碎石推到坡中，防滑欄尾端無落水口。",
          "冷水試流仍衝同處，不只缺幾根欄杆。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.s02.deep-daily-object",
        "emphasis": [
          "雨溝把碎石推到坡中，防滑"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽坡工石緩回應處理結果",
        "lines": [
          "石緩請高婆從平緩旁道試走。",
          "他說補欄前先處理腳下流砂，不讓扶欄代替穩地。"
        ],
        "decisionNode": "cloud.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "防滑欄補齊也疏水，雨後高婆再核踏面。",
            "雨後踏面重新核。"
          ],
          "records": [
            "旁道先開寫坡度，碎坡修好另行驗收不催高婆試險。",
            "旁道坡度讓高婆先看。"
          ]
        }
      }
    ]
  },
  "cloud.v02.s03": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "花運人枝送",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.s03.deep-daily-object",
        "title": "花盆禮籤",
        "text": "禮簽在盆底，驗票只查盆口舊貢圈。\n翻空盆可見兩標不同用途，花根不必倒出。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "花盆禮籤",
        "lines": [
          "禮簽在盆底，驗票只查盆口舊貢圈。",
          "翻空盆可見兩標不同用途，花根不必倒出。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.s03.deep-daily-object",
        "emphasis": [
          "禮簽在盆底，驗票只查盆口"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽花運人枝送回應處理結果",
        "lines": [
          "枝送把花盆交雲隼看。",
          "她不將私人禮物改叫小額貢品來換放行。"
        ],
        "decisionNode": "cloud.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "私人花返還保禮籤，舊貢圈加停用標。",
            "舊貢圈明確停用。"
          ],
          "records": [
            "物表舊欄更正後，枝送通知盆口查驗也需改規則。",
            "驗票人實際改查禮籤。"
          ]
        }
      }
    ]
  },
  "cloud.v02.s04": {
    "rooms": [
      "礦溪維護站",
      "兩端工料棚",
      "回程票亭"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "鞋庫人鞋禾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v02.s04.deep-daily-object",
        "title": "工鞋鞋楦",
        "text": "楦號合楊岸尺寸，領用盤卻沒下端插孔。\n空楦與共同派工號能交叉核實實際需求。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v02.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "工鞋鞋楦",
        "lines": [
          "楦號合楊岸尺寸，領用盤卻沒下端插孔。",
          "空楦與共同派工號能交叉核實實際需求。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v02.s04.deep-daily-object",
        "emphasis": [
          "楦號合楊岸尺寸，領用盤卻"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽鞋庫人鞋禾回應處理結果",
        "lines": [
          "鞋禾給楊岸試兩雙再走。",
          "她不拿有名字當保證尺寸必然合腳。"
        ],
        "decisionNode": "cloud.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "需求領鞋補下端孔，楊岸穿合身才籤領。",
            "不合腳仍可換鞋。"
          ],
          "records": [
            "工具櫃按尺寸與工序共用，鞋禾不再按來處鎖抽屜。",
            "工具抽屜不按地域鎖。"
          ]
        }
      }
    ]
  },
  "cloud.v03.m01": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "代管人郭庭",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.m01.deep-test-exhibit",
        "title": "鑰袋花粉",
        "text": "鑰袋粉與盆花同色，舊代管號仍印內層。\n收鑰簿卻寫屋空已棄，與實際代管活動衝突。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問代管人郭庭",
        "lines": [
          "郭庭仍替陳雁澆花，鑰袋沾這周花粉。",
          "她願核有限代管，不願被寫成新屋主。"
        ]
      },
      {
        "id": "cloud.v03.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鑰袋花粉",
        "lines": [
          "鑰袋粉與盆花同色，舊代管號仍印內層。",
          "收鑰簿卻寫屋空已棄，與實際代管活動衝突。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.m01.deep-test-exhibit",
        "emphasis": [
          "鑰袋粉與盆花同色，舊代管"
        ]
      },
      {
        "id": "cloud.v03.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "舊屋仍在執行代管，空棄記錄須按事實糾正。",
          "澆花不表示代管人取得永久佔屋權。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "舊屋仍在執行代管，空棄記錄須按事實糾正。"
          },
          {
            "id": "untested",
            "label": "代管人常來就可把房屋記成她的"
          }
        ],
        "hint": "對鑰袋代管號與近期花粉。",
        "requiresEvidence": [
          "cloud.v03.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽代管人郭庭回應處理結果",
        "lines": [
          "郭庭把每週照料籤留門內。",
          "她不替陳雁決定何時搬回來。"
        ],
        "decisionNode": "cloud.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "鑰匙返還後郭庭保留獲准副鑰，代管繼續有限生效。",
            "代管人不變成新屋主。"
          ],
          "records": [
            "委託恢復註明澆花用途，郭庭不被登記為替代戶主。",
            "是否續期等本人選擇。"
          ]
        }
      }
    ]
  },
  "cloud.v03.m02": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "送信人範郵",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.m02.deep-test-exhibit",
        "title": "轉信櫃壓頁",
        "text": "新標插口在舊頁後，櫃輪只讀最前一片。\n移舊頁後新標可到上端，六封封號仍連貫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "轉信櫃壓頁",
        "lines": [
          "新標插口在舊頁後，櫃輪只讀最前一片。",
          "移舊頁後新標可到上端，六封封號仍連貫。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.m02.deep-test-exhibit",
        "emphasis": [
          "新標插口在舊頁後，櫃輪只"
        ]
      },
      {
        "id": "cloud.v03.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送信人範郵",
        "lines": [
          "範郵按新標走到櫃，卻被厚舊頁遮住插口。",
          "她把未拆六信交你看封號，保信不讀信。"
        ]
      },
      {
        "id": "cloud.v03.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "轉送更新停在櫃的讀片順序，不是收件人失聯。",
          "補送應保封號確認每封真正到達。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "轉送更新停在櫃的讀片順序，不是收件人失聯。"
          },
          {
            "id": "untested",
            "label": "六封積信代表收件人撤回聯絡"
          }
        ],
        "hint": "把新標移到讀片位，測試空信路徑。",
        "requiresEvidence": [
          "cloud.v03.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽送信人範郵回應處理結果",
        "lines": [
          "範郵為新標加讀片確認籤。",
          "以後更新先試空信，不憑收了紙就報完成。"
        ],
        "decisionNode": "cloud.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "六信補送逐封取回執，陳雁不用重交私地址。",
            "六封逐封實收核號。"
          ],
          "records": [
            "逐戶入口核讀片次序，範郵列還未成功的轉送點。",
            "未送成功點明確列出。"
          ]
        }
      }
    ]
  },
  "cloud.v03.m03": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "留屋人姜門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.m03.deep-test-exhibit",
        "title": "門簷代管牌",
        "text": "簷下牌與代管聯同號，牌背寫到期可續。\n兵令貼在牌外，未核原到期仍把屋稱無主。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問留屋人姜門",
        "lines": [
          "姜門代管屋怕被趕，拿不出兵隊要的上端戶章。",
          "他帶往返聯，不願替屋主宣誓單一歸屬。"
        ]
      },
      {
        "id": "cloud.v03.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "門簷代管牌",
        "lines": [
          "簷下牌與代管聯同號，牌背寫到期可續。",
          "兵令貼在牌外，未核原到期仍把屋稱無主。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.m03.deep-test-exhibit",
        "emphasis": [
          "簷下牌與代管聯同號，牌背"
        ]
      },
      {
        "id": "cloud.v03.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "有限代管正在有效期內，逐出依據忽略原期限。",
          "保人同時要保原期限，不將有限委託改作永久承諾。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "有限代管正在有效期內，逐出依據忽略原期限。"
          },
          {
            "id": "untested",
            "label": "沒有上端戶章便可當屋無人代管"
          }
        ],
        "hint": "比牌背期限與代管聯，而非只看戶章。",
        "requiresEvidence": [
          "cloud.v03.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽留屋人姜門回應處理結果",
        "lines": [
          "姜門把期限牌擺到可讀處。",
          "續不續等屋主決定，不為保屋先簽永久留下。"
        ],
        "decisionNode": "cloud.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "代管人獲護後按原期住守，兵隊新增要求留查。",
            "保屋不需籤永久住守。"
          ],
          "records": [
            "遷居原單守住附代管期，姜門提供實際執行籤。",
            "有限代管期照實保留。"
          ]
        }
      }
    ]
  },
  "cloud.v03.m04": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "票押人陶押",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.m04.deep-test-exhibit",
        "title": "押條針腳",
        "text": "原袋針細舊，鑰條針粗新且跨付款結戳。\n原費用格只有一程，鑰條並非起初賬項。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "押條針腳",
        "lines": [
          "原袋針細舊，鑰條針粗新且跨付款結戳。",
          "原費用格只有一程，鑰條並非起初賬項。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.m04.deep-test-exhibit",
        "emphasis": [
          "原袋針細舊，鑰條針粗新且"
        ]
      },
      {
        "id": "cloud.v03.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問票押人陶押",
        "lines": [
          "陶押替旅費票縫袋，後來袋口多了收鑰條。",
          "她能說明針線先後，不認定誰想佔屋。"
        ]
      },
      {
        "id": "cloud.v03.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "收鑰條在付款後另縫，不能挪作原票的擔保。",
          "取鑰與追賬需保兩套針線時序。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "收鑰條在付款後另縫，不能挪作原票的擔保。"
          },
          {
            "id": "untested",
            "label": "票袋連鑰條就表示本人出發時同意押鑰"
          }
        ],
        "hint": "看鑰條粗針是否跨過原結戳。",
        "requiresEvidence": [
          "cloud.v03.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽票押人陶押回應處理結果",
        "lines": [
          "陶押拆新線不損原袋。",
          "她把附條另封，票面仍可按原費用繼續使用。"
        ],
        "decisionNode": "cloud.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "陳雁取回鑰匙後附條封存，不用補交永居宣告。",
            "原票仍按一程可用。"
          ],
          "records": [
            "旅費原票保全連針線，陶押具名說明袋原結構。",
            "針線時序給雙方可核。"
          ]
        }
      }
    ]
  },
  "cloud.v03.m05": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯絡工餘聲",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.m05.deep-test-exhibit",
        "title": "屋簿雙頁夾",
        "text": "舊夾單牙只能壓一頁，雙牙樣可留兩頁不改號碼。\n私地址頁另可封袋，公開聯絡不需一起展示。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問聯絡工餘聲",
        "lines": [
          "餘聲只會夾一頁，兩處生活紙常有一頁掉出。",
          "她請陳雁按自己希望的順序放，先試夾能否同存。"
        ]
      },
      {
        "id": "cloud.v03.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "屋簿雙頁夾",
        "lines": [
          "舊夾單牙只能壓一頁，雙牙樣可留兩頁不改號碼。",
          "私地址頁另可封袋，公開聯絡不需一起展示。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.m05.deep-test-exhibit",
        "emphasis": [
          "舊夾單牙只能壓一頁，雙牙"
        ]
      },
      {
        "id": "cloud.v03.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "記錄結構可容多處聯絡，且公開程度須分開。",
          "家鄉敘述不能被一隻舊夾具強迫單選。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "記錄結構可容多處聯絡，且公開程度須分開。"
          },
          {
            "id": "untested",
            "label": "夾只能夾一頁就說明人只能有一個家鄉"
          }
        ],
        "hint": "用雙牙空夾核兩頁與私袋分別存放。",
        "requiresEvidence": [
          "cloud.v03.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽聯絡工餘聲回應處理結果",
        "lines": [
          "餘聲保留兩頁同號。",
          "她不替陳雁選哪一頁才叫真正家。"
        ],
        "decisionNode": "cloud.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "可選聯絡記錄用雙夾，私住址按用途另存。",
            "公開程度獨立可選。"
          ],
          "records": [
            "各自家鄉敘述不必進地址冊，陳雁可只公開一段話。",
            "地址冊不強收家鄉敘述。"
          ]
        }
      }
    ]
  },
  "cloud.v03.s01": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "修碗人沈瓷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.s01.deep-daily-object",
        "title": "碗底修縫",
        "text": "碗底修縫合舊主人照片的裂角，非房屋新購。\n委託票只許修屋，未含處置生活物。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "碗底修縫",
        "lines": [
          "碗底修縫合舊主人照片的裂角，非房屋新購。",
          "委託票只許修屋，未含處置生活物。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.s01.deep-daily-object",
        "emphasis": [
          "碗底修縫合舊主人照片的裂"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽修碗人沈瓷回應處理結果",
        "lines": [
          "沈瓷先修穩碗不急展。",
          "她請禾梁轉問本人，不向遊客講自己的猜測。"
        ],
        "decisionNode": "cloud.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "詢原主意願帶修縫圖，碗暫留安全盒等回覆。",
            "未回覆不視作捐碗。"
          ],
          "records": [
            "暫存標原主號與聯絡處，沈瓷不把未回覆算捐贈。",
            "安全盒有原主號可查。"
          ]
        }
      }
    ]
  },
  "cloud.v03.s02": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "門牌人彭木",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.s02.deep-daily-object",
        "title": "門牌漆底",
        "text": "舊牌底漆完好，新鄰要求只是換名字。\n租約刻號合舊牌，維修不需重刻人名。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "門牌漆底",
        "lines": [
          "舊牌底漆完好，新鄰要求只是換名字。",
          "租約刻號合舊牌，維修不需重刻人名。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.s02.deep-daily-object",
        "emphasis": [
          "舊牌底漆完好，新鄰要求只"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽門牌人彭木回應處理結果",
        "lines": [
          "彭木請陳雁自己念想留的名字。",
          "他說工具能換，姓名不用為了工具方便改。"
        ],
        "decisionNode": "cloud.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "原牌保留補護漆，彭木不另添天城化別名。",
            "姓名不替工具方便改。"
          ],
          "records": [
            "新牌按本人選字做，舊牌歸還不當無效身份銷燬。",
            "舊門牌仍歸本人留存。"
          ]
        }
      }
    ]
  },
  "cloud.v03.s03": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "短住人尹宿",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.s03.deep-daily-object",
        "title": "三日床籤",
        "text": "床籤只劃三格，宣誓紙卻一整年。\n兩紙同號被夾一起，時限與用途明顯不同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "三日床籤",
        "lines": [
          "床籤只劃三格，宣誓紙卻一整年。",
          "兩紙同號被夾一起，時限與用途明顯不同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.s03.deep-daily-object",
        "emphasis": [
          "床籤只劃三格，宣誓紙卻一"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽短住人尹宿回應處理結果",
        "lines": [
          "尹宿把誓紙抽回櫃裡。",
          "她問高婆幾時想走，不問哪端才算她的家。"
        ],
        "decisionNode": "cloud.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "真實三日短住只籤床格，高婆的回程仍有效。",
            "短住不附遷籍宣告。"
          ],
          "records": [
            "親友借住按約聯絡，尹宿取消三日床格不加遷籍備註。",
            "借住不記拒絕天城。"
          ]
        }
      }
    ]
  },
  "cloud.v03.s04": {
    "rooms": [
      "古林家屋委託所",
      "遷居行李站",
      "兩端家信亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "寄箱人鍾箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v03.s04.deep-daily-object",
        "title": "暫存箱蠟",
        "text": "蠟封號和寄票相合，未有到期重封痕。\n棄家標籤新膠貼外面，沒有本人更改記號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v03.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "暫存箱蠟",
        "lines": [
          "蠟封號和寄票相合，未有到期重封痕。",
          "棄家標籤新膠貼外面，沒有本人更改記號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v03.s04.deep-daily-object",
        "emphasis": [
          "蠟封號和寄票相合，未有到"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽寄箱人鍾箱回應處理結果",
        "lines": [
          "鍾箱請許川先核箱主意思。",
          "她不為倉房省空間就讓暫存物變成棄物。"
        ],
        "decisionNode": "cloud.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "寄物標籤恢復暫存，原期限照票執行。",
            "原期限不被重設。"
          ],
          "records": [
            "轉送由陳雁核地點，鍾箱保蠟號到實際簽收。",
            "箱蠟號到簽收才結束。"
          ]
        }
      }
    ]
  },
  "cloud.v04.m01": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "回票工竹返",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.m01.deep-test-exhibit",
        "title": "檢票尺遮欄",
        "text": "尺邊條遮返回欄，票的兩端碼都仍可讀。\n去條後同一票可核兩端，不需重發戶籍憑證。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問回票工竹返",
        "lines": [
          "竹返做過檢票尺，尺背原有雙端返回字。",
          "她發現新邊條遮了下端欄，願用原票試讀。"
        ]
      },
      {
        "id": "cloud.v04.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "檢票尺遮欄",
        "lines": [
          "尺邊條遮返回欄，票的兩端碼都仍可讀。",
          "去條後同一票可核兩端，不需重發戶籍憑證。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.m01.deep-test-exhibit",
        "emphasis": [
          "尺邊條遮返回欄，票的兩端"
        ]
      },
      {
        "id": "cloud.v04.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "檢票設施隱藏有效返程項，改正需同時去限制與遮條。",
          "原票本身並未失效。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "檢票設施隱藏有效返程項，改正需同時去限制與遮條。"
          },
          {
            "id": "untested",
            "label": "返回欄看不見就表示旅人沒有買回程"
          }
        ],
        "hint": "將原票對無遮尺，再核雙端碼。",
        "requiresEvidence": [
          "cloud.v04.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽回票工竹返回應處理結果",
        "lines": [
          "竹返保留遮條供查。",
          "她讓候者能看自己票上真實專案，不用只聽驗票口說。"
        ],
        "decisionNode": "cloud.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "白潮返家按原雙端碼，檢票尺當場恢復可讀。",
            "原票無需再買回程。"
          ],
          "records": [
            "限制公開撤去附遮條樣，竹返安排舊尺逐臺更正。",
            "各臺舊尺逐一更正。"
          ]
        }
      }
    ]
  },
  "cloud.v04.m02": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "印模工顧模",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.m02.deep-test-exhibit",
        "title": "票模半墊",
        "text": "去程清晰而回程淺，半墊比舊尺低一格。\n補等高墊兩邊皆出字，舊模未缺原權項。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "票模半墊",
        "lines": [
          "去程清晰而回程淺，半墊比舊尺低一格。",
          "補等高墊兩邊皆出字，舊模未缺原權項。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.m02.deep-test-exhibit",
        "emphasis": [
          "去程清晰而回程淺，半墊比"
        ]
      },
      {
        "id": "cloud.v04.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問印模工顧模",
        "lines": [
          "顧模說模並沒壞，是回程半邊墊得太低。",
          "他給你空紙試印，能看到兩向壓力差。"
        ]
      },
      {
        "id": "cloud.v04.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "印不出回程含裝墊失誤，不是約定只剩單向。",
          "手籤暫用仍須修實際印機。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "印不出回程含裝墊失誤，不是約定只剩單向。"
          },
          {
            "id": "untested",
            "label": "回程字淺便說明約不準返回"
          }
        ],
        "hint": "核半墊高度，試空紙雙印。",
        "requiresEvidence": [
          "cloud.v04.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽印模工顧模回應處理結果",
        "lines": [
          "顧模在墊木寫等高線。",
          "每批開印先留雙向樣票給票匠核。"
        ],
        "decisionNode": "cloud.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "回程模補齊先校墊，顧模複驗雙碼清晰。",
            "開印先留雙向樣票。"
          ],
          "records": [
            "手籤票明確雙向有效，印機修妥後不要求旅人重買。",
            "暫籤不要求重買。"
          ]
        }
      }
    ]
  },
  "cloud.v04.m03": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "結票人梁歸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.m03.deep-test-exhibit",
        "title": "扣票夾破口",
        "text": "缺角斷口合扣票賬單所夾紙片，結戳被主動拆走。\n另一聯零額清楚，出票號與原票相同。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問結票人梁歸",
        "lines": [
          "梁歸昨天給高婆封票，今天夾裡有撕下的結款角。",
          "他說角掉了也有另一聯，不能憑缺角再收命數。"
        ]
      },
      {
        "id": "cloud.v04.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "扣票夾破口",
        "lines": [
          "缺角斷口合扣票賬單所夾紙片，結戳被主動拆走。",
          "另一聯零額清楚，出票號與原票相同。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.m03.deep-test-exhibit",
        "emphasis": [
          "缺角斷口合扣票賬單所夾紙"
        ]
      },
      {
        "id": "cloud.v04.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "結款憑據被移出檢票票面，不能稱未付款。",
          "保人返程和保票都需恢復原結算鏈。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "結款憑據被移出檢票票面，不能稱未付款。"
          },
          {
            "id": "untested",
            "label": "原票缺結戳就代表這程從未付錢"
          }
        ],
        "hint": "拼斷口並對零額副聯的同號。",
        "requiresEvidence": [
          "cloud.v04.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽結票人梁歸回應處理結果",
        "lines": [
          "梁歸把零額副聯給本人。",
          "他不會只留在票房，讓下一站再扣同一張票。"
        ],
        "decisionNode": "cloud.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "高婆安全回岸持完整結款副聯，不籤命數補款。",
            "本人持完整結款聯。"
          ],
          "records": [
            "扣票賬單封存連破角，梁歸具名核原結算。",
            "破角不被丟掉免責。"
          ]
        }
      }
    ]
  },
  "cloud.v04.m04": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "紙庫人沈回",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.m04.deep-test-exhibit",
        "title": "未印票紙水紋",
        "text": "同批迴票水紋仍足，去票紙紋不同不能替算。\n倉架回紙封籤未拆，所謂缺紙不合實庫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "未印票紙水紋",
        "lines": [
          "同批迴票水紋仍足，去票紙紋不同不能替算。",
          "倉架回紙封籤未拆，所謂缺紙不合實庫。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.m04.deep-test-exhibit",
        "emphasis": [
          "同批迴票水紋仍足，去票紙"
        ]
      },
      {
        "id": "cloud.v04.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問紙庫人沈回",
        "lines": [
          "沈回倉庫回票紙很多，表上卻稱缺紙停印。",
          "他請你看兩種水紋，別把其他空紙都算可用。"
        ]
      },
      {
        "id": "cloud.v04.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "回程缺紙說法可由對應水紋庫存否證。",
          "恢復印票須用合紋紙，不僅公佈總空紙數。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "回程缺紙說法可由對應水紋庫存否證。"
          },
          {
            "id": "untested",
            "label": "倉裡任意白紙都能證明回票可馬上印"
          }
        ],
        "hint": "對回票水紋與封籤庫存，分開去票紙。",
        "requiresEvidence": [
          "cloud.v04.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽紙庫人沈回回應處理結果",
        "lines": [
          "沈回把回紙架標到門口。",
          "庫存告示分紙種，不給一行總數矇混用途。"
        ],
        "decisionNode": "cloud.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "票匠恢復用合紋紙，第一批雙向票讓候者核讀。",
            "合紋紙實際進入印機。"
          ],
          "records": [
            "未印回票守住保水紋籤，沈回登記封存量與實可用量。",
            "樣紙不混算可用庫存。"
          ]
        }
      }
    ]
  },
  "cloud.v04.m05": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "夜候人陸眠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.m05.deep-test-exhibit",
        "title": "候棚夜燈油",
        "text": "空瓶寫已配油，瓶口乾淨無注油殘跡。\n另一棚有餘油，但借用紙從未寫接應人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問夜候人陸眠",
        "lines": [
          "陸眠退改票遇夜停，棚雖有床卻無燈油。",
          "她請你查油瓶，不想只被指去一間看不見門的棚。"
        ]
      },
      {
        "id": "cloud.v04.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "候棚夜燈油",
        "lines": [
          "空瓶寫已配油，瓶口乾淨無注油殘跡。",
          "另一棚有餘油，但借用紙從未寫接應人。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.m05.deep-test-exhibit",
        "emphasis": [
          "空瓶寫已配油，瓶口乾淨無"
        ]
      },
      {
        "id": "cloud.v04.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "可住宿備援需燈油與夜間可找到的接應。",
          "改程方案不能只列床數。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "可住宿備援需燈油與夜間可找到的接應。"
          },
          {
            "id": "untested",
            "label": "候棚有床便代表夜間住處已可用"
          }
        ],
        "hint": "查瓶口注油痕與夜間接應紙。",
        "requiresEvidence": [
          "cloud.v04.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽夜候人陸眠回應處理結果",
        "lines": [
          "陸眠把候棚入口畫到退改票背。",
          "她可選擇住或換路，實際條件先明說。"
        ],
        "decisionNode": "cloud.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "退改住處補油與接應，陸眠夜裡能自行找到門。",
            "燈油與接應真可查。"
          ],
          "records": [
            "替代路線列夜照明條件，陸眠選自己能走的安排。",
            "陸眠按自選條件改程。"
          ]
        }
      }
    ]
  },
  "cloud.v04.s01": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "同行人梅換",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.s01.deep-daily-object",
        "title": "同行號劃痕",
        "text": "票中同行號可換一次，紙邊留一個未用換格。\n名字改簽不會改變高婆自己的主票號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "同行號劃痕",
        "lines": [
          "票中同行號可換一次，紙邊留一個未用換格。",
          "名字改簽不會改變高婆自己的主票號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.s01.deep-daily-object",
        "emphasis": [
          "票中同行號可換一次，紙邊"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽同行人梅換回應處理結果",
        "lines": [
          "梅換請高婆先問新同行人願不願去。",
          "她不把換票便利變成人必須陪同的承諾。"
        ],
        "decisionNode": "cloud.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "原約轉讓核新同行同意，未用格改記一次。",
            "同行先確認自願。"
          ],
          "records": [
            "退款新票按實際人數開，梅換不扣不存在的更名罰。",
            "退款不扣無據更名罰。"
          ]
        }
      }
    ]
  },
  "cloud.v04.s02": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "清票人方清",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.s02.deep-daily-object",
        "title": "泥角底碼",
        "text": "泥只壓表層，底碼壓痕仍連續。\n副收據同碼可比，輕乾刷不需刮票紙。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "泥角底碼",
        "lines": [
          "泥只壓表層，底碼壓痕仍連續。",
          "副收據同碼可比，輕乾刷不需刮票紙。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.s02.deep-daily-object",
        "emphasis": [
          "泥只壓表層，底碼壓痕仍連"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽清票人方清回應處理結果",
        "lines": [
          "方清請白潮別先自證清白。",
          "她用損票流程核，不把髒紙等同假票。"
        ],
        "decisionNode": "cloud.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "收據核號後補可讀碼，泥角留作損壞說明。",
            "補號不先審人品。"
          ],
          "records": [
            "損票換發同號新聯，方清不讓舊票再進入待收款箱。",
            "同號票不再列待付款。"
          ]
        }
      }
    ]
  },
  "cloud.v04.s03": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "燈芯人禾芯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.s03.deep-daily-object",
        "title": "下燈溼芯",
        "text": "下端燈芯浸水，油料足卻不易點燃。\n換乾樣芯空燈即亮，缺的是可用芯而非供油。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "下燈溼芯",
        "lines": [
          "下端燈芯浸水，油料足卻不易點燃。",
          "換乾樣芯空燈即亮，缺的是可用芯而非供油。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.s03.deep-daily-object",
        "emphasis": [
          "下端燈芯浸水，油料足卻不"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽燈芯人禾芯回應處理結果",
        "lines": [
          "禾芯讓程燈看芯乾溼。",
          "她不因一端未亮就替下端來客安排只能向上走。"
        ],
        "decisionNode": "cloud.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "下燈換乾芯後實看兩岸，程燈保溼芯故障樣。",
            "溼芯留作故障樣。"
          ],
          "records": [
            "雙向告示先掛說明燈待修，禾芯標實際修復時刻。",
            "告示寫真實修燈時間。"
          ]
        }
      }
    ]
  },
  "cloud.v04.s04": {
    "rooms": [
      "渡燈村票房",
      "返鄉候舟棚",
      "兩端兌票室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "樣票人石票",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v04.s04.deep-daily-object",
        "title": "錯票燒邊",
        "text": "錯票只燒外角，限制文字仍完整。\n防火夾保住流水號，可追到實際印批。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v04.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "錯票燒邊",
        "lines": [
          "錯票只燒外角，限制文字仍完整。",
          "防火夾保住流水號，可追到實際印批。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v04.s04.deep-daily-object",
        "emphasis": [
          "錯票只燒外角，限制文字仍"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽樣票人石票回應處理結果",
        "lines": [
          "石票替丁回留一塊耐火板。",
          "她不把保護證物寫成拒絕改正錯票。"
        ],
        "decisionNode": "cloud.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "樣票封存連燒邊編號，來源調查仍可繼續。",
            "來源按真實批追查。"
          ],
          "records": [
            "本人保留原票用防火套，丁回另拿修正票實際通行。",
            "原票可留仍有修正票用。"
          ]
        }
      }
    ]
  },
  "cloud.v05.m01": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "亭椅工葛坐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.m01.deep-test-exhibit",
        "title": "椅腳拖灰",
        "text": "拖灰線到亭邊，椅後腳落在淺縫上。\n移回原四點後穩，原設計休息位並非不安全。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問亭椅工葛坐",
        "lines": [
          "葛坐說椅子曾往外搬，不只是立一塊禁坐牌。",
          "他指出四腳灰線，願實看椅是否能安全坐。"
        ]
      },
      {
        "id": "cloud.v05.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "椅腳拖灰",
        "lines": [
          "拖灰線到亭邊，椅後腳落在淺縫上。",
          "移回原四點後穩，原設計休息位並非不安全。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.m01.deep-test-exhibit",
        "emphasis": [
          "拖灰線到亭邊，椅後腳落在"
        ]
      },
      {
        "id": "cloud.v05.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "恢復停靠還要椅子實位可用，撤牌不能代替修擺放。",
          "班表調整須按能休息的位置安排。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "恢復停靠還要椅子實位可用，撤牌不能代替修擺放。"
          },
          {
            "id": "untested",
            "label": "禁坐牌撤去就不需要看椅腳"
          }
        ],
        "hint": "按四腳灰線把空椅對回原位置。",
        "requiresEvidence": [
          "cloud.v05.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽亭椅工葛坐回應處理結果",
        "lines": [
          "葛座標四腳落點。",
          "清亭後值守須復位，不再讓椅留在危險邊上。"
        ],
        "decisionNode": "cloud.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "禁坐牌撤後椅回穩位，慢行者能實際坐下。",
            "穩椅位置由來客實試。"
          ],
          "records": [
            "含停靠班表據穩位安排，葛坐核休息人數不擋旁道。",
            "椅數不超過安全空間。"
          ]
        }
      }
    ]
  },
  "cloud.v05.m02": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "計步人範緩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.m02.deep-test-exhibit",
        "title": "步繩停結",
        "text": "高婆繩上三結，少年繩無結，長度卻相同。\n把停結時段計入才涵蓋實際全程，舊表只取移動時。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "步繩停結",
        "lines": [
          "高婆繩上三結，少年繩無結，長度卻相同。",
          "把停結時段計入才涵蓋實際全程，舊表只取移動時。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.m02.deep-test-exhibit",
        "emphasis": [
          "高婆繩上三結，少年繩無結"
        ]
      },
      {
        "id": "cloud.v05.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問計步人範緩",
        "lines": [
          "範緩計時只數步繩長度，沒記休息結。",
          "他讓拄杖者自己打停結，先不比較誰更快。"
        ]
      },
      {
        "id": "cloud.v05.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "班次需區分移動時間與必要停靠。",
          "快慢分流不是按慢者人格分級。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "班次需區分移動時間與必要停靠。"
          },
          {
            "id": "untested",
            "label": "路程相同就說明各人需要相同時間"
          }
        ],
        "hint": "對三處停結與班表只記移動的欄目。",
        "requiresEvidence": [
          "cloud.v05.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽計步人範緩回應處理結果",
        "lines": [
          "範緩把停結留在圖上。",
          "來客可改自己的需求，不被永久登記成慢者。"
        ],
        "decisionNode": "cloud.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "快慢班按移動及停靠安排，轉橋保留接應。",
            "時長不固定貼人格。"
          ],
          "records": [
            "改班入口記錄這次需要，範緩不把舊時長強套明天。",
            "明日需求仍可更改。"
          ]
        }
      }
    ]
  },
  "cloud.v05.m03": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "椅護人嚴亭",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.m03.deep-test-exhibit",
        "title": "腳布血層",
        "text": "腳布血印壓過溼砂，受傷發生在亭口之後。\n原休息牌釘孔仍在，椅被兵隊搬離才留下空地。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問椅護人嚴亭",
        "lines": [
          "嚴亭拾到腳布，血層下有亭口砂。",
          "她記得高婆沒走完就退回，不願被記作完成快行。"
        ]
      },
      {
        "id": "cloud.v05.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "腳布血層",
        "lines": [
          "腳布血印壓過溼砂，受傷發生在亭口之後。",
          "原休息牌釘孔仍在，椅被兵隊搬離才留下空地。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.m03.deep-test-exhibit",
        "emphasis": [
          "腳布血印壓過溼砂，受傷發"
        ]
      },
      {
        "id": "cloud.v05.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "催行導致傷者失去中途休息點，完成記錄需據實更正。",
          "保護座位同時須有返回安排。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "催行導致傷者失去中途休息點，完成記錄需據實更正。"
          },
          {
            "id": "untested",
            "label": "高婆後來走動就表示她無休息需要"
          }
        ],
        "hint": "比血與砂層，核空椅位時序。",
        "requiresEvidence": [
          "cloud.v05.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽椅護人嚴亭回應處理結果",
        "lines": [
          "嚴亭把腳布封給本人選擇保管。",
          "她不將傷布掛亭上當慢行者警告。"
        ],
        "decisionNode": "cloud.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "停靠座位守住回穩位，高婆可選擇坐或先退。",
            "腳布不公開作警示。"
          ],
          "records": [
            "慢行者退橋有接應，嚴亭更正未完成行程不責怪傷者。",
            "未完成不被寫作失職。"
          ]
        }
      }
    ]
  },
  "cloud.v05.m04": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "旁道工沈坡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.m04.deep-test-exhibit",
        "title": "鎖梁新孔",
        "text": "新孔無舊漆，鎖身鋪號壓痕一致。\n公路圖通道寬度仍合實梁，無縮成私鋪的核定圖。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鎖梁新孔",
        "lines": [
          "新孔無舊漆，鎖身鋪號壓痕一致。",
          "公路圖通道寬度仍合實梁，無縮成私鋪的核定圖。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.m04.deep-test-exhibit",
        "emphasis": [
          "新孔無舊漆，鎖身鋪號壓痕"
        ]
      },
      {
        "id": "cloud.v05.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問旁道工沈坡",
        "lines": [
          "沈坡給公共旁道做過樑，樑上本來沒有鎖孔。",
          "他拿舊端樣，請你比孔緣新木屑。"
        ]
      },
      {
        "id": "cloud.v05.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "加鎖來自後加孔位，不能憑鎖存在認定私路。",
          "恢復通道須保孔屑與鋪號查來源。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "加鎖來自後加孔位，不能憑鎖存在認定私路。"
          },
          {
            "id": "untested",
            "label": "有私人鎖就說明旁道本屬私人"
          }
        ],
        "hint": "比鎖孔木屑與舊漆，核公共圖寬度。",
        "requiresEvidence": [
          "cloud.v05.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽旁道工沈坡回應處理結果",
        "lines": [
          "沈坡為新孔加透明護套。",
          "孔痕留下但不絆行人，旁道重新有完整扶邊。"
        ],
        "decisionNode": "cloud.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "鎖解開後旁道實走檢扶邊，快籤不成為入路條件。",
            "扶邊實走後才報可用。"
          ],
          "records": [
            "公路圖守住附新孔樣，沈坡指明鎖後加的位置。",
            "鎖在路上不代表私路。"
          ]
        }
      }
    ]
  },
  "cloud.v05.m05": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "停靠人方歇",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.m05.deep-test-exhibit",
        "title": "危況牌插層",
        "text": "危況牌槽能單獨掛臨封，不需要插旅人姓名。\n舊審批單把兩格縫一起，導致坐下先審個人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問停靠人方歇",
        "lines": [
          "方歇來歇腳總被問理由，值守說要留每次審批。",
          "她拿停亭紙，危況格其實獨立於個人申請格。"
        ]
      },
      {
        "id": "cloud.v05.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "危況牌插層",
        "lines": [
          "危況牌槽能單獨掛臨封，不需要插旅人姓名。",
          "舊審批單把兩格縫一起，導致坐下先審個人。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.m05.deep-test-exhibit",
        "emphasis": [
          "危況牌槽能單獨掛臨封，不"
        ]
      },
      {
        "id": "cloud.v05.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "緊急封亭依據可公開獨立記錄，無需逐人審停靠原因。",
          "恢復權利也需拆實際審批入口。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "緊急封亭依據可公開獨立記錄，無需逐人審停靠原因。"
          },
          {
            "id": "untested",
            "label": "封亭有危況規則就代表每次坐下都應審批"
          }
        ],
        "hint": "比獨立危況槽與縫在一起的姓名格。",
        "requiresEvidence": [
          "cloud.v05.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽停靠人方歇回應處理結果",
        "lines": [
          "方歇把姓名申請格退回櫃。",
          "她願看真實危況，不願用身體不適換批准。"
        ],
        "decisionNode": "cloud.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "無理由停靠拆個人格，方歇直接坐下休息。",
            "方歇能直接坐下。"
          ],
          "records": [
            "共同危況規則保獨立牌，任何旅人可核臨封依據。",
            "危況依據任何旅人可問。"
          ]
        }
      }
    ]
  },
  "cloud.v05.s01": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "客棧人雨娘",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.s01.deep-daily-object",
        "title": "住宿券水痕",
        "text": "券未用半日格乾淨，溼橋告示時刻更晚。\n券可繼續使用，雨水不會替店家提前銷時。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "住宿券水痕",
        "lines": [
          "券未用半日格乾淨，溼橋告示時刻更晚。",
          "券可繼續使用，雨水不會替店家提前銷時。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.s01.deep-daily-object",
        "emphasis": [
          "券未用半日格乾淨，溼橋告"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽客棧人雨娘回應處理結果",
        "lines": [
          "雨娘請白潮選留房或去候亭。",
          "她不把等待雨停說成妨礙旅店生意。"
        ],
        "decisionNode": "cloud.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "依券休息照剩餘時段，雨娘送來實際橋況更新。",
            "餘時按券實記。"
          ],
          "records": [
            "退餘款寫清剩半日，候亭條件由白潮自選。",
            "候亭由白潮自行選擇。"
          ]
        }
      }
    ]
  },
  "cloud.v05.s02": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "水壺人溫水",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.s02.deep-daily-object",
        "title": "壺柄兩杯印",
        "text": "壺柄有兩種杯磨痕，過去兩端都曾取水。\n共同單對應同壺號，地域限制不在原供水記錄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "壺柄兩杯印",
        "lines": [
          "壺柄有兩種杯磨痕，過去兩端都曾取水。",
          "共同單對應同壺號，地域限制不在原供水記錄。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.s02.deep-daily-object",
        "emphasis": [
          "壺柄有兩種杯磨痕，過去兩"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽水壺人溫水回應處理結果",
        "lines": [
          "溫水把兩種杯放同桌。",
          "她不要求地面客先換上端杯才可喝。"
        ],
        "decisionNode": "cloud.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "同壺開放依實際需要，溫水補兩端可達杯架。",
            "取水無需換地域杯。"
          ],
          "records": [
            "增取水位共享同號供水，地域不再決定能否拿溫水。",
            "同號水單兩端可核。"
          ]
        }
      }
    ]
  },
  "cloud.v05.s03": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "飯桌人米桌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.s03.deep-daily-object",
        "title": "空桌螺腳",
        "text": "空桌一腳松，工人不坐也可能因為會晃。\n擰緊後放冷碗穩，桌位又不擋旅人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空桌螺腳",
        "lines": [
          "空桌一腳松，工人不坐也可能因為會晃。",
          "擰緊後放冷碗穩，桌位又不擋旅人。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.s03.deep-daily-object",
        "emphasis": [
          "空桌一腳松，工人不坐也可"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽飯桌人米桌回應處理結果",
        "lines": [
          "米桌請雲隼試擺工具袋。",
          "她問哪裡能休息，不要求工人脫工作服才坐。"
        ],
        "decisionNode": "cloud.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "空桌開放先固腳，雲隼午飯不用站著躲路。",
            "工服不影響坐椅。"
          ],
          "records": [
            "工人角另選不擋道位，米桌仍保共同桌可用。",
            "共同桌仍對工人開放。"
          ]
        }
      }
    ]
  },
  "cloud.v05.s04": {
    "rooms": [
      "聽雲村停靠亭",
      "雙向調班屋",
      "慢行歇腳廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "畫坡人周線",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v05.s04.deep-daily-object",
        "title": "紅線斷階",
        "text": "紅線在階前折到背面，正面未顯示坡道入口。\n全圖展開可見原路線，問題是折法遮路。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v05.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "紅線斷階",
        "lines": [
          "紅線在階前折到背面，正面未顯示坡道入口。",
          "全圖展開可見原路線，問題是折法遮路。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v05.s04.deep-daily-object",
        "emphasis": [
          "紅線在階前折到背面，正面"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽畫坡人周線回應處理結果",
        "lines": [
          "周線請高婆從圖正面自己找坡。",
          "她不指著入口就宣佈圖已好用。"
        ],
        "decisionNode": "cloud.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "路線改坡道正面可讀，高婆實走核轉彎。",
            "坡道入口正面可讀。"
          ],
          "records": [
            "兩路條件並列坡長與階高，周線修折法不隱藏慢路。",
            "慢路條件不藏摺頁背。"
          ]
        }
      }
    ]
  },
  "cloud.v06.m01": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "受傷工葉扶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.m01.deep-test-exhibit",
        "title": "派工腕帶",
        "text": "帶扣內號清楚，派工原聯同號有雙方章。\n工傷回紙卻只查上端姓名冊，未查共同聯。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問受傷工葉扶",
        "lines": [
          "葉扶腕帶編號被泥遮住，受理口說不在名單。",
          "他給你可拆帶扣，請別拉疼傷腕。"
        ]
      },
      {
        "id": "cloud.v06.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "派工腕帶",
        "lines": [
          "帶扣內號清楚，派工原聯同號有雙方章。",
          "工傷回紙卻只查上端姓名冊，未查共同聯。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.m01.deep-test-exhibit",
        "emphasis": [
          "帶扣內號清楚，派工原聯同"
        ]
      },
      {
        "id": "cloud.v06.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "工傷入口用了錯誤名單範圍。",
          "先照護無需等修完所有賬，責任仍按共同派工核。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "工傷入口用了錯誤名單範圍。"
          },
          {
            "id": "untested",
            "label": "上端名冊找不到就表示傷者未受派工"
          }
        ],
        "hint": "核帶扣內號與雙方派工聯。",
        "requiresEvidence": [
          "cloud.v06.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽受傷工葉扶回應處理結果",
        "lines": [
          "葉扶把腕帶先交保管。",
          "他需要休息，不必每個視窗都展示傷口換受理。"
        ],
        "decisionNode": "cloud.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "照護先受理憑共同號，葉扶不再往返補同一份證明。",
            "傷者無需反覆露傷。"
          ],
          "records": [
            "共同責任核兩端原聯，腕帶保實際在場時序。",
            "帶號核真實到場時序。"
          ]
        }
      }
    ]
  },
  "cloud.v06.m02": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "梁檢人敲芯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.m02.deep-test-exhibit",
        "title": "漆層氣孔",
        "text": "端樣腐線深入，漆邊密孔只讓水進不易乾。\n建議書先於補漆日提出開芯，新採購卻無芯材。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "漆層氣孔",
        "lines": [
          "端樣腐線深入，漆邊密孔只讓水進不易乾。",
          "建議書先於補漆日提出開芯，新採購卻無芯材。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.m02.deep-test-exhibit",
        "emphasis": [
          "端樣腐線深入，漆邊密孔只"
        ]
      },
      {
        "id": "cloud.v06.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問梁檢人敲芯",
        "lines": [
          "敲芯新敲梁面，漆層下冒溼木氣。",
          "他留無漆端樣，願比芯而不拿新亮漆當品質。"
        ]
      },
      {
        "id": "cloud.v06.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "補漆甚至可能封住溼芯，不能當腐裂修復。",
          "責任核需保採購與原建議的先後。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "補漆甚至可能封住溼芯，不能當腐裂修復。"
          },
          {
            "id": "untested",
            "label": "漆新就說明木芯已被整根更新"
          }
        ],
        "hint": "看端樣腐線與採購是否列芯材。",
        "requiresEvidence": [
          "cloud.v06.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽梁檢人敲芯回應處理結果",
        "lines": [
          "敲芯把端樣裝透氣盒。",
          "修復記錄分表面與芯，不讓一項完成頂替另一項。"
        ],
        "decisionNode": "cloud.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "腐芯拆檢保舊漆層，記錄溼氣與深裂範圍。",
            "表漆和芯修分列。"
          ],
          "records": [
            "舊建議保全連端樣，敲芯具名解釋為何早要求開芯。",
            "原建議不被新料掩蓋。"
          ]
        }
      }
    ]
  },
  "cloud.v06.m03": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "同工林退",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.m03.deep-test-exhibit",
        "title": "抵工紙押角",
        "text": "押角釘穿醫囑停工行，新抵工行墨在釘外。\n原工資聯只列錢數，沒有命數折算框。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問同工林退",
        "lines": [
          "林退拿抵工紙時發現工錢聯被壓在背面。",
          "她想幫助夏棲離場，不替傷者答願不願追究。"
        ]
      },
      {
        "id": "cloud.v06.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "抵工紙押角",
        "lines": [
          "押角釘穿醫囑停工行，新抵工行墨在釘外。",
          "原工資聯只列錢數，沒有命數折算框。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.m03.deep-test-exhibit",
        "emphasis": [
          "押角釘穿醫囑停工行，新抵"
        ]
      },
      {
        "id": "cloud.v06.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "抵工命令後加且遮住停工依據。",
          "退場不應變成傷者欠命數的證明。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "抵工命令後加且遮住停工依據。"
          },
          {
            "id": "untested",
            "label": "不能上樑便應按新紙付命數抵班"
          }
        ],
        "hint": "拆押角看醫囑與工資原框。",
        "requiresEvidence": [
          "cloud.v06.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽同工林退回應處理結果",
        "lines": [
          "林退把醫囑用保護夾帶好。",
          "傷者走到安全棚後再核紙，不在高梁邊爭字。"
        ],
        "decisionNode": "cloud.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "傷工退場獲護留原工資聯，林退代送必要醫囑。",
            "夏棲不籤新增抵工。"
          ],
          "records": [
            "抵工命令截下附釘痕，夏棲未籤部分不得補寫同意。",
            "未籤部分不補寫同意。"
          ]
        }
      }
    ]
  },
  "cloud.v06.m04": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "進料人姜材",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.m04.deep-test-exhibit",
        "title": "晚到木樣",
        "text": "樹脂封籤取於事故後，車單日字壓在原空戳上。\n收車轉輪還留後日位置，三個時間並不合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "晚到木樣",
        "lines": [
          "樹脂封籤取於事故後，車單日字壓在原空戳上。",
          "收車轉輪還留後日位置，三個時間並不合。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.m04.deep-test-exhibit",
        "emphasis": [
          "樹脂封籤取於事故後，車單"
        ]
      },
      {
        "id": "cloud.v06.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問進料人姜材",
        "lines": [
          "姜材記得新木進場時舊梁已斷，車單卻寫事故前。",
          "他留下新木樹脂，請你查單戳是否倒填。"
        ]
      },
      {
        "id": "cloud.v06.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "新木進料不能冒作事故前已修的證據。",
          "樣與單應保時序差，不用一張後補單沖掉舊腐層。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "新木進料不能冒作事故前已修的證據。"
          },
          {
            "id": "untested",
            "label": "車單寫早日就足以證明事故前已換梁"
          }
        ],
        "hint": "對樹脂封籤和收車轉輪位置。",
        "requiresEvidence": [
          "cloud.v06.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽進料人姜材回應處理結果",
        "lines": [
          "姜材公開自己實際送木日。",
          "他不替承包人倒填，也不因晚送就認下舊梁事故。"
        ],
        "decisionNode": "cloud.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "斷梁樣保住同時存新樹脂，事故前後材可分。",
            "舊腐與新木樣分開。"
          ],
          "records": [
            "進料與修理紙雙存，姜材說明哪張日字後補。",
            "姜材只認實送日期。"
          ]
        }
      }
    ]
  },
  "cloud.v06.m05": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "復工人秦坐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.m05.deep-test-exhibit",
        "title": "免責格撕口",
        "text": "一體紙線穿兩個格，獨立雙聯樣可分別籤。\n短班計劃自身已有醫囑號，不需借免責格驗證。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問復工人秦坐",
        "lines": [
          "秦坐可做短班，但復工紙把免責與排班連一撕口。",
          "她請你試空樣，撕免責會同時毀掉短班號。"
        ]
      },
      {
        "id": "cloud.v06.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "免責格撕口",
        "lines": [
          "一體紙線穿兩個格，獨立雙聯樣可分別籤。",
          "短班計劃自身已有醫囑號，不需借免責格驗證。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.m05.deep-test-exhibit",
        "emphasis": [
          "一體紙線穿兩個格，獨立雙"
        ]
      },
      {
        "id": "cloud.v06.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "復工入口應把排班與權利放棄物理分開。",
          "核照護計劃不等於認下免責。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "復工入口應把排班與權利放棄物理分開。"
          },
          {
            "id": "untested",
            "label": "兩格在同紙就必須一併簽名才可復工"
          }
        ],
        "hint": "試空紙撕線，核醫囑號是否獨立有效。",
        "requiresEvidence": [
          "cloud.v06.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽復工人秦坐回應處理結果",
        "lines": [
          "秦坐選短班聯不碰免責。",
          "她願工作也繼續覆核補償，兩個決定不互相取消。"
        ],
        "decisionNode": "cloud.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "免責欄撤用雙聯，復工不再吞掉追問入口。",
            "復工不取消補償覆核。"
          ],
          "records": [
            "傷工核照護逐項自選，秦坐保留補償與覆核編號。",
            "照護逐項由傷工核定。"
          ]
        }
      }
    ]
  },
  "cloud.v06.s01": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "照工人顧像",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.s01.deep-daily-object",
        "title": "照片背授權",
        "text": "照片背寫只送醫師，展板膠遮住這行。\n冷揭膠不傷照片，可保原授權字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "照片背授權",
        "lines": [
          "照片背寫只送醫師，展板膠遮住這行。",
          "冷揭膠不傷照片，可保原授權字。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.s01.deep-daily-object",
        "emphasis": [
          "照片背寫只送醫師，展板膠"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽照工人顧像回應處理結果",
        "lines": [
          "顧像讓季樁選自己想留哪張。",
          "她不把拍到工人當自動獲准讚頌犧牲。"
        ],
        "decisionNode": "cloud.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "未授權照片撤下連膠封存，醫用照片只歸必要處。",
            "醫照仍限必要人閱。"
          ],
          "records": [
            "本人選展內容不含傷臉，顧像標實際授權範圍。",
            "傷臉不變共同修橋廣告。"
          ]
        }
      }
    ]
  },
  "cloud.v06.s02": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "桌工何低",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.s02.deep-daily-object",
        "title": "桌腳雙孔",
        "text": "高桌腳內有低孔，舊漆把孔填淺。\n清孔後插銷可降桌，仍須核坐姿工具高度。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "桌腳雙孔",
        "lines": [
          "高桌腳內有低孔，舊漆把孔填淺。",
          "清孔後插銷可降桌，仍須核坐姿工具高度。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.s02.deep-daily-object",
        "emphasis": [
          "高桌腳內有低孔，舊漆把孔"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽桌工何低回應處理結果",
        "lines": [
          "何低讓夏棲先在穩椅試手。",
          "他不把桌降下來當所有輕工都適合傷者。"
        ],
        "decisionNode": "cloud.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "降桌添椅再核手邊工具，夏棲按可承受動作選班。",
            "工具高度也再試。"
          ],
          "records": [
            "輕工作由本人選項，何低依選擇調整桌而非替她定。",
            "本人動作決定桌位。"
          ]
        }
      }
    ]
  },
  "cloud.v06.s03": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "錢兌人餘錢",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.s03.deep-daily-object",
        "title": "上券兌期",
        "text": "上券兌期只在上端視窗，地面原收款聯列實錢。\n兩聯同工資號，付款方式不是工作身份條件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "上券兌期",
        "lines": [
          "上券兌期只在上端視窗，地面原收款聯列實錢。",
          "兩聯同工資號，付款方式不是工作身份條件。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.s03.deep-daily-object",
        "emphasis": [
          "上券兌期只在上端視窗，地"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽錢兌人餘錢回應處理結果",
        "lines": [
          "餘錢請楊岸先選收款端。",
          "她不把換實錢寫成額外請求恩惠。"
        ],
        "decisionNode": "cloud.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "實錢換回補真收據，楊岸家人不必遠來上端兌券。",
            "地面家人可用實錢。"
          ],
          "records": [
            "自選收款端寫到工資聯，餘錢保必要流水不公開住址。",
            "收款地不公開住址。"
          ]
        }
      }
    ]
  },
  "cloud.v06.s04": {
    "rooms": [
      "仙墟橋工醫療屋",
      "事故樑架",
      "共同修復棚"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "梯主馬梯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v06.s04.deep-daily-object",
        "title": "梯側家號",
        "text": "梯側家號在舊漆下，公工標是新綁紙。\n原借單期限仍在，梯屬於私人回屋路徑。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v06.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "梯側家號",
        "lines": [
          "梯側家號在舊漆下，公工標是新綁紙。",
          "原借單期限仍在，梯屬於私人回屋路徑。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v06.s04.deep-daily-object",
        "emphasis": [
          "梯側家號在舊漆下，公工標"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽梯主馬梯回應處理結果",
        "lines": [
          "馬梯請殷砧先放一架穩替梯。",
          "他不讓還梯過程又堵了主人回家。"
        ],
        "decisionNode": "cloud.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "還私人梯先核擺穩，公梯另購不從私人單改徵收。",
            "主人的回屋路不中斷。"
          ],
          "records": [
            "同意續借寫有限期限，馬梯保留可隨時協商的回屋替路。",
            "續借期限不變徵收。"
          ]
        }
      }
    ]
  },
  "cloud.v07.m01": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "貨秤人唐秤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.m01.deep-test-exhibit",
        "title": "收據魚油",
        "text": "魚聯留油，布聯有纖粉，兩張都列實價零欠。\n貢單沒有購買聯號，無法解釋雙向付款。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問貨秤人唐秤",
        "lines": [
          "唐秤先收魚後交布，兩聯各留貨物不同油粉。",
          "她說可以核交易順序，不能拿地面來貨一律當貢。"
        ]
      },
      {
        "id": "cloud.v07.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "收據魚油",
        "lines": [
          "魚聯留油，布聯有纖粉，兩張都列實價零欠。",
          "貢單沒有購買聯號，無法解釋雙向付款。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.m01.deep-test-exhibit",
        "emphasis": [
          "魚聯留油，布聯有纖粉，兩"
        ]
      },
      {
        "id": "cloud.v07.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "物痕與雙向價能核真正買賣，貢名沒有對應交易基礎。",
          "更單需保兩聯而非只換一個漂亮標題。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "物痕與雙向價能核真正買賣，貢名沒有對應交易基礎。"
          },
          {
            "id": "untested",
            "label": "回貨來自地面就必屬於上貢"
          }
        ],
        "hint": "對油粉與兩聯價款，再查貢單缺買聯號。",
        "requiresEvidence": [
          "cloud.v07.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽貨秤人唐秤回應處理結果",
        "lines": [
          "唐秤把兩聯各套透明袋。",
          "核物痕不用拆開私人包裹。"
        ],
        "decisionNode": "cloud.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "買賣單更正附雙聯號，魚舟可憑真實結款回程。",
            "回程憑真實零欠款。"
          ],
          "records": [
            "兩向收據公開按授權隱私名，唐秤說明物痕而非來客身分。",
            "公開只用獲准交易資訊。"
          ]
        }
      }
    ]
  },
  "cloud.v07.m02": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "箱匠魏箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.m02.deep-test-exhibit",
        "title": "夾板鎖釦",
        "text": "夾板鎖釦是新件，補板重可單獨秤。\n空箱加板比舊皮重多，兩端若同態便讀數一致。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "夾板鎖釦",
        "lines": [
          "夾板鎖釦是新件，補板重可單獨秤。",
          "空箱加板比舊皮重多，兩端若同態便讀數一致。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.m02.deep-test-exhibit",
        "emphasis": [
          "夾板鎖釦是新件，補板重可"
        ]
      },
      {
        "id": "cloud.v07.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問箱匠魏箱",
        "lines": [
          "魏箱補鐵板為防水，沒想到皮重仍按舊數。",
          "她帶空箱，請你只核箱不拆魚舟私人貨。"
        ]
      },
      {
        "id": "cloud.v07.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "皮重差來自箱結構狀態，需確認兩秤是否測同一狀態。",
          "拆箱復秤也要記補板是否留在箱中。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "皮重差來自箱結構狀態，需確認兩秤是否測同一狀態。"
          },
          {
            "id": "untested",
            "label": "兩端數字不同只能說明其中一把秤造假"
          }
        ],
        "hint": "對補板有無與兩次空箱測量狀態。",
        "requiresEvidence": [
          "cloud.v07.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽箱匠魏箱回應處理結果",
        "lines": [
          "魏箱在板扣掛新皮重牌。",
          "改結構便重秤，不靠箱號未變沿用舊數。"
        ],
        "decisionNode": "cloud.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "真實皮重校準帶板空秤，兩端用相同狀態核。",
            "皮重按帶板狀態核。"
          ],
          "records": [
            "逐件復秤板另列重，裝回後總數仍可對驗。",
            "裝回後總數仍能複驗。"
          ]
        }
      }
    ]
  },
  "cloud.v07.m03": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "結貨人餘算",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.m03.deep-test-exhibit",
        "title": "私冊疊頁",
        "text": "私冊補價頁無前號，原零額頁封釘完整。\n兩頁墨不同，補價未有貨主核號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問結貨人餘算",
        "lines": [
          "餘算結款聯本來夾在貨票內，商衛翻到另一頁催欠。",
          "她請你核連續頁號，不去猜貨娘哪裡來錢。"
        ]
      },
      {
        "id": "cloud.v07.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "私冊疊頁",
        "lines": [
          "私冊補價頁無前號，原零額頁封釘完整。",
          "兩頁墨不同，補價未有貨主核號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.m03.deep-test-exhibit",
        "emphasis": [
          "私冊補價頁無前號，原零額"
        ]
      },
      {
        "id": "cloud.v07.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "私冊新增補價不能覆蓋已經結清的原交易。",
          "保人回程不須籤第二套欠額。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "私冊新增補價不能覆蓋已經結清的原交易。"
          },
          {
            "id": "untested",
            "label": "商衛冊最後一頁的數就是有效欠款"
          }
        ],
        "hint": "比頁號、墨層與原零額封釘。",
        "requiresEvidence": [
          "cloud.v07.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽結貨人餘算回應處理結果",
        "lines": [
          "餘算給魚舟一張可核零額副聯。",
          "她把私人補頁另封，不讓它繼續流轉成正式賬。"
        ],
        "decisionNode": "cloud.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "魚舟帶貨返程用原結款，補價頁不擠佔回票。",
            "補頁不佔原回票。"
          ],
          "records": [
            "結款憑據守住連封釘，餘算負責說清原結算。",
            "原封釘保作結算證據。"
          ]
        }
      }
    ]
  },
  "cloud.v07.m04": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "標籤工繆籤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.m04.deep-test-exhibit",
        "title": "棄貨籤雙膠",
        "text": "下層膠黃上層膠白，原箱號可透過籤角辨。\n封繩未開而上籤改棄貨，未見本人處置授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "棄貨籤雙膠",
        "lines": [
          "下層膠黃上層膠白，原箱號可透過籤角辨。",
          "封繩未開而上籤改棄貨，未見本人處置授權。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.m04.deep-test-exhibit",
        "emphasis": [
          "下層膠黃上層膠白，原箱號"
        ]
      },
      {
        "id": "cloud.v07.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問標籤工繆籤",
        "lines": [
          "繆籤貼過回貨籤，後來棄貨籤覆蓋原箱號。",
          "她留同批膠紙，不只憑自己記得否認棄貨。"
        ]
      },
      {
        "id": "cloud.v07.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "標籤改變並非貨主開箱棄貨的證據。",
          "封繩與原籤可核貨物仍是同批保管物。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "標籤改變並非貨主開箱棄貨的證據。"
          },
          {
            "id": "untested",
            "label": "外簽寫棄貨就足夠允許倉主處置"
          }
        ],
        "hint": "比兩膠層和未開的封繩號。",
        "requiresEvidence": [
          "cloud.v07.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽標籤工繆籤回應處理結果",
        "lines": [
          "繆籤將原號放到透明套外。",
          "新標籤只能附不能遮，貨主可查任何變更。"
        ],
        "decisionNode": "cloud.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "封繩號守住確認同箱，棄貨籤另封待核。",
            "同箱物仍歸貨主。"
          ],
          "records": [
            "原籤追回保雙膠層，繆籤不把錯誤標籤燒掉滅跡。",
            "錯誤標籤不被燒掉滅跡。"
          ]
        }
      }
    ]
  },
  "cloud.v07.m05": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "自用人戴包",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.m05.deep-test-exhibit",
        "title": "禮袋無價格",
        "text": "禮袋簽寫自用，售價格卻機械印最低數。\n空模同樣印數，無法證明實際發生出售。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問自用人戴包",
        "lines": [
          "戴包帶自用茶，報單只給售價格不得空。",
          "她把私袋用途籤遞來，不願編一個售價湊表。"
        ]
      },
      {
        "id": "cloud.v07.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "禮袋無價格",
        "lines": [
          "禮袋簽寫自用，售價格卻機械印最低數。",
          "空模同樣印數，無法證明實際發生出售。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.m05.deep-test-exhibit",
        "emphasis": [
          "禮袋簽寫自用，售價格卻機"
        ]
      },
      {
        "id": "cloud.v07.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "表單預印價在製造不存在的交易額。",
          "用途核應允許無售價，不要求自用者虛構收入。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "表單預印價在製造不存在的交易額。"
          },
          {
            "id": "untested",
            "label": "表上有數就說明私人禮物已經出售"
          }
        ],
        "hint": "用空模比較最低數，再核用途籤。",
        "requiresEvidence": [
          "cloud.v07.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽自用人戴包回應處理結果",
        "lines": [
          "戴包堅持不填假價。",
          "她願作必要檢驗，不願為過關先變成虛構商人。"
        ],
        "decisionNode": "cloud.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "用途欄補無價項，戴包按實際自用申報。",
            "自用申報不編售價。"
          ],
          "records": [
            "自用簡報停用預印價，查驗只收本次必要資訊。",
            "查驗只收必要本次資訊。"
          ]
        }
      }
    ]
  },
  "cloud.v07.s01": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "布包工羅結",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.s01.deep-daily-object",
        "title": "布包活結",
        "text": "包口雙環活結能松，外底無夾層針線。\n解環不破母親縫的布，檢查仍能看到袋內。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "布包活結",
        "lines": [
          "包口雙環活結能松，外底無夾層針線。",
          "解環不破母親縫的布，檢查仍能看到袋內。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.s01.deep-daily-object",
        "emphasis": [
          "包口雙環活結能松，外底無"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽布包工羅結回應處理結果",
        "lines": [
          "羅結讓魚舟自己解熟悉的結。",
          "她不因布包舊就認定必須剪開才能看清。"
        ],
        "decisionNode": "cloud.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "現場解帶保原針腳，查完魚舟自己系回。",
            "母親針腳仍保完好。"
          ],
          "records": [
            "本人取貨逐件可見，羅結留空包讓查驗核結構。",
            "檢查者仍能核空包結構。"
          ]
        }
      }
    ]
  },
  "cloud.v07.s02": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "工具人梅舊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.s02.deep-daily-object",
        "title": "銼紋新紙",
        "text": "銼紋圓鈍有多年油層，新紙只是重新包裝。\n單據寫舊工具贈予，不是近期購買發票。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "銼紋新紙",
        "lines": [
          "銼紋圓鈍有多年油層，新紙只是重新包裝。",
          "單據寫舊工具贈予，不是近期購買發票。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.s02.deep-daily-object",
        "emphasis": [
          "銼紋圓鈍有多年油層，新紙"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽工具人梅舊回應處理結果",
        "lines": [
          "梅舊請雲隼核實際使用年限。",
          "她不讓學徒為一層新紙重複交新購費。"
        ],
        "decisionNode": "cloud.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "真用途更正按舊磨痕，梅舊保贈單編號。",
            "舊磨痕不被新紙覆蓋。"
          ],
          "records": [
            "退費後寄法自選，雲隼不被迫接受最貴新貨渠道。",
            "寄法不強選最貴渠道。"
          ]
        }
      }
    ]
  },
  "cloud.v07.s03": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "種檢人郭苗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.s03.deep-daily-object",
        "title": "樣粒封泥",
        "text": "樣粒封泥來自乾地，無已知病斑但尚未檢完。\n開啟獨立檢樣袋可查，不必散開全部飯種。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "樣粒封泥",
        "lines": [
          "樣粒封泥來自乾地，無已知病斑但尚未檢完。",
          "開啟獨立檢樣袋可查，不必散開全部飯種。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.s03.deep-daily-object",
        "emphasis": [
          "樣粒封泥來自乾地，無已知"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽種檢人郭苗回應處理結果",
        "lines": [
          "郭苗給楊岸留一份封樣。",
          "她不把未見病斑說成絕對無病，也不無限扣留。"
        ],
        "decisionNode": "cloud.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "必要檢疫限定樣粒與時刻，楊岸知道何時取結果。",
            "檢樣有明確結果入口。"
          ],
          "records": [
            "暫存有封號和回執，郭苗列尚待哪項檢驗。",
            "暫存有封號回執。"
          ]
        }
      }
    ]
  },
  "cloud.v07.s04": {
    "rooms": [
      "星津往返貨棚",
      "兩向檢貨亭",
      "私用物申覆室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "補聯人朱聯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v07.s04.deep-daily-object",
        "title": "箱號摹印",
        "text": "去聯箱號壓紋與箱角刻號相合，返聯缺失未毀對應。\n同號收據可補索引，不需命數擔保。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v07.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "箱號摹印",
        "lines": [
          "去聯箱號壓紋與箱角刻號相合，返聯缺失未毀對應。",
          "同號收據可補索引，不需命數擔保。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v07.s04.deep-daily-object",
        "emphasis": [
          "去聯箱號壓紋與箱角刻號相"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽補聯人朱聯回應處理結果",
        "lines": [
          "朱聯請白潮核自己的箱而非報全部行程。",
          "她把補聯與另買票分開受理。"
        ],
        "decisionNode": "cloud.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "核箱補聯沿原號，白潮不會再被記一次未結交易。",
            "不另造未結交易。"
          ],
          "records": [
            "共同見證只核箱角號，朱聯隨後補真實領貨回執。",
            "取貨後給真實領貨回執。"
          ]
        }
      }
    ]
  },
  "cloud.v08.m01": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "戶抄人季戶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.m01.deep-test-exhibit",
        "title": "舊籍斷線",
        "text": "申請號只增聯絡處，割線刀口晚於收件戳。\n接回空樣可尋原代管聯，不需要改新居申請。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問戶抄人季戶",
        "lines": [
          "季戶按輪居申請走線，舊簿卻被割斷索引繩。",
          "他願拿空繩演示流程，不讀陳雁私人住址。"
        ]
      },
      {
        "id": "cloud.v08.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "舊籍斷線",
        "lines": [
          "申請號只增聯絡處，割線刀口晚於收件戳。",
          "接回空樣可尋原代管聯，不需要改新居申請。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.m01.deep-test-exhibit",
        "emphasis": [
          "申請號只增聯絡處，割線刀"
        ]
      },
      {
        "id": "cloud.v08.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "舊聯絡消失來自斷索引，不是本人撤回舊委託。",
          "恢復記錄應先核授權仍有效。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "舊聯絡消失來自斷索引，不是本人撤回舊委託。"
          },
          {
            "id": "untested",
            "label": "新居已登記就代表本人撤銷所有舊聯絡"
          }
        ],
        "hint": "比收件用途與割線時序。",
        "requiresEvidence": [
          "cloud.v08.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽戶抄人季戶回應處理結果",
        "lines": [
          "季戶換可分用途繩。",
          "新增一處不再自動割掉另一處。"
        ],
        "decisionNode": "cloud.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "原聯絡索引恢復按有效委託，陳雁可繼續兩端收信。",
            "舊委託仍按本人核。"
          ],
          "records": [
            "登記用途更正只留新增項，季戶核舊聯未獲撤回。",
            "新增不自動等同撤舊。"
          ]
        }
      }
    ]
  },
  "cloud.v08.m02": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "新租人範舍",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.m02.deep-test-exhibit",
        "title": "租鎖封條",
        "text": "新租封條壓在原代管號外，原委託期仍未滿。\n開租時刻晚於更新紙，但屋簿漏抄更新。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "租鎖封條",
        "lines": [
          "新租封條壓在原代管號外，原委託期仍未滿。",
          "開租時刻晚於更新紙，但屋簿漏抄更新。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.m02.deep-test-exhibit",
        "emphasis": [
          "新租封條壓在原代管號外，"
        ]
      },
      {
        "id": "cloud.v08.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問新租人範舍",
        "lines": [
          "範舍誤租舊屋，擔心一下就被當奪屋者。",
          "她交租票，願先核期限也想保自己的行李。"
        ]
      },
      {
        "id": "cloud.v08.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "錯租牽涉兩個仍有有效憑據的人，需通知雙方便於安全處理。",
          "新租人不知道不等於原屋已無主。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "錯租牽涉兩個仍有有效憑據的人，需通知雙方便於安全處理。"
          },
          {
            "id": "untested",
            "label": "新租人付過租金就可無條件蓋掉原委託"
          }
        ],
        "hint": "對原期、更新日及新租時刻。",
        "requiresEvidence": [
          "cloud.v08.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽新租人範舍回應處理結果",
        "lines": [
          "範舍把私物先搬到臨時櫃。",
          "她要實退租費，不願用道歉換失去住處。"
        ],
        "decisionNode": "cloud.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "錯租暫停同時安置與退款，陳雁保有效代管。",
            "新租人也得安全住處。"
          ],
          "records": [
            "雙方面核各自憑據，範舍不被迫對屋主承擔戶房錯誤。",
            "戶房錯誤不推給範舍。"
          ]
        }
      }
    ]
  },
  "cloud.v08.m03": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯牌匠宋牌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.m03.deep-test-exhibit",
        "title": "雙端牌轉軸",
        "text": "焊點遮下端面而上端仍轉到窗前。\n原兩面聯絡籤都在有效期，焊點無本人核印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問聯牌匠宋牌",
        "lines": [
          "宋牌造轉軸讓兩端聯絡牌可切面，今軸被焊死。",
          "他拿未焊樣，請你看這本不是身份二選一。"
        ]
      },
      {
        "id": "cloud.v08.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "雙端牌轉軸",
        "lines": [
          "焊點遮下端面而上端仍轉到窗前。",
          "原兩面聯絡籤都在有效期，焊點無本人核印。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.m03.deep-test-exhibit",
        "emphasis": [
          "焊點遮下端面而上端仍轉到"
        ]
      },
      {
        "id": "cloud.v08.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "一面顯示受限來自後焊，不是下端聯絡失效。",
          "取牌還須恢復可選擇的顯示面。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "一面顯示受限來自後焊，不是下端聯絡失效。"
          },
          {
            "id": "untested",
            "label": "只能看到上面就說明下面聯絡不合法"
          }
        ],
        "hint": "比未焊樣和有效期，再核焊點。",
        "requiresEvidence": [
          "cloud.v08.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽聯牌匠宋牌回應處理結果",
        "lines": [
          "宋牌以活動銷替焊點。",
          "本人可以只亮本次要用的一面，不公開全部聯絡。"
        ],
        "decisionNode": "cloud.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "聯牌取回恢復轉軸，來客按目的選擇顯示。",
            "聯牌按本次用途亮面。"
          ],
          "records": [
            "原約保住連焊樣，宋牌說明兩面設計的用途。",
            "焊點樣仍保作證據。"
          ]
        }
      }
    ]
  },
  "cloud.v08.m04": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "短訪人丁客",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.m04.deep-test-exhibit",
        "title": "三日格覆貼",
        "text": "永久貼覆住第三日格，回票號仍與有效票相合。\n撤貼能見本人原短訪勾，無永久格筆墨。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "三日格覆貼",
        "lines": [
          "永久貼覆住第三日格，回票號仍與有效票相合。",
          "撤貼能見本人原短訪勾，無永久格筆墨。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.m04.deep-test-exhibit",
        "emphasis": [
          "永久貼覆住第三日格，回票"
        ]
      },
      {
        "id": "cloud.v08.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問短訪人丁客",
        "lines": [
          "丁客也被改永久班，原三格下壓著回票號。",
          "她願核紙，不接受替她猜遲遲不定居是為何。"
        ]
      },
      {
        "id": "cloud.v08.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "短訪期限可從原勾與回票交叉核，不被外貼變成遷居。",
          "保回程與保申請都應留覆貼證據。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "短訪期限可從原勾與回票交叉核，不被外貼變成遷居。"
          },
          {
            "id": "untested",
            "label": "現貼寫永久便代表當事人後來同意定居"
          }
        ],
        "hint": "看第三日格原勾與回票號。",
        "requiresEvidence": [
          "cloud.v08.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽短訪人丁客回應處理結果",
        "lines": [
          "丁客把短訪副聯交高婆參考。",
          "她不代高婆決定明天回來還是改期。"
        ],
        "decisionNode": "cloud.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "高婆回程按有效票，永久貼撤下另存。",
            "高婆未承諾永久留下。"
          ],
          "records": [
            "原短訪紙截回附回票號，丁客具名指出同類錯誤。",
            "短訪原紙不再被替換。"
          ]
        }
      }
    ]
  },
  "cloud.v08.m05": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "收信工邊窗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.m05.deep-test-exhibit",
        "title": "住址窗遮板",
        "text": "訊號可進獨立私槽，公開窗不需要完整住址。\n遮板蓋地址後號碼仍可交信，投送功能未失效。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問收信工邊窗",
        "lines": [
          "邊窗只需讓工信到人，櫃卻將全部地址透在街窗。",
          "她給空信試投，不用展示雲隼實際住處。"
        ]
      },
      {
        "id": "cloud.v08.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "住址窗遮板",
        "lines": [
          "訊號可進獨立私槽，公開窗不需要完整住址。",
          "遮板蓋地址後號碼仍可交信，投送功能未失效。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.m05.deep-test-exhibit",
        "emphasis": [
          "訊號可進獨立私槽，公開窗"
        ]
      },
      {
        "id": "cloud.v08.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "公開最少聯絡視窗即可完成工信送達。",
          "用途不要求公佈私人所有落腳處。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "公開最少聯絡視窗即可完成工信送達。"
          },
          {
            "id": "untested",
            "label": "不給全部地址就不可能收到任何信"
          }
        ],
        "hint": "用空信按號投私槽，比較遮板前後。",
        "requiresEvidence": [
          "cloud.v08.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽收信工邊窗回應處理結果",
        "lines": [
          "邊窗把私槽鑰交本人。",
          "公開範圍由使用者核，櫃工不自作方便名單。"
        ],
        "decisionNode": "cloud.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "用途窗留工訊號即可，雲隼收信而不公開住址。",
            "工信不需完整住址。"
          ],
          "records": [
            "逐項公開有遮板演示，雲隼可選只露本次所需一格。",
            "本人能撤任一公開項。"
          ]
        }
      }
    ]
  },
  "cloud.v08.s01": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "輪居人蔚居",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.s01.deep-daily-object",
        "title": "輪居紙翻籤",
        "text": "輪居籤兩端可翻，舊表只在正面留姓名格。\n翻背仍有本人同號，不是另一份異籍資料。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "輪居紙翻籤",
        "lines": [
          "輪居籤兩端可翻，舊表只在正面留姓名格。",
          "翻背仍有本人同號，不是另一份異籍資料。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.s01.deep-daily-object",
        "emphasis": [
          "輪居籤兩端可翻，舊表只在"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽輪居人蔚居回應處理結果",
        "lines": [
          "蔚居陪雲卷核兩個面。",
          "她願示用法，不要求他證明自己偏愛哪端。"
        ],
        "decisionNode": "cloud.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "本人戶表寫輪居用途，蔚居保兩面同號聯絡。",
            "兩面不當兩人異籍。"
          ],
          "records": [
            "不適用欄先開放留原話，雲卷不必編單一歸屬。",
            "空白不適用格獲受理。"
          ]
        }
      }
    ]
  },
  "cloud.v08.s02": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "代收人程信",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.s02.deep-daily-object",
        "title": "親友紙退角",
        "text": "退紙亡址章在代收號之上，號本身仍清楚有效。\n原委託可核到人，並無撤回或亡故記號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "親友紙退角",
        "lines": [
          "退紙亡址章在代收號之上，號本身仍清楚有效。",
          "原委託可核到人，並無撤回或亡故記號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.s02.deep-daily-object",
        "emphasis": [
          "退紙亡址章在代收號之上，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽代收人程信回應處理結果",
        "lines": [
          "程信請陳雁只核代收範圍。",
          "她不因為修正退章就另問公開新地址。"
        ],
        "decisionNode": "cloud.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "親友紙按原代收送達，錯誤亡址章另留查。",
            "亡址錯章留原痕。"
          ],
          "records": [
            "地址狀態更正為有效代收，程信不刊私人新居。",
            "新居不因更正而公開。"
          ]
        }
      }
    ]
  },
  "cloud.v08.s03": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "短住工蒲名",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.s03.deep-daily-object",
        "title": "姓名紙空格",
        "text": "紙只寫姓名與回票號，短住需要的聯絡仍可核。\n終居格空白不妨礙原旅票使用。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "姓名紙空格",
        "lines": [
          "紙只寫姓名與回票號，短住需要的聯絡仍可核。",
          "終居格空白不妨礙原旅票使用。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.s03.deep-daily-object",
        "emphasis": [
          "紙只寫姓名與回票號，短住"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽短住工蒲名回應處理結果",
        "lines": [
          "蒲名讓高婆坐著核紙。",
          "她不拿空白格當缺件逼老人站回隊尾。"
        ],
        "decisionNode": "cloud.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "必要欄受理即可，高婆的終居格繼續空白。",
            "短住不要求終居答。"
          ],
          "records": [
            "代收標記自選另籤，蒲名不會把代收當遷居宣告。",
            "代收不是遷居宣告。"
          ]
        }
      }
    ]
  },
  "cloud.v08.s04": {
    "rooms": [
      "仙庭往來戶房",
      "雙端聯絡屋",
      "家屋委託審席"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "章工沈返",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v08.s04.deep-daily-object",
        "title": "返章重刻層",
        "text": "背離字刻在舊印淺面，新返回面尚有保護紙。\n揭保護紙可用正確面，誤蓋並非原新約稱呼。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v08.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "返章重刻層",
        "lines": [
          "背離字刻在舊印淺面，新返回面尚有保護紙。",
          "揭保護紙可用正確面，誤蓋並非原新約稱呼。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v08.s04.deep-daily-object",
        "emphasis": [
          "背離字刻在舊印淺面，新返"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽章工沈返回應處理結果",
        "lines": [
          "沈返把雙面章給許川看。",
          "她願承擔未說明工具面的錯，不讓旅人背評語。"
        ],
        "decisionNode": "cloud.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "換正確面蓋同號更正，沈返封舊面停用。",
            "舊章面確實停用。"
          ],
          "records": [
            "已蓋旅人主動通知可更正，許川不要求他們重辦旅票。",
            "旅人不需重新買票。"
          ]
        }
      }
    ]
  },
  "cloud.v09.m01": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "裂座工魏錨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.m01.deep-test-exhibit",
        "title": "裂縫標尺",
        "text": "裂寬比舊標多兩格，錨芯粉新白未風化。\n備港欄寬足回程車，危險段不必繼續頂人透過。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裂座工魏錨",
        "lines": [
          "魏錨昨天標一線，今晨裂口越過線尾。",
          "他說通班令不能縮小裂口，請你實看刻尺。"
        ]
      },
      {
        "id": "cloud.v09.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "裂縫標尺",
        "lines": [
          "裂寬比舊標多兩格，錨芯粉新白未風化。",
          "備港欄寬足回程車，危險段不必繼續頂人透過。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.m01.deep-test-exhibit",
        "emphasis": [
          "裂寬比舊標多兩格，錨芯粉"
        ]
      },
      {
        "id": "cloud.v09.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "磨損在發展且有可核替代出口，停險安排不等於切斷往來。",
          "疏散仍需保裂座原樣。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "磨損在發展且有可核替代出口，停險安排不等於切斷往來。"
          },
          {
            "id": "untested",
            "label": "原令要求通班所以裂口可以等班末再查"
          }
        ],
        "hint": "對舊標、新白粉與備港實寬。",
        "requiresEvidence": [
          "cloud.v09.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽裂座工魏錨回應處理結果",
        "lines": [
          "魏錨在危險線外復刻參照。",
          "停橋後仍監測，不因已停就宣稱問題解決。"
        ],
        "decisionNode": "cloud.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "磨損停橋保裂座標尺，等待者收到可核原因。",
            "停後仍監測裂口。"
          ],
          "records": [
            "備港疏散核寬度與回程，魏錨封危險座不讓後班誤開。",
            "備港不當危險座已修好。"
          ]
        }
      }
    ]
  },
  "cloud.v09.m02": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "提案工呂議",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.m02.deep-test-exhibit",
        "title": "議程夾空位",
        "text": "下端紙孔距合空夾位，刪除線跨晚於收件戳。\n上端續行籤只核班數，未核下端裂照。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "議程夾空位",
        "lines": [
          "下端紙孔距合空夾位，刪除線跨晚於收件戳。",
          "上端續行籤只核班數，未核下端裂照。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.m02.deep-test-exhibit",
        "emphasis": [
          "下端紙孔距合空夾位，刪除"
        ]
      },
      {
        "id": "cloud.v09.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問提案工呂議",
        "lines": [
          "呂議收過下端紙，議程夾上還有對應壓痕。",
          "她不願以沒入冊推說從未收到。"
        ]
      },
      {
        "id": "cloud.v09.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "下端提案在受理後被移出，續行意見不覆蓋未看見的裂況。",
          "恢復議程須連原附件一起。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "下端提案在受理後被移出，續行意見不覆蓋未看見的裂況。"
          },
          {
            "id": "untested",
            "label": "上端已有續簽就可免讀任何下端提案"
          }
        ],
        "hint": "看空位壓痕與刪線時刻，再對續簽內容。",
        "requiresEvidence": [
          "cloud.v09.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽提案工呂議回應處理結果",
        "lines": [
          "呂議把下端附件掛回同號夾。",
          "每端收到對方附件後才可說共同知情。"
        ],
        "decisionNode": "cloud.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "下端提案恢復原受理日，刪線留供追問。",
            "原受理日不被重設。"
          ],
          "records": [
            "兩端現場先看裂照標尺，呂議記哪些籤需重新核定。",
            "各端重新核所見附件。"
          ]
        }
      }
    ]
  },
  "cloud.v09.m03": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "支柱工梁退",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.m03.deep-test-exhibit",
        "title": "斷柱皮層",
        "text": "皮層可撐紙樣，木芯捏即散，內裂早於新繩勒痕。\n新柱單型號能替換，原單沒有人力頂柱條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問支柱工梁退",
        "lines": [
          "梁退看柱外皮還整，內芯已一碰成粉。",
          "他用棄小片展示，不讓同工拿肩試承重。"
        ]
      },
      {
        "id": "cloud.v09.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "斷柱皮層",
        "lines": [
          "皮層可撐紙樣，木芯捏即散，內裂早於新繩勒痕。",
          "新柱單型號能替換，原單沒有人力頂柱條。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.m03.deep-test-exhibit",
        "emphasis": [
          "皮層可撐紙樣，木芯捏即散"
        ]
      },
      {
        "id": "cloud.v09.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "外皮完整掩蓋斷芯，工人不能補結構承重缺陷。",
          "關陣與退場須先阻繼續載入。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "外皮完整掩蓋斷芯，工人不能補結構承重缺陷。"
          },
          {
            "id": "untested",
            "label": "外皮沒斷說明工人扶著即可安全用橋"
          }
        ],
        "hint": "對皮與芯棄樣強度，不做人體試載。",
        "requiresEvidence": [
          "cloud.v09.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽支柱工梁退回應處理結果",
        "lines": [
          "梁退把退場線畫到外側。",
          "他接真實新柱，不接受以工人站位算臨時材料。"
        ],
        "decisionNode": "cloud.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "工人退出獲護後原柱不再加人力，缺材繼續照單補。",
            "缺柱照真實材料單補。"
          ],
          "records": [
            "推橋陣關閉鎖住輸入，梁退核支撐穩定才取芯樣。",
            "穩定後才取斷芯樣。"
          ]
        }
      }
    ]
  },
  "cloud.v09.m04": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "備港人藍港",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.m04.deep-test-exhibit",
        "title": "鎖港逃生扣",
        "text": "原扣可內拉，私鎖阻住全部行程。\n空門解除私鎖便能返回，原危況門仍可正常關閉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "鎖港逃生扣",
        "lines": [
          "原扣可內拉，私鎖阻住全部行程。",
          "空門解除私鎖便能返回，原危況門仍可正常關閉。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.m04.deep-test-exhibit",
        "emphasis": [
          "原扣可內拉，私鎖阻住全部"
        ]
      },
      {
        "id": "cloud.v09.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問備港人藍港",
        "lines": [
          "藍港給港門留逃生扣，私鎖穿過釦眼。",
          "她請你看原圖，免把私鎖當正常門扣。"
        ]
      },
      {
        "id": "cloud.v09.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "私鎖破壞了備用港獨立返回功能。",
          "門本可管理危況，不需把停橋者拘在裡面。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "私鎖破壞了備用港獨立返回功能。"
          },
          {
            "id": "untested",
            "label": "備用港有門就表示能合法把旅人關住"
          }
        ],
        "hint": "比原扣內拉行程與私鎖位置。",
        "requiresEvidence": [
          "cloud.v09.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽備港人藍港回應處理結果",
        "lines": [
          "藍港把內拉行程標紅。",
          "下次查港先從裡面試開，而非只在外面看門完整。"
        ],
        "decisionNode": "cloud.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "旅人下行獲護先開內扣，私鎖另封。",
            "內扣恢復實試行程。"
          ],
          "records": [
            "私印鎖條保全附逃生圖，藍港具名說明原功能。",
            "原港功能不被私鎖改寫。"
          ]
        }
      }
    ]
  },
  "cloud.v09.m05": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "獨班人鍾夜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.m05.deep-test-exhibit",
        "title": "開停印墨墊",
        "text": "停號空著但手動柄已鎖停，機械實際可單端執行。\n更獨立印格便可記錄，不改變後續復開核驗。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問獨班人鍾夜",
        "lines": [
          "鍾夜一人夜班，印墊卻要兩枚齊壓才記停止。",
          "他拿空紙試，自己見險仍無法留下正式停號。"
        ]
      },
      {
        "id": "cloud.v09.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "開停印墨墊",
        "lines": [
          "停號空著但手動柄已鎖停，機械實際可單端執行。",
          "更獨立印格便可記錄，不改變後續復開核驗。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.m05.deep-test-exhibit",
        "emphasis": [
          "停號空著但手動柄已鎖停，"
        ]
      },
      {
        "id": "cloud.v09.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "緊急單端停險需要單端可留的有效記錄。",
          "獨立值守不能仍被雙印入口卡住。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "緊急單端停險需要單端可留的有效記錄。"
          },
          {
            "id": "untested",
            "label": "紙上沒雙印就代表夜班無權停正在裂的橋"
          }
        ],
        "hint": "比手動鎖停狀態與紙墊條件。",
        "requiresEvidence": [
          "cloud.v09.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽獨班人鍾夜回應處理結果",
        "lines": [
          "鍾夜保一枚獨立停印。",
          "復開需要的核驗另列，不混成停險前的拖延。"
        ],
        "decisionNode": "cloud.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "任何端先停有獨立記錄，鍾夜值班不用先等對岸醒來。",
            "復開有獨立後續核驗。"
          ],
          "records": [
            "雙端獨立值守各試紙墊，任一端可鎖停並通知另一端。",
            "兩端各自能有效鎖停。"
          ]
        }
      }
    ]
  },
  "cloud.v09.s01": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "徒弟易接",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.s01.deep-daily-object",
        "title": "資格封袋口",
        "text": "資格紙被封袋口捲入，正面只露未核字。\n展開內紙可見實測合格，未核指送達步驟。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "資格封袋口",
        "lines": [
          "資格紙被封袋口捲入，正面只露未核字。",
          "展開內紙可見實測合格，未核指送達步驟。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.s01.deep-daily-object",
        "emphasis": [
          "資格紙被封袋口捲入，正面"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽徒弟易接回應處理結果",
        "lines": [
          "易接請易停再教未結事項。",
          "他想自己承擔下一班，不靠叫師傅隨時回來補位。"
        ],
        "decisionNode": "cloud.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "資格補送區分取得與送達，易停能按時回家。",
            "易停不用持續待命。"
          ],
          "records": [
            "完整交班實走停開兩端，易接獨立簽下一班。",
            "徒弟具名接下一班。"
          ]
        }
      }
    ]
  },
  "cloud.v09.s02": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "墊庫人棉舒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.s02.deep-daily-object",
        "title": "睡墊溼袋",
        "text": "睡墊袋底潮，庫存數含三張已黴墊。\n展開空位核每張，不能按整袋數量發給夜候者。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "睡墊溼袋",
        "lines": [
          "睡墊袋底潮，庫存數含三張已黴墊。",
          "展開空位核每張，不能按整袋數量發給夜候者。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.s02.deep-daily-object",
        "emphasis": [
          "睡墊袋底潮，庫存數含三張"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽墊庫人棉舒回應處理結果",
        "lines": [
          "棉舒先給安棲可用墊。",
          "她不以共同預算名義讓任何人睡發黴墊。"
        ],
        "decisionNode": "cloud.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "按需發實際乾墊，棉舒補查壞墊但不扣候者領用。",
            "壞墊不發給夜候者。"
          ],
          "records": [
            "共用室先清潮再擺墊，安棲核地面夜間條件。",
            "共用室實際清潮複核。"
          ]
        }
      }
    ]
  },
  "cloud.v09.s03": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "獎工餘牌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.s03.deep-daily-object",
        "title": "獎稿停號",
        "text": "獎稿把兩次停號塗成裝飾星，原墨下仍有日期。\n與值班原記錄一對，實停而非全日續行。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "獎稿停號",
        "lines": [
          "獎稿把兩次停號塗成裝飾星，原墨下仍有日期。",
          "與值班原記錄一對，實停而非全日續行。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.s03.deep-daily-object",
        "emphasis": [
          "獎稿把兩次停號塗成裝飾星"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽獎工餘牌回應處理結果",
        "lines": [
          "餘牌讓雲隼決定領不領獎。",
          "她不為辦慶典方便替他接受錯誤讚詞。"
        ],
        "decisionNode": "cloud.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "檢修成果改寫真停號，餘牌把發現危險也算工作。",
            "停險也列為真實工作。"
          ],
          "records": [
            "拒獎附原記錄送回，雲隼不用出席才能要求更正。",
            "更正不要求雲隼領獎。"
          ]
        }
      }
    ]
  },
  "cloud.v09.s04": {
    "rooms": [
      "九霄停橋值屋",
      "雙端檢修臺",
      "備用下行港"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "告候人徐期",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v09.s04.deep-daily-object",
        "title": "驗收空籤",
        "text": "梁驗收籤最後一格空，備港籤卻已兩端核。\n空格表示尚待實檢，不是天意不可說。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v09.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "驗收空籤",
        "lines": [
          "梁驗收籤最後一格空，備港籤卻已兩端核。",
          "空格表示尚待實檢，不是天意不可說。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v09.s04.deep-daily-object",
        "emphasis": [
          "梁驗收籤最後一格空，備港"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽告候人徐期回應處理結果",
        "lines": [
          "徐期請高婆看兩種路線狀態。",
          "她不編一個開橋時刻，只說下一項實際需要。"
        ],
        "decisionNode": "cloud.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "驗收與替代路明確列出，高婆知道可用備港。",
            "不開橋時刻不編造。"
          ],
          "records": [
            "改程由高婆選日期，徐期只提供真實可達條件。",
            "高婆改程仍有正常回票。"
          ]
        }
      }
    ]
  },
  "cloud.v10.m01": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "椅搬人吳席",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.m01.deep-test-exhibit",
        "title": "席椅編號",
        "text": "宴椅號與建屋圖下排一致，議屋舊孔仍能放同椅。\n不是地面不來，原席被搬出才留下站位。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問椅搬人吳席",
        "lines": [
          "吳席搬椅去宴席，牌上仍是地面議席號。",
          "她說照搬單做了，願核單不替主持挑代表。"
        ]
      },
      {
        "id": "cloud.v10.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "席椅編號",
        "lines": [
          "宴椅號與建屋圖下排一致，議屋舊孔仍能放同椅。",
          "不是地面不來，原席被搬出才留下站位。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.m01.deep-test-exhibit",
        "emphasis": [
          "宴椅號與建屋圖下排一致，"
        ]
      },
      {
        "id": "cloud.v10.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "席位缺失來自佈置與調撥，而非代表放棄討論。",
          "平等重會仍需核實際可坐位置。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "席位缺失來自佈置與調撥，而非代表放棄討論。"
          },
          {
            "id": "untested",
            "label": "門外有人站著就說明他們自願沒有席位"
          }
        ],
        "hint": "對椅號、下排孔與搬單。",
        "requiresEvidence": [
          "cloud.v10.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽椅搬人吳席回應處理結果",
        "lines": [
          "吳席把椅逐號放回。",
          "以後宴席調椅不能佔正在使用的議席。"
        ],
        "decisionNode": "cloud.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "雙端席恢復原號，地面提案人可坐下展開紙。",
            "調椅不再佔議席。"
          ],
          "records": [
            "平等場地重會核雙排實際位置，吳席補臨時椅不減任一端席。",
            "臨時雙排都真能坐。"
          ]
        }
      }
    ]
  },
  "cloud.v10.m02": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "預算工曹實",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.m02.deep-test-exhibit",
        "title": "空料封籤",
        "text": "封籤日期在計劃前，袋內只有樣石不是實際交料。\n秤後總重扣袋僅一塊，無法充作整批投入。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "空料封籤",
        "lines": [
          "封籤日期在計劃前，袋內只有樣石不是實際交料。",
          "秤後總重扣袋僅一塊，無法充作整批投入。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.m02.deep-test-exhibit",
        "emphasis": [
          "封籤日期在計劃前，袋內只"
        ]
      },
      {
        "id": "cloud.v10.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問預算工曹實",
        "lines": [
          "曹實看預算折算成滿額，料袋卻封著空袋號。",
          "他拿秤盤先空秤，願讓兩端都看實物。"
        ]
      },
      {
        "id": "cloud.v10.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "樣品籤被誤算為實際交付，實預算需按淨料而非恩惠名目。",
          "取消折算還須保樣與欠額鏈。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "樣品籤被誤算為實際交付，實預算需按淨料而非恩惠名目。"
          },
          {
            "id": "untested",
            "label": "有蓋章樣袋就算已經交齊全批材料"
          }
        ],
        "hint": "空秤扣袋，再比樣籤用途。",
        "requiresEvidence": [
          "cloud.v10.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽預算工曹實回應處理結果",
        "lines": [
          "曹實把樣與實料分架。",
          "兩端賬都按淨數，不給任何一端紙上滿額。"
        ],
        "decisionNode": "cloud.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "實投入核數恢復真實缺額，樣石單獨記來源。",
            "樣石不被算整批。"
          ],
          "records": [
            "命數折算欄撤連樣籤，曹實說明哪些材料還未交。",
            "尚欠材料清楚列明。"
          ]
        }
      }
    ]
  },
  "cloud.v10.m03": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "拒籤人苗離",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.m03.deep-test-exhibit",
        "title": "扣票議案夾",
        "text": "議案夾齒遮回票號，票約卻無須表決才可回程。\n空樣取票不影響議案頁，兩種流程原能分開。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拒籤人苗離",
        "lines": [
          "苗離沒簽續供，回票被壓進議案夾。",
          "她帶原票副聯，問為何投票與回家變成一件事。"
        ]
      },
      {
        "id": "cloud.v10.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "扣票議案夾",
        "lines": [
          "議案夾齒遮回票號，票約卻無須表決才可回程。",
          "空樣取票不影響議案頁，兩種流程原能分開。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.m03.deep-test-exhibit",
        "emphasis": [
          "議案夾齒遮回票號，票約卻"
        ]
      },
      {
        "id": "cloud.v10.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "扣票是把獨立回程綁到表決，不能稱會期管理。",
          "保原議案須同時恢復退出通道。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "扣票是把獨立回程綁到表決，不能稱會期管理。"
          },
          {
            "id": "untested",
            "label": "正在開會就表示參會者不能用回票"
          }
        ],
        "hint": "比票約條件與議案夾可獨立取票結構。",
        "requiresEvidence": [
          "cloud.v10.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽拒籤人苗離回應處理結果",
        "lines": [
          "苗離取回自己的票。",
          "她仍可發反對意見，不以退場抹掉她已經提出的話。"
        ],
        "decisionNode": "cloud.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "拒籤人返回獲護保原發言，苗離不籤任何命數補條。",
            "原反對發言仍有效。"
          ],
          "records": [
            "原議案保全連扣票夾，回票另歸本人自主使用。",
            "回票由本人自主保管。"
          ]
        }
      }
    ]
  },
  "cloud.v10.m04": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "港會人海規",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.m04.deep-test-exhibit",
        "title": "會規摺頁",
        "text": "摺頁背段與正面同墨，許可離席是原印文。\n回程班牌也未封班，只被守港獸擋實際路徑。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "會規摺頁",
        "lines": [
          "摺頁背段與正面同墨，許可離席是原印文。",
          "回程班牌也未封班，只被守港獸擋實際路徑。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.m04.deep-test-exhibit",
        "emphasis": [
          "摺頁背段與正面同墨，許可"
        ]
      },
      {
        "id": "cloud.v10.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問港會人海規",
        "lines": [
          "海規給潮生遞過會規，允許離席那段折在背面。",
          "他不讓上使以大家沒讀到當作原來不存在。"
        ]
      },
      {
        "id": "cloud.v10.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "會期未完不取消原離席及有效回程。",
          "公開原規同時須保港路可走。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "會期未完不取消原離席及有效回程。"
          },
          {
            "id": "untested",
            "label": "主持說會未完就能覆蓋原離席規則"
          }
        ],
        "hint": "攤全摺頁，並對未封班的回程牌。",
        "requiresEvidence": [
          "cloud.v10.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽港會人海規回應處理結果",
        "lines": [
          "海規把會規攤平掛港口。",
          "下一場會議先讓雙方看到出口與時間。"
        ],
        "decisionNode": "cloud.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "回程港獲護保通路，未表決者也能搭有效班。",
            "未表決者也可返回。"
          ],
          "records": [
            "潮生公開全規連背段，海規核每份副本都不再折藏。",
            "每份副本攤開可讀。"
          ]
        }
      }
    ]
  },
  "cloud.v10.m05": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "餘款人沈餘",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.m05.deep-test-exhibit",
        "title": "餘款雙袋",
        "text": "雙袋同預算號，一袋附條後貼且無雙端核印。\n未決頁沒有分配數，實餘款可空秤核總。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問餘款人沈餘",
        "lines": [
          "沈餘負責錢袋，雙袋封號一端被改成可私分。",
          "她把共同賬未決頁帶來，不替村人猜用途。"
        ]
      },
      {
        "id": "cloud.v10.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "餘款雙袋",
        "lines": [
          "雙袋同預算號，一袋附條後貼且無雙端核印。",
          "未決頁沒有分配數，實餘款可空秤核總。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.m05.deep-test-exhibit",
        "emphasis": [
          "雙袋同預算號，一袋附條後"
        ]
      },
      {
        "id": "cloud.v10.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "共同餘款仍未核定，附條不能單端取得處置權。",
          "返原份額也要按真實貢獻與已有支出清算。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "共同餘款仍未核定，附條不能單端取得處置權。"
          },
          {
            "id": "untested",
            "label": "錢袋在誰手裡誰便可自行分掉餘額"
          }
        ],
        "hint": "比後貼條核印與未決頁，再核實餘數。",
        "requiresEvidence": [
          "cloud.v10.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽餘款人沈餘回應處理結果",
        "lines": [
          "沈餘將兩袋同號封存。",
          "她願按核定方案付，不再先付再請人補同意。"
        ],
        "decisionNode": "cloud.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "雙方核餘款先示淨餘與用途選項，沈餘等有效核定再付。",
            "未核方案不先支款。"
          ],
          "records": [
            "返原份額先核各端實付與支出，沈餘不按袋的所在處分。",
            "實付與支出都先可核。"
          ]
        }
      }
    ]
  },
  "cloud.v10.s01": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯絡人齊村",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.s01.deep-daily-object",
        "title": "代表紙村印",
        "text": "代表紙只有歸潮村印，聯會封面卻寫全地面。\n紙背有限委託期也未擴大到其他村。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "代表紙村印",
        "lines": [
          "代表紙只有歸潮村印，聯會封面卻寫全地面。",
          "紙背有限委託期也未擴大到其他村。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.s01.deep-daily-object",
        "emphasis": [
          "代表紙只有歸潮村印，聯會"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽聯絡人齊村回應處理結果",
        "lines": [
          "齊村請潮生念出自己的受託範圍。",
          "她歡迎別村發言，不讓他替所有人認同一案。"
        ],
        "decisionNode": "cloud.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "代表範圍更正為本村本期，齊村保原委託可核。",
            "本村委託期限可查。"
          ],
          "records": [
            "各村自選聯絡口獨立受理，潮生不佔唯一席。",
            "其他村有獨立表達口。"
          ]
        }
      }
    ]
  },
  "cloud.v10.s02": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "飯亭人同炊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.s02.deep-daily-object",
        "title": "共餐兩聯",
        "text": "兩人點菜聯同一桌號，宴吏分席籤晚貼。\n餐費已合付，沒有上端獨坐條件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "共餐兩聯",
        "lines": [
          "兩人點菜聯同一桌號，宴吏分席籤晚貼。",
          "餐費已合付，沒有上端獨坐條件。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.s02.deep-daily-object",
        "emphasis": [
          "兩人點菜聯同一桌號，宴吏"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽飯亭人同炊回應處理結果",
        "lines": [
          "同炊先問白潮和朋友仍想不想在這裡吃。",
          "她不把糾正分席當必須繼續參加宴會。"
        ],
        "decisionNode": "cloud.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "同席按原桌號送菜，同炊撤地域貼籤。",
            "舊地域貼籤撤除。"
          ],
          "records": [
            "開放飯亭退原未用餐費，兩位朋友自行選座。",
            "朋友自選新的座位。"
          ]
        }
      }
    ]
  },
  "cloud.v10.s03": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "運單工陸箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.s03.deep-daily-object",
        "title": "空箱底約",
        "text": "空誓箱底貼終身運約，外單只列一趟。\n兩紙費用號不同，箱內條未由船主核。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "空箱底約",
        "lines": [
          "空誓箱底貼終身運約，外單只列一趟。",
          "兩紙費用號不同，箱內條未由船主核。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.s03.deep-daily-object",
        "emphasis": [
          "空誓箱底貼終身運約，外單"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽運單工陸箱回應處理結果",
        "lines": [
          "陸箱把空箱開啟給塗帆。",
          "她不把空箱輕就當船主有義務永遠運。"
        ],
        "decisionNode": "cloud.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "真實運單只列本趟，箱底長約另封不隨貨強加。",
            "新增終身約不隨貨強加。"
          ],
          "records": [
            "拒運退實預付，陸箱記拒的是新增承諾非已載欠款。",
            "拒運不造已載欠款。"
          ]
        }
      }
    ]
  },
  "cloud.v10.s04": {
    "rooms": [
      "歸潮雙席議屋",
      "界海往返港",
      "共同預算房"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "棚字人共同",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v10.s04.deep-daily-object",
        "title": "棚柱兩釘",
        "text": "棚兩側梁釘來自不同工房，工簿都列實工時。\n柱銘空位沒有原賜予授權，刻字仍須共同核。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v10.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "棚柱兩釘",
        "lines": [
          "棚兩側梁釘來自不同工房，工簿都列實工時。",
          "柱銘空位沒有原賜予授權，刻字仍須共同核。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v10.s04.deep-daily-object",
        "emphasis": [
          "棚兩側梁釘來自不同工房，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽棚字人共同回應處理結果",
        "lines": [
          "共同讓楊岸與雲隼各指自己的工序。",
          "她不拿修橋成功替任一端佔滿名義。"
        ],
        "decisionNode": "cloud.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "共同建造銘刻列兩端實際項，共同先讓工人核字。",
            "工人先核實際銘字。"
          ],
          "records": [
            "只留工料簿有雙端核頁，空柱不被另一方補賜予字。",
            "空柱不被擅補施恩詞。"
          ]
        }
      }
    ]
  },
  "cloud.v11.m01": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯票人傅四",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.m01.deep-test-exhibit",
        "title": "末段票聯齒",
        "text": "末聯細齒合舊遷籍模，四區往返模都是粗齒。\n換粗齒空聯可接回程，不須改戶才過號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問聯票人傅四",
        "lines": [
          "傅四查聯票時發現末聯齒比前三聯細。",
          "他拿各區原票對照，不先否定全部聯票。"
        ]
      },
      {
        "id": "cloud.v11.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "末段票聯齒",
        "lines": [
          "末聯細齒合舊遷籍模，四區往返模都是粗齒。",
          "換粗齒空聯可接回程，不須改戶才過號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.m01.deep-test-exhibit",
        "emphasis": [
          "末聯細齒合舊遷籍模，四區"
        ]
      },
      {
        "id": "cloud.v11.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "末段混入錯誤用途的舊模，聯票應恢復四區原回程。",
          "保留混模樣才能查更換來源。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "末段混入錯誤用途的舊模，聯票應恢復四區原回程。"
          },
          {
            "id": "untested",
            "label": "聯票印在一本里就表示末段遷籍條必經各區同意"
          }
        ],
        "hint": "比原往返模與末聯齒距。",
        "requiresEvidence": [
          "cloud.v11.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽聯票人傅四回應處理結果",
        "lines": [
          "傅四將模齒樣掛到聯票口。",
          "每批核末聯，不以前三聯正確跳過最後一聯。"
        ],
        "decisionNode": "cloud.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "遷籍欄撤同時換模，原聯票按號恢復回程。",
            "末聯也逐批實檢。"
          ],
          "records": [
            "四區回票先補獨立有效聯，傅四逐區確認可實際使用。",
            "獨立回票逐區實際試用。"
          ]
        }
      }
    ]
  },
  "cloud.v11.m02": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "多點郵人林郵",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.m02.deep-test-exhibit",
        "title": "地址片合鉤",
        "text": "合鉤只能轉一片，後兩片有效但不進分揀窗。\n拆分鉤後各片都可按號流轉，委託不必再申請。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "地址片合鉤",
        "lines": [
          "合鉤只能轉一片，後兩片有效但不進分揀窗。",
          "拆分鉤後各片都可按號流轉，委託不必再申請。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.m02.deep-test-exhibit",
        "emphasis": [
          "合鉤只能轉一片，後兩片有"
        ]
      },
      {
        "id": "cloud.v11.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問多點郵人林郵",
        "lines": [
          "林郵合投只留第一片，其他聯絡片被合鉤壓背。",
          "她請你用空信測試，不公開陳雁私人地址。"
        ]
      },
      {
        "id": "cloud.v11.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "聯絡丟失來自合鉤結構，並非本人取消多點收件。",
          "可選轉寄要讓各點實際可入路線。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "聯絡丟失來自合鉤結構，並非本人取消多點收件。"
          },
          {
            "id": "untested",
            "label": "只收到第一片就說明本人只授權第一地址"
          }
        ],
        "hint": "對後片有效期並試拆鉤空信。",
        "requiresEvidence": [
          "cloud.v11.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽多點郵人林郵回應處理結果",
        "lines": [
          "林郵把多點確認紙給本人。",
          "她不預設全部信都公開抄給每一端。"
        ],
        "decisionNode": "cloud.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "本人點恢復各獨立號，陳雁選擇每類信去哪點。",
            "信類由本人定流向。"
          ],
          "records": [
            "轉寄規則自選按信類受理，林郵不把所有信強制合投。",
            "聯絡多點不自動公開全信。"
          ]
        }
      }
    ]
  },
  "cloud.v11.m03": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯約人何費",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.m03.deep-test-exhibit",
        "title": "服務費疊籤",
        "text": "實際明細列舟次與飯食，命數欄在後貼籤。\n各區原約均無此欄，新籤沒有四區核定號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問聯約人何費",
        "lines": [
          "何費賣的是單程接應，聯票新簽寫終身服務。",
          "她給原服務明細，不願旅人以退團就被指賴錢。"
        ]
      },
      {
        "id": "cloud.v11.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "服務費疊籤",
        "lines": [
          "實際明細列舟次與飯食，命數欄在後貼籤。",
          "各區原約均無此欄，新籤沒有四區核定號。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.m03.deep-test-exhibit",
        "emphasis": [
          "實際明細列舟次與飯食，命"
        ]
      },
      {
        "id": "cloud.v11.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "實際服務結算與終身命數承諾不同，退出可按已用專案核錢。",
          "守原約不等於拒付真實費用。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "實際服務結算與終身命數承諾不同，退出可按已用專案核錢。"
          },
          {
            "id": "untested",
            "label": "退出商團就可免除所有已用服務費"
          }
        ],
        "hint": "比原明細與後貼籤，分已用與未用。",
        "requiresEvidence": [
          "cloud.v11.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽聯約人何費回應處理結果",
        "lines": [
          "何費把真實服務項逐列。",
          "旅人能結清實費離開，不被迫籤終身條。"
        ],
        "decisionNode": "cloud.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "旅人退出獲護只核實用費，未用預付依原約退。",
            "未用預付依原約退。"
          ],
          "records": [
            "各區原約保全對新籤，何費說明自己原供應範圍。",
            "何費只認真實供應範圍。"
          ]
        }
      }
    ]
  },
  "cloud.v11.m04": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "地方測工鄭裂",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.m04.deep-test-exhibit",
        "title": "總圖折盲區",
        "text": "折後主線完整，裂照號在內折角才可看見。\n地方停柄獨立可鎖危險段，不影響別區已驗部分。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "總圖折盲區",
        "lines": [
          "折後主線完整，裂照號在內折角才可看見。",
          "地方停柄獨立可鎖危險段，不影響別區已驗部分。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.m04.deep-test-exhibit",
        "emphasis": [
          "折後主線完整，裂照號在內"
        ]
      },
      {
        "id": "cloud.v11.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問地方測工鄭裂",
        "lines": [
          "鄭裂送裂照給聯督，總圖折線把地方角落藏住。",
          "他說折圖方便不該讓實況變成沒有。"
        ]
      },
      {
        "id": "cloud.v11.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "統一排程須看地方實況，獨立停險有明確段落邊界。",
          "未受損區可另核，不需全線照危險段續開。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "統一排程須看地方實況，獨立停險有明確段落邊界。"
          },
          {
            "id": "untested",
            "label": "總圖主線完整就說明各地方都無裂損"
          }
        ],
        "hint": "展開內折角，核地方停柄所鎖段落。",
        "requiresEvidence": [
          "cloud.v11.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽地方測工鄭裂回應處理結果",
        "lines": [
          "鄭裂把裂照號放到封面索引。",
          "聯圖每次更新確認地方收到真實回覆。"
        ],
        "decisionNode": "cloud.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "各地危險段先停保邊界，其他段按自身條件另驗。",
            "其他段仍按本地條件核。"
          ],
          "records": [
            "共同實查隊先看內折角，鄭裂提供原照而非重繪美化。",
            "原裂照不被美化重繪。"
          ]
        }
      }
    ]
  },
  "cloud.v11.m05": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "聯會人連安",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.m05.deep-test-exhibit",
        "title": "歸屬紙空槽",
        "text": "單孔塞片新加，原槽圖有多個獨立口。\n取塞空樣可聯絡兩地，退出片還能各自關閉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問聯會人連安",
        "lines": [
          "連安搭聯絡網，本來空槽可自選多個節點。",
          "聯會把槽塞成單孔，才要求來客唯一歸屬。"
        ]
      },
      {
        "id": "cloud.v11.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "歸屬紙空槽",
        "lines": [
          "單孔塞片新加，原槽圖有多個獨立口。",
          "取塞空樣可聯絡兩地，退出片還能各自關閉。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.m05.deep-test-exhibit",
        "emphasis": [
          "單孔塞片新加，原槽圖有多"
        ]
      },
      {
        "id": "cloud.v11.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "多點往返與可退出聯絡在結構上可並存。",
          "社交聯絡不需要被壓成唯一故鄉宣告。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "多點往返與可退出聯絡在結構上可並存。"
          },
          {
            "id": "untested",
            "label": "加入聯絡網便應永久認定唯一歸屬"
          }
        ],
        "hint": "比較原多口槽與後加塞片、各自退出片。",
        "requiresEvidence": [
          "cloud.v11.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽聯會人連安回應處理結果",
        "lines": [
          "連安保留多口與退出樣。",
          "她問要聯絡誰，不問誰才配當真正故鄉。"
        ],
        "decisionNode": "cloud.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "各人自選往返用有效聯票，歸屬宣告不成前置條件。",
            "歸屬宣告不當入網條件。"
          ],
          "records": [
            "可退出網按節點授權，連安讓本人隨時關掉任一口。",
            "任一節點都可自行關掉。"
          ]
        }
      }
    ]
  },
  "cloud.v11.s01": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "椅路工袁緩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.s01.deep-daily-object",
        "title": "椅前坡尺",
        "text": "椅數足卻階高超出高婆步幅，旁坡原被箱堵。\n移空箱樣後可達椅，數量沒有改變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "椅前坡尺",
        "lines": [
          "椅數足卻階高超出高婆步幅，旁坡原被箱堵。",
          "移空箱樣後可達椅，數量沒有改變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.s01.deep-daily-object",
        "emphasis": [
          "椅數足卻階高超出高婆步幅"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽椅路工袁緩回應處理結果",
        "lines": [
          "袁緩讓高婆自己找入口。",
          "她要查實際可坐，不只在賬上多添一張椅。"
        ],
        "decisionNode": "cloud.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "平緩路清通加坡尺，高婆從入口實走到椅。",
            "椅前旁坡不再堵箱。"
          ],
          "records": [
            "聯圖寫階高與旁坡入口，袁緩不把僅有椅數當便利。",
            "圖條件不只數椅子。"
          ]
        }
      }
    ]
  },
  "cloud.v11.s02": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "信工沈謝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.s02.deep-daily-object",
        "title": "感謝紙夾字",
        "text": "夾字寫永感天恩，底紙原句只謝一次接應。\n夾片可抽而原字不損，無需重寫一生承諾。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "感謝紙夾字",
        "lines": [
          "夾字寫永感天恩，底紙原句只謝一次接應。",
          "夾片可抽而原字不損，無需重寫一生承諾。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.s02.deep-daily-object",
        "emphasis": [
          "夾字寫永感天恩，底紙原句"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽信工沈謝回應處理結果",
        "lines": [
          "沈謝請白潮選寄或當面。",
          "她不把謝朋友改成公開向一端效忠的文書。"
        ],
        "decisionNode": "cloud.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "原話寄出不夾誓詞，沈謝保本人核定副聯。",
            "本人核原話副聯。"
          ],
          "records": [
            "私人當面致謝取消寄件，白潮不用填為何不感謝天恩。",
            "私人感謝不需填忠誠原因。"
          ]
        }
      }
    ]
  },
  "cloud.v11.s03": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "節期人楊歷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.s03.deep-daily-object",
        "title": "雙歷同日圈",
        "text": "兩節同日而活動地點不同，原歷各有取消線。\n重疊不是同義，也未相互禁止參與。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "雙歷同日圈",
        "lines": [
          "兩節同日而活動地點不同，原歷各有取消線。",
          "重疊不是同義，也未相互禁止參與。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.s03.deep-daily-object",
        "emphasis": [
          "兩節同日而活動地點不同，"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽節期人楊歷回應處理結果",
        "lines": [
          "楊歷請潮生與雲隼各留節日由來。",
          "她不為排表整齊替一端刪除生活記憶。"
        ],
        "decisionNode": "cloud.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "兩地節期並列附地點，來客可看到真實選擇。",
            "同日不同節由來仍留。"
          ],
          "records": [
            "參加方式自選不需雙到場，楊歷不按出席判哪端忠誠。",
            "不到場不判偏愛哪端。"
          ]
        }
      }
    ]
  },
  "cloud.v11.s04": {
    "rooms": [
      "跨區家信站",
      "雙向票務所",
      "各地停靠聯絡廳"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "花管人苗鑰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v11.s04.deep-daily-object",
        "title": "雙鑰目的籤",
        "text": "兩鑰都掛澆花籤，籤背有限期限。\n屋內寢具未列委託物，持鑰不含同居安排。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v11.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "雙鑰目的籤",
        "lines": [
          "兩鑰都掛澆花籤，籤背有限期限。",
          "屋內寢具未列委託物，持鑰不含同居安排。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v11.s04.deep-daily-object",
        "emphasis": [
          "兩鑰都掛澆花籤，籤背有限"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽花管人苗鑰回應處理結果",
        "lines": [
          "苗鑰讓朋友先核願做幾次澆花。",
          "她不把交鑰解釋成欠一段關係。"
        ],
        "decisionNode": "cloud.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "澆花委託明確次數與退出口，鑰匙只在授權期用。",
            "持鑰只做授權次數。"
          ],
          "records": [
            "代管方式由朋友選，陳雁可改成請另一人而不責怪。",
            "朋友拒管不受責怪。"
          ]
        }
      }
    ]
  },
  "cloud.v12.m01": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "新模工範新",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.m01.deep-test-exhibit",
        "title": "回票模邊缺",
        "text": "模邊屑帶回字半筆，原設計雙程線完整。\n未量產樣可換邊塊，票費無需增加補回原權項。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.m01.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問新模工範新",
        "lines": [
          "範新趕開橋削過模邊，回程字剛好被削到。",
          "她留下削屑，承認這不是新約取消返回。"
        ]
      },
      {
        "id": "cloud.v12.m01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "回票模邊缺",
        "lines": [
          "模邊屑帶回字半筆，原設計雙程線完整。",
          "未量產樣可換邊塊，票費無需增加補回原權項。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.m01.deep-test-exhibit",
        "emphasis": [
          "模邊屑帶回字半筆，原設計"
        ]
      },
      {
        "id": "cloud.v12.m01.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "缺回欄是製造偏差，應出發前改正而非讓旅人事後追討。",
          "臨時票也要寫清返回可用條件。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "缺回欄是製造偏差，應出發前改正而非讓旅人事後追討。"
          },
          {
            "id": "untested",
            "label": "開橋後再補回欄不會影響現批旅人選擇"
          }
        ],
        "hint": "比削屑半筆與原雙程設計線。",
        "requiresEvidence": [
          "cloud.v12.m01.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽新模工範新回應處理結果",
        "lines": [
          "範新重新核一張完整樣票。",
          "開印前請兩端旅人讀回程，不只看模具漂亮。"
        ],
        "decisionNode": "cloud.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "完整回程模更換邊塊，樣票雙碼實檢後才量產。",
            "雙端實讀樣票才開印。"
          ],
          "records": [
            "具名往返票暫發明確雙程，後換模不要求旅人補費。",
            "換模不讓旅人補費用。"
          ]
        }
      }
    ]
  },
  "cloud.v12.m02": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "忙村人何忙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.m02.deep-test-exhibit",
        "title": "自願工刮欄",
        "text": "預算票已足額，工欄原寫自願不計欠數。\n刮掉自願兩字後才添拒絕評語，墨層可見。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.m02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "自願工刮欄",
        "lines": [
          "預算票已足額，工欄原寫自願不計欠數。",
          "刮掉自願兩字後才添拒絕評語，墨層可見。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.m02.deep-test-exhibit",
        "emphasis": [
          "預算票已足額，工欄原寫自"
        ]
      },
      {
        "id": "cloud.v12.m02.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問忙村人何忙",
        "lines": [
          "何忙忙照顧母親，會議把空工欄刮成拒往來。",
          "他願核自己已付實預算，不願公開家中照護細節。"
        ]
      },
      {
        "id": "cloud.v12.m02.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "未報名自願工不表示未履行實際預算約，更不表示拒往來。",
          "有限貢獻可以提但不能再變義務。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "未報名自願工不表示未履行實際預算約，更不表示拒往來。"
          },
          {
            "id": "untested",
            "label": "未填工欄就說明他沒有為橋付任何實際責任"
          }
        ],
        "hint": "對實預算票與刮欄下原自願字。",
        "requiresEvidence": [
          "cloud.v12.m02.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽忙村人何忙回應處理結果",
        "lines": [
          "何忙保留照護隱私。",
          "他想過橋見朋友，不需要先透過會前勞動證明。"
        ],
        "decisionNode": "cloud.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "拒往來評語撤保原字，何忙按正常票往返。",
            "何忙正常往返不受罰。"
          ],
          "records": [
            "有限貢獻自選不追加欠額，何忙可選只留聯絡方式。",
            "有限選擇不追加欠額。"
          ]
        }
      }
    ]
  },
  "cloud.v12.m03": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "籤售人柳售",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.m03.deep-test-exhibit",
        "title": "新舊籤水印",
        "text": "水印與舊籤同批，命數格未改，另貼新名紙。\n新約原文只記實料，印售票卻許終身不可退。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.m03.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問籤售人柳售",
        "lines": [
          "柳售收到舊使貨，紙名新約而水印仍舊續供批。",
          "她留封包，不認一行新標題就算新內容。"
        ]
      },
      {
        "id": "cloud.v12.m03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "新舊籤水印",
        "lines": [
          "水印與舊籤同批，命數格未改，另貼新名紙。",
          "新約原文只記實料，印售票卻許終身不可退。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.m03.deep-test-exhibit",
        "emphasis": [
          "水印與舊籤同批，命數格未"
        ]
      },
      {
        "id": "cloud.v12.m03.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "舊續供靠換標題復賣，內容與新約實約衝突。",
          "拒簽退場不須先簽所謂確認舊義務。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "舊續供靠換標題復賣，內容與新約實約衝突。"
          },
          {
            "id": "untested",
            "label": "籤紙印新約名字就代表條款都已更新"
          }
        ],
        "hint": "透光看水印，再對命數格與原文。",
        "requiresEvidence": [
          "cloud.v12.m03.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽籤售人柳售回應處理結果",
        "lines": [
          "柳售停止賣未核包。",
          "她公開包來源，不把責任轉給已經買籤的旅人。"
        ],
        "decisionNode": "cloud.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "旅人拒籤獲護可離場，柳售退未用款留原售票。",
            "退實未用款留原售票。"
          ],
          "records": [
            "新舊籤對照封存連新名貼紙，柳售具名說明收貨批。",
            "買者不承擔冒名印售。"
          ]
        }
      }
    ]
  },
  "cloud.v12.m04": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "接班人齊接",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.m04.deep-test-exhibit",
        "title": "檢修臺雙柄",
        "text": "雙柄都能鎖停，副柄被布蓋住而非壞掉。\n兩端班號同有效，空臺各自完成停檢覆開。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.m04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "檢修臺雙柄",
        "lines": [
          "雙柄都能鎖停，副柄被布蓋住而非壞掉。",
          "兩端班號同有效，空臺各自完成停檢覆開。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.m04.deep-test-exhibit",
        "emphasis": [
          "雙柄都能鎖停，副柄被布蓋"
        ]
      },
      {
        "id": "cloud.v12.m04.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問接班人齊接",
        "lines": [
          "齊接與上端工都透過檢修，臺前卻只掛你的柄牌。",
          "他願獨自操作空臺，讓圍臺者看實際能力。"
        ]
      },
      {
        "id": "cloud.v12.m04.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "接手能力已可實測，獨佔柄牌製造只有你能撐橋的錯覺。",
          "解圍不應拆掉真正共享的控制。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "接手能力已可實測，獨佔柄牌製造只有你能撐橋的錯覺。"
          },
          {
            "id": "untested",
            "label": "只看見你的柄就說明其他人無法維護橋"
          }
        ],
        "hint": "掀布看副柄，再核雙端空臺操作結果。",
        "requiresEvidence": [
          "cloud.v12.m04.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽接班人齊接回應處理結果",
        "lines": [
          "齊接把兩柄名稱改用途。",
          "他能獨立接班也能求援，不把你留下當維護條件。"
        ],
        "decisionNode": "cloud.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "雙端接手獲護後自己籤檢修，你的名字不再佔唯一欄。",
            "後班也可重複空臺驗。"
          ],
          "records": [
            "圍索解開保雙柄可達，齊接讓後班重複空臺檢驗。",
            "雙柄始終保持可達。"
          ]
        }
      }
    ]
  },
  "cloud.v12.m05": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "旅後人沈家",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.m05.deep-test-exhibit",
        "title": "交班鑰雙袋",
        "text": "公鑰副本在另一袋，袋標卻仍寫前任備用。\n按班號分袋後兩端都可開聯絡櫃，原票與維護數不變。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.m05.deep-additional-witness",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問旅後人沈家",
        "lines": [
          "沈家擔心你走後誰回信，交班鑰只在你私袋。",
          "她拿輪值冊說明想有可找到的負責人，不要求你永遠守橋。"
        ]
      },
      {
        "id": "cloud.v12.m05.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 1,
        "label": "交班鑰雙袋",
        "lines": [
          "公鑰副本在另一袋，袋標卻仍寫前任備用。",
          "按班號分袋後兩端都可開聯絡櫃，原票與維護數不變。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.m05.deep-test-exhibit",
        "emphasis": [
          "公鑰副本在另一袋，袋標卻"
        ]
      },
      {
        "id": "cloud.v12.m05.deep-test-deduction",
        "type": "deduce",
        "targetId": "deep-test-deduction",
        "room": 0,
        "label": "以現場測試核對新發現",
        "lines": [
          "交班還需讓聯絡和公鑰跟隨輪值而非個人。",
          "留任與回家都可在真正可接手的制度下執行。"
        ],
        "position": [
          16,
          12
        ],
        "answer": "tested",
        "options": [
          {
            "id": "tested",
            "label": "交班還需讓聯絡和公鑰跟隨輪值而非個人。"
          },
          {
            "id": "untested",
            "label": "有輪值冊就不需要實際交聯絡櫃鑰匙"
          }
        ],
        "hint": "核鑰袋標與當班開櫃許可權。",
        "requiresEvidence": [
          "cloud.v12.m05.deep-test-exhibit"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "聽旅後人沈家回應處理結果",
        "lines": [
          "沈家收到當班聯絡紙。",
          "她知道可找誰，不再只有找你一條求助路。"
        ],
        "decisionNode": "cloud.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "留雙端維護按輪值持公鑰，你也能休班回自己的生活。",
            "你能休班回自己的家。"
          ],
          "records": [
            "交班回家前後班開櫃回一封實信，沈家核真正接手。",
            "後班真正開櫃回信可核。"
          ]
        }
      }
    ]
  },
  "cloud.v12.s01": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "慢票人毛緩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.s01.deep-daily-object",
        "title": "慢票空版",
        "text": "慢版放在慶典快版後，紙足而未上機。\n版本有效與漏印是兩件事，高婆不必改跑步。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.s01.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "慢票空版",
        "lines": [
          "慢版放在慶典快版後，紙足而未上機。",
          "版本有效與漏印是兩件事，高婆不必改跑步。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.s01.deep-daily-object",
        "emphasis": [
          "慢版放在慶典快版後，紙足"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽慢票人毛緩回應處理結果",
        "lines": [
          "毛緩讓高婆自己選今天或改日。",
          "他不把補票當她必須立刻來使用的恩惠。"
        ],
        "decisionNode": "cloud.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "慢票補發按原線路，高婆可停靠不加費用。",
            "慢票仍按原價可停靠。"
          ],
          "records": [
            "改日票保同等回程權，毛緩不把慢票版封為僅限特例。",
            "改日保持同等回程權。"
          ]
        }
      }
    ]
  },
  "cloud.v12.s02": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "門管人葉鑰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.s02.deep-daily-object",
        "title": "代管鑰微痕",
        "text": "代管鑰有近日使用細痕，舊門實際仍受照料。\n門是否永久敞開與委託有效不是同一判斷。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.s02.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "代管鑰微痕",
        "lines": [
          "代管鑰有近日使用細痕，舊門實際仍受照料。",
          "門是否永久敞開與委託有效不是同一判斷。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.s02.deep-daily-object",
        "emphasis": [
          "代管鑰有近日使用細痕，舊"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽門管人葉鑰回應處理結果",
        "lines": [
          "葉鑰問陳雁這周希望怎麼安排。",
          "她不以鄰里習慣要求本人開永久門。"
        ],
        "decisionNode": "cloud.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "輪住按本人計劃，葉鑰只執行授權時段。",
            "代管依本人授權時段。"
          ],
          "records": [
            "代管約更新明確用途，陳雁可換人而保自己的鑰匙。",
            "陳雁始終保個人鑰匙。"
          ]
        }
      }
    ]
  },
  "cloud.v12.s03": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "銘工朱實",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.s03.deep-daily-object",
        "title": "紀念牌舊模",
        "text": "捐命數字來自舊模，石料數在工簿可查。\n刻舊詞會歪曲真實貢獻，牌未刻前仍可換模。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.s03.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "紀念牌舊模",
        "lines": [
          "捐命數字來自舊模，石料數在工簿可查。",
          "刻舊詞會歪曲真實貢獻，牌未刻前仍可換模。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.s03.deep-daily-object",
        "emphasis": [
          "捐命數字來自舊模，石料數"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽銘工朱實回應處理結果",
        "lines": [
          "朱實把空牌給楊岸看。",
          "他願列真工料，也接受不用一塊牌代表關係。"
        ],
        "decisionNode": "cloud.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "真實工料改模先核數，楊岸不被說成捐了命數。",
            "舊模不能再誤刻工人。"
          ],
          "records": [
            "不立牌保共同賬可查，朱實撤舊模不擅替楊岸立碑。",
            "不立牌不抹真實工料。"
          ]
        }
      }
    ]
  },
  "cloud.v12.s04": {
    "rooms": [
      "新約雙端亭",
      "往返檢修臺",
      "各自生活的橋口"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "探友人林客",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "cloud.v12.s04.deep-daily-object",
        "title": "探訪聯回格",
        "text": "探訪聯已有回格，住宿日可另填不改戶。\n朋友邀請只一餐，不包含永久遷居承諾。"
      }
    ],
    "beforeDecision": [
      {
        "id": "cloud.v12.s04.deep-physical-check",
        "type": "inspect",
        "targetId": "deep-physical-check",
        "room": 0,
        "label": "探訪聯回格",
        "lines": [
          "探訪聯已有回格，住宿日可另填不改戶。",
          "朋友邀請只一餐，不包含永久遷居承諾。"
        ],
        "position": [
          16,
          12
        ],
        "evidenceId": "cloud.v12.s04.deep-daily-object",
        "emphasis": [
          "探訪聯已有回格，住宿日可"
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "cloud.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 1,
        "label": "聽探友人林客回應處理結果",
        "lines": [
          "林客請雲隼選願停多久。",
          "她不把去地面交友當必須改變故鄉的考試。"
        ],
        "decisionNode": "cloud.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "正常探訪使用往返聯，雲隼回程不需重新宣告歸屬。",
            "探訪不改故鄉登記。"
          ],
          "records": [
            "停留日由本人填寫，林客確認想改日時有正常入口。",
            "想改日仍有正常入口。"
          ]
        }
      }
    ]
  }
};
    const api={cases};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelLongformInvestigationsC=api;
})(typeof window!=='undefined'?window:globalThis);
