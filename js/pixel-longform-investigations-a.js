(function(root){
    'use strict';
    // Independently authored investigation scenes for all twelve volumes.
    const cases={
  "guardian.v02.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "掌燈人溫石",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.m01.deep-material-trace",
        "title": "燈芯裡的換班結",
        "text": "你護住燈罩，翻出雙結；灰燼上另有未燃的白線。\n換班籤記著當晚末班交接後補送細燈的時刻，所附雙結繩樣與燈芯上的結法相合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問掌燈人溫石",
        "lines": [
          "溫石攤開油痕：「那晚末班交接後，我才第一次改雙結。補送細燈的時刻寫在換班籤上。」",
          "他拿出附在籤邊的雙結繩樣，說日班用單結；坑下那人的姓名，他不敢憑聲音認。"
        ]
      },
      {
        "id": "guardian.v02.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "燈芯裡的換班結",
        "lines": [
          "你護住燈罩，翻出雙結；灰燼上另有未燃的白線。",
          "換班籤記著當晚末班交接後補送細燈的時刻，所附雙結繩樣與燈芯上的結法相合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.m01.deep-material-trace"
      },
      {
        "id": "guardian.v02.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對燈芯裡的換班結的含意",
        "lines": [
          "換班籤與留樣把雙結核到當晚末班之後，不是前日留物。",
          "新芯的未燃白線與補送時刻相互支持，當晚交接後仍有人維持這盞燈。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v02.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "末班後仍有人維持燈火"
          },
          {
            "id": "assume",
            "label": "白布只是前日留物"
          }
        ],
        "hint": "核換班籤上的交接、補送時刻，再比所附雙結繩樣與燈芯。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪掌燈人溫石",
        "lines": [
          "換班籤與留樣把雙結核到當晚末班之後，不是前日留物。",
          "新芯的未燃白線與補送時刻相互支持，當晚交接後仍有人維持這盞燈。"
        ],
        "decisionNode": "guardian.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "溫石把細燈送到接應孔：「這回別把聲音記成已撤。」",
            "他等三人回話後才補換芯紀錄。"
          ],
          "records": [
            "溫石在名單旁畫燈結，避免把同音名字合併。",
            "他請陶河核每一位實際走出的散工。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "坑口白布現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v02.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "洗紙人秋苓",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.m02.deep-material-trace",
        "title": "指印下面的砂粒",
        "text": "放低紙面可見指紋凹處卡著細砂。\n砂粒壓住原有墨線，指印留下時紙已寫完。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "指印下面的砂粒",
        "lines": [
          "放低紙面可見指紋凹處卡著細砂。",
          "砂粒壓住原有墨線，指印留下時紙已寫完。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.m02.deep-material-trace"
      },
      {
        "id": "guardian.v02.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問洗紙人秋苓",
        "lines": [
          "秋苓將洗紙盆移開：「我沒洗那張拒件紙。」",
          "她說灰印是沾濕的拇指，不是工籍章。"
        ]
      },
      {
        "id": "guardian.v02.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對指印下面的砂粒的含意",
        "lines": [
          "寫好拒件再讓人按印，不是散工先填錯。",
          "灰印不能被當成他承認無權報急。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v02.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "按印發生在拒件字寫完後"
          },
          {
            "id": "assume",
            "label": "散工按印表示接受拒件"
          }
        ],
        "hint": "看砂粒是否覆在拒件墨線上。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪洗紙人秋苓",
        "lines": [
          "寫好拒件再讓人按印，不是散工先填錯。",
          "灰印不能被當成他承認無權報急。"
        ],
        "decisionNode": "guardian.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "秋苓將拒件紙裝硬夾，給直接報急的人看原痕。",
            "她不再叫散工把灰手藏起來。"
          ],
          "records": [
            "秋苓替口述席備可擦的樣板。",
            "「我念一次，你不認的字就劃掉。」"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "灰印受理紙現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v02.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "編繩匠梅束",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.m03.deep-material-trace",
        "title": "吊椅底的捻向",
        "text": "吊椅座底露出逆捻三股，救繩斷端也是逆捻。\n紅漆沿割口凝成邊，並未浸入股心。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問編繩匠梅束",
        "lines": [
          "梅束拉出掌上的小繩頭：「這批我反捻過。」",
          "她怕自己工記成了挪繩同謀，要求先比斷口。"
        ]
      },
      {
        "id": "guardian.v02.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "吊椅底的捻向",
        "lines": [
          "吊椅座底露出逆捻三股，救繩斷端也是逆捻。",
          "紅漆沿割口凝成邊，並未浸入股心。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.m03.deep-material-trace"
      },
      {
        "id": "guardian.v02.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對吊椅底的捻向的含意",
        "lines": [
          "繩在成股後才被割短塗漆。",
          "兩段同批可核，但塗漆者身分還不能由此確定。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v02.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "救繩成股後被切去一段"
          },
          {
            "id": "assume",
            "label": "交貨前原本就是短繩"
          }
        ],
        "hint": "比兩段捻向，分辨漆在股心還是割口。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪編繩匠梅束",
        "lines": [
          "繩在成股後才被割短塗漆。",
          "兩段同批可核，但塗漆者身分還不能由此確定。"
        ],
        "decisionNode": "guardian.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "梅束重新編接長繩，先做空載試拉才送下坑。",
            "她在接頭留工記，承擔這次接繩的品質。"
          ],
          "records": [
            "梅束帶料庫逐股量繩，未開包的一卷另列。",
            "她保留吊椅底繩，沒有因點驗而拆毀證物。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "救生繩的短結現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v02.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "掏井人許礫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.m04.deep-material-trace",
        "title": "油布的反向塵帶",
        "text": "護盾擋住浮塵後，你照出油布背面的乾淨長帶。\n長帶由井外朝裡延伸，布角壓住新落的炭屑。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "油布的反向塵帶",
        "lines": [
          "護盾擋住浮塵後，你照出油布背面的乾淨長帶。",
          "長帶由井外朝裡延伸，布角壓住新落的炭屑。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.m04.deep-material-trace"
      },
      {
        "id": "guardian.v02.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問掏井人許礫",
        "lines": [
          "許礫咳著交出舊鏟：「封井時我在另一頭。」",
          "他只見有人把油布拖入，不知道誰下令。"
        ]
      },
      {
        "id": "guardian.v02.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對油布的反向塵帶的含意",
        "lines": [
          "油布是從外面推入，不是坑內避塵掛起。",
          "炭屑在封佈下，封井晚於那次燃燈。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v02.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "外推的油布壓住求援時的炭屑"
          },
          {
            "id": "assume",
            "label": "受困者自行用布封井"
          }
        ],
        "hint": "找乾淨拖帶方向及炭屑所在層。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪掏井人許礫",
        "lines": [
          "油布是從外面推入，不是坑內避塵掛起。",
          "炭屑在封佈下，封井晚於那次燃燈。"
        ],
        "decisionNode": "guardian.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "許礫把鏟改成細柄，清井時避開承重石。",
            "「出口開了，我守到最後一人上來。」"
          ],
          "records": [
            "許礫將帶炭屑的布角固定在託板。",
            "他另帶乾淨布給救援用，沒有讓原物再沾新灰。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "被堵的風井現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v02.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "抄號人桑沅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.m05.deep-material-trace",
        "title": "兩冊同一釘孔",
        "text": "坑簿和城簿末頁各有半個三角釘孔。\n合攏時孔沿相接，頁邊還殘留同一根藍麻。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問抄號人桑沅",
        "lines": [
          "桑沅抱著拆下的封皮：「原來兩冊訂在一起。」",
          "分冊後她只領到城裡那半，沒收到交接說明。"
        ]
      },
      {
        "id": "guardian.v02.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "兩冊同一釘孔",
        "lines": [
          "坑簿和城簿末頁各有半個三角釘孔。",
          "合攏時孔沿相接，頁邊還殘留同一根藍麻。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.m05.deep-material-trace"
      },
      {
        "id": "guardian.v02.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對兩冊同一釘孔的含意",
        "lines": [
          "索引失聯發生在分冊時，不是散工沒填號。",
          "恢復對照可從拆冊邊頁追起。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v02.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "分冊切斷原本的案件對照"
          },
          {
            "id": "assume",
            "label": "坑底從未有地面案號"
          }
        ],
        "hint": "合兩個半釘孔，核藍麻線是否連續。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪抄號人桑沅",
        "lines": [
          "索引失聯發生在分冊時，不是散工沒填號。",
          "恢復對照可從拆冊邊頁追起。"
        ],
        "decisionNode": "guardian.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "桑沅逐欄補對照，無法接上的號留問號。",
            "任芷答應接下這些問號，沒有叫她猜填。"
          ],
          "records": [
            "桑沅請每位散工核接案人，不替熟客默選。",
            "陶河的名字也只在本人同意後寫入。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "礦下有人受理現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v02.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "學童小萍",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.s01.deep-material-trace",
        "title": "鞋舌的乾墨字",
        "text": "鞋舌藏一張練字紙，乾墨沒有水暈。\n小萍說掉鞋後光腳去了學堂，紙是昨天自己塞的。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "鞋舌的乾墨字",
        "lines": [
          "鞋舌藏一張練字紙，乾墨沒有水暈。",
          "小萍說掉鞋後光腳去了學堂，紙是昨天自己塞的。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪學童小萍",
        "lines": [
          "鞋舌藏一張練字紙，乾墨沒有水暈。",
          "小萍說掉鞋後光腳去了學堂，紙是昨天自己塞的。"
        ],
        "decisionNode": "guardian.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "小萍把練字紙攤在課桌：「別再叫娘去找我。」",
            "更正告示旁只留鞋的認領記號。"
          ],
          "records": [
            "小萍試穿後發現鞋帶仍太長，陶河替她打短結。",
            "她自行把練字紙放回鞋舌。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "掉進石縫的鞋現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v02.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "夜行人蔣葦",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.s02.deep-material-trace",
        "title": "燈底的還燈刻痕",
        "text": "燈底多一道斜痕，旁邊刻著歸還的月牙日。\n蔣葦以指代筆核過日期，痕跡不對應任何工牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "燈底的還燈刻痕",
        "lines": [
          "燈底多一道斜痕，旁邊刻著歸還的月牙日。",
          "蔣葦以指代筆核過日期，痕跡不對應任何工牌。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪夜行人蔣葦",
        "lines": [
          "燈底多一道斜痕，旁邊刻著歸還的月牙日。",
          "蔣葦以指代筆核過日期，痕跡不對應任何工牌。"
        ],
        "decisionNode": "guardian.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "蔣葦口述借燈的去處，只寫歸期與可聯絡人。",
            "「有光就行，不必給我一份礦籍。」"
          ],
          "records": [
            "蔣葦重畫自己的斜痕，請燈庫別把它當欠工符。",
            "他還燈時核的是原斜痕，不是姓氏。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "一盞借出的燈現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v02.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "腿傷者柳成",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.s03.deep-material-trace",
        "title": "杯底的椅腳拓痕",
        "text": "你將空杯放在椅旁，杯底碰到椅腳後停在手臂之外。\n柳成留下坐姿拓線，證明高架並非唯一阻礙。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "杯底的椅腳拓痕",
        "lines": [
          "你將空杯放在椅旁，杯底碰到椅腳後停在手臂之外。",
          "柳成留下坐姿拓線，證明高架並非唯一阻礙。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪腿傷者柳成",
        "lines": [
          "你將空杯放在椅旁，杯底碰到椅腳後停在手臂之外。",
          "柳成留下坐姿拓線，證明高架並非唯一阻礙。"
        ],
        "decisionNode": "guardian.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "柳成坐著試取茶碗，架低了仍請人移開尖桌角。",
            "陶河記下修角，不拿降低高度當全部完成。"
          ],
          "records": [
            "柳成把杯架挪到左手邊：「我這隻手才穩。」",
            "任芷請下一位使用者再試，位置並未鎖死。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "候援茶碗現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v02.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "收信人沈禾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v02.s04.deep-material-trace",
        "title": "封袋內的乾纖維",
        "text": "外袋粉塵很厚，內摺纖維卻乾燥完整。\n沈禾畫的雙葉記號保留在封口內，可供私下核領。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v02.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "封袋內的乾纖維",
        "lines": [
          "外袋粉塵很厚，內摺纖維卻乾燥完整。",
          "沈禾畫的雙葉記號保留在封口內，可供私下核領。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v02.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪收信人沈禾",
        "lines": [
          "外袋粉塵很厚，內摺纖維卻乾燥完整。",
          "沈禾畫的雙葉記號保留在封口內，可供私下核領。"
        ],
        "decisionNode": "guardian.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "沈禾摸過新袋後收下原信，要求保留舊袋作誤丟證據。",
            "驛站另放一隻髒袋收件箱。"
          ],
          "records": [
            "沈禾讓你讀案號，自己停在最難懂的回覆句。",
            "任芷把那句解釋寫清，沈禾才核定讀信完成。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "粉塵裡的回信現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v03.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "量路匠嶽量",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.m01.deep-material-trace",
        "title": "被河石磨短的尺",
        "text": "木尺末端磨掉一寸，刻度的零點重新刻在第二格。\n兩幅圖仍使用不同的起點鉛孔。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問量路匠嶽量",
        "lines": [
          "嶽量指著溪邊：「我量到渡石，沒量到村門。」",
          "他承認兩村各自選了起點，怕說出來像偏袒。"
        ]
      },
      {
        "id": "guardian.v03.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "被河石磨短的尺",
        "lines": [
          "木尺末端磨掉一寸，刻度的零點重新刻在第二格。",
          "兩幅圖仍使用不同的起點鉛孔。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.m01.deep-material-trace"
      },
      {
        "id": "guardian.v03.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對被河石磨短的尺的含意",
        "lines": [
          "半里差異包含起點差，不全是橋移了。",
          "需把量尺與基準一同核定。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v03.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "兩村圖沒有共用量測起點"
          },
          {
            "id": "assume",
            "label": "舊橋在一夜間移了半里"
          }
        ],
        "hint": "看圖的起點鉛孔，對尺上重刻的零格。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪量路匠嶽量",
        "lines": [
          "半里差異包含起點差，不全是橋移了。",
          "需把量尺與基準一同核定。"
        ],
        "decisionNode": "guardian.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "嶽量沿溪重新選不淹水的基石，將尺缺列在圖邊。",
            "阿照帶回橋仍可用的實測，兩者不互相抵銷。"
          ],
          "records": [
            "嶽量讓兩村各指自己的起點，先畫兩點再畫共用線。",
            "姜衡不替他刪掉不相同的舊圖。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "樹皮上兩條線現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "guardian.v03.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "採藥人陸藺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.m02.deep-material-trace",
        "title": "泥鞋留下的停步線",
        "text": "紅繩旁的泥印只到亭門外，沒有進屋腳印。\n地上留折斷的藥梗，與籃中嫩枝一致。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "泥鞋留下的停步線",
        "lines": [
          "紅繩旁的泥印只到亭門外，沒有進屋腳印。",
          "地上留折斷的藥梗，與籃中嫩枝一致。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.m02.deep-material-trace"
      },
      {
        "id": "guardian.v03.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問採藥人陸藺",
        "lines": [
          "陸藺把藥籃放下：「亭口就叫我回去找屋主。」",
          "她沒有屋主，曾因此沿林走了一整夜。"
        ]
      },
      {
        "id": "guardian.v03.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對泥鞋留下的停步線的含意",
        "lines": [
          "過客不是沒有來報急，而是停在受理門口。",
          "報急牌應讓人知道受理回應在哪裡。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v03.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "採藥人到過亭口但沒被接進去"
          },
          {
            "id": "assume",
            "label": "她從未嘗試報急"
          }
        ],
        "hint": "比門外泥印與籃內藥梗的斷面。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪採藥人陸藺",
        "lines": [
          "過客不是沒有來報急，而是停在受理門口。",
          "報急牌應讓人知道受理回應在哪裡。"
        ],
        "decisionNode": "guardian.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "陸藺拿到回條仍不肯把宿處寫成家屋。",
            "姜衡留下可約見的林亭，接下她真正願說的聯絡。"
          ],
          "records": [
            "陸藺把報急牌掛到轉彎前，站遠處試讀字。",
            "「別再讓人走到門口才知道被拒。」"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "不能報急的採藥人現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "guardian.v03.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "守溝人秦煙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.m03.deep-material-trace",
        "title": "火溝外的濕苔結",
        "text": "三個籃的藤結上黏同樣濕苔，苔心未焦。\n溝外石縫有水滴，細細匯向一條低路。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問守溝人秦煙",
        "lines": [
          "秦煙曾勸採藥人走舊徑：「那時還能過。」",
          "她看到煙後退回，願意說明卻不敢保證路況。"
        ]
      },
      {
        "id": "guardian.v03.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "火溝外的濕苔結",
        "lines": [
          "三個籃的藤結上黏同樣濕苔，苔心未焦。",
          "溝外石縫有水滴，細細匯向一條低路。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.m03.deep-material-trace"
      },
      {
        "id": "guardian.v03.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對火溝外的濕苔結的含意",
        "lines": [
          "濕苔只指出可勘察的低路，不足以宣告安全。",
          "接應要從石縫水線逐段確認。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v03.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "低路可作接應候選但仍需勘路"
          },
          {
            "id": "assume",
            "label": "濕苔證明整條路不會著火"
          }
        ],
        "hint": "看濕苔所在的區域性，別把一段濕石推成全路安全。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪守溝人秦煙",
        "lines": [
          "濕苔只指出可勘察的低路，不足以宣告安全。",
          "接應要從石縫水線逐段確認。"
        ],
        "decisionNode": "guardian.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "秦煙跟你逐段試低路，遇斷枝便另插退回標。",
            "阿照接到人後保留這些限制記號。"
          ],
          "records": [
            "秦煙守穿林口，只放行已核過的短段。",
            "兩村的接手人各自確認下一段，不轉交一句空泛安全。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "火線之外現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "guardian.v03.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "炭匠韓柴",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.m04.deep-material-trace",
        "title": "火盆底的封印蠟",
        "text": "盆底包著綠色印蠟，蠟上半枚林路章未融盡。\n樹洞殘頁邊也有同色封口，並非家用紙灰。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "火盆底的封印蠟",
        "lines": [
          "盆底包著綠色印蠟，蠟上半枚林路章未融盡。",
          "樹洞殘頁邊也有同色封口，並非家用紙灰。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.m04.deep-material-trace"
      },
      {
        "id": "guardian.v03.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問炭匠韓柴",
        "lines": [
          "韓柴說火盆昨日就熱過：「不是今天林火點的。」",
          "他本想賣灰，不願把灰盆交給承包人抹洗。"
        ]
      },
      {
        "id": "guardian.v03.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對火盆底的封印蠟的含意",
        "lines": [
          "焚燒涉及封存路籍，不只是清掃舊紙。",
          "印蠟可追一批卷，但不能指出每頁文字。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v03.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "盆裡燒過封存的林路卷"
          },
          {
            "id": "assume",
            "label": "火盆只燒私人廢紙"
          }
        ],
        "hint": "對比兩處綠蠟與殘存路章形狀。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪炭匠韓柴",
        "lines": [
          "焚燒涉及封存路籍，不只是清掃舊紙。",
          "印蠟可追一批卷，但不能指出每頁文字。"
        ],
        "decisionNode": "guardian.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "韓柴把盆灰分層裝匣，不將不同日的灰混在一起。",
            "兩村拓本旁註明哪些內容仍無從復原。"
          ],
          "records": [
            "韓柴指認搬印匣的包布，沒有追問藏籍者住處。",
            "阿照留住印物借還序，防止只收印不查焚籍。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "燒不掉的半張籍現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "guardian.v03.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "接亭人穆溪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.m05.deep-material-trace",
        "title": "交接壺的雙份杯口",
        "text": "交接壺的蓋內寫兩村輪值日，杯口各有一半月牙。\n新牌只列一村，但壺中還有另一村寄來的案件條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問接亭人穆溪",
        "lines": [
          "穆溪遞兩只接水杯：「兩村以前一起守雨夜。」",
          "後來分亭，杯仍借來借去，案袋卻沒有跟著走。"
        ]
      },
      {
        "id": "guardian.v03.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "交接壺的雙份杯口",
        "lines": [
          "交接壺的蓋內寫兩村輪值日，杯口各有一半月牙。",
          "新牌只列一村，但壺中還有另一村寄來的案件條。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.m05.deep-material-trace"
      },
      {
        "id": "guardian.v03.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對交接壺的雙份杯口的含意",
        "lines": [
          "共同接應曾有實物往返，停的是案件交接。",
          "就近受理需交清未結袋而非只共享亭子。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v03.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "案件條未跟隨共同輪值交接"
          },
          {
            "id": "assume",
            "label": "兩村從來沒有合作受理"
          }
        ],
        "hint": "找壺蓋輪值與壺內未交案件條。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪接亭人穆溪",
        "lines": [
          "共同接應曾有實物往返，停的是案件交接。",
          "就近受理需交清未結袋而非只共享亭子。"
        ],
        "decisionNode": "guardian.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "穆溪在就近約旁加案袋去向，當場請另一亭核收。",
            "阿照拿到兩端能用的查號紙。"
          ],
          "records": [
            "穆溪將壺留作輪值物，另設乾燥案箱。",
            "姜衡接班時先點案頁，茶水等核完再倒。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "兩份路籍一條回程現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "guardian.v03.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "籃匠宋藤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.s01.deep-material-trace",
        "title": "籃底反折的曬布",
        "text": "曬布反折處乾淨，外層只有昨日露水印。\n宋藤認得自己縫的底袋，這隻籃尚未裝新採藥草。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "籃底反折的曬布",
        "lines": [
          "曬布反折處乾淨，外層只有昨日露水印。",
          "宋藤認得自己縫的底袋，這隻籃尚未裝新採藥草。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪籃匠宋藤",
        "lines": [
          "曬布反折處乾淨，外層只有昨日露水印。",
          "宋藤認得自己縫的底袋，這隻籃尚未裝新採藥草。"
        ],
        "decisionNode": "guardian.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "宋藤補好籃柄讓失主拿走，不拿工具扣作案證。",
            "巡林另查真正少了什麼藥草。"
          ],
          "records": [
            "宋藤用一隻樣籃說明曬布用途，失主只補自己願講的部分。",
            "用途頁不添偷採推定。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "採藥人的空籃現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "guardian.v03.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "推椅人紀霜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.s02.deep-material-trace",
        "title": "側窗下的輪痕",
        "text": "側窗底板有兩道舊輪痕，後被貨箱擋住。\n紀霜的椅輪寬度恰合，證明有人曾實際到此報急。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "側窗下的輪痕",
        "lines": [
          "側窗底板有兩道舊輪痕，後被貨箱擋住。",
          "紀霜的椅輪寬度恰合，證明有人曾實際到此報急。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪推椅人紀霜",
        "lines": [
          "側窗底板有兩道舊輪痕，後被貨箱擋住。",
          "紀霜的椅輪寬度恰合，證明有人曾實際到此報急。"
        ],
        "decisionNode": "guardian.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "紀霜推過重開的窗前，請再挪開低處貨釘。",
            "阿照把能伸手交紙列入驗收。"
          ],
          "records": [
            "紀霜在兩路交會處試轉身，背坡仍太急。",
            "姜衡補平短坡後請她重走。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "林亭的低窗現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "guardian.v03.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "種果人符枝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.s03.deep-material-trace",
        "title": "界石背面的根孔",
        "text": "界石背面穿著老根，根孔與樹下殘根連續。\n符枝說搬石會傷樹，願意只拓原位而不拔石。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "界石背面的根孔",
        "lines": [
          "界石背面穿著老根，根孔與樹下殘根連續。",
          "符枝說搬石會傷樹，願意只拓原位而不拔石。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪種果人符枝",
        "lines": [
          "界石背面穿著老根，根孔與樹下殘根連續。",
          "符枝說搬石會傷樹，願意只拓原位而不拔石。"
        ],
        "decisionNode": "guardian.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "符枝核更正後的路肩線，留果樹作孩子路標。",
            "採果仍遵共同採取約，不因更正而私佔。"
          ],
          "records": [
            "符枝陪你拓完四角，與原圖並列。",
            "孩子補畫界石，沒有把野果樹畫成私園門。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "誰的野果樹現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "guardian.v03.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "溪口人薛渡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v03.s04.deep-material-trace",
        "title": "船篙上的約信刻號",
        "text": "船篙刻一對橫線，與現行聯絡單記號相合。\n薛渡每日在溪口收件，沒有回舊屋接信的約。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v03.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "船篙上的約信刻號",
        "lines": [
          "船篙刻一對橫線，與現行聯絡單記號相合。",
          "薛渡每日在溪口收件，沒有回舊屋接信的約。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v03.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪溪口人薛渡",
        "lines": [
          "船篙刻一對橫線，與現行聯絡單記號相合。",
          "薛渡每日在溪口收件，沒有回舊屋接信的約。"
        ],
        "decisionNode": "guardian.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "薛渡確認橫線後收信，替未到的同行保留封袋。",
            "驛者改看當次聯絡單。"
          ],
          "records": [
            "薛渡選在林亭留下領信日期，不願固定每天等船。",
            "阿照將舊屋欄劃成停用，保留更改時刻。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "雨裡的新鞋印現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "guardian.v04.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "船匠莊桅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.m01.deep-material-trace",
        "title": "船底倒刻的水線",
        "text": "渡牌殘線與船底倒刻方向相反，拓在濕紙上正好相合。\n旁邊保留當班潮位的小短劃。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問船匠莊桅",
        "lines": [
          "莊桅說水線是自己刻的：「人踏上去就能辨船次。」",
          "他承認濕手容易把渡牌擦花，但不是乘客故意抹姓。"
        ]
      },
      {
        "id": "guardian.v04.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "船底倒刻的水線",
        "lines": [
          "渡牌殘線與船底倒刻方向相反，拓在濕紙上正好相合。",
          "旁邊保留當班潮位的小短劃。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.m01.deep-material-trace"
      },
      {
        "id": "guardian.v04.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對船底倒刻的水線的含意",
        "lines": [
          "記號可核乘坐船次，不足以追查出身。",
          "只需核這次回岸，不能逼莊桅猜姓。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v04.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "水痕記號與該班船底相合"
          },
          {
            "id": "assume",
            "label": "沒有姓便不能核任何船次"
          }
        ],
        "hint": "把渡牌殘線倒向比對船底與潮位短劃。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪船匠莊桅",
        "lines": [
          "記號可核乘坐船次，不足以追查出身。",
          "只需核這次回岸，不能逼莊桅猜姓。"
        ],
        "decisionNode": "guardian.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "莊桅核出班次後收起家譜冊，沒用無關來歷補空欄。",
            "晚禾帶走能上岸的原回條。"
          ],
          "records": [
            "莊桅在樣牌刻幾種好握的紋，讓旅人自選。",
            "羅安保留舊水痕對照，不把換記號當第一次來。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "渡口沒寫姓的人現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v04.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "撒網人顧汀",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.m02.deep-material-trace",
        "title": "綁石繩的庫結",
        "text": "石包繩結用了渡庫專有的雙扣，拉扯只會越緊。\n被綁的回執封邊無裂，不是開讀後自行丟棄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "綁石繩的庫結",
        "lines": [
          "石包繩結用了渡庫專有的雙扣，拉扯只會越緊。",
          "被綁的回執封邊無裂，不是開讀後自行丟棄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.m02.deep-material-trace"
      },
      {
        "id": "guardian.v04.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問撒網人顧汀",
        "lines": [
          "顧汀撈到石包時還有繩：「我沒把信拆開。」",
          "他怕被說竊信，要求你在封口完整時先記下。"
        ]
      },
      {
        "id": "guardian.v04.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對綁石繩的庫結的含意",
        "lines": [
          "回執未經收件人開讀便被沉入水。",
          "找漏件要查出庫綁石，而非追問為何不回覆。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v04.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "信未開讀就被庫繩綁石"
          },
          {
            "id": "assume",
            "label": "收件人看完後丟了回執"
          }
        ],
        "hint": "看未裂封邊及只緊不鬆的庫結。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪撒網人顧汀",
        "lines": [
          "回執未經收件人開讀便被沉入水。",
          "找漏件要查出庫綁石，而非追問為何不回覆。"
        ],
        "decisionNode": "guardian.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "顧汀給尋漏件者指出撈取水域，不報可能住處。",
            "晚禾替幾封仍濕的回條留乾板。"
          ],
          "records": [
            "顧汀保留完整庫結，讓羅安核出庫繩。",
            "他只交自己確實撈到的包，不把傳聞算新案件。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "逆水飄回的回執現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v04.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "修舟人許槳",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.m03.deep-material-trace",
        "title": "空舟舵扣的木屑",
        "text": "舵扣縫有淺色新木屑，舵柄磨痕卻未進水。\n空舟修理標已結清，木扣在修完後裝上。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問修舟人許槳",
        "lines": [
          "許槳剛修過舵：「它不是不能走，是被扣住。」",
          "他不願替人保證整條河安全，只肯核舟本身。"
        ]
      },
      {
        "id": "guardian.v04.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "空舟舵扣的木屑",
        "lines": [
          "舵扣縫有淺色新木屑，舵柄磨痕卻未進水。",
          "空舟修理標已結清，木扣在修完後裝上。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.m03.deep-material-trace"
      },
      {
        "id": "guardian.v04.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對空舟舵扣的木屑的含意",
        "lines": [
          "封鎖不是舟體故障造成。",
          "仍需另勘水線，解除扣舟不能省掉試航。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v04.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "修好的舟被另加木扣限制"
          },
          {
            "id": "assume",
            "label": "舟壞了所以只能留岸"
          }
        ],
        "hint": "看修理標時刻與新木屑覆蓋舵柄的層次。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修舟人許槳",
        "lines": [
          "封鎖不是舟體故障造成。",
          "仍需另勘水線，解除扣舟不能省掉試航。"
        ],
        "decisionNode": "guardian.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "許槳先空舟試短程，再請傷者上穩定艙位。",
            "接應不以勇敢乘舟替代安全檢查。"
          ],
          "records": [
            "許槳在臨渡線留下水深記號，遇高水就換段。",
            "羅安收有效渡牌，不讓臨線變永久封鎖。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "岸上等不到船現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v04.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "拓榜匠岑拓",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.m04.deep-material-trace",
        "title": "石條下的舊水藻",
        "text": "新石條背面壓著未乾水藻，原榜刻槽則長滿老苔。\n背面兩個銷釘孔與乾處補鑿痕相合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "石條下的舊水藻",
        "lines": [
          "新石條背面壓著未乾水藻，原榜刻槽則長滿老苔。",
          "背面兩個銷釘孔與乾處補鑿痕相合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.m04.deep-material-trace"
      },
      {
        "id": "guardian.v04.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拓榜匠岑拓",
        "lines": [
          "岑拓指著手上傷口：「加石條的人叫我補一刀。」",
          "他只補邊角，沒有見到議事簽名。"
        ]
      },
      {
        "id": "guardian.v04.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對石條下的舊水藻的含意",
        "lines": [
          "新增石條晚於原榜，不能借原榜年歲冒充舊約。",
          "具體加裝者仍要由工單核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v04.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "乾處限制是後加石條"
          },
          {
            "id": "assume",
            "label": "乾處與水下文字同時刻成"
          }
        ],
        "hint": "比老苔刻槽與石條背面受壓的新藻。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪拓榜匠岑拓",
        "lines": [
          "新增石條晚於原榜，不能借原榜年歲冒充舊約。",
          "具體加裝者仍要由工單核。"
        ],
        "decisionNode": "guardian.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "岑拓卸條時托住原榜，不毀掉匿名求援的舊字。",
            "羅安將銷釘與石條一起封存。"
          ],
          "records": [
            "岑拓帶原拓片走安全岸路，晚禾不必當眾報姓名。",
            "他在作證席區分親做的補角與未見的命令。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "淹過字的石榜現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v04.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "票匠鄒帆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.m05.deep-material-trace",
        "title": "票背被割短的摺線",
        "text": "印樣側翼有兩岸船次，現票裁口穿過回程箭頭。\n票背費額沒減，裁去的是資訊而非航程。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問票匠鄒帆",
        "lines": [
          "鄒帆把整張印樣鋪開：「回程原來折在這邊。」",
          "省紙時裁掉一翼，他以為只是裝飾。"
        ]
      },
      {
        "id": "guardian.v04.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "票背被割短的摺線",
        "lines": [
          "印樣側翼有兩岸船次，現票裁口穿過回程箭頭。",
          "票背費額沒減，裁去的是資訊而非航程。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.m05.deep-material-trace"
      },
      {
        "id": "guardian.v04.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對票背被割短的摺線的含意",
        "lines": [
          "空籍票缺回程與裁版有關，不是買了單程。",
          "補印得保留兩岸能核的船次。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v04.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "裁版刪掉已付款的回程資訊"
          },
          {
            "id": "assume",
            "label": "票背沒有箭頭就等於單程"
          }
        ],
        "hint": "把現票裁口放回完整印樣的回程箭頭上。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪票匠鄒帆",
        "lines": [
          "空籍票缺回程與裁版有關，不是買了單程。",
          "補印得保留兩岸能核的船次。"
        ],
        "decisionNode": "guardian.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "鄒帆將兩岸資訊放同一面，請晚禾先試讀。",
            "沒讀清的舊票仍可據原收款核回程。"
          ],
          "records": [
            "鄒帆印雙份回條，各留核船的小記號。",
            "羅安先問旅人選哪岸，不先按空籍分流。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "沒有籍也有岸現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v04.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "杖匠柳梢",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.s01.deep-material-trace",
        "title": "握柄內的舊裂",
        "text": "你拆開握布，看見裂口裡已沉黑垢。\n柳梢確認裂痕早於這次浸水，修理不能算借者新傷。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "握柄內的舊裂",
        "lines": [
          "你拆開握布，看見裂口裡已沉黑垢。",
          "柳梢確認裂痕早於這次浸水，修理不能算借者新傷。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪杖匠柳梢",
        "lines": [
          "你拆開握布，看見裂口裡已沉黑垢。",
          "柳梢確認裂痕早於這次浸水，修理不能算借者新傷。"
        ],
        "decisionNode": "guardian.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "柳梢換上完整杖，先讓杖主試掌心大小。",
            "潮牌的新刻線離地太高，也一併放低。"
          ],
          "records": [
            "柳梢填好舊裂後試負重，請杖主選是否仍用。",
            "晚禾帶來的高水位刻在可摸處。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "沉水的木杖現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v04.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "前艙客白蕪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.s02.deep-material-trace",
        "title": "拉繩的座位尺",
        "text": "白蕪用坐姿麻尺量到艙尾，尺端還差一個手掌。\n船工的試響記號只在站立高度。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "拉繩的座位尺",
        "lines": [
          "白蕪用坐姿麻尺量到艙尾，尺端還差一個手掌。",
          "船工的試響記號只在站立高度。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪前艙客白蕪",
        "lines": [
          "白蕪用坐姿麻尺量到艙尾，尺端還差一個手掌。",
          "船工的試響記號只在站立高度。"
        ],
        "decisionNode": "guardian.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "白蕪坐著拉前艙繩，讓船工確認能聽到並回應。",
            "繩圈多餘部分綁短，不纏腳踝。"
          ],
          "records": [
            "白蕪換座再試，發現靠壁席仍拉不到。",
            "羅安把未透過的座位另列，沒有以一席代全艙。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "夜船的呼鈴現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v04.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "陪行人錢蓮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.s03.deep-material-trace",
        "title": "花船上的活人飯包",
        "text": "飯包外標返岸取餐，與三張陪行票同號。\n錢蓮當面核自己的票，船上鮮花並非死亡核證。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "花船上的活人飯包",
        "lines": [
          "飯包外標返岸取餐，與三張陪行票同號。",
          "錢蓮當面核自己的票，船上鮮花並非死亡核證。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪陪行人錢蓮",
        "lines": [
          "飯包外標返岸取餐，與三張陪行票同號。",
          "錢蓮當面核自己的票，船上鮮花並非死亡核證。"
        ],
        "decisionNode": "guardian.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "錢蓮拿到更正的生存欄，卻請保留錯記痕。",
            "她不想下次又因同船鮮花被註死。"
          ],
          "records": [
            "錢蓮按家屬意思取下自己的紀念欄，只留下陪行。",
            "家屬選的一人記事另存，不與飯包名號混合。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "被誤寫的送別現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v04.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "夜宿人陶棉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v04.s04.deep-material-trace",
        "title": "毯角的補針線",
        "text": "焦毯角有四針綠線，陶棉拿出同色剩線。\n線下沒有棚主印，這是夜宿者自己的修補物。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v04.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "毯角的補針線",
        "lines": [
          "焦毯角有四針綠線，陶棉拿出同色剩線。",
          "線下沒有棚主印，這是夜宿者自己的修補物。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v04.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪夜宿人陶棉",
        "lines": [
          "焦毯角有四針綠線，陶棉拿出同色剩線。",
          "線下沒有棚主印，這是夜宿者自己的修補物。"
        ],
        "decisionNode": "guardian.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "陶棉收新毯後仍留焦角，說明被燒的不是庫房備品。",
            "晚禾不以補毯要求他固定住棚。"
          ],
          "records": [
            "陶棉列自己補針的時刻，羅安只核損失不問家屋。",
            "補償單保留可自行領取的方式。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "岸邊失火的小棚現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v05.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "升梯匠範索",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.m01.deep-material-trace",
        "title": "梯鈴下面的空接頭",
        "text": "梯鈴牽索末端整齊空著，沒有斷裂毛絲。\n上端試鈴鉛印完整，下端未掛任何驗記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問升梯匠範索",
        "lines": [
          "範索聽見求援才來：「下端的鈴根本沒接上。」",
          "他領到的工單只驗上端，承認未走過地面入口。"
        ]
      },
      {
        "id": "guardian.v05.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "梯鈴下面的空接頭",
        "lines": [
          "梯鈴牽索末端整齊空著，沒有斷裂毛絲。",
          "上端試鈴鉛印完整，下端未掛任何驗記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.m01.deep-material-trace"
      },
      {
        "id": "guardian.v05.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對梯鈴下面的空接頭的含意",
        "lines": [
          "地面按鈴無回應是未接，不是旅人不會用。",
          "升梯可達仍需核受理端有無人接。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v05.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "地面梯鈴從未接入"
          },
          {
            "id": "assume",
            "label": "求援人把鈴索拉斷了"
          }
        ],
        "hint": "分辨空接頭的整齊繩端與斷索毛絲。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪升梯匠範索",
        "lines": [
          "地面按鈴無回應是未接，不是旅人不會用。",
          "升梯可達仍需核受理端有無人接。"
        ],
        "decisionNode": "guardian.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "範索接好下端鈴，晚禾按一次後等上端回應。",
            "任芷把未收到回應的次數也列入巡檢。"
          ],
          "records": [
            "範索封好閒置接頭，給階下視窗留響鈴備援。",
            "階下能作決定，不再用梯是否運轉來推件。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "只能仰看的門牌現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v05.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "夾頁人黎紙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.m02.deep-material-trace",
        "title": "信封內的壓紙角",
        "text": "空封內側只留夾板壓痕，沒有紙頁邊紋。\n山腳原件厚頁的邊紋與封口尺寸完全不合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "信封內的壓紙角",
        "lines": [
          "空封內側只留夾板壓痕，沒有紙頁邊紋。",
          "山腳原件厚頁的邊紋與封口尺寸完全不合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.m02.deep-material-trace"
      },
      {
        "id": "guardian.v05.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問夾頁人黎紙",
        "lines": [
          "黎紙帶來原封夾：「原件太厚，不能裝這只封。」",
          "她曾提醒換厚封，接印者只催快交。"
        ]
      },
      {
        "id": "guardian.v05.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對信封內的壓紙角的含意",
        "lines": [
          "空封在上界閱印前就沒有原件。",
          "查漏須從裝封環節起，不先說閱者讀錯。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v05.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "裝封時原件便未入袋"
          },
          {
            "id": "assume",
            "label": "原件在天上閱完後掉了"
          }
        ],
        "hint": "比空封壓痕與山腳厚頁的邊紋及尺寸。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪夾頁人黎紙",
        "lines": [
          "空封在上界閱印前就沒有原件。",
          "查漏須從裝封環節起，不先說閱者讀錯。"
        ],
        "decisionNode": "guardian.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "黎紙換足尺寸封袋，頁數請送收兩端各點一次。",
            "晚禾核第一頁後才把已讀欄交任芷。"
          ],
          "records": [
            "黎紙列漏附件的封號，私頁只寫數量不抄病況。",
            "收件端逐封補閱，不能拿清單代替原件。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "寄上天的空信封現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v05.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "推車人林轅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.m03.deep-material-trace",
        "title": "槽底的車輪粉",
        "text": "槽底白粉呈單向斜楔，與車輪卡邊相合。\n卸下空車輪試滾，仍停在同一槽角。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問推車人林轅",
        "lines": [
          "林轅說輪子停在槽口便沒再推：「怕翻車。」",
          "他把車側承重線留給你看，不願用傷者試碰。"
        ]
      },
      {
        "id": "guardian.v05.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "槽底的車輪粉",
        "lines": [
          "槽底白粉呈單向斜楔，與車輪卡邊相合。",
          "卸下空車輪試滾，仍停在同一槽角。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.m03.deep-material-trace"
      },
      {
        "id": "guardian.v05.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對槽底的車輪粉的含意",
        "lines": [
          "障礙是槽形卡輪，不是傷者太重。",
          "移槽或另設線都須用空車先驗轉彎。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v05.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "槽形使車輪卡死"
          },
          {
            "id": "assume",
            "label": "傷者過重壓壞雲梯"
          }
        ],
        "hint": "用空車輪試滾，再看單向粉楔所在角。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪推車人林轅",
        "lines": [
          "障礙是槽形卡輪，不是傷者太重。",
          "移槽或另設線都須用空車先驗轉彎。"
        ],
        "decisionNode": "guardian.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "林轅跟你移完槽後推空車，最後才護送病患。",
            "他請守門人別再叫不能站的人走階。"
          ],
          "records": [
            "林轅在無階線入口畫車寬，兩車交會另留候位。",
            "任芷將候位設在可求援之處。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "門下的病患車現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v05.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "封印匠董蠟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.m04.deep-material-trace",
        "title": "門印套內的壓痕",
        "text": "內套折角壓出拒件紙背的三個凸字，外套沒有。\n兩層封口乾裂不同，內套早於外套封上。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "門印套內的壓痕",
        "lines": [
          "內套折角壓出拒件紙背的三個凸字，外套沒有。",
          "兩層封口乾裂不同，內套早於外套封上。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.m04.deep-material-trace"
      },
      {
        "id": "guardian.v05.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問封印匠董蠟",
        "lines": [
          "董蠟只做印套：「多套一層是客人要求的。」",
          "她認得內套皺折，不肯憑手藝猜客人姓名。"
        ]
      },
      {
        "id": "guardian.v05.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對門印套內的壓痕的含意",
        "lines": [
          "拒件紙先與門印同套，再被外封遮住。",
          "外封完整不能證明借印期間未用印。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v05.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "拒件原紙在外層封套之前存在"
          },
          {
            "id": "assume",
            "label": "雙層完整代表門印從未使用"
          }
        ],
        "hint": "核內套凸字與兩層封蠟的乾裂程度。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪封印匠董蠟",
        "lines": [
          "拒件紙先與門印同套，再被外封遮住。",
          "外封完整不能證明借印期間未用印。"
        ],
        "decisionNode": "guardian.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "董蠟分開封存兩層套，拒件紙不再夾回印匣。",
            "門監答辯只能說借用經過，不能用外套洗清。"
          ],
          "records": [
            "董蠟辨出印車上同樣外套，不替車上每枚印斷定用途。",
            "晚禾的受理紙另由當班接案人簽定。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "借走的門印現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v05.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "階下值者楚欄",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.m05.deep-material-trace",
        "title": "兩高度同形的值印",
        "text": "兩枚值印的權責槽完全相同，只有握柄長短不同。\n路線表沿舊長柄標上階，短柄被寫成轉送用。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問階下值者楚欄",
        "lines": [
          "楚欄把值印放低桌：「我蓋得了，卻不準回答。」",
          "她不想借上階同僚的名字作自己決定。"
        ]
      },
      {
        "id": "guardian.v05.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "兩高度同形的值印",
        "lines": [
          "兩枚值印的權責槽完全相同，只有握柄長短不同。",
          "路線表沿舊長柄標上階，短柄被寫成轉送用。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.m05.deep-material-trace"
      },
      {
        "id": "guardian.v05.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對兩高度同形的值印的含意",
        "lines": [
          "權責差異來自以器柄誤分職權。",
          "改表應核真實責任，不能只換一支長柄。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v05.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊表按握柄誤分受理權"
          },
          {
            "id": "assume",
            "label": "短柄值印本來不許作決定"
          }
        ],
        "hint": "看兩印權責槽是否一致，再讀路線表分法。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪階下值者楚欄",
        "lines": [
          "權責差異來自以器柄誤分職權。",
          "改表應核真實責任，不能只換一支長柄。"
        ],
        "decisionNode": "guardian.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "楚欄用自己的短柄印答覆，任芷留下覆核聯絡。",
            "晚禾不再為得到同一答案來回登梯。"
          ],
          "records": [
            "楚欄先和上階同僚核未結頁，再交換當班值印。",
            "輪值交接不轉移本人追問的案號。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "天域門有人應現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v05.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "乘梯人鄭湄",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.s01.deep-material-trace",
        "title": "座簽下的舊指印",
        "text": "新座簽壓住需坐者圖記，膠邊留貴客牌的金粉。\n鄭湄指出原圖並沒分身份，扶住旁柱等核對。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "座簽下的舊指印",
        "lines": [
          "新座簽壓住需坐者圖記，膠邊留貴客牌的金粉。",
          "鄭湄指出原圖並沒分身份，扶住旁柱等核對。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪乘梯人鄭湄",
        "lines": [
          "新座簽壓住需坐者圖記，膠邊留貴客牌的金粉。",
          "鄭湄指出原圖並沒分身份，扶住旁柱等核對。"
        ],
        "decisionNode": "guardian.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "鄭湄坐下後讓出旁邊提籃位，並請乘務別叫她報醫況。",
            "加貼簽與原座牌分開收存。"
          ],
          "records": [
            "鄭湄只預約一段，乘務在票上寫可自行更改。",
            "沒有用預約推掉臨時需要坐的人。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "雲梯上的空座現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v05.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "夜巡人衛霧",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.s02.deep-material-trace",
        "title": "握佈下的霜晶",
        "text": "夜霜結在光滑接縫，乾時看不出滑面。\n衛霧留下同一握位的乾濕觸痕，避免只拿晴照驗收。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "握佈下的霜晶",
        "lines": [
          "夜霜結在光滑接縫，乾時看不出滑面。",
          "衛霧留下同一握位的乾濕觸痕，避免只拿晴照驗收。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪夜巡人衛霧",
        "lines": [
          "夜霜結在光滑接縫，乾時看不出滑面。",
          "衛霧留下同一握位的乾濕觸痕，避免只拿晴照驗收。"
        ],
        "decisionNode": "guardian.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "衛霧試新握布後提醒濕布也會結硬。",
            "任芷安排更換，沒有只掛一條布就結案。"
          ],
          "records": [
            "衛霧做冷濕對照，新紋鐵仍有一小段滑角。",
            "晚禾等修掉滑角才試下階。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "扶手的冷鐵現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v05.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "讀信人呂字",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.s03.deep-material-trace",
        "title": "申請紙的字形樣本",
        "text": "申請紙角落有本人試寫的地面字，不只是語言勾欄。\n呂字拿回信逐句對照，看不懂的古字留圈。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "申請紙的字形樣本",
        "lines": [
          "申請紙角落有本人試寫的地面字，不只是語言勾欄。",
          "呂字拿回信逐句對照，看不懂的古字留圈。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪讀信人呂字",
        "lines": [
          "申請紙角落有本人試寫的地面字，不只是語言勾欄。",
          "呂字拿回信逐句對照，看不懂的古字留圈。"
        ],
        "decisionNode": "guardian.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "呂字核補發本後自己讀到回覆期限。",
            "謄信人保留古字原本供追查，兩版不混號。"
          ],
          "records": [
            "呂字聽你讀到停頓處便提問，沒有跟著點頭假裝全懂。",
            "晚禾等他核過的句子才填送達。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "回信的上界字現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v05.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "縫衣人吳扣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v05.s04.deep-material-trace",
        "title": "釦眼的舊毛邊",
        "text": "釦眼毛邊已泛白，補扣新線仍在封工包。\n吳扣說披衣借出時根本未縫，請庫方核工日。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v05.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "釦眼的舊毛邊",
        "lines": [
          "釦眼毛邊已泛白，補扣新線仍在封工包。",
          "吳扣說披衣借出時根本未縫，請庫方核工日。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v05.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪縫衣人吳扣",
        "lines": [
          "釦眼毛邊已泛白，補扣新線仍在封工包。",
          "吳扣說披衣借出時根本未縫，請庫方核工日。"
        ],
        "decisionNode": "guardian.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "吳扣替借者劃掉全件賠償，缺扣改寫為借前已缺。",
            "披衣不再作欠款押物。"
          ],
          "records": [
            "吳扣先讓借者選合手釦子，再核原借物單。",
            "任芷將補扣日與歸還日分欄記。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "一枚借衣釦現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v06.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "瓦匠康陶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.m01.deep-material-trace",
        "title": "瓦底的避難刻日",
        "text": "瓦底刻日晚於屋毀三天，刻槽內有未乾棚泥。\n原案紙被瓦壓平，沒有接在死亡頁上。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問瓦匠康陶",
        "lines": [
          "康陶記得屋主借過瓦：「他是拿去遮雨的。」",
          "他只知人去了臨棚，沒見過死亡核證。"
        ]
      },
      {
        "id": "guardian.v06.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "瓦底的避難刻日",
        "lines": [
          "瓦底刻日晚於屋毀三天，刻槽內有未乾棚泥。",
          "原案紙被瓦壓平，沒有接在死亡頁上。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.m01.deep-material-trace"
      },
      {
        "id": "guardian.v06.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對瓦底的避難刻日的含意",
        "lines": [
          "屋毀後有人使用屋主的瓦物。",
          "這需要安全核聯絡，不能直接認定已死或活。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v06.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "死亡標註缺核證而須重查"
          },
          {
            "id": "assume",
            "label": "刻日可以單獨證明屋主仍活"
          }
        ],
        "hint": "刻日證明物件被使用，不等於已核使用者。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪瓦匠康陶",
        "lines": [
          "屋毀後有人使用屋主的瓦物。",
          "這需要安全核聯絡，不能直接認定已死或活。"
        ],
        "decisionNode": "guardian.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "康陶陪何婆找本人認瓦，不公開臨棚位置。",
            "任芷另核死亡欄的來源。"
          ],
          "records": [
            "康陶把聯絡紙交本人自行填，不替他填回原屋。",
            "瓦只作辨物，不作追址標。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "埋在瓦下的舊案現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v06.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "拾紙人白篾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.m02.deep-material-trace",
        "title": "撤案頁的雙摺角",
        "text": "頁角內摺護住請繼續查的墨字，外摺染了廢筐水。\n自願撤回章蓋在封面，沒有壓到此頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "撤案頁的雙摺角",
        "lines": [
          "頁角內摺護住請繼續查的墨字，外摺染了廢筐水。",
          "自願撤回章蓋在封面，沒有壓到此頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.m02.deep-material-trace"
      },
      {
        "id": "guardian.v06.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拾紙人白篾",
        "lines": [
          "白篾說那頁當時摺起：「我以為是要收好。」",
          "看到廢紙筐才留下，未替作者補字。"
        ]
      },
      {
        "id": "guardian.v06.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對撤案頁的雙摺角的含意",
        "lines": [
          "撤回記號未與本人續查意思核對。",
          "補核需保留頁與封面，不因重開而毀舊章。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v06.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "封面撤回未反映內頁續查"
          },
          {
            "id": "assume",
            "label": "外摺汙水錶示作者已放棄"
          }
        ],
        "hint": "看內摺文字和封面印是否跨頁相連。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪拾紙人白篾",
        "lines": [
          "撤回記號未與本人續查意思核對。",
          "補核需保留頁與封面，不因重開而毀舊章。"
        ],
        "decisionNode": "guardian.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "白篾將原摺角交何婆辨認，重開紙沿用案號。",
            "他不替何婆選是否公開錯章。"
          ],
          "records": [
            "白篾按摺痕拼頁，缺字留空不猜句。",
            "任芷請作者核讀後才錄續查意思。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "結案櫃的空格現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v06.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "藥徒袁砂",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.m03.deep-material-trace",
        "title": "藥箱邊的拖樑痕",
        "text": "箱角木屑壓住卷車輪痕，落樑上卻有新拖痕。\n堵口不是原倒塌位置，是搬卷時再推過來。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問藥徒袁砂",
        "lines": [
          "袁砂說藥師每天開箱，今天才卡住。",
          "他怕拖斷樑會再塌，先給你看承重墊。"
        ]
      },
      {
        "id": "guardian.v06.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "藥箱邊的拖樑痕",
        "lines": [
          "箱角木屑壓住卷車輪痕，落樑上卻有新拖痕。",
          "堵口不是原倒塌位置，是搬卷時再推過來。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.m03.deep-material-trace"
      },
      {
        "id": "guardian.v06.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對藥箱邊的拖樑痕的含意",
        "lines": [
          "清口要先穩住被移的樑。",
          "不能因查明誰移樑便直接抽走承重。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v06.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "搬卷移樑造成二次堵口"
          },
          {
            "id": "assume",
            "label": "樑自倒下便一直在這裡"
          }
        ],
        "hint": "核卷車輪痕與樑的新拖痕交疊。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪藥徒袁砂",
        "lines": [
          "清口要先穩住被移的樑。",
          "不能因查明誰移樑便直接抽走承重。"
        ],
        "decisionNode": "guardian.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "袁砂跟你墊穩樑，再取藥箱。",
            "藥師核箱內物，沒有把整箱改列救援庫產。"
          ],
          "records": [
            "袁砂標出取物通路承重邊，搬卷另走車線。",
            "任芷留下誰試過這條路的名字。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "落樑下的藥箱現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v06.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "裝訂匠牛線",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.m04.deep-material-trace",
        "title": "補頁裡的線頭結",
        "text": "四十七頁位置有被割斷的舊線，旁穿新麻。\n原頁角保留舊針孔，補頁孔位錯開半分。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "補頁裡的線頭結",
        "lines": [
          "四十七頁位置有被割斷的舊線，旁穿新麻。",
          "原頁角保留舊針孔，補頁孔位錯開半分。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.m04.deep-material-trace"
      },
      {
        "id": "guardian.v06.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裝訂匠牛線",
        "lines": [
          "牛線翻出自己的針包：「這個結不是我打的。」",
          "她的舊結藏在書脊，補頁結露在外邊。"
        ]
      },
      {
        "id": "guardian.v06.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對補頁裡的線頭結的含意",
        "lines": [
          "有人拆頁後另裝，不是自然掉頁補救。",
          "線結只能核裝訂方式，責任仍需查工序。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v06.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "補頁是拆掉原頁後另訂"
          },
          {
            "id": "assume",
            "label": "原頁自行掉落才添空白頁"
          }
        ],
        "hint": "比舊割線與新舊針孔的錯位。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裝訂匠牛線",
        "lines": [
          "有人拆頁後另裝，不是自然掉頁補救。",
          "線結只能核裝訂方式，責任仍需查工序。"
        ],
        "decisionNode": "guardian.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "牛線分別裝護套，兩版不再縫成似同一本。",
            "何婆能看到何時換頁，而非只看新頁。"
          ],
          "records": [
            "牛線替抄卷人備硬託，證言只記親見裝訂。",
            "任芷另核口頭換頁令，不把線結當簽名。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "不準看的補頁現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v06.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "遞信人沈門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.m05.deep-material-trace",
        "title": "舊收件匣的掛扣",
        "text": "掛扣裡仍有原求援人的繩紋，鎖孔另留新銅屑。\n案袋未重封，沒有轉案授權附條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問遞信人沈門",
        "lines": [
          "沈門說換屋主時只換匣鎖，案袋全沒拆。",
          "他想快送完，曾按新門牌交出舊案回覆。"
        ]
      },
      {
        "id": "guardian.v06.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舊收件匣的掛扣",
        "lines": [
          "掛扣裡仍有原求援人的繩紋，鎖孔另留新銅屑。",
          "案袋未重封，沒有轉案授權附條。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.m05.deep-material-trace"
      },
      {
        "id": "guardian.v06.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舊收件匣的掛扣的含意",
        "lines": [
          "房鎖更換不證明案權移轉。",
          "回覆得依求援人的核收法重新確認。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v06.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新屋鎖不能代替轉案授權"
          },
          {
            "id": "assume",
            "label": "誰拿新鎖就能領所有舊案"
          }
        ],
        "hint": "分辨掛扣舊繩紋與鎖孔新銅屑代表的不同變更。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪遞信人沈門",
        "lines": [
          "房鎖更換不證明案權移轉。",
          "回覆得依求援人的核收法重新確認。"
        ],
        "decisionNode": "guardian.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "沈門按原求援人選法補送，不請新屋主代認。",
            "任芷把已誤交的封號列清。"
          ],
          "records": [
            "沈門在舊案窗備可口述核號的小牌。",
            "何婆核到自己案袋，窗前沒有逼問新住址。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "舊案有新回覆現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v06.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "棚主顏簷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.s01.deep-material-trace",
        "title": "門牌背面的搬運字",
        "text": "門牌背面寫暫放，沒有戶口銷除字。\n顏簷帶兩戶的臨棚收信牌來對，不公開棚號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "門牌背面的搬運字",
        "lines": [
          "門牌背面寫暫放，沒有戶口銷除字。",
          "顏簷帶兩戶的臨棚收信牌來對，不公開棚號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪棚主顏簷",
        "lines": [
          "門牌背面寫暫放，沒有戶口銷除字。",
          "顏簷帶兩戶的臨棚收信牌來對，不公開棚號。"
        ],
        "decisionNode": "guardian.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "顏簷撤掉全村失聯告示，把已核兩戶分開註記。",
            "未核者仍待查，不能一律寫平安。"
          ],
          "records": [
            "顏簷將收信牌交兩戶選新記號。",
            "何婆提醒門牌只作舊址資料，不追人。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "屋樑上的門牌現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v06.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "家屬尤風",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.s02.deep-material-trace",
        "title": "風車軸的彩線輪",
        "text": "彩線纏在軸內，不是清墟隊後綁的分類繩。\n尤風拿清單核線色，請你別替她轉動風車。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "風車軸的彩線輪",
        "lines": [
          "彩線纏在軸內，不是清墟隊後綁的分類繩。",
          "尤風拿清單核線色，請你別替她轉動風車。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪家屬尤風",
        "lines": [
          "彩線纏在軸內，不是清墟隊後綁的分類繩。",
          "尤風拿清單核線色，請你別替她轉動風車。"
        ],
        "decisionNode": "guardian.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "尤風收好原物，先換乾盒再離開。",
            "清墟隊把取物清單放在清理車入口。"
          ],
          "records": [
            "尤風選了只拍彩線的照片，不願再見全架。",
            "何婆照這個範圍幫她留下，原物按其指定處理。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "被吹散的紙風車現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v06.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "鑄鍋匠簡鐵",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.s03.deep-material-trace",
        "title": "新鍋的雙圈底款",
        "text": "兩裂鍋是單圈舊款，新交貨票卻拓雙圈。\n簡鐵的模具正是雙圈，請庫監核實收。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "新鍋的雙圈底款",
        "lines": [
          "兩裂鍋是單圈舊款，新交貨票卻拓雙圈。",
          "簡鐵的模具正是雙圈，請庫監核實收。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鑄鍋匠簡鐵",
        "lines": [
          "兩裂鍋是單圈舊款，新交貨票卻拓雙圈。",
          "簡鐵的模具正是雙圈，請庫監核實收。"
        ],
        "decisionNode": "guardian.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "簡鐵把追回的新鍋先做漏水測試再給何婆。",
            "私屋轉運票保留，不拿新鍋抵全部責任。"
          ],
          "records": [
            "簡鐵借自己的試鍋供當晚煮飯，借據另列。",
            "任芷追未交貨款，不將借物寫成收訖。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "臨棚的兩口鍋現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v06.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "替班人溫榫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v06.s04.deep-material-trace",
        "title": "接班木尺的封套",
        "text": "木尺封套有替班人姓名，但封口還未開。\n溫榫沒收到開工通知，並非拒絕接班。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v06.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "接班木尺的封套",
        "lines": [
          "木尺封套有替班人姓名，但封口還未開。",
          "溫榫沒收到開工通知，並非拒絕接班。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v06.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪替班人溫榫",
        "lines": [
          "木尺封套有替班人姓名，但封口還未開。",
          "溫榫沒收到開工通知，並非拒絕接班。"
        ],
        "decisionNode": "guardian.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "溫榫將未開封套交木匠核，更正不公開病歷。",
            "任芷把通知漏送與病缺分兩欄。"
          ],
          "records": [
            "溫榫先核房樑尺寸再續工，讓何婆看真正排程。",
            "原木匠工資不因替班再扣。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "沒回來的木匠現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v07.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "磨牌匠段砂",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.m01.deep-material-trace",
        "title": "暗處的反光樣片",
        "text": "盾影遮光後，粗片能反出細燈，平片近乎全暗。\n驗牌字只寫表面平整，沒有夜間距離。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問磨牌匠段砂",
        "lines": [
          "段砂以為磨得平就好，從未帶牌走夜路。",
          "他帶兩塊不同砂面樣片，願意讓阿照當面試。"
        ]
      },
      {
        "id": "guardian.v07.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "暗處的反光樣片",
        "lines": [
          "盾影遮光後，粗片能反出細燈，平片近乎全暗。",
          "驗牌字只寫表面平整，沒有夜間距離。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.m01.deep-material-trace"
      },
      {
        "id": "guardian.v07.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對暗處的反光樣片的含意",
        "lines": [
          "磨平驗收沒有驗可見性。",
          "換牌仍需在轉彎前試讀，不只看它會亮。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v07.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "平整驗收漏掉夜路可見性"
          },
          {
            "id": "assume",
            "label": "阿照眼力不足才看不到"
          }
        ],
        "hint": "用同盞燈同一距離比兩塊砂片。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪磨牌匠段砂",
        "lines": [
          "磨平驗收沒有驗可見性。",
          "換牌仍需在轉彎前試讀，不只看它會亮。"
        ],
        "decisionNode": "guardian.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "段砂把新牌帶到轉彎前，阿照讀出入口再標距離。",
            "姜衡補記陰天與背光限制。"
          ],
          "records": [
            "段砂送引路點兩塊樣片，教值者核反光是否退。",
            "引路者先回話，不要求來客猜入口。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "末班的磨砂牌現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v07.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "送班人魏步",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.m02.deep-material-trace",
        "title": "兩站沙漏的刻圈",
        "text": "兩站沙漏底圈都標同一潮段，路尺顯示單程跨兩圈。\n同步派班壓住了實際行路時間。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "兩站沙漏的刻圈",
        "lines": [
          "兩站沙漏底圈都標同一潮段，路尺顯示單程跨兩圈。",
          "同步派班壓住了實際行路時間。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.m02.deep-material-trace"
      },
      {
        "id": "guardian.v07.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送班人魏步",
        "lines": [
          "魏步每趟送班牌：「我從來趕不上雙班交界。」",
          "他曾讓過客轉送，沒有問是否能接案。"
        ]
      },
      {
        "id": "guardian.v07.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對兩站沙漏的刻圈的含意",
        "lines": [
          "即使趕路最快也無法同時到兩站。",
          "備援必須先核權責，不能仍讓過客代簽。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v07.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "雙班有物理上無法重疊的路程"
          },
          {
            "id": "assume",
            "label": "值者更快走便能補雙班"
          }
        ],
        "hint": "把路尺跨圈數對兩站同潮段的班圈。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送班人魏步",
        "lines": [
          "即使趕路最快也無法同時到兩站。",
          "備援必須先核權責，不能仍讓過客代簽。"
        ],
        "decisionNode": "guardian.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "魏步分送各站自己的班牌，兩端各核到場人。",
            "阿照把未結頁隨當班人交清。"
          ],
          "records": [
            "魏步先問備援能否答覆，不只看他在站內。",
            "姜衡教他辨交接牌與普通送物牌。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "輪值者的雙班現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v07.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "棚匠柴棚",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.m03.deep-material-trace",
        "title": "棚腳壓住的鈴槽",
        "text": "棚腳壓在鈴槽轉角，繩上的扁痕同腳板寬。\n空槽餘段並無斷繩，受力被轉角截住。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問棚匠柴棚",
        "lines": [
          "柴棚說租票只畫半地，但貨桌比圖寬。",
          "他以為鈴繩能從桌下穿過，沒試有人拉。"
        ]
      },
      {
        "id": "guardian.v07.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "棚腳壓住的鈴槽",
        "lines": [
          "棚腳壓在鈴槽轉角，繩上的扁痕同腳板寬。",
          "空槽餘段並無斷繩，受力被轉角截住。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.m03.deep-material-trace"
      },
      {
        "id": "guardian.v07.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對棚腳壓住的鈴槽的含意",
        "lines": [
          "失響源是棚腳卡轉角而非鈴壞。",
          "移棚後得核整段繩路及回應。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v07.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "棚腳卡住鈴槽轉角"
          },
          {
            "id": "assume",
            "label": "求援鈴本身報廢"
          }
        ],
        "hint": "比扁痕與腳板，拉鬆離腳的餘段。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪棚匠柴棚",
        "lines": [
          "失響源是棚腳卡轉角而非鈴壞。",
          "移棚後得核整段繩路及回應。"
        ],
        "decisionNode": "guardian.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "柴棚移腳後先空桌試拉，再由路邊拉一次。",
            "他把超租範圍留在工記，不稱修好便無責。"
          ],
          "records": [
            "柴棚替臨臺做可拆檯腳，避開下一條求援繩。",
            "姜衡收困路人的呼叫，臺不作收租視窗。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "星隙裡的求援鈴現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v07.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "替簽過客周行",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.m04.deep-material-trace",
        "title": "休班袋的方孔錢",
        "text": "休班袋的方孔錢串了三枚不同站票根。\n票根日期與公務休班重合，票背寫買空夜席。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "休班袋的方孔錢",
        "lines": [
          "休班袋的方孔錢串了三枚不同站票根。",
          "票根日期與公務休班重合，票背寫買空夜席。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.m04.deep-material-trace"
      },
      {
        "id": "guardian.v07.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問替簽過客周行",
        "lines": [
          "周行被請代簽卻沒看過案冊：「我只是坐著等車。」",
          "他怕承認後替驛監背上漏援。"
        ]
      },
      {
        "id": "guardian.v07.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對休班袋的方孔錢的含意",
        "lines": [
          "錢袋連著售班票，不只是值者私人零錢。",
          "代簽者無權的事與收錢者責任需分別核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v07.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "錢與買空夜席票相連"
          },
          {
            "id": "assume",
            "label": "過客代簽即可證公務值守"
          }
        ],
        "hint": "讀三枚票根背面的用途與休班日期。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪替簽過客周行",
        "lines": [
          "錢袋連著售班票，不只是值者私人零錢。",
          "代簽者無權的事與收錢者責任需分別核。"
        ],
        "decisionNode": "guardian.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "周行核自己只代簽哪一段，阿照另找真正漏件者。",
            "他留下可私下問話的方法，不留宿處。"
          ],
          "records": [
            "周行指出被售班牌的票串，姜衡重新交接。",
            "站裡不再用坐著的過客充作在崗證明。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "買來的休班現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v07.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "接班人劉匣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.m05.deep-material-trace",
        "title": "案件袋的手提孔",
        "text": "案袋手提孔有家門掛鈎鐵屑，盒內沒有同屑。\n袋並未在交接盒存過，頁數欄卻已蓋章。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問接班人劉匣",
        "lines": [
          "劉匣拿的交接盒只有物品號：「案袋被他帶走了。」",
          "他不肯在不知道頁數時簽全部收訖。"
        ]
      },
      {
        "id": "guardian.v07.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "案件袋的手提孔",
        "lines": [
          "案袋手提孔有家門掛鈎鐵屑，盒內沒有同屑。",
          "袋並未在交接盒存過，頁數欄卻已蓋章。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.m05.deep-material-trace"
      },
      {
        "id": "guardian.v07.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對案件袋的手提孔的含意",
        "lines": [
          "收訖章不能證實未入盒的案袋。",
          "交接需驗原袋和頁數，而不只是再蓋一個章。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v07.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "已蓋收訖的案袋其實未入交接盒"
          },
          {
            "id": "assume",
            "label": "蓋了章便能認定案件已交清"
          }
        ],
        "hint": "核手提孔的掛鈎屑與空盒痕跡。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪接班人劉匣",
        "lines": [
          "收訖章不能證實未入盒的案袋。",
          "交接需驗原袋和頁數，而不只是再蓋一個章。"
        ],
        "decisionNode": "guardian.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "劉匣開盒逐頁核收，缺頁只記缺而不簽全。",
            "阿照追得到袋在哪一班。"
          ],
          "records": [
            "劉匣讓求援人核新續接者，對方親口答應才寫名。",
            "姜衡交班不替本人選聯絡人。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "星路交班有人接現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v07.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "住屋人莫眠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.s01.deep-material-trace",
        "title": "窗紙上的光裂線",
        "text": "光在窗紙畫出細裂線，方向與燈罩裂口一致。\n莫眠以一張新紙試過，並非整盞路燈太亮。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "窗紙上的光裂線",
        "lines": [
          "光在窗紙畫出細裂線，方向與燈罩裂口一致。",
          "莫眠以一張新紙試過，並非整盞路燈太亮。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪住屋人莫眠",
        "lines": [
          "光在窗紙畫出細裂線，方向與燈罩裂口一致。",
          "莫眠以一張新紙試過，並非整盞路燈太亮。"
        ],
        "decisionNode": "guardian.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "莫眠夜裡核新罩，屋內不再有那條光線。",
            "姜衡仍試轉角照路，不只關燈求暗。"
          ],
          "records": [
            "莫眠請先留屋窗為測點，阿照試完路才定角。",
            "罩裂維修記錄沒有改寫成住屋擋路。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "夜裡漏光的燈罩現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v07.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "壓號匠周齒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.s02.deep-material-trace",
        "title": "票機卡齒的毛刺",
        "text": "兩張票在同一個字旁有細毛刺壓痕。\n周齒試空紙也印出重號，錯不在旅人抄票。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "票機卡齒的毛刺",
        "lines": [
          "兩張票在同一個字旁有細毛刺壓痕。",
          "周齒試空紙也印出重號，錯不在旅人抄票。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪壓號匠周齒",
        "lines": [
          "兩張票在同一個字旁有細毛刺壓痕。",
          "周齒試空紙也印出重號，錯不在旅人抄票。"
        ],
        "decisionNode": "guardian.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "周齒換齒後把試票剪角，補席另開有效票。",
            "兩名旅人不需互相證明先後才有座。"
          ],
          "records": [
            "周齒核自願改班人的回程號，不把錯票丟掉。",
            "姜衡替仍選原班者留妥席位。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "兩張同號席票現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v07.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "星圖匠許星",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.s03.deep-material-trace",
        "title": "亭桌上的借紙槽",
        "text": "借紙槽在售票窗外，亭約印在槽底。\n許星借過紙而未買票，並未跨進售票內間。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "亭桌上的借紙槽",
        "lines": [
          "借紙槽在售票窗外，亭約印在槽底。",
          "許星借過紙而未買票，並未跨進售票內間。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪星圖匠許星",
        "lines": [
          "借紙槽在售票窗外，亭約印在槽底。",
          "許星借過紙而未買票，並未跨進售票內間。"
        ],
        "decisionNode": "guardian.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "許星繼續描完轉彎處，不再邊描邊收東西。",
            "阿照請亭守核休息用途而非買票數。"
          ],
          "records": [
            "許星用星圖畫出兩區界，入口字一併放低。",
            "姜衡讓沒票的旅人試入休息區。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "被催走的星圖匠現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v07.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "醫者顧包",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v07.s04.deep-material-trace",
        "title": "藥包內的兩色扎線",
        "text": "外袋色牌混了，內扎線卻按後站醫單封好。\n顧包不拆藥，先以封號確認可送哪站。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v07.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "藥包內的兩色扎線",
        "lines": [
          "外袋色牌混了，內扎線卻按後站醫單封好。",
          "顧包不拆藥，先以封號確認可送哪站。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v07.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪醫者顧包",
        "lines": [
          "外袋色牌混了，內扎線卻按後站醫單封好。",
          "顧包不拆藥，先以封號確認可送哪站。"
        ],
        "decisionNode": "guardian.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "顧包收到原站藥後核封口完整，遲送另記。",
            "姜衡沒有把補送當從未出錯。"
          ],
          "records": [
            "顧包請站名加在袋兩面，不只換更亮色。",
            "阿照在陰影中讀出名字才交包。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "遲一站的藥包現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v08.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "抄席人林案",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.m01.deep-material-trace",
        "title": "高案腳下的凳槽",
        "text": "案腳仍有低凳入槽，槽中壓著新抄紙屑。\n原低桌的標號與席圖相合，並非後來另添。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問抄席人林案",
        "lines": [
          "林案把舊圖捲起：「原凳沒壞，是挪給抄錄了。」",
          "她用高案方便，第一次看見何婆站到發抖。"
        ]
      },
      {
        "id": "guardian.v08.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "高案腳下的凳槽",
        "lines": [
          "案腳仍有低凳入槽，槽中壓著新抄紙屑。",
          "原低桌的標號與席圖相合，並非後來另添。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.m01.deep-material-trace"
      },
      {
        "id": "guardian.v08.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對高案腳下的凳槽的含意",
        "lines": [
          "改裝取走了原可坐席位。",
          "恢復要核入席動線，不只放回一張凳。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v08.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "低席被改裝挪用而非原無座位"
          },
          {
            "id": "assume",
            "label": "何婆需自己帶凳才能覆核"
          }
        ],
        "hint": "比案腳凳槽標號與席圖位置。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪抄席人林案",
        "lines": [
          "改裝取走了原可坐席位。",
          "恢復要核入席動線，不只放回一張凳。"
        ],
        "decisionNode": "guardian.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "林案移抄錄臺，讓何婆坐著看得到原件。",
            "她自己換握筆角度，不催當事人站起。"
          ],
          "records": [
            "林案備坐站兩種檯面，任芷邀來者選。",
            "休息時保留原頁位置，不把離座算退出。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "沒有椅子的覆核席現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v08.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "摺紙人葉諾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.m02.deep-material-trace",
        "title": "保證紙的印版接縫",
        "text": "不再追問四字下有橫向印版接縫，紙底原章程無縫。\n加版墨色較新，沒有核定印覆在介面。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "保證紙的印版接縫",
        "lines": [
          "不再追問四字下有橫向印版接縫，紙底原章程無縫。",
          "加版墨色較新，沒有核定印覆在介面。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.m02.deep-material-trace"
      },
      {
        "id": "guardian.v08.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問摺紙人葉諾",
        "lines": [
          "葉諾收到的是散頁：「叫我摺好放門口。」",
          "她沒見庭議，只見門抄員加了一塊小印版。"
        ]
      },
      {
        "id": "guardian.v08.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對保證紙的印版接縫的含意",
        "lines": [
          "門口添版不是章程核定部分。",
          "撤紙仍需找到已被迫簽過的人。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v08.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "放棄追問條由門口另加印版"
          },
          {
            "id": "assume",
            "label": "保證紙完整印出就等於庭議透過"
          }
        ],
        "hint": "看加版接縫和缺少跨介面核定印。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪摺紙人葉諾",
        "lines": [
          "門口添版不是章程核定部分。",
          "撤紙仍需找到已被迫簽過的人。"
        ],
        "decisionNode": "guardian.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "葉諾撤掉待摺紙，將已簽者份數另列。",
            "任芷問是否願補述，不要求重簽一張反向保證。"
          ],
          "records": [
            "葉諾給被擋者無署名意見袋，何婆自己選要不要寫。",
            "庭內逐袋核處理，不以袋數冒充全部人的答案。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "覆核前的保證書現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v08.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "添炭人雷火",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.m03.deep-material-trace",
        "title": "火盆緣的卷漆",
        "text": "火盆緣黏有藍色卷漆，封條背面頁數未拆。\n盆內原是炭灰，卷被推來才留下漆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問添炭人雷火",
        "lines": [
          "雷火看到推卷時停了添炭：「這不是待焚廢稿。」",
          "他認得案袋漆，卻不知門衛為何要燒。"
        ]
      },
      {
        "id": "guardian.v08.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "火盆緣的卷漆",
        "lines": [
          "火盆緣黏有藍色卷漆，封條背面頁數未拆。",
          "盆內原是炭灰，卷被推來才留下漆。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.m03.deep-material-trace"
      },
      {
        "id": "guardian.v08.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對火盆緣的卷漆的含意",
        "lines": [
          "未點頁的受理卷正遭處置。",
          "先託離熱源，不能拿燒出的殘頁當正常點收。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v08.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "卷未開核頁便被推入火盆"
          },
          {
            "id": "assume",
            "label": "卷被受理後已判為無用"
          }
        ],
        "hint": "核未拆的頁數封條與新卷漆。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪添炭人雷火",
        "lines": [
          "未點頁的受理卷正遭處置。",
          "先託離熱源，不能拿燒出的殘頁當正常點收。"
        ],
        "decisionNode": "guardian.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "雷火抽離火盆護住卷口，你將卷平託而不硬拉。",
            "任芷另核焦邊與缺頁。"
          ],
          "records": [
            "雷火停添炭留證，持卷人帶原封入席。",
            "何婆請接收者說明實際收到幾頁。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "被推回門外的卷現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v08.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "鎖匠馮栓",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.m04.deep-material-trace",
        "title": "新鎖的未磨匙齒",
        "text": "鎖齒還留新銼痕，鑰匙柄刻當日交貨。\n原門框沒有庫物標，只留公開席舊釘孔。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "新鎖的未磨匙齒",
        "lines": [
          "鎖齒還留新銼痕，鑰匙柄刻當日交貨。",
          "原門框沒有庫物標，只留公開席舊釘孔。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.m04.deep-material-trace"
      },
      {
        "id": "guardian.v08.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鎖匠馮栓",
        "lines": [
          "馮栓交過鎖：「說是替空庫防潮。」",
          "他不知道鎖掛到覆核席，願核型號不猜命令。"
        ]
      },
      {
        "id": "guardian.v08.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對新鎖的未磨匙齒的含意",
        "lines": [
          "新庫鎖被用於公開席，休席不是常設維修。",
          "開門後仍要核今日誰能接案。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v08.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "當日新鎖臨時封住公開席"
          },
          {
            "id": "assume",
            "label": "舊席已長期廢棄而無需值守"
          }
        ],
        "hint": "對交貨日與門框公開席舊孔，不把庫鎖用途當席規。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鎖匠馮栓",
        "lines": [
          "新庫鎖被用於公開席，休席不是常設維修。",
          "開門後仍要核今日誰能接案。"
        ],
        "decisionNode": "guardian.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "馮栓卸鎖留門栓，當班者在門前親自接人。",
            "任芷把無署名休席紙留核。"
          ],
          "records": [
            "馮栓給記錄官一隻攜卷鎖箱，只護證物不鎖人。",
            "何婆能選是否在安全席等候。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "一把覆核室的鎖現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v08.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "裁紙人金頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.m05.deep-material-trace",
        "title": "裁覆紙邊的刪欄孔",
        "text": "刀板孔對應理由與改正人兩欄，紙邊有切齊的墨點。\n草稿的句子被裁掉，不是根本未寫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裁紙人金頁",
        "lines": [
          "金頁承認截掉兩欄：「我按印前樣裁的。」",
          "她儲存刀板，願你看刀線而不替她寫動機。"
        ]
      },
      {
        "id": "guardian.v08.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "裁覆紙邊的刪欄孔",
        "lines": [
          "刀板孔對應理由與改正人兩欄，紙邊有切齊的墨點。",
          "草稿的句子被裁掉，不是根本未寫。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.m05.deep-material-trace"
      },
      {
        "id": "guardian.v08.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對裁覆紙邊的刪欄孔的含意",
        "lines": [
          "正式版的缺欄來自印前刪裁。",
          "續問要保留可指到原理由的回條。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v08.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "已寫的理由欄在印前被裁去"
          },
          {
            "id": "assume",
            "label": "正式版空白表示庭議沒有理由"
          }
        ],
        "hint": "把刀板孔對草稿墨點與裁覆紙邊。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裁紙人金頁",
        "lines": [
          "正式版的缺欄來自印前刪裁。",
          "續問要保留可指到原理由的回條。"
        ],
        "decisionNode": "guardian.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "金頁重印理由與責任欄，當事人先核自己案項。",
            "不涉及其案的私人句仍不公開。"
          ],
          "records": [
            "金頁印續問回條，把原理由頁碼列在背面。",
            "任芷核接問人，不把回條做成又一張空紙。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "覆核仍能追問現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v08.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "留聲匠韓壺",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.s01.deep-material-trace",
        "title": "裂壺內的漏音蠟",
        "text": "壺內音蠟在裂口處有斷帶，前後錄紋連續。\n韓壺說故障只截一段，不能寫作當事人一直沉默。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "裂壺內的漏音蠟",
        "lines": [
          "壺內音蠟在裂口處有斷帶，前後錄紋連續。",
          "韓壺說故障只截一段，不能寫作當事人一直沉默。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪留聲匠韓壺",
        "lines": [
          "壺內音蠟在裂口處有斷帶，前後錄紋連續。",
          "韓壺說故障只截一段，不能寫作當事人一直沉默。"
        ],
        "decisionNode": "guardian.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "韓壺先請本人聽殘段，再按核定補錄。",
            "補錄與原錄各標時刻，沒有冒作當日全錄。"
          ],
          "records": [
            "韓壺把速記對應到漏音段，差異頁不含新猜話。",
            "當事人可只核文字，不必再次說出口。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "錄音壺的裂口現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v08.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "旁聽人邵飯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.s02.deep-material-trace",
        "title": "食票上的被刮座號",
        "text": "旁聽座號被颳去，底紙仍有同日入庭印。\n邵飯的票並非別日借用，只是座類被刪。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "食票上的被刮座號",
        "lines": [
          "旁聽座號被颳去，底紙仍有同日入庭印。",
          "邵飯的票並非別日借用，只是座類被刪。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪旁聽人邵飯",
        "lines": [
          "旁聽座號被颳去，底紙仍有同日入庭印。",
          "邵飯的票並非別日借用，只是座類被刪。"
        ],
        "decisionNode": "guardian.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "邵飯核回票後領餐，旁聽同樣列今日參與。",
            "票吏留更正欄，不把原刮痕撕掉。"
          ],
          "records": [
            "邵飯選側間領餐，不願用排隊公開自己旁聽哪案。",
            "食堂只核當日票，不問證言。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "午食票上的圈現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v08.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "失主朱瓷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.s03.deep-material-trace",
        "title": "碗底的斜裂拓",
        "text": "碗底斜裂與清單拓痕一樣，另一戶是平裂。\n朱瓷先核拓痕，不以同款碗認定同一失主。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "碗底的斜裂拓",
        "lines": [
          "碗底斜裂與清單拓痕一樣，另一戶是平裂。",
          "朱瓷先核拓痕，不以同款碗認定同一失主。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪失主朱瓷",
        "lines": [
          "碗底斜裂與清單拓痕一樣，另一戶是平裂。",
          "朱瓷先核拓痕，不以同款碗認定同一失主。"
        ],
        "decisionNode": "guardian.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "朱瓷領回自己的碗，箱中留各戶分格。",
            "看不清的底款仍待本人核，不急著清空箱。"
          ],
          "records": [
            "朱瓷現場試摸熟悉缺口，另一戶也自己認。",
            "返物人不替兩戶互換作便利。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "證物返還的箱子現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v08.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "代筆人龔書",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v08.s04.deep-material-trace",
        "title": "免費桌腳的租票",
        "text": "租票明列桌板租金，背面沒有按字收費。\n龔書交出自己收字費的小本，承認把租金轉給來者。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v08.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "免費桌腳的租票",
        "lines": [
          "租票明列桌板租金，背面沒有按字收費。",
          "龔書交出自己收字費的小本，承認把租金轉給來者。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v08.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪代筆人龔書",
        "lines": [
          "租票明列桌板租金，背面沒有按字收費。",
          "龔書交出自己收字費的小本，承認把租金轉給來者。"
        ],
        "decisionNode": "guardian.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "龔書按小本退費，無法找到者留可核退費號。",
            "桌邊新告示寫明口述也免費。"
          ],
          "records": [
            "龔書在口述席逐句念回，刪改由來者確認。",
            "原桌費另查，不逼人寫字換免費。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "庭外的寫信桌現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v09.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "印匠薛角",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.m01.deep-material-trace",
        "title": "缺角上的新砂",
        "text": "拒件凹角夾同色砂，印袋內也有。\n借印櫃沒有這種新砂。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問印匠薛角",
        "lines": [
          "薛角只認修印紋，不猜持印人。",
          "「缺口早有，砂卻是新沾的。」"
        ]
      },
      {
        "id": "guardian.v09.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "缺角上的新砂",
        "lines": [
          "拒件凹角夾同色砂，印袋內也有。",
          "借印櫃沒有這種新砂。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.m01.deep-material-trace"
      },
      {
        "id": "guardian.v09.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對缺角上的新砂的含意",
        "lines": [
          "砂證實印與紙外借後曾接觸。",
          "現物不在此處，不能排除以前使用。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v09.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "外借後印曾接觸拒件紙"
          },
          {
            "id": "assume",
            "label": "印不在場便必是假章"
          }
        ],
        "hint": "比紙凹角與袋內砂，不只看櫃內現物。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪印匠薛角",
        "lines": [
          "砂證實印與紙外借後曾接觸。",
          "現物不在此處，不能排除以前使用。"
        ],
        "decisionNode": "guardian.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "薛角按借用時段分開印袋。",
            "任芷仍請領印人說明，不拿砂代答。"
          ],
          "records": [
            "薛角替各處原紙裝硬板。",
            "失主各留原件，不交唯一副本。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "盟印借到哪裡現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v09.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "手印匠燕泥",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.m02.deep-material-trace",
        "title": "領印盤的單乾圈",
        "text": "盤內一個掌痕，乾圈連續。\n沒有三次輪按的斷圈。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "領印盤的單乾圈",
        "lines": [
          "盤內一個掌痕，乾圈連續。",
          "沒有三次輪按的斷圈。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.m02.deep-material-trace"
      },
      {
        "id": "guardian.v09.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問手印匠燕泥",
        "lines": [
          "燕泥當日只換一次印泥。",
          "她沒見三人，願核盤不代作證。"
        ]
      },
      {
        "id": "guardian.v09.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對領印盤的單乾圈的含意",
        "lines": [
          "實物只支援一次按印。",
          "其餘簽名是否委託須分別查。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v09.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "同領簿缺三次手印支援"
          },
          {
            "id": "assume",
            "label": "寫三人即證三人同場"
          }
        ],
        "hint": "看乾圈有無多次打斷。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪手印匠燕泥",
        "lines": [
          "實物只支援一次按印。",
          "其餘簽名是否委託須分別查。"
        ],
        "decisionNode": "guardian.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "燕泥請三人分開核領用。",
            "下界回票另核在場時刻。"
          ],
          "records": [
            "燕泥備三塊獨立答辯板。",
            "原泥盤不再拿來按印。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "同日三個借印者現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v09.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "車匠阮輪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.m03.deep-material-trace",
        "title": "橫車下的新輪楔",
        "text": "楔外新漆壓住病車落帶。\n車輪本身沒有斷軸。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問車匠阮輪",
        "lines": [
          "阮輪說車可動，楔後來才塞。",
          "他先指病車位置，怕推車壓人。"
        ]
      },
      {
        "id": "guardian.v09.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "橫車下的新輪楔",
        "lines": [
          "楔外新漆壓住病車落帶。",
          "車輪本身沒有斷軸。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.m03.deep-material-trace"
      },
      {
        "id": "guardian.v09.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對橫車下的新輪楔的含意",
        "lines": [
          "車被主動固定在救援路。",
          "卸楔前要先穩住病車。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v09.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "輪楔主動固定橫車"
          },
          {
            "id": "assume",
            "label": "車故障才堵住路口"
          }
        ],
        "hint": "看新漆與落帶的上下層。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪車匠阮輪",
        "lines": [
          "車被主動固定在救援路。",
          "卸楔前要先穩住病車。"
        ],
        "decisionNode": "guardian.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "阮輪先拉側繩，再跟你卸楔。",
            "病車透過後才撤護欄。"
          ],
          "records": [
            "阮輪量旁路車寬再開線。",
            "任芷仍核主路封鎖責任。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "印護隊的阻路車現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v09.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "裱紙人聶夾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.m04.deep-material-trace",
        "title": "封邊的手收字",
        "text": "封邊手收字晚於案印。\n回收物號只列印匣。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "封邊的手收字",
        "lines": [
          "封邊手收字晚於案印。",
          "回收物號只列印匣。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.m04.deep-material-trace"
      },
      {
        "id": "guardian.v09.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裱紙人聶夾",
        "lines": [
          "聶夾說本人託她護住原紙。",
          "回收印的人沒問紙歸誰。"
        ]
      },
      {
        "id": "guardian.v09.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對封邊的手收字的含意",
        "lines": [
          "原紙已核交個人。",
          "收印不包含收個人原紙。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v09.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "原紙不屬回收印物"
          },
          {
            "id": "assume",
            "label": "所有蓋章紙都須交庫"
          }
        ],
        "hint": "比回收物號與紙背手收記。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裱紙人聶夾",
        "lines": [
          "原紙已核交個人。",
          "收印不包含收個人原紙。"
        ],
        "decisionNode": "guardian.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "聶夾給本人硬套留原件。",
            "受限核查另做標範圍副本。"
          ],
          "records": [
            "聶夾保留越權令邊章。",
            "任芷分開合法收印與奪紙。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "缺角印的追奪現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v09.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "夜班人田刻",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.m05.deep-material-trace",
        "title": "印柄的斷蠟圈",
        "text": "蠟圈有兩種指甲壓痕。\n借簿只有起時，無止時。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問夜班人田刻",
        "lines": [
          "田刻封柄交班，未記啟封。",
          "「我只能說何時放下。」"
        ]
      },
      {
        "id": "guardian.v09.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "印柄的斷蠟圈",
        "lines": [
          "蠟圈有兩種指甲壓痕。",
          "借簿只有起時，無止時。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.m05.deep-material-trace"
      },
      {
        "id": "guardian.v09.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對印柄的斷蠟圈的含意",
        "lines": [
          "跨班啟封沒有記錄。",
          "僅改起時格式仍查不到接用者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v09.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "借簿漏掉跨班接用"
          },
          {
            "id": "assume",
            "label": "有起時就能定全責"
          }
        ],
        "hint": "對斷圈兩種壓痕與缺止時欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪夜班人田刻",
        "lines": [
          "跨班啟封沒有記錄。",
          "僅改起時格式仍查不到接用者。"
        ],
        "decisionNode": "guardian.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "田刻記止時，接班者記啟封。",
            "未結拒件另交接，不隨印消失。"
          ],
          "records": [
            "田刻簽自己實際答覆的範圍。",
            "任芷核下一班具名續問。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "借印仍需回答現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "guardian.v09.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "核印人傅摸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.s01.deep-material-trace",
        "title": "補漆邊的木刺",
        "text": "補漆覆住觸線，刺卻從漆下翻起。\n傅摸只在樣木指出，不再摸原刺。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "補漆邊的木刺",
        "lines": [
          "補漆覆住觸線，刺卻從漆下翻起。",
          "傅摸只在樣木指出，不再摸原刺。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪核印人傅摸",
        "lines": [
          "補漆覆住觸線，刺卻從漆下翻起。",
          "傅摸只在樣木指出，不再摸原刺。"
        ],
        "decisionNode": "guardian.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "傅摸先以布掠新桌沿再試手。",
            "維護簿新增觸面檢驗。"
          ],
          "records": [
            "傅摸選拓片核印，桌也繼續修。",
            "換方法沒有取消修刺責任。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "磨平的借印桌現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v09.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "領印人彭繩",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.s02.deep-material-trace",
        "title": "花繩內的家繡字",
        "text": "花繩藏祖母小字，與印級章不同。\n彭繩只核私物，不願講家史。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "花繩內的家繡字",
        "lines": [
          "花繩藏祖母小字，與印級章不同。",
          "彭繩只核私物，不願講家史。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪領印人彭繩",
        "lines": [
          "花繩藏祖母小字，與印級章不同。",
          "彭繩只核私物，不願講家史。"
        ],
        "decisionNode": "guardian.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "彭繩收回花繩，級別欄改為無據。",
            "庫吏不拿家繡另編身份號。"
          ],
          "records": [
            "彭繩扣公用編號牌在印套。",
            "私繩收好，兩種記號不互代。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "盟印上的花繩現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v09.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "求援人金窗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.s03.deep-material-trace",
        "title": "舊回條的窗圖",
        "text": "回條雙石階與新名入口相同。\n金窗找到門，卻認不出新牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "舊回條的窗圖",
        "lines": [
          "回條雙石階與新名入口相同。",
          "金窗找到門，卻認不出新牌。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪求援人金窗",
        "lines": [
          "回條雙石階與新名入口相同。",
          "金窗找到門，卻認不出新牌。"
        ],
        "decisionNode": "guardian.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "金窗核並列牌，沿原案號入窗。",
            "舊名保留到漏件補齊。"
          ],
          "records": [
            "金窗拿圖到引導桌核門。",
            "引導人帶他找真正當班者。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "臨時改名的視窗現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v09.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "印套匠郭袋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v09.s04.deep-material-trace",
        "title": "防水皮的完整折紋",
        "text": "外袋濕印未透內皮，折紋連續。\n郭袋用乾紙貼面核，不拆印體。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v09.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "防水皮的完整折紋",
        "lines": [
          "外袋濕印未透內皮，折紋連續。",
          "郭袋用乾紙貼面核，不拆印體。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v09.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪印套匠郭袋",
        "lines": [
          "外袋濕印未透內皮，折紋連續。",
          "郭袋用乾紙貼面核，不拆印體。"
        ],
        "decisionNode": "guardian.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "郭袋換袋後核清序號。",
            "外布破損沒有寫成全印報廢。"
          ],
          "records": [
            "郭袋託印給匠人側光實檢。",
            "任芷等實檢才核是否重刻。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "雨落印袋現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "guardian.v10.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "浮木匠丁潮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.m01.deep-material-trace",
        "title": "半條缺口的綠線",
        "text": "半條缺口穿綠線，岸簿同股。\n缺半頁，受理時刻仍能合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問浮木匠丁潮",
        "lines": [
          "丁潮拾木時保留了線頭。",
          "「乾了會掉，先別扯紙。」"
        ]
      },
      {
        "id": "guardian.v10.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "半條缺口的綠線",
        "lines": [
          "半條缺口穿綠線，岸簿同股。",
          "缺半頁，受理時刻仍能合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.m01.deep-material-trace"
      },
      {
        "id": "guardian.v10.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對半條缺口的綠線的含意",
        "lines": [
          "損紙未消掉原受理記錄。",
          "補條須另核本人領件記號。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v10.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "可循訂線接回原案"
          },
          {
            "id": "assume",
            "label": "半條一律重排隊"
          }
        ],
        "hint": "比綠線股與案號拼口。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪浮木匠丁潮",
        "lines": [
          "損紙未消掉原受理記錄。",
          "補條須另核本人領件記號。"
        ],
        "decisionNode": "guardian.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "丁潮託半條讓本人核號。",
            "新條標補發，保留原起時。"
          ],
          "records": [
            "丁潮陪兩岸合線，損字留空。",
            "核原文後才補完整副本。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "漂來的半枚回條現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v10.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "船醫許舟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.m02.deep-material-trace",
        "title": "轉送紙上的舊爐灰",
        "text": "診頁未拆，三紙沾同層爐灰。\n每岸只蓋拒收章。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "轉送紙上的舊爐灰",
        "lines": [
          "診頁未拆，三紙沾同層爐灰。",
          "每岸只蓋拒收章。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.m02.deep-material-trace"
      },
      {
        "id": "guardian.v10.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問船醫許舟",
        "lines": [
          "許舟三岸都沒有換過炭。",
          "他請先照護，不再帶傷者繞行。"
        ]
      },
      {
        "id": "guardian.v10.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對轉送紙上的舊爐灰的含意",
        "lines": [
          "轉送沒有形成實際接診。",
          "共同隊須指定眼前接手醫者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v10.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "三岸都未實際接診"
          },
          {
            "id": "assume",
            "label": "章多就等於共同救治"
          }
        ],
        "hint": "核未拆診頁與同層爐灰。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪船醫許舟",
        "lines": [
          "轉送沒有形成實際接診。",
          "共同隊須指定眼前接手醫者。"
        ],
        "decisionNode": "guardian.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "許舟交診頁，醫者當面核接收。",
            "三張拒收紙另留查責。"
          ],
          "records": [
            "許舟留人照護，另派人核共接。",
            "任芷寫清當下分工。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "三岸都說不是此岸現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v10.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "海門匠魏舷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.m03.deep-material-trace",
        "title": "撞槽中的黃漆",
        "text": "撞槽嵌黃漆，稅牌邊少一角。\n缺角寬度恰合新劃槽。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問海門匠魏舷",
        "lines": [
          "魏舷只修船，沒聽全段索稅。",
          "他認得硬漆，願比物不猜付款。"
        ]
      },
      {
        "id": "guardian.v10.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "撞槽中的黃漆",
        "lines": [
          "撞槽嵌黃漆，稅牌邊少一角。",
          "缺角寬度恰合新劃槽。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.m03.deep-material-trace"
      },
      {
        "id": "guardian.v10.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對撞槽中的黃漆的含意",
        "lines": [
          "索稅裝置阻碰了病舟。",
          "撞痕不等於已經付過錢。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v10.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "病舟被索稅裝置阻碰"
          },
          {
            "id": "assume",
            "label": "所有槽都來自海礁"
          }
        ],
        "hint": "比黃漆與牌角缺口，付款另查。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪海門匠魏舷",
        "lines": [
          "索稅裝置阻碰了病舟。",
          "撞痕不等於已經付過錢。"
        ],
        "decisionNode": "guardian.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "魏舷先臨補舷口再護舟過門。",
            "完整修理與收費追查分別留記。"
          ],
          "records": [
            "魏舷給接應線加軟護欄。",
            "免稅線不替舊索稅免責。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "海門裡被截的船現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v10.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "倉員林袋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.m04.deep-material-trace",
        "title": "空袋令的刮墨屑",
        "text": "刮屑還帶空字殘筆。\n新全字墨深，袋號留待答紅記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "空袋令的刮墨屑",
        "lines": [
          "刮屑還帶空字殘筆。",
          "新全字墨深，袋號留待答紅記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.m04.deep-material-trace"
      },
      {
        "id": "guardian.v10.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問倉員林袋",
        "lines": [
          "林袋儲存寫令木板。",
          "「改字那日沒有召集倉員。」"
        ]
      },
      {
        "id": "guardian.v10.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對空袋令的刮墨屑的含意",
        "lines": [
          "刮改擴大到待答袋。",
          "搶袋後得點頁，不只數袋。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v10.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "清倉令擴大了處置範圍"
          },
          {
            "id": "assume",
            "label": "新墨只是重描空字"
          }
        ],
        "hint": "把殘筆對空字，再核全字筆畫。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪倉員林袋",
        "lines": [
          "刮改擴大到待答袋。",
          "搶袋後得點頁，不只數袋。"
        ],
        "decisionNode": "guardian.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "林袋點未答頁，缺頁另登記。",
            "濕頁平託，沒有強拉分開。"
          ],
          "records": [
            "林袋護木板、分裝刮屑。",
            "任芷依袋號核漏答，不公開私頁。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "拋向浪底的案袋現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v10.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "舟主韓帆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.m05.deep-material-trace",
        "title": "替代聯絡的軟結",
        "text": "聯絡紙軟結可單手解。\n舊航單仍綁硬結、無改欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問舟主韓帆",
        "lines": [
          "韓帆封潮前留下新泊口軟結。",
          "他沒同意把信留空舊岸。"
        ]
      },
      {
        "id": "guardian.v10.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "替代聯絡的軟結",
        "lines": [
          "聯絡紙軟結可單手解。",
          "舊航單仍綁硬結、無改欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.m05.deep-material-trace"
      },
      {
        "id": "guardian.v10.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對替代聯絡的軟結的含意",
        "lines": [
          "已有替代聯絡未接航單。",
          "不能拿封潮推定本人失聯。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v10.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊航單漏接現用聯絡"
          },
          {
            "id": "assume",
            "label": "封潮後人必失聯"
          }
        ],
        "hint": "比軟結紙與硬結舊航單。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪舟主韓帆",
        "lines": [
          "已有替代聯絡未接航單。",
          "不能拿封潮推定本人失聯。"
        ],
        "decisionNode": "guardian.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "韓帆按新結核收，回條帶回三岸。",
            "各端可查哪封已交。"
          ],
          "records": [
            "韓帆給現泊資訊讓本人選岸。",
            "選擇能改，不需搬家證明。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "界海同受一聲現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "guardian.v10.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "患者餘鹽",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.s01.deep-material-trace",
        "title": "藥箱內刻號",
        "text": "外字滲開，內刻封號仍清楚。\n餘鹽不猜劑量，帶箱對配頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "藥箱內刻號",
        "lines": [
          "外字滲開，內刻封號仍清楚。",
          "餘鹽不猜劑量，帶箱對配頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪患者餘鹽",
        "lines": [
          "外字滲開，內刻封號仍清楚。",
          "餘鹽不猜劑量，帶箱對配頁。"
        ],
        "decisionNode": "guardian.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "餘鹽聽醫者核兩份後領新單。",
            "濕原單留查轉運受潮。"
          ],
          "records": [
            "餘鹽帶箱到配處核原頁。",
            "醫者確認後另寫可讀單。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "海鹽泡過的藥單現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v10.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "棚修人苗索",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.s02.deep-material-trace",
        "title": "固定索的白斷芯",
        "text": "索芯白裂，兩股先後斷。\n苗索留樣段，未固定不能候援。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "固定索的白斷芯",
        "lines": [
          "索芯白裂，兩股先後斷。",
          "苗索留樣段，未固定不能候援。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪棚修人苗索",
        "lines": [
          "索芯白裂，兩股先後斷。",
          "苗索留樣段，未固定不能候援。"
        ],
        "decisionNode": "guardian.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "苗索移牌岸上，先核漲潮退路。",
            "永久棚錯記仍追修款。"
          ],
          "records": [
            "苗索換索後空載拉試每個方向。",
            "未透過段不掛固定接應牌。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "沒有錨的避雨棚現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v10.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "船難者阿稻",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.s03.deep-material-trace",
        "title": "糧包的需求摺頁",
        "text": "包上自填需求頁被戶籍貼欄蓋住。\n阿稻核同行現需，不編屋址。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "糧包的需求摺頁",
        "lines": [
          "包上自填需求頁被戶籍貼欄蓋住。",
          "阿稻核同行現需，不編屋址。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪船難者阿稻",
        "lines": [
          "包上自填需求頁被戶籍貼欄蓋住。",
          "阿稻核同行現需，不編屋址。"
        ],
        "decisionNode": "guardian.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "阿稻按現需取糧，戶籍貼欄另存。",
            "給糧不要求編造當地戶。"
          ],
          "records": [
            "阿稻只報自己份量，各人分別問。",
            "少領沒有寫成棄補。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "異鄉人的乾糧現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v10.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "舟主蘇寄",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v10.s04.deep-material-trace",
        "title": "收信鉤的雙葉記",
        "text": "舟鉤雙葉與封核心記相合。\n蘇寄願交信，不願替人解釋內容。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v10.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "收信鉤的雙葉記",
        "lines": [
          "舟鉤雙葉與封核心記相合。",
          "蘇寄願交信，不願替人解釋內容。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v10.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪舟主蘇寄",
        "lines": [
          "舟鉤雙葉與封核心記相合。",
          "蘇寄願交信，不願替人解釋內容。"
        ],
        "decisionNode": "guardian.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "蘇寄保留封口，送達由本人確認。",
            "舟名只作聯絡法，不作戶籍。"
          ],
          "records": [
            "蘇寄送岸上代收點，改法時刻寫清。",
            "舊鉤記停用，不公佈新住處。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "一封寫給浪的信現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "guardian.v11.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "礦驛人嚴墨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.m01.deep-material-trace",
        "title": "轉章下的舊凹號",
        "text": "側光讀出轉章下的礦號凹紋。\n它與散工原回條相合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問礦驛人嚴墨",
        "lines": [
          "嚴墨換海簿時沒附底紙。",
          "「怕兩套亂，就只寫了新號。」"
        ]
      },
      {
        "id": "guardian.v11.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "轉章下的舊凹號",
        "lines": [
          "側光讀出轉章下的礦號凹紋。",
          "它與散工原回條相合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.m01.deep-material-trace"
      },
      {
        "id": "guardian.v11.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對轉章下的舊凹號的含意",
        "lines": [
          "來件有來源，只被墨蓋住。",
          "接號不能重算受理日。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v11.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "既有礦號被轉章遮住"
          },
          {
            "id": "assume",
            "label": "沒表面舊號便無來源"
          }
        ],
        "hint": "側光讀凹紋，對原回條數字。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪礦驛人嚴墨",
        "lines": [
          "來件有來源，只被墨蓋住。",
          "接號不能重算受理日。"
        ],
        "decisionNode": "guardian.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "嚴墨並列舊新號，海岸核最初時刻。",
            "任芷留連號錯漏供追問。"
          ],
          "records": [
            "嚴墨先給散工副本再請兩端核。",
            "案不再只有轉送者看得懂。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "從礦坑寄到海岸現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v11.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "巡圖人章徑",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.m02.deep-material-trace",
        "title": "無印圖的石粉邊",
        "text": "無印圖嵌溪橋石粉，新針孔穿橋位。\n有印舊孔停在斷橋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "無印圖的石粉邊",
        "lines": [
          "無印圖嵌溪橋石粉，新針孔穿橋位。",
          "有印舊孔停在斷橋。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.m02.deep-material-trace"
      },
      {
        "id": "guardian.v11.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問巡圖人章徑",
        "lines": [
          "章徑量新橋時磨破紙邊。",
          "他沒有同意撤掉自己實測圖。"
        ]
      },
      {
        "id": "guardian.v11.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對無印圖的石粉邊的含意",
        "lines": [
          "印不能代替量測時序。",
          "新路仍需核今日現況。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v11.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "無印圖有較新實測"
          },
          {
            "id": "assume",
            "label": "有印圖必比實測新"
          }
        ],
        "hint": "比石粉邊及針孔所在橋位。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪巡圖人章徑",
        "lines": [
          "印不能代替量測時序。",
          "新路仍需核今日現況。"
        ],
        "decisionNode": "guardian.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "章徑先核危段，舊橋標停用。",
            "姜衡給現況留測日。"
          ],
          "records": [
            "章徑請兩界各走一段。",
            "不合處停筆，保留各自實見。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "林界送來的雙圖現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v11.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "封箱人孟木",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.m03.deep-material-trace",
        "title": "槽內的共同繩",
        "text": "槽內交繩留兩岸指記。\n費條貼箱外，不進共同封條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問封箱人孟木",
        "lines": [
          "孟木封箱時兩岸都在場。",
          "他沒願以案箱作關車押物。"
        ]
      },
      {
        "id": "guardian.v11.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "槽內的共同繩",
        "lines": [
          "槽內交繩留兩岸指記。",
          "費條貼箱外，不進共同封條。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.m03.deep-material-trace"
      },
      {
        "id": "guardian.v11.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對槽內的共同繩的含意",
        "lines": [
          "放行費是轉送後添的外條。",
          "破原封取費會毀共同核收。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v11.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "費條不屬共同轉送約"
          },
          {
            "id": "assume",
            "label": "貼箱上即證雙方同意"
          }
        ],
        "hint": "分清槽內封與箱外費條。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪封箱人孟木",
        "lines": [
          "放行費是轉送後添的外條。",
          "破原封取費會毀共同核收。"
        ],
        "decisionNode": "guardian.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "孟木護原封過關，接者核繩。",
            "費條另覆核，不付費消案。"
          ],
          "records": [
            "孟木在免費臺備雙岸核號卡。",
            "箱先交真正接案人，不積壓待費。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "跨境車裡的案箱現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v11.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "廢亭匠蔣樑",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.m04.deep-material-trace",
        "title": "假印邊的木結",
        "text": "印邊留木紋，號位被木結佔住。\n亭裡舊封重複同結缺口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "假印邊的木結",
        "lines": [
          "印邊留木紋，號位被木結佔住。",
          "亭裡舊封重複同結缺口。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.m04.deep-material-trace"
      },
      {
        "id": "guardian.v11.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問廢亭匠蔣樑",
        "lines": [
          "蔣樑認印料是木而非庫銅。",
          "他只核手藝，不猜誰持印。"
        ]
      },
      {
        "id": "guardian.v11.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對假印邊的木結的含意",
        "lines": [
          "同假印反覆引信到廢亭。",
          "沒收印仍得核那些舊信去向。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v11.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "假轉印重複引信入廢亭"
          },
          {
            "id": "assume",
            "label": "銅印磨損偶然少編號"
          }
        ],
        "hint": "比木紋與各封同一木結缺口。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪廢亭匠蔣樑",
        "lines": [
          "同假印反覆引信到廢亭。",
          "沒收印仍得核那些舊信去向。"
        ],
        "decisionNode": "guardian.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "蔣樑託舊信，任芷按原法補送。",
            "完整封先記，不許私庫代讀。"
          ],
          "records": [
            "蔣樑核車匣同紋印，合法貨另列。",
            "姜衡不泛稱全車件是假。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "假印轉去的求援現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v11.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "接手人陸應",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.m05.deep-material-trace",
        "title": "未撕的確認翼",
        "text": "確認翼仍連紙側，只蓋傳送章。\n接手欄空，沒有撕回痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問接手人陸應",
        "lines": [
          "陸應只是收袋，當班無接案權。",
          "「他說先放，我沒有答應接手。」"
        ]
      },
      {
        "id": "guardian.v11.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "未撕的確認翼",
        "lines": [
          "確認翼仍連紙側，只蓋傳送章。",
          "接手欄空，沒有撕回痕。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.m05.deep-material-trace"
      },
      {
        "id": "guardian.v11.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對未撕的確認翼的含意",
        "lines": [
          "轉出記錄不是接手完成。",
          "共查應找未回翼，不重開全案。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v11.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "轉出後沒有接手確認"
          },
          {
            "id": "assume",
            "label": "已轉章就等於責任交清"
          }
        ],
        "hint": "核完整回翼和空接手欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪接手人陸應",
        "lines": [
          "轉出記錄不是接手完成。",
          "共查應找未回翼，不重開全案。"
        ],
        "decisionNode": "guardian.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "陸應核權責才撕翼回報。",
            "三地同存應答號，不強壓收物者。"
          ],
          "records": [
            "陸應送未回翼到共查窗。",
            "真正接案者逐一答去向。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "兩界有人接著問現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v11.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "行李主江雙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.s01.deep-material-trace",
        "title": "雙面籤的共同孔",
        "text": "兩字面共穿一皮孔和一次封結。\n江雙只有一套衣物，不是兩包。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "雙面籤的共同孔",
        "lines": [
          "兩字面共穿一皮孔和一次封結。",
          "江雙只有一套衣物，不是兩包。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪行李主江雙",
        "lines": [
          "兩字面共穿一皮孔和一次封結。",
          "江雙只有一套衣物，不是兩包。"
        ],
        "decisionNode": "guardian.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "江雙核退費，雙字籤仍保留。",
            "轉運不撕去其中一種字。"
          ],
          "records": [
            "江雙選雙葉圖記寫在共同孔旁。",
            "任芷不拿圖記推族籍。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "兩種字型的行李籤現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v11.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "改程人秦返",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.s02.deep-material-trace",
        "title": "舊票內的新核條",
        "text": "舊票折角夾新回村條，桌有同日接記。\n秦返改法早已送達，不是臨時未報。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舊票內的新核條",
        "lines": [
          "舊票折角夾新回村條，桌有同日接記。",
          "秦返改法早已送達，不是臨時未報。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪改程人秦返",
        "lines": [
          "舊票折角夾新回村條，桌有同日接記。",
          "秦返改法早已送達，不是臨時未報。"
        ],
        "decisionNode": "guardian.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "秦返核新站次，海岸票標停用。",
            "轉運承認漏核，不怪本人變意。"
          ],
          "records": [
            "秦返選中途下車，行李一同交還。",
            "接應核安全，不寫失聯。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "半途改變的目的地現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v11.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "觸記人桑手",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.s03.deep-material-trace",
        "title": "掌印旁的核收膜",
        "text": "覆膜寫核收，抄員卻拿掌紋猜年齡。\n桑手沒有同意那些公開數字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "掌印旁的核收膜",
        "lines": [
          "覆膜寫核收，抄員卻拿掌紋猜年齡。",
          "桑手沒有同意那些公開數字。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪觸記人桑手",
        "lines": [
          "覆膜寫核收，抄員卻拿掌紋猜年齡。",
          "桑手沒有同意那些公開數字。"
        ],
        "decisionNode": "guardian.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "桑手核遮後門面，舊膜受限存查。",
            "年齡推測撤出公示。"
          ],
          "records": [
            "桑手選兩道觸線作新核記。",
            "舊掌印不作身份榜。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "界門上的刻痕現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v11.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "同行者柏路",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v11.s04.deep-material-trace",
        "title": "共牌的四個折翼",
        "text": "共牌各翼獨立案號，隊長帶走牌身。\n柏路留自己的翼，沒同意代撤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v11.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "共牌的四個折翼",
        "lines": [
          "共牌各翼獨立案號，隊長帶走牌身。",
          "柏路留自己的翼，沒同意代撤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v11.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪同行者柏路",
        "lines": [
          "共牌各翼獨立案號，隊長帶走牌身。",
          "柏路留自己的翼，沒同意代撤。"
        ],
        "decisionNode": "guardian.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "柏路拿個人回條核原案。",
            "共牌只作路線資料。"
          ],
          "records": [
            "柏路自選代收人，隊長不自動有權。",
            "同行程與授權分開寫。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "同行者的求援牌現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v12.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "來客小五",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.m01.deep-material-trace",
        "title": "續頁齒與空訂位",
        "text": "紙邊有續頁齒，簿脊仍空訂位。\n四格只是摺頁大小。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問來客小五",
        "lines": [
          "小五怕多問就被記不守約。",
          "「第五格，可以寫背面嗎？」"
        ]
      },
      {
        "id": "guardian.v12.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "續頁齒與空訂位",
        "lines": [
          "紙邊有續頁齒，簿脊仍空訂位。",
          "四格只是摺頁大小。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.m01.deep-material-trace"
      },
      {
        "id": "guardian.v12.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對續頁齒與空訂位的含意",
        "lines": [
          "版式可續，被誤當受理上限。",
          "接頁也要延續原案時序。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v12.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "四格是可續的印版"
          },
          {
            "id": "assume",
            "label": "四格即限四人受理"
          }
        ],
        "hint": "核紙齒與簿脊未用訂位。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來客小五",
        "lines": [
          "版式可續，被誤當受理上限。",
          "接頁也要延續原案時序。"
        ],
        "decisionNode": "guardian.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "小五核接頁時刻，未因問話延後。",
            "任芷刪掉上限評語。"
          ],
          "records": [
            "小五選口述，逐句核寫法。",
            "空紙也留給自寫者。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "新約第一張空紙現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v12.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "接班人葛應",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.m02.deep-material-trace",
        "title": "鎖櫃內的同意牌",
        "text": "接班紙在櫃內鑰牌上。\n紙角時刻早於任芷離席。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "鎖櫃內的同意牌",
        "lines": [
          "接班紙在櫃內鑰牌上。",
          "紙角時刻早於任芷離席。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.m02.deep-material-trace"
      },
      {
        "id": "guardian.v12.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問接班人葛應",
        "lines": [
          "葛應已答應，卻在街邊無人識。",
          "他不願用任芷之名代答。"
        ]
      },
      {
        "id": "guardian.v12.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對鎖櫃內的同意牌的含意",
        "lines": [
          "接班已有，只是外界找不到。",
          "公佈須同時有地點和權責。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v12.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "核定接班未成可達資訊"
          },
          {
            "id": "assume",
            "label": "離席即還沒人肯值守"
          }
        ],
        "hint": "比紙角接班時與街牌舊名。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪接班人葛應",
        "lines": [
          "接班已有，只是外界找不到。",
          "公佈須同時有地點和權責。"
        ],
        "decisionNode": "guardian.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "葛應用己名接問，任芷交未結頁。",
            "來者不需等原人回來。"
          ],
          "records": [
            "葛應核每點真正在崗人。",
            "壞鈴處另留可達聯絡，不重複接案。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "無人知道的接班人現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v12.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "鑄鐘匠龐銅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.m03.deep-material-trace",
        "title": "鐘腹的百戶釘",
        "text": "鐘腹工具紋逐枚對捐工冊。\n盟產牌只是後套的外繩牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鑄鐘匠龐銅",
        "lines": [
          "龐銅只負責鑄造，沒有準停鍾。",
          "「每枚釘都有人核過捐工。」"
        ]
      },
      {
        "id": "guardian.v12.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "鐘腹的百戶釘",
        "lines": [
          "鐘腹工具紋逐枚對捐工冊。",
          "盟產牌只是後套的外繩牌。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.m03.deep-material-trace"
      },
      {
        "id": "guardian.v12.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對鐘腹的百戶釘的含意",
        "lines": [
          "外牌不能抹鐘的共同來源。",
          "守鍾也須備故障時的報急法。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v12.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "外牌冒稱共同鐘為獨產"
          },
          {
            "id": "assume",
            "label": "掛車牌已證舊盟所有"
          }
        ],
        "hint": "核腹內鑄釘與捐工冊。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鑄鐘匠龐銅",
        "lines": [
          "外牌不能抹鐘的共同來源。",
          "守鍾也須備故障時的報急法。"
        ],
        "decisionNode": "guardian.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "龐銅託鐘架，你接繩試聲。",
            "阿照無須舊盟籍便可敲。"
          ],
          "records": [
            "龐銅做響板，任芷核會回應者。",
            "替代臺不取消鐘的共同來源。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "城鐘不屬舊盟現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v12.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "守門人沈隙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.m04.deep-material-trace",
        "title": "門縫內的待答條",
        "text": "門縫紅印完整，火片寫副本。\n各地原約號仍留，未有撤約記錄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "門縫內的待答條",
        "lines": [
          "門縫紅印完整，火片寫副本。",
          "各地原約號仍留，未有撤約記錄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.m04.deep-material-trace"
      },
      {
        "id": "guardian.v12.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問守門人沈隙",
        "lines": [
          "沈隙聽門內敲，怕開門毀證。",
          "他指側栓，能保原封接人。"
        ]
      },
      {
        "id": "guardian.v12.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對門縫內的待答條的含意",
        "lines": [
          "焚副本沒有結清待答承諾。",
          "出門者須各留自己的原回條。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v12.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "焚副本不能撤共同承諾"
          },
          {
            "id": "assume",
            "label": "一份燒盡就代表所有約失效"
          }
        ],
        "hint": "對副本焦標與待答回條號。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪守門人沈隙",
        "lines": [
          "焚副本沒有結清待答承諾。",
          "出門者須各留自己的原回條。"
        ],
        "decisionNode": "guardian.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "沈隙開側栓接人，不公開請求。",
            "任芷把待答交真接班者。"
          ],
          "records": [
            "沈隙護原約，各地核收副本。",
            "門內另留值者接應，不奪唯一原本。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "最後一扇封門現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v12.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "輪值者謝平",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.m05.deep-material-trace",
        "title": "空柄架與共同案箱",
        "text": "任芷槽已空，未結頁還在共箱。\n各槽刻接班日，案號不隨印走。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問輪值者謝平",
        "lines": [
          "謝平首次接印，怕仍沒人找他。",
          "何婆讓他先辨自己的責任頁。"
        ]
      },
      {
        "id": "guardian.v12.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "空柄架與共同案箱",
        "lines": [
          "任芷槽已空，未結頁還在共箱。",
          "各槽刻接班日，案號不隨印走。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.m05.deep-material-trace"
      },
      {
        "id": "guardian.v12.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對空柄架與共同案箱的含意",
        "lines": [
          "個人交印，案件仍獨立承接。",
          "共管或自治都要可核接手者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v12.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "個人離席未結案仍有人承接"
          },
          {
            "id": "assume",
            "label": "交值印就自動結所有舊案"
          }
        ],
        "hint": "對空槽與共箱未結號。"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪輪值者謝平",
        "lines": [
          "個人交印，案件仍獨立承接。",
          "共管或自治都要可核接手者。"
        ],
        "decisionNode": "guardian.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "謝平接何婆新追問，不借方嵐代答。",
            "第一次回條仍可作續問憑據。"
          ],
          "records": [
            "謝平核各地接案人，跨地漏答仍共同覆核。",
            "任芷休息，其他人各自回答。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "盟約有人回答現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "guardian.v12.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "送飯人何灶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.s01.deep-material-trace",
        "title": "側桌的通道尺",
        "text": "桌旁距擔架線一臂，禁牌卻蓋全門。\n何灶放下籃讓你量，不帶飯擠入。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "側桌的通道尺",
        "lines": [
          "桌旁距擔架線一臂，禁牌卻蓋全門。",
          "何灶放下籃讓你量，不帶飯擠入。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送飯人何灶",
        "lines": [
          "桌旁距擔架線一臂，禁牌卻蓋全門。",
          "何灶放下籃讓你量，不帶飯擠入。"
        ],
        "decisionNode": "guardian.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "何灶在側桌吃飯，鈴響便讓路。",
            "何婆不被寫為擅闖值房。"
          ],
          "records": [
            "何灶移桌亭廊，先核風雨。",
            "陪行有座，不擋回話窗。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "鍾亭裡的一頓飯現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v12.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "換牌匠盧舊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.s02.deep-material-trace",
        "title": "舊牌的零額度槽",
        "text": "牌只有核案槽，從未刻領物額度。\n盧舊發現剪毀表沿用了糧牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舊牌的零額度槽",
        "lines": [
          "牌只有核案槽，從未刻領物額度。",
          "盧舊發現剪毀表沿用了糧牌。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪換牌匠盧舊",
        "lines": [
          "牌只有核案槽，從未刻領物額度。",
          "盧舊發現剪毀表沿用了糧牌。"
        ],
        "decisionNode": "guardian.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "盧舊銷現用號後還舊牌。",
            "阿照自留紀念，不重複領物。"
          ],
          "records": [
            "盧舊讓阿照選留、回收或私存。",
            "處理法不影響新求援號。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "不再需要的舊牌現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v12.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "替班人魏歇",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.s03.deep-material-trace",
        "title": "休假紙背的雙籤",
        "text": "紙背有接班同意和未結頁數。\n魏歇沒有漏交，正面卻寫棄守。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "休假紙背的雙籤",
        "lines": [
          "紙背有接班同意和未結頁數。",
          "魏歇沒有漏交，正面卻寫棄守。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪替班人魏歇",
        "lines": [
          "紙背有接班同意和未結頁數。",
          "魏歇沒有漏交，正面卻寫棄守。"
        ],
        "decisionNode": "guardian.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "魏歇拿回改評，可休假不反覆道歉。",
            "未結頁仍由接班人回答。"
          ],
          "records": [
            "魏歇核公開查號只列當班點。",
            "何婆續問，不需知休假私因。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "輪值簿上的休假現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "guardian.v12.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "孩童小坐",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v12.s04.deep-material-trace",
        "title": "凳面下的人人字",
        "text": "署名木牌遮住人人可坐刻字。\n小坐怕佔了護法位置，一直站著。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v12.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "凳面下的人人字",
        "lines": [
          "署名木牌遮住人人可坐刻字。",
          "小坐怕佔了護法位置，一直站著。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v12.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪孩童小坐",
        "lines": [
          "署名木牌遮住人人可坐刻字。",
          "小坐怕佔了護法位置，一直站著。"
        ],
        "decisionNode": "guardian.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "小坐坐試高度，捐名移側面。",
            "人人可坐寫在眼前。"
          ],
          "records": [
            "小坐與老人各選說明，名字不分座。",
            "何婆另加不識字也懂的坐人圖。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "留給後來者的長凳現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "berserker.v02.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "印盒匠田燼",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.m01.deep-material-trace",
        "title": "石牌凹槽的焦砂",
        "text": "背槽的三格自由驗記封在舊清漆下，兩側尚完整。\n暗印燒痕切穿中間一格和清漆，裂起的舊漆片被焦砂壓在黑邊下。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問印盒匠田燼",
        "lines": [
          "田燼說自由離工字刻好時，他在背槽畫過三格驗記，再一起封上清漆。",
          "「我沒替新牌燒暗印；這次只認那層舊漆和我的驗記。」"
        ]
      },
      {
        "id": "berserker.v02.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "石牌凹槽的焦砂",
        "lines": [
          "背槽的三格自由驗記封在舊清漆下，兩側尚完整。",
          "暗印燒痕切穿中間一格和清漆，裂起的舊漆片被焦砂壓在黑邊下。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.m01.deep-material-trace"
      },
      {
        "id": "berserker.v02.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對石牌凹槽的焦砂的含意",
        "lines": [
          "暗印燒痕切穿已封漆的自由驗記，表示暗印晚於自由牌驗收。",
          "這個順序不能證明誰燒印，也不能把工人取牌當暗印同意。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v02.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "暗印在自由牌完成後加上"
          },
          {
            "id": "assume",
            "label": "暗印本就屬原自由約"
          }
        ],
        "hint": "先看三格驗記在哪一層，再看切穿它的燒痕與壓住舊漆的焦砂。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪印盒匠田燼",
        "lines": [
          "暗印燒痕切穿已封漆的自由驗記，表示暗印晚於自由牌驗收。",
          "這個順序不能證明誰燒印，也不能把工人取牌當暗印同意。"
        ],
        "decisionNode": "berserker.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "田燼讓工人各核背槽，不公開役號。",
            "槐生留未沾暗印的樣牌。"
          ],
          "records": [
            "田燼封匣前逐個記缺齒。",
            "夏木另核何人借過，不只收盒。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "石牌背面的暗印現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v02.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "鋪匠魏包",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.m02.deep-material-trace",
        "title": "箱鎖上的床繩",
        "text": "床繩被穿進箱鎖，新結沒有箱主記。\n原借床牌可單手解。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "箱鎖上的床繩",
        "lines": [
          "床繩被穿進箱鎖，新結沒有箱主記。",
          "原借床牌可單手解。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.m02.deep-material-trace"
      },
      {
        "id": "berserker.v02.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鋪匠魏包",
        "lines": [
          "魏包替人鋪床，不管離工。",
          "他認得箱上那根借床繩。"
        ]
      },
      {
        "id": "berserker.v02.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對箱鎖上的床繩的含意",
        "lines": [
          "借床聯絡被改造成押物鎖。",
          "取箱不等於答應延長工期。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v02.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "箱鎖另用了可退出的床繩"
          },
          {
            "id": "assume",
            "label": "借床即等於同意押箱"
          }
        ],
        "hint": "比新鎖結與原可解床牌。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鋪匠魏包",
        "lines": [
          "借床聯絡被改造成押物鎖。",
          "取箱不等於答應延長工期。"
        ],
        "decisionNode": "berserker.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "魏包先取原物清單讓本人核箱。",
            "夏木不拿領箱簽收當復工。"
          ],
          "records": [
            "魏包拆掉押物繩，仍留床聯絡。",
            "返還物與退住分開辦。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "扣在井口的行李現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v02.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "裝車人邱板",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.m03.deep-material-trace",
        "title": "座板內的鞋泥",
        "text": "座板夾步行鞋泥，底下是剛鋪的坐墊。\n器械固定槽沒有使用痕。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裝車人邱板",
        "lines": [
          "邱板被叫只點器械件數。",
          "「簾內有鞋，我沒敢揭。」"
        ]
      },
      {
        "id": "berserker.v02.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "座板內的鞋泥",
        "lines": [
          "座板夾步行鞋泥，底下是剛鋪的坐墊。",
          "器械固定槽沒有使用痕。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.m03.deep-material-trace"
      },
      {
        "id": "berserker.v02.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對座板內的鞋泥的含意",
        "lines": [
          "車被配置載人，不是誤把器械聽成人聲。",
          "救出後還須核各人去處。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v02.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "車內實際佈置為載人"
          },
          {
            "id": "assume",
            "label": "敲板只是器械震動"
          }
        ],
        "hint": "核新坐墊與未用固定槽。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裝車人邱板",
        "lines": [
          "車被配置載人，不是誤把器械聽成人聲。",
          "救出後還須核各人去處。"
        ],
        "decisionNode": "berserker.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "邱板開簾請乘客各自報名。",
            "沒有把救出人數當全員返舍。"
          ],
          "records": [
            "邱板守岔路，留行李與人同走。",
            "槐生先核車況再借返程車。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "礦車裡的工人現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v02.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "照護者石棉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.m04.deep-material-trace",
        "title": "繃帶芯的舊血層",
        "text": "布芯舊血乾硬，外層新血未凝。\n休養日欄沒有任何停工記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "繃帶芯的舊血層",
        "lines": [
          "布芯舊血乾硬，外層新血未凝。",
          "休養日欄沒有任何停工記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.m04.deep-material-trace"
      },
      {
        "id": "berserker.v02.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問照護者石棉",
        "lines": [
          "石棉換過兩次布。",
          "他知道傷者沒休息，不懂族體推論。"
        ]
      },
      {
        "id": "berserker.v02.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對繃帶芯的舊血層的含意",
        "lines": [
          "新傷疊在未休的舊傷上。",
          "血族身分不能代替實際恢復記錄。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v02.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "傷口在未休養下繼續出血"
          },
          {
            "id": "assume",
            "label": "族人自癒所以血只是汙布"
          }
        ],
        "hint": "看乾芯與溼外層，並核停工日欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪照護者石棉",
        "lines": [
          "新傷疊在未休的舊傷上。",
          "血族身分不能代替實際恢復記錄。"
        ],
        "decisionNode": "berserker.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "石棉護傷者出井，醫者核後續照護。",
            "原工資不改寫逃工扣款。"
          ],
          "records": [
            "石棉託休養原本離爐，焦邊另記。",
            "井泉另給可用副本，不讓人帶焦紙求醫。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "不準停工的傷手現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v02.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "算薪人白珠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.m05.deep-material-trace",
        "title": "算盤匣的雙份尾數",
        "text": "算籤尾數已對工時，添字墨在結算印上。\n未來班數欄仍空。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問算薪人白珠",
        "lines": [
          "白珠已算完舊班薪。",
          "「後來才叫我加回來才領。」"
        ]
      },
      {
        "id": "berserker.v02.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "算盤匣的雙份尾數",
        "lines": [
          "算籤尾數已對工時，添字墨在結算印上。",
          "未來班數欄仍空。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.m05.deep-material-trace"
      },
      {
        "id": "berserker.v02.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對算盤匣的雙份尾數的含意",
        "lines": [
          "薪額早已獨立結清。",
          "回來才領是結算後新增條件。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v02.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "已做工資不依未來班次"
          },
          {
            "id": "assume",
            "label": "空未來欄使舊薪不能領"
          }
        ],
        "hint": "對結算印與後加條件墨。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪算薪人白珠",
        "lines": [
          "薪額早已獨立結清。",
          "回來才領是結算後新增條件。"
        ],
        "decisionNode": "berserker.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "白珠交逐人薪單，少項另核。",
            "夏木不代填新入坑日。"
          ],
          "records": [
            "白珠備離場清單隻核物和舊薪。",
            "本人不填新去處也能結清。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "礦工可以不回來現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v02.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "廚工何碗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.s01.deep-material-trace",
        "title": "碗底磨平的役字",
        "text": "役字已磨淺，飯票工日仍可讀。\n何碗說領餐只需核票，不靠碗號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "碗底磨平的役字",
        "lines": [
          "役字已磨淺，飯票工日仍可讀。",
          "何碗說領餐只需核票，不靠碗號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪廚工何碗",
        "lines": [
          "役字已磨淺，飯票工日仍可讀。",
          "何碗說領餐只需核票，不靠碗號。"
        ],
        "decisionNode": "berserker.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "何碗換公碗，無號者也能盛飯。",
            "舊役碗不再排優先席。"
          ],
          "records": [
            "何碗把舊碗還願留者，磨號由本人選。",
            "紀念碗不重啟役籍。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "不用刻號的飯碗現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v02.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "車匠柏軸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.s02.deep-material-trace",
        "title": "兩趟借車的軸記",
        "text": "車軸記甲乙兩趟，借條沒有統一兵舍終點。\n柏軸原願分趟，只沒收到個人單。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "兩趟借車的軸記",
        "lines": [
          "車軸記甲乙兩趟，借條沒有統一兵舍終點。",
          "柏軸原願分趟，只沒收到個人單。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪車匠柏軸",
        "lines": [
          "車軸記甲乙兩趟，借條沒有統一兵舍終點。",
          "柏軸原願分趟，只沒收到個人單。"
        ],
        "decisionNode": "berserker.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "柏軸按各人終點分趟，行李不漏交。",
            "夏木讓等下一趟者可換法。"
          ],
          "records": [
            "柏軸核自借者會否用車，先示範煞扣。",
            "借車不是派他們回營。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "回家的那輛小車現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v02.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "盔匠丁殼",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.s03.deep-material-trace",
        "title": "盔架上的返物槽",
        "text": "架槽刻歸還，內側沒祭器標。\n丁殼認借物記，不把盔當祖誓。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "盔架上的返物槽",
        "lines": [
          "架槽刻歸還，內側沒祭器標。",
          "丁殼認借物記，不把盔當祖誓。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪盔匠丁殼",
        "lines": [
          "架槽刻歸還，內側沒祭器標。",
          "丁殼認借物記，不把盔當祖誓。"
        ],
        "decisionNode": "berserker.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "丁殼按單收盔，不留下怯戰評語。",
            "本人空手出庫也不需解釋。"
          ],
          "records": [
            "丁殼把意願紙分袋留本人核。",
            "不願寫過去者只記返物。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "不願帶走的頭盔現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v02.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "縫袋人魯針",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v02.s04.deep-material-trace",
        "title": "錢袋內的雙針結",
        "text": "袋內雙針是本人訂做，金額與存條同。\n魯針願辨工，不公開袋主睡位。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v02.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "錢袋內的雙針結",
        "lines": [
          "袋內雙針是本人訂做，金額與存條同。",
          "魯針願辨工，不公開袋主睡位。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v02.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪縫袋人魯針",
        "lines": [
          "袋內雙針是本人訂做，金額與存條同。",
          "魯針願辨工，不公開袋主睡位。"
        ],
        "decisionNode": "berserker.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "魯針託袋按私記返還，存條核收。",
            "公庫不拿未領款直接充賬。"
          ],
          "records": [
            "魯針讓袋主自己拆內結驗錢。",
            "夏木只記核領，不抄私款用途。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "石縫裡的工錢現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v03.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "採花人丁蕊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.m01.deep-material-trace",
        "title": "花汁瓶的二層籤",
        "text": "終身籤貼在原可退紙之上。\n膠邊壓住退出二字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問採花人丁蕊",
        "lines": [
          "丁蕊只送花，不知誰參與試藥。",
          "她留下未貼役號的同批瓶。"
        ]
      },
      {
        "id": "berserker.v03.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "花汁瓶的二層籤",
        "lines": [
          "終身籤貼在原可退紙之上。",
          "膠邊壓住退出二字。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.m01.deep-material-trace"
      },
      {
        "id": "berserker.v03.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對花汁瓶的二層籤的含意",
        "lines": [
          "瓶標掩住原退出說明。",
          "拿瓶不等於新的終身承諾。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v03.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "終身標是後加覆籤"
          },
          {
            "id": "assume",
            "label": "瓶主領藥即同意終身試驗"
          }
        ],
        "hint": "看膠邊遮字與未貼樣瓶。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪採花人丁蕊",
        "lines": [
          "瓶標掩住原退出說明。",
          "拿瓶不等於新的終身承諾。"
        ],
        "decisionNode": "berserker.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "丁蕊給當事人看原紙，自選是否續試。",
            "井泉不替人勾願意。"
          ],
          "records": [
            "丁蕊停止送未授權瓶，花料另退。",
            "蘭渡照護仍由醫者接手。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "花汁中的編號現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v03.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "晨診人莫眠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.m02.deep-material-trace",
        "title": "燈芯旁的三夜刻",
        "text": "芯盒連三夜用盡，日記時刻對應。\n耐力欄無量尺值，只有抄字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "燈芯旁的三夜刻",
        "lines": [
          "芯盒連三夜用盡，日記時刻對應。",
          "耐力欄無量尺值，只有抄字。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.m02.deep-material-trace"
      },
      {
        "id": "berserker.v03.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問晨診人莫眠",
        "lines": [
          "莫眠每日換燈芯。",
          "她見蘭渡醒著，沒測過耐力。"
        ]
      },
      {
        "id": "berserker.v03.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對燈芯旁的三夜刻的含意",
        "lines": [
          "不眠有獨立生活痕跡。",
          "這些痕跡仍不能換算力量增長。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v03.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "三夜不眠不等於耐力數值"
          },
          {
            "id": "assume",
            "label": "醒得久自然證明增益"
          }
        ],
        "hint": "對芯盒時刻，查耐力欄有沒有量測值。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪晨診人莫眠",
        "lines": [
          "不眠有獨立生活痕跡。",
          "這些痕跡仍不能換算力量增長。"
        ],
        "decisionNode": "berserker.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "莫眠核匿名差異只留時間，不留病人睡位。",
            "蘭渡決定哪些日記可看。"
          ],
          "records": [
            "莫眠把芯盒給本人辨，病錄按其核定改。",
            "井泉不把更正當停藥條件。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "寫成增益的失眠現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v03.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "守藥人許門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.m03.deep-material-trace",
        "title": "門閂的外推鐵痕",
        "text": "門閂磨痕在外側，內側沒有可握柄。\n藥櫃鎖與門鎖不是同一物號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問守藥人許門",
        "lines": [
          "許門只領鎖藥鑰匙。",
          "「人喊出來，我才發現門也鎖了。」"
        ]
      },
      {
        "id": "berserker.v03.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "門閂的外推鐵痕",
        "lines": [
          "門閂磨痕在外側，內側沒有可握柄。",
          "藥櫃鎖與門鎖不是同一物號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.m03.deep-material-trace"
      },
      {
        "id": "berserker.v03.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對門閂的外推鐵痕的含意",
        "lines": [
          "鎖藥授權被擴大到鎖人。",
          "開門後應讓退出者自行選照護處。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v03.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "門鎖不在危藥鎖庫物號內"
          },
          {
            "id": "assume",
            "label": "鎖藥等於有權鎖所有人"
          }
        ],
        "hint": "比門閂方向與兩把鎖的物號。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪守藥人許門",
        "lines": [
          "鎖藥授權被擴大到鎖人。",
          "開門後應讓退出者自行選照護處。"
        ],
        "decisionNode": "berserker.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "許門開門後把鑰匙留公開值處。",
            "退出回條不再扣在藥櫃。"
          ],
          "records": [
            "許門讓照護者進門核需求。",
            "蘭渡可出門，照護不是再一層拘留。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "被鎖住的停藥室現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v03.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "配藥匠錢秤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.m04.deep-material-trace",
        "title": "灰中的秤盤邊",
        "text": "灰中原頁留秤盤壓痕，新頁用較大盤。\n催戰草袋印在新盤刻圈。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "灰中的秤盤邊",
        "lines": [
          "灰中原頁留秤盤壓痕，新頁用較大盤。",
          "催戰草袋印在新盤刻圈。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.m04.deep-material-trace"
      },
      {
        "id": "berserker.v03.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問配藥匠錢秤",
        "lines": [
          "錢秤記原方少一味。",
          "他只秤料，沒見變更同意。"
        ]
      },
      {
        "id": "berserker.v03.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對灰中的秤盤邊的含意",
        "lines": [
          "加草伴隨劑量器具改變。",
          "需核變更實際用量，不能只儲存名稱差異。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v03.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "變方同時改了稱量範圍"
          },
          {
            "id": "assume",
            "label": "只是換紙未改任何配藥"
          }
        ],
        "hint": "對原新盤圈與草袋盤印。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪配藥匠錢秤",
        "lines": [
          "加草伴隨劑量器具改變。",
          "需核變更實際用量，不能只儲存名稱差異。"
        ],
        "decisionNode": "berserker.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "錢秤分別封兩盤，不用新盤重演舊量。",
            "蘭渡核自己的變更頁。"
          ],
          "records": [
            "錢秤截草袋按封號登記，普通藥料另放行。",
            "井泉接照護不再配催戰草。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "灰燼中的配方頁現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v03.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "轉診人趙橋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.m05.deep-material-trace",
        "title": "免費照護的摺翼",
        "text": "原約摺翼寫後續照護，副本裁掉該翼。\n兩頁簽印屬於同一日期。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問轉診人趙橋",
        "lines": [
          "趙橋收的是續試收費副本。",
          "他沒看退出原約，不敢承諾外院接收。"
        ]
      },
      {
        "id": "berserker.v03.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "免費照護的摺翼",
        "lines": [
          "原約摺翼寫後續照護，副本裁掉該翼。",
          "兩頁簽印屬於同一日期。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.m05.deep-material-trace"
      },
      {
        "id": "berserker.v03.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對免費照護的摺翼的含意",
        "lines": [
          "收費副本不完整，不能撤舊照護承諾。",
          "外轉仍須核接收醫者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v03.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "副本裁掉原免費後續照護"
          },
          {
            "id": "assume",
            "label": "退出即自動棄全部照護"
          }
        ],
        "hint": "對摺翼與裁邊簽印連續處。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪轉診人趙橋",
        "lines": [
          "收費副本不完整，不能撤舊照護承諾。",
          "外轉仍須核接收醫者。"
        ],
        "decisionNode": "berserker.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "趙橋按原約補照護轉單。",
            "蘭渡不需重籤參與試驗。"
          ],
          "records": [
            "趙橋先問外醫願接再給本人選。",
            "轉診不附復試條件。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "古林試藥不再綁人現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v03.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "畫袋人餘花",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.s01.deep-material-trace",
        "title": "花紋下的私索引",
        "text": "袋底內刻號仍清楚，野花只遮外籤。\n餘花讓你核內號，不公開給路人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "花紋下的私索引",
        "lines": [
          "袋底內刻號仍清楚，野花只遮外籤。",
          "餘花讓你核內號，不公開給路人。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪畫袋人餘花",
        "lines": [
          "袋底內刻號仍清楚，野花只遮外籤。",
          "餘花讓你核內號，不公開給路人。"
        ],
        "decisionNode": "berserker.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "餘花替蘭渡補花紋，藥物核對仍由醫者做。",
            "圖案沒有寫成拒追查。"
          ],
          "records": [
            "餘花給本人選新字，舊索引私存。",
            "街面袋不印試藥身分。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "藥袋上的野花現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v03.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "送藥人柯晨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.s02.deep-material-trace",
        "title": "晨鐘表的送藥釘",
        "text": "固定時刻只寫在配送釘板，醫囑無此欄。\n柯晨承認為省路叫人晨起。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "晨鐘表的送藥釘",
        "lines": [
          "固定時刻只寫在配送釘板，醫囑無此欄。",
          "柯晨承認為省路叫人晨起。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送藥人柯晨",
        "lines": [
          "固定時刻只寫在配送釘板，醫囑無此欄。",
          "柯晨承認為省路叫人晨起。"
        ],
        "decisionNode": "berserker.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "柯晨按本人約時送，未醒便留聯絡回法。",
            "井泉核醫囑，不讓配送替它作主。"
          ],
          "records": [
            "柯晨備可自領封袋，醫者核保管規則。",
            "蘭渡不用為睡晚編理由。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "想睡到自然醒現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v03.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "園主宋種",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.s03.deep-material-trace",
        "title": "菜租紙的普通肥格",
        "text": "肥格寫堆肥，戰草字是後貼的教習籤。\n宋種的菜種沒要求採戰草。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "菜租紙的普通肥格",
        "lines": [
          "肥格寫堆肥，戰草字是後貼的教習籤。",
          "宋種的菜種沒要求採戰草。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪園主宋種",
        "lines": [
          "肥格寫堆肥，戰草字是後貼的教習籤。",
          "宋種的菜種沒要求採戰草。"
        ],
        "decisionNode": "berserker.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "宋種讓蘭渡依普通菜約下種。",
            "租地不帶族群訓練任務。"
          ],
          "records": [
            "宋種借細鋤，不用戰刀替代。",
            "試種失敗也只按園務處理。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "沒有採集刀的人現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v03.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "病錄員姚頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v03.s04.deep-material-trace",
        "title": "病歷封口的本人記",
        "text": "封內記號對應本人同意，外址卻是舊役屋。\n姚頁不知族老是否真獲代收權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v03.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "病歷封口的本人記",
        "lines": [
          "封內記號對應本人同意，外址卻是舊役屋。",
          "姚頁不知族老是否真獲代收權。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v03.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪病錄員姚頁",
        "lines": [
          "封內記號對應本人同意，外址卻是舊役屋。",
          "姚頁不知族老是否真獲代收權。"
        ],
        "decisionNode": "berserker.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "姚頁寄本人核定路線，舊址標停用。",
            "原病歷不只交族老副本。"
          ],
          "records": [
            "姚頁核新的代收範圍，只寫領信許可權。",
            "代收者不能替本人答應續試。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "回給自己的病歷現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v04.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "渡令人柴潮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.m01.deep-material-trace",
        "title": "舟令背面的役版齒",
        "text": "紙背齒痕匹配舊呼叫版。\n自願兩字另壓在空簽名格。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問渡令人柴潮",
        "lines": [
          "柴潮印過令，未收個人籤。",
          "他說紙版是舊役倉送來的。"
        ]
      },
      {
        "id": "berserker.v04.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舟令背面的役版齒",
        "lines": [
          "紙背齒痕匹配舊呼叫版。",
          "自願兩字另壓在空簽名格。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.m01.deep-material-trace"
      },
      {
        "id": "berserker.v04.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舟令背面的役版齒的含意",
        "lines": [
          "舊版被重印成自願，不代表新授權。",
          "撤令與確認要各人獨立答。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v04.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舟令沒有個人同意支援"
          },
          {
            "id": "assume",
            "label": "寫自願就證明人人答應"
          }
        ],
        "hint": "比舊版齒與空簽名格。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪渡令人柴潮",
        "lines": [
          "舊版被重印成自願，不代表新授權。",
          "撤令與確認要各人獨立答。"
        ],
        "decisionNode": "berserker.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "柴潮給各人空白答紙，不讓族老代填。",
            "同意者也能日後改意。"
          ],
          "records": [
            "柴潮收回無簽名令，留核過份數。",
            "普通回岸票仍可用。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "魂渡的新呼叫令現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v04.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "牌匠賀銅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.m02.deep-material-trace",
        "title": "庫牌的磨去返期",
        "text": "返期槽被磨平，新址紙粘槽上。\n舊拓仍看出原期限。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "庫牌的磨去返期",
        "lines": [
          "返期槽被磨平，新址紙粘槽上。",
          "舊拓仍看出原期限。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.m02.deep-material-trace"
      },
      {
        "id": "berserker.v04.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問牌匠賀銅",
        "lines": [
          "賀銅記借牌有返期。",
          "他沒替渡監刻居所欄。"
        ]
      },
      {
        "id": "berserker.v04.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對庫牌的磨去返期的含意",
        "lines": [
          "補址要求替代了原返物期限。",
          "還牌不能改成新登記居所。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v04.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "居所欄是扣牌後添的條件"
          },
          {
            "id": "assume",
            "label": "借牌原來就得報地址"
          }
        ],
        "hint": "對原拓返期與新址粘邊。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪牌匠賀銅",
        "lines": [
          "補址要求替代了原返物期限。",
          "還牌不能改成新登記居所。"
        ],
        "decisionNode": "berserker.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "賀銅核牌返本人，不抄居所。",
            "渡監留逾期扣牌說明。"
          ],
          "records": [
            "賀銅給銷號副本讓本人選。",
            "紀念原牌不再啟用役召。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "岸邊沒還的名牌現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v04.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "舵工曹波",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.m03.deep-material-trace",
        "title": "舵繩的軍港紅扣",
        "text": "原舵繩留民岸藍印，紅扣壓住它。\n軍港欄未在客票蓋收。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問舵工曹波",
        "lines": [
          "曹波只接客船航線。",
          "他認得紅扣在中途才加。"
        ]
      },
      {
        "id": "berserker.v04.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舵繩的軍港紅扣",
        "lines": [
          "原舵繩留民岸藍印，紅扣壓住它。",
          "軍港欄未在客票蓋收。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.m03.deep-material-trace"
      },
      {
        "id": "berserker.v04.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舵繩的軍港紅扣的含意",
        "lines": [
          "客舟被中途改向。",
          "奪回舵還需核當潮安全航線。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v04.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "紅扣改動了已核客船方向"
          },
          {
            "id": "assume",
            "label": "民岸票本就含軍港停靠"
          }
        ],
        "hint": "比繩上扣壓順序與空軍港收欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪舵工曹波",
        "lines": [
          "客舟被中途改向。",
          "奪回舵還需核當潮安全航線。"
        ],
        "decisionNode": "berserker.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "曹波核潮後轉回民岸，乘客逐人核下船處。",
            "不把全舟送回一個營。"
          ],
          "records": [
            "曹波守可下船岸，行李跟人點交。",
            "離岸之後不列逃役。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "被改道的客舟現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v04.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "洗牌人餘色",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.m04.deep-material-trace",
        "title": "亡色下的醫箱籤",
        "text": "亡色下面藏個人醫箱籤角。\n籤號與活人醫單連號，不是亡者冊號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "亡色下的醫箱籤",
        "lines": [
          "亡色下面藏個人醫箱籤角。",
          "籤號與活人醫單連號，不是亡者冊號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.m04.deep-material-trace"
      },
      {
        "id": "berserker.v04.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問洗牌人餘色",
        "lines": [
          "餘色接活人牌時被催塗亡色。",
          "「沒問過牌主，只讓按表號。」"
        ]
      },
      {
        "id": "berserker.v04.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對亡色下的醫箱籤的含意",
        "lines": [
          "錯誤分類源於拿醫索引當魂索引。",
          "應核資料轉換環節，不只颳去顏色。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v04.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "活人醫索引被誤當魂索引"
          },
          {
            "id": "assume",
            "label": "亡色本身證明牌主已死"
          }
        ],
        "hint": "揭色邊核醫箱籤號，不把顏色當事實。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪洗牌人餘色",
        "lines": [
          "錯誤分類源於拿醫索引當魂索引。",
          "應核資料轉換環節，不只颳去顏色。"
        ],
        "decisionNode": "berserker.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "餘色除亡色後讓牌主自己認。",
            "井泉核原醫單，未公開病況。"
          ],
          "records": [
            "餘色保留兩類號樣，轉換差錯具名記。",
            "牌主不再被迫證明每次仍活著。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "魂牌後的活人現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v04.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "票房人鄧翼",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.m05.deep-material-trace",
        "title": "自選票的舊整隊孔",
        "text": "自選票雖有空欄，連孔杆仍導向回營。\n個人回覆紙沒有同意此終點。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問票房人鄧翼",
        "lines": [
          "鄧翼的票板還套舊整隊孔。",
          "「每張都一起落回營那欄。」"
        ]
      },
      {
        "id": "berserker.v04.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "自選票的舊整隊孔",
        "lines": [
          "自選票雖有空欄，連孔杆仍導向回營。",
          "個人回覆紙沒有同意此終點。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.m05.deep-material-trace"
      },
      {
        "id": "berserker.v04.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對自選票的舊整隊孔的含意",
        "lines": [
          "工具沿用舊整隊分發法。",
          "改版也須核實際出票去處。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v04.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "連孔杆把個人票導向舊營"
          },
          {
            "id": "assume",
            "label": "大家都留空所以自願回營"
          }
        ],
        "hint": "核孔杆方向與個人回覆。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪票房人鄧翼",
        "lines": [
          "工具沿用舊整隊分發法。",
          "改版也須核實際出票去處。"
        ],
        "decisionNode": "berserker.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "鄧翼拆聯杆，逐張核本人終點。",
            "聞樺不幫猶豫者代勾。"
          ],
          "records": [
            "鄧翼停發整呼表，舊已發票各核。",
            "退出者不用報新住處才取消。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "魂渡去留由人選現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v04.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "便衣客葉布",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.s01.deep-material-trace",
        "title": "客票上的普通艙記",
        "text": "便衣票的艙記與帶盔票相同。\n葉布付過款，衣著沒改變票號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "客票上的普通艙記",
        "lines": [
          "便衣票的艙記與帶盔票相同。",
          "葉布付過款，衣著沒改變票號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪便衣客葉布",
        "lines": [
          "便衣票的艙記與帶盔票相同。",
          "葉布付過款，衣著沒改變票號。"
        ],
        "decisionNode": "berserker.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "葉布按票上舟，不借役盔證明族籍。",
            "船工改查船次與安全欄。"
          ],
          "records": [
            "葉布核新驗票法，普通衣著不附疑標。",
            "役牌不成必備旅行物。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "渡舟上沒有盔甲的人現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v04.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "短住人裴枕",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.s02.deep-material-trace",
        "title": "床牌的空祭槽",
        "text": "床牌只有寢位與借期，沒有祭牌位置。\n裴枕沒有答應掛祖牌才能住。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "床牌的空祭槽",
        "lines": [
          "床牌只有寢位與借期，沒有祭牌位置。",
          "裴枕沒有答應掛祖牌才能住。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪短住人裴枕",
        "lines": [
          "床牌只有寢位與借期，沒有祭牌位置。",
          "裴枕沒有答應掛祖牌才能住。"
        ],
        "decisionNode": "berserker.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "裴枕不掛牌，送禮者另取回。",
            "床位不因拒禮收走。"
          ],
          "records": [
            "裴枕選把牌託家屬存，不授再掛權。",
            "庫簿僅記物，不評孝順。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "不想紀唸的石牌現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v04.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "旅人小河",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.s03.deep-material-trace",
        "title": "票簿中的觸紋樣",
        "text": "票約附觸紋樣，小名欄旁無姓氏必填記。\n小河照樣核過，不是故意漏填。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "票簿中的觸紋樣",
        "lines": [
          "票約附觸紋樣，小名欄旁無姓氏必填記。",
          "小河照樣核過，不是故意漏填。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪旅人小河",
        "lines": [
          "票約附觸紋樣，小名欄旁無姓氏必填記。",
          "小河照樣核過，不是故意漏填。"
        ],
        "decisionNode": "berserker.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "小河自選水波紋，售票按紋核班。",
            "沒人替他造血族姓。"
          ],
          "records": [
            "小河保留核定小名，私存對照不公告。",
            "換票不追問祖源。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "回岸票的空白姓現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v04.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "魚販柴鱗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v04.s04.deep-material-trace",
        "title": "攤票的清潔刻",
        "text": "攤票只刻清潔與水槽項，護衛欄為空。\n柴鱗備齊魚籃，沒接過護衛工約。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v04.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "攤票的清潔刻",
        "lines": [
          "攤票只刻清潔與水槽項，護衛欄為空。",
          "柴鱗備齊魚籃，沒接過護衛工約。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v04.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪魚販柴鱗",
        "lines": [
          "攤票只刻清潔與水槽項，護衛欄為空。",
          "柴鱗備齊魚籃，沒接過護衛工約。"
        ],
        "decisionNode": "berserker.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "柴鱗領普通攤許可，舊職業令另核。",
            "族籍不決定魚能否出售。"
          ],
          "records": [
            "柴鱗自選午後開攤，接應人核衛生。",
            "不把時段排成軍務輪值。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "燒魚的午後現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v05.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "斧匠呂刃",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.m01.deep-material-trace",
        "title": "斧契的單物封號",
        "text": "契號只刻在斧封，名牌號另手填。\n操用者欄原有不含字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問斧匠呂刃",
        "lines": [
          "呂刃只見槐生賣斧。",
          "他願核刃，不知兵器價目誰填。"
        ]
      },
      {
        "id": "berserker.v05.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "斧契的單物封號",
        "lines": [
          "契號只刻在斧封，名牌號另手填。",
          "操用者欄原有不含字。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.m01.deep-material-trace"
      },
      {
        "id": "berserker.v05.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對斧契的單物封號的含意",
        "lines": [
          "人名是從器具轉填進價目。",
          "拆約要把兩種號分別核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v05.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "單物契被擴成可調動人"
          },
          {
            "id": "assume",
            "label": "賣斧就同意賣操用者"
          }
        ],
        "hint": "對封號與後填名牌號。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪斧匠呂刃",
        "lines": [
          "人名是從器具轉填進價目。",
          "拆約要把兩種號分別核。"
        ],
        "decisionNode": "berserker.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "呂刃給雙方核只售何物。",
            "槐生沒有義務隨斧到崗。"
          ],
          "records": [
            "呂刃通知列名者核自己條目。",
            "其餘條目不擅自代同意。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "把人列進兵器單現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v05.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "契紙匠唐白",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.m02.deep-material-trace",
        "title": "空契中的透印字",
        "text": "背面透出印後補寫試痕。\n任務格的墨壓在指印上。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "空契中的透印字",
        "lines": [
          "背面透出印後補寫試痕。",
          "任務格的墨壓在指印上。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.m02.deep-material-trace"
      },
      {
        "id": "berserker.v05.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問契紙匠唐白",
        "lines": [
          "唐白裁契時欄還空著。",
          "她怕本人一按印便無法再說空。"
        ]
      },
      {
        "id": "berserker.v05.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對空契中的透印字的含意",
        "lines": [
          "空格可以按印後補任務。",
          "沒講清的任務不能視作已同意。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v05.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "任務在按印後仍可能變更"
          },
          {
            "id": "assume",
            "label": "按印等於同意任何後填內容"
          }
        ],
        "hint": "核任務墨與指印層次。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪契紙匠唐白",
        "lines": [
          "空格可以按印後補任務。",
          "沒講清的任務不能視作已同意。"
        ],
        "decisionNode": "berserker.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "唐白收回空契作廢，留已按份數。",
            "展示邀請不自動變工約。"
          ],
          "records": [
            "唐白先讓雙方填寫任務，再給本人讀。",
            "不理解者可以不籤。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "試演前的空契現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v05.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "輪修人錢鎖",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.m03.deep-material-trace",
        "title": "返車輪上的新銅環",
        "text": "銅環壓住即日返程封籤。\n鎖車紙的籤位只有買主章。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問輪修人錢鎖",
        "lines": [
          "錢鎖修好車，未領延車工單。",
          "他看見買主另套新環。"
        ]
      },
      {
        "id": "berserker.v05.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "返車輪上的新銅環",
        "lines": [
          "銅環壓住即日返程封籤。",
          "鎖車紙的籤位只有買主章。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.m03.deep-material-trace"
      },
      {
        "id": "berserker.v05.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對返車輪上的新銅環的含意",
        "lines": [
          "車在返程核定後被另鎖。",
          "解鎖不能換成先演一場的談判。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v05.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "鎖車是後加的離場限制"
          },
          {
            "id": "assume",
            "label": "返程封籤表示須先演出"
          }
        ],
        "hint": "比銅環和原封籤先後層。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪輪修人錢鎖",
        "lines": [
          "車在返程核定後被另鎖。",
          "解鎖不能換成先演一場的談判。"
        ],
        "decisionNode": "berserker.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "錢鎖拆環後空車試剎，再送人離場。",
            "買主不得按解鎖費另扣薪。"
          ],
          "records": [
            "錢鎖守返程亭備替車。",
            "本人可離亭，不以護送再限制。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "車輪扣住的武者現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v05.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "制印人餘刻",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.m04.deep-material-trace",
        "title": "補契上的鏡面缺齒",
        "text": "補契缺齒朝右，原契向左。\n鏡面痕來自拓樣翻刻。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "補契上的鏡面缺齒",
        "lines": [
          "補契缺齒朝右，原契向左。",
          "鏡面痕來自拓樣翻刻。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.m04.deep-material-trace"
      },
      {
        "id": "berserker.v05.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問制印人餘刻",
        "lines": [
          "餘刻認得原印缺齒朝左。",
          "他承認有人請做過拓樣，不知用途。"
        ]
      },
      {
        "id": "berserker.v05.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對補契上的鏡面缺齒的含意",
        "lines": [
          "補契用了翻刻印而非原授權印。",
          "仍需保全拓樣去向，不能只碎新印。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v05.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "補契印是由拓樣翻刻"
          },
          {
            "id": "assume",
            "label": "原印自然磨到另一邊"
          }
        ],
        "hint": "對左右缺齒方向，磨損不會映象。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪制印人餘刻",
        "lines": [
          "補契用了翻刻印而非原授權印。",
          "仍需保全拓樣去向，不能只碎新印。"
        ],
        "decisionNode": "berserker.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "餘刻分袋儲存兩契與印樣。",
            "原可退條仍有效。"
          ],
          "records": [
            "餘刻指拓樣印匣的齒位。",
            "截匣只登記實物，不預判每契。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "藏在甲箱的補契現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v05.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "修刃人胡磨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.m05.deep-material-trace",
        "title": "保固紙的零常駐欄",
        "text": "保固頁只印磨刃次數。\n常駐條從另一份空工期紙貼來。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問修刃人胡磨",
        "lines": [
          "胡磨接修理單，不願替武者承諾駐廳。",
          "他把工時和斧刃工料分開報。"
        ]
      },
      {
        "id": "berserker.v05.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "保固紙的零常駐欄",
        "lines": [
          "保固頁只印磨刃次數。",
          "常駐條從另一份空工期紙貼來。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.m05.deep-material-trace"
      },
      {
        "id": "berserker.v05.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對保固紙的零常駐欄的含意",
        "lines": [
          "保固不是人身常駐工約。",
          "自願修理需另談可退出的時段。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v05.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "常駐是器具保固外添條件"
          },
          {
            "id": "assume",
            "label": "保固天然包含人終身隨器具"
          }
        ],
        "hint": "看磨刃欄與貼來的工期紙接縫。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修刃人胡磨",
        "lines": [
          "保固不是人身常駐工約。",
          "自願修理需另談可退出的時段。"
        ],
        "decisionNode": "berserker.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "胡磨另寫自願修理價與退出法。",
            "武者可以不接，保固照物件辦。"
          ],
          "records": [
            "胡磨交工具說明給買主自用。",
            "槐生不隨斧作預設配件。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "買兵器不能買人現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v05.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "木雕匠齊紋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.s01.deep-material-trace",
        "title": "薄木片的小刀口",
        "text": "樣片細刀口完整，大斧試角已裂。\n齊紋按雕花工單帶刀，未偷帶兵器。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "薄木片的小刀口",
        "lines": [
          "樣片細刀口完整，大斧試角已裂。",
          "齊紋按雕花工單帶刀，未偷帶兵器。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪木雕匠齊紋",
        "lines": [
          "樣片細刀口完整，大斧試角已裂。",
          "齊紋按雕花工單帶刀，未偷帶兵器。"
        ],
        "decisionNode": "berserker.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "齊紋憑工單進廳，細刀列普通工料。",
            "小工具不再被評為不像血族。"
          ],
          "records": [
            "齊紋示範同片兩種刀，先得樣片主人同意。",
            "示範不成入場唯一資格。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "不用雙手斧的匠人現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v05.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "護甲人陸紋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.s02.deep-material-trace",
        "title": "相機底板的甲片框",
        "text": "拍照框只圈甲片，舊傷照片超出框外。\n陸紋沒有籤身體故事欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "相機底板的甲片框",
        "lines": [
          "拍照框只圈甲片，舊傷照片超出框外。",
          "陸紋沒有籤身體故事欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪護甲人陸紋",
        "lines": [
          "拍照框只圈甲片，舊傷照片超出框外。",
          "陸紋沒有籤身體故事欄。"
        ],
        "decisionNode": "berserker.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "陸紋核撤傷照，甲圖留在獲准範圍。",
            "原照片受限查誤用不再展示。"
          ],
          "records": [
            "陸紋逐張核展出，願留的由他指。",
            "拒一圖不取消甲展報酬。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "展廳中的舊傷現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v05.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "工友趙席",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.s03.deep-material-trace",
        "title": "宴帖的無分族座圖",
        "text": "原座圖按工序分桌，族桌貼紙後加。\n趙席與匠人約同桌核工具。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "宴帖的無分族座圖",
        "lines": [
          "原座圖按工序分桌，族桌貼紙後加。",
          "趙席與匠人約同桌核工具。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪工友趙席",
        "lines": [
          "原座圖按工序分桌，族桌貼紙後加。",
          "趙席與匠人約同桌核工具。"
        ],
        "decisionNode": "berserker.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "趙席按本人選位，不要求裝作軍人。",
            "工友能談工活也能只吃飯。"
          ],
          "records": [
            "趙席核取消分族桌後通道。",
            "沒有另設血族末席。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "被預留的軍宴席現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v05.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "琴主樑弦",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v05.s04.deep-material-trace",
        "title": "琴匣的自用封鈕",
        "text": "封鈕刻本人波紋，行李單寫自用樂器。\n梁弦怕被當軍樂器，不願臨場演奏。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v05.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "琴匣的自用封鈕",
        "lines": [
          "封鈕刻本人波紋，行李單寫自用樂器。",
          "梁弦怕被當軍樂器，不願臨場演奏。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v05.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪琴主樑弦",
        "lines": [
          "封鈕刻本人波紋，行李單寫自用樂器。",
          "梁弦怕被當軍樂器，不願臨場演奏。"
        ],
        "decisionNode": "berserker.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "梁弦照單帶琴返程，不以演奏換裝車。",
            "誤裝欄更正為自用物。"
          ],
          "records": [
            "梁弦核琴匣完整，選擇是否開匣。",
            "搬工只核外封，不強拆弦箱。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "返程車裡的琴現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v06.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "鋪墊人唐席",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.m01.deep-material-trace",
        "title": "役架背的舊營漆",
        "text": "架背舊營漆未除，睡墊簿只記現需。\n領口掛鉤卻對役牌尺寸。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鋪墊人唐席",
        "lines": [
          "唐席從廢庫拿架，以為方便分墊。",
          "她沒問沒有役牌的人怎樣領。"
        ]
      },
      {
        "id": "berserker.v06.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "役架背的舊營漆",
        "lines": [
          "架背舊營漆未除，睡墊簿只記現需。",
          "領口掛鉤卻對役牌尺寸。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.m01.deep-material-trace"
      },
      {
        "id": "berserker.v06.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對役架背的舊營漆的含意",
        "lines": [
          "器具沿用造成額外門檻。",
          "撤架還需核曾被擋的需求。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v06.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊役器具加了約外領墊條件"
          },
          {
            "id": "assume",
            "label": "睡墊本來就是給有牌軍人"
          }
        ],
        "hint": "對架掛鉤與現需簿的不同欄目。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鋪墊人唐席",
        "lines": [
          "器具沿用造成額外門檻。",
          "撤架還需核曾被擋的需求。"
        ],
        "decisionNode": "berserker.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "唐席先發墊給被擋者，核剩餘量。",
            "暫住人不需補辦役牌。"
          ],
          "records": [
            "唐席讓各人挑住宿記號。",
            "記號核領物，不變新役號。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "避難棚的役牌架現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v06.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "運糧人郝秤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.m02.deep-material-trace",
        "title": "收據裡的零工價格",
        "text": "糧據已經付清，工價格無金額。\n三日卻列在折抵欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "收據裡的零工價格",
        "lines": [
          "糧據已經付清，工價格無金額。",
          "三日卻列在折抵欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.m02.deep-material-trace"
      },
      {
        "id": "berserker.v06.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問運糧人郝秤",
        "lines": [
          "郝秤點過糧錢，沒點勞工日。",
          "「三天是舍監叫我寫的。」"
        ]
      },
      {
        "id": "berserker.v06.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對收據裡的零工價格的含意",
        "lines": [
          "這不是有報酬的自願工作登記。",
          "先發糧，談工也須另定價與退出。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v06.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "折抵沒有工價與自願支援"
          },
          {
            "id": "assume",
            "label": "寫三日就是普通統計"
          }
        ],
        "hint": "核已付款與空工價格，別隻看天數。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪運糧人郝秤",
        "lines": [
          "這不是有報酬的自願工作登記。",
          "先發糧，談工也須另定價與退出。"
        ],
        "decisionNode": "berserker.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "郝秤取消折抵，重開無役糧票。",
            "原已吃糧不算欠未來工日。"
          ],
          "records": [
            "郝秤先交糧，另給可拒工約。",
            "不接工的人也照現需領。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "糧票背面的工數現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v06.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "柵匠肖欄",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.m03.deep-material-trace",
        "title": "門栓向外的空槽",
        "text": "落石擋板朝山，門栓外開槽完整。\n新鎖只堵人行口，沒加擋石面。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問柵匠肖欄",
        "lines": [
          "肖欄原留向外開門槽。",
          "他沒準把安全柵改鎖人的門。"
        ]
      },
      {
        "id": "berserker.v06.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "門栓向外的空槽",
        "lines": [
          "落石擋板朝山，門栓外開槽完整。",
          "新鎖只堵人行口，沒加擋石面。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.m03.deep-material-trace"
      },
      {
        "id": "berserker.v06.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對門栓向外的空槽的含意",
        "lines": [
          "鎖人不增強原擋石功能。",
          "開放門也要維持山側防護。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v06.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新鎖不是擋落石所必需"
          },
          {
            "id": "assume",
            "label": "出門必會破壞整個安全柵"
          }
        ],
        "hint": "比山側擋板與人行門栓作用。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪柵匠肖欄",
        "lines": [
          "鎖人不增強原擋石功能。",
          "開放門也要維持山側防護。"
        ],
        "decisionNode": "berserker.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "肖欄去鎖保留擋板，人可自行出入。",
            "井泉核需協助者，不全員扣棚。"
          ],
          "records": [
            "肖欄試小徑退路，危險段另提示。",
            "舍監不能借安全口令再封出口。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "棚外的新柵欄現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v06.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "伙房人岑炊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.m04.deep-material-trace",
        "title": "鍋底的已付款章",
        "text": "付款章壓在供糧日後，欠帳欄空。\n強派榜卻挪用這張封紙為抵債證。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "鍋底的已付款章",
        "lines": [
          "付款章壓在供糧日後，欠帳欄空。",
          "強派榜卻挪用這張封紙為抵債證。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.m04.deep-material-trace"
      },
      {
        "id": "berserker.v06.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問伙房人岑炊",
        "lines": [
          "岑炊一直煮飯，沒答應採石。",
          "她儲存鍋供料的付款封紙。"
        ]
      },
      {
        "id": "berserker.v06.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對鍋底的已付款章的含意",
        "lines": [
          "供糧已付清仍被寫作欠役。",
          "查帳須分物款與個人僱工。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v06.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "已付物款被改作役債"
          },
          {
            "id": "assume",
            "label": "做飯等於承認採石欠役"
          }
        ],
        "hint": "看付款章時刻與空欠帳欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪伙房人岑炊",
        "lines": [
          "供糧已付清仍被寫作欠役。",
          "查帳須分物款與個人僱工。"
        ],
        "decisionNode": "berserker.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "岑炊給每位當事人核原據。",
            "做飯者不因舉證又多背一班。"
          ],
          "records": [
            "岑炊撤鍋上榜，換可自行選的伙房排程。",
            "拒採石不影響吃飯。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "廚房裡的派工榜現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v06.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "臨住人許土",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.m05.deep-material-trace",
        "title": "離棚紙的多次摺痕",
        "text": "紙內臨住格仍空，外貼永久址必填。\n原約附轉介頁沒有此要求。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問臨住人許土",
        "lines": [
          "許土試填三次，都沒有固定住址。",
          "「我想走，但還沒選定地方。」"
        ]
      },
      {
        "id": "berserker.v06.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "離棚紙的多次摺痕",
        "lines": [
          "紙內臨住格仍空，外貼永久址必填。",
          "原約附轉介頁沒有此要求。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.m05.deep-material-trace"
      },
      {
        "id": "berserker.v06.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對離棚紙的多次摺痕的含意",
        "lines": [
          "臨時居住被紙表誤改成定居。",
          "離棚可以先選聯絡法，不能強定地址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v06.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "永久地址是新增表格門檻"
          },
          {
            "id": "assume",
            "label": "未定住址就沒有離棚權"
          }
        ],
        "hint": "比原轉介頁和後貼必填字。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪臨住人許土",
        "lines": [
          "臨時居住被紙表誤改成定居。",
          "離棚可以先選聯絡法，不能強定地址。"
        ],
        "decisionNode": "berserker.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "許土核離棚時刻，自己留可變聯絡。",
            "聞樺不替他寫返鄉。"
          ],
          "records": [
            "許土選先續住再看轉介資訊。",
            "留下也不是重新服役。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "避難地也能離開現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v06.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "來客餘椅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.s01.deep-material-trace",
        "title": "空椅腳的分餐點",
        "text": "椅腳只寫當日分餐點，沒有族誓號。\n餘椅帶自己的飯來，沒人預定永遠席位。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "空椅腳的分餐點",
        "lines": [
          "椅腳只寫當日分餐點，沒有族誓號。",
          "餘椅帶自己的飯來，沒人預定永遠席位。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來客餘椅",
        "lines": [
          "椅腳只寫當日分餐點，沒有族誓號。",
          "餘椅帶自己的飯來，沒人預定永遠席位。"
        ],
        "decisionNode": "berserker.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "餘椅坐空椅吃飯，羅嫂不問為何有人沒回來。",
            "空位不做忠誠計數。"
          ],
          "records": [
            "餘椅核本人是否要留席，答案可以改。",
            "羅嫂按下一餐現需準備。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "鍋旁的空椅現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v06.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "裁衣人鄧剪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.s02.deep-material-trace",
        "title": "軍衣內的贈予針",
        "text": "衣內贈予線縫過制服印，日期已結。\n鄧剪按本人袖長剪，不替軍規修復。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "軍衣內的贈予針",
        "lines": [
          "衣內贈予線縫過制服印，日期已結。",
          "鄧剪按本人袖長剪，不替軍規修復。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裁衣人鄧剪",
        "lines": [
          "衣內贈予線縫過制服印，日期已結。",
          "鄧剪按本人袖長剪，不替軍規修復。"
        ],
        "decisionNode": "berserker.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "鄧剪改短衣，舊軍印由本人選是否留。",
            "舍監不能以改樣收回衣物。"
          ],
          "records": [
            "鄧剪給本人選新布料，舊衣照其意願處理。",
            "新衣沒有自動軍籍。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "剪短的軍衣現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v06.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "種菜人顧芽",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.s03.deep-material-trace",
        "title": "碎瓦上的生活地線",
        "text": "瓦上拓生活地角，菜畦在同線內。\n顧芽沒有同意操場擴進來。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "碎瓦上的生活地線",
        "lines": [
          "瓦上拓生活地角，菜畦在同線內。",
          "顧芽沒有同意操場擴進來。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪種菜人顧芽",
        "lines": [
          "瓦上拓生活地角，菜畦在同線內。",
          "顧芽沒有同意操場擴進來。"
        ],
        "decisionNode": "berserker.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "顧芽保留菜畦，工隊另核空地。",
            "種菜不列阻礙軍務。"
          ],
          "records": [
            "顧芽與住戶各指可用地，拒過的位不再畫操場。",
            "聞樺只記同意範圍。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "一塊種菜的碎瓦現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v06.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "棚邊人王圃",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v06.s04.deep-material-trace",
        "title": "種袋內的常住便條",
        "text": "便條寫明願種一季，不是等待返鄉車。\n王圃已留平安信，沒邀人來找。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v06.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "種袋內的常住便條",
        "lines": [
          "便條寫明願種一季，不是等待返鄉車。",
          "王圃已留平安信，沒邀人來找。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v06.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪棚邊人王圃",
        "lines": [
          "便條寫明願種一季，不是等待返鄉車。",
          "王圃已留平安信，沒邀人來找。"
        ],
        "decisionNode": "berserker.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "王圃核信只轉平安，不給新棚地址。",
            "家屬停尋人紙。"
          ],
          "records": [
            "王圃自選會面時段地點。",
            "見面不附跟車返鄉條件。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "想留在棚邊的人現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v07.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "洗衣人林帕",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.m01.deep-material-trace",
        "title": "手帕的未收工線",
        "text": "帕角回程線未拆，枕下原票完整。\n轉站頁仍無個人籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問洗衣人林帕",
        "lines": [
          "林帕縫的線記原隊回程。",
          "她不知轉站令，願辨物不代報姓名。"
        ]
      },
      {
        "id": "berserker.v07.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "手帕的未收工線",
        "lines": [
          "帕角回程線未拆，枕下原票完整。",
          "轉站頁仍無個人籤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.m01.deep-material-trace"
      },
      {
        "id": "berserker.v07.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對手帕的未收工線的含意",
        "lines": [
          "隊內留物指向原回程計劃。",
          "不能把留物一律當失蹤或同意轉站。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v07.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "轉站沒有覆蓋原個人回程票"
          },
          {
            "id": "assume",
            "label": "人不在帳就等於同意轉站"
          }
        ],
        "hint": "對帕線與原票，個人籤仍需核。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪洗衣人林帕",
        "lines": [
          "隊內留物指向原回程計劃。",
          "不能把留物一律當失蹤或同意轉站。"
        ],
        "decisionNode": "berserker.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "林帕幫用私記聯絡各人，不貼睡鋪位置。",
            "願轉者自己說去處。"
          ],
          "records": [
            "林帕將隊簿與票分存。",
            "夏木保留哪些人尚未核到。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "工隊留下的手帕現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v07.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "兌薪人梅銀",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.m02.deep-material-trace",
        "title": "代券上未開的銀孔",
        "text": "券原兌銀孔未開，七日條件另壓。\n工時頁已結，新增日欄空。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "代券上未開的銀孔",
        "lines": [
          "券原兌銀孔未開，七日條件另壓。",
          "工時頁已結，新增日欄空。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.m02.deep-material-trace"
      },
      {
        "id": "berserker.v07.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問兌薪人梅銀",
        "lines": [
          "梅銀沒有收到足額銀錢。",
          "「叫我等他們再做七天再發。」"
        ]
      },
      {
        "id": "berserker.v07.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對代券上未開的銀孔的含意",
        "lines": [
          "延期條件在結薪後加上。",
          "兌付不能要求再勞動補原欠額。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v07.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊薪被附加未來勞動條件"
          },
          {
            "id": "assume",
            "label": "未開銀孔說明舊工未完成"
          }
        ],
        "hint": "對工時結印與券上後加七日字。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪兌薪人梅銀",
        "lines": [
          "延期條件在結薪後加上。",
          "兌付不能要求再勞動補原欠額。"
        ],
        "decisionNode": "berserker.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "梅銀按原約核實銀額，缺款具名列。",
            "夏木不再勸人先做七日。"
          ],
          "records": [
            "梅銀逐人對已工時，不連坐全隊。",
            "代券原物留查，不兌換新役。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "星站的欠薪袋現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v07.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "艙修人項窗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.m03.deep-material-trace",
        "title": "貨艙的座凳釘",
        "text": "艙內新凳留鞋踏灰，機關固定扣空。\n門鎖只在外側有把手。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問艙修人項窗",
        "lines": [
          "項窗修門時以為裝機關。",
          "他見到座凳才問為何從外鎖。"
        ]
      },
      {
        "id": "berserker.v07.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "貨艙的座凳釘",
        "lines": [
          "艙內新凳留鞋踏灰，機關固定扣空。",
          "門鎖只在外側有把手。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.m03.deep-material-trace"
      },
      {
        "id": "berserker.v07.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對貨艙的座凳釘的含意",
        "lines": [
          "貨艙是被鎖住的載人空間。",
          "開艙後要讓每人自由下站。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v07.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "載人空間被冒列機關貨艙"
          },
          {
            "id": "assume",
            "label": "鞋灰只是裝貨工人留下"
          }
        ],
        "hint": "核新凳用途與未用固定扣。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪艙修人項窗",
        "lines": [
          "貨艙是被鎖住的載人空間。",
          "開艙後要讓每人自由下站。"
        ],
        "decisionNode": "berserker.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "項窗託門防反扣，十人逐一出艙。",
            "自己報名字，不由押隊人點兵。"
          ],
          "records": [
            "項窗在自由下站留行李臺。",
            "下車者取自己的物，不扣為返隊保證。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "工隊在貨艙現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v07.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "燈工齊芯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.m04.deep-material-trace",
        "title": "燈芯裡的剪頁字",
        "text": "芯條上自願離隊字分佈連續。\n剪口避開連坐命令的署名邊。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "燈芯裡的剪頁字",
        "lines": [
          "芯條上自願離隊字分佈連續。",
          "剪口避開連坐命令的署名邊。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.m04.deep-material-trace"
      },
      {
        "id": "berserker.v07.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問燈工齊芯",
        "lines": [
          "齊芯剪過芯，但這束不是她做。",
          "她儲存末頁沒泡油的字角。"
        ]
      },
      {
        "id": "berserker.v07.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對燈芯裡的剪頁字的含意",
        "lines": [
          "被剪的是有效休工意思，不是普通廢紙。",
          "留署名邊可追誰留了扣薪令。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v07.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "剪頁毀去了個人離隊證據"
          },
          {
            "id": "assume",
            "label": "燈芯一律沒有查核價值"
          }
        ],
        "hint": "沿字角拼自願離隊，核刻意避開的署名邊。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪燈工齊芯",
        "lines": [
          "被剪的是有效休工意思，不是普通廢紙。",
          "留署名邊可追誰留了扣薪令。"
        ],
        "decisionNode": "berserker.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "齊芯把芯條不拆油封儲存。",
            "原約另給當事人可讀副本。"
          ],
          "records": [
            "齊芯辨扣薪箱頁號，夏木核個人金額。",
            "追回箱不把所有人再合為一隊。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "被撕去的休工頁現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v07.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "拆票人陸程",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.m05.deep-material-trace",
        "title": "四程票的分段口",
        "text": "票板四個分段口都可用。\n統一箭頭貼紙遮住口名。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拆票人陸程",
        "lines": [
          "陸程本可開四程，收到的只有整隊箭頭。",
          "他不願以方便替大家選終點。"
        ]
      },
      {
        "id": "berserker.v07.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "四程票的分段口",
        "lines": [
          "票板四個分段口都可用。",
          "統一箭頭貼紙遮住口名。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.m05.deep-material-trace"
      },
      {
        "id": "berserker.v07.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對四程票的分段口的含意",
        "lines": [
          "運具允分程，整隊是排程選擇。",
          "分票須確認每個人的現願。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v07.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "整隊不是出票技術必要"
          },
          {
            "id": "assume",
            "label": "票板只能發同終點票"
          }
        ],
        "hint": "揭遮紙看四個可用分段口。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪拆票人陸程",
        "lines": [
          "運具允分程，整隊是排程選擇。",
          "分票須確認每個人的現願。"
        ],
        "decisionNode": "berserker.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "陸程按四種願望開票，猶豫者可暫住。",
            "不讓多數票代少數。"
          ],
          "records": [
            "陸程給獨立票，原隊號只留歷史查核。",
            "人可更改終點不當逃隊。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "星路工隊不必整隊走現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v07.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "繡匠袁星",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.s01.deep-material-trace",
        "title": "攤租紙的結工日",
        "text": "攤租在工約結束後，星繡為自做商品。\n袁星不再領隊內武器保養班。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "攤租紙的結工日",
        "lines": [
          "攤租在工約結束後，星繡為自做商品。",
          "袁星不再領隊內武器保養班。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪繡匠袁星",
        "lines": [
          "攤租在工約結束後，星繡為自做商品。",
          "袁星不再領隊內武器保養班。"
        ],
        "decisionNode": "berserker.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "袁星照攤約賣繡，巡工不加軍事評語。",
            "夏木核已結工日。"
          ],
          "records": [
            "袁星退回保養令，留送達錯用記錄。",
            "拒舊令不影響攤許可。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "天光下的刺繡現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v07.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "箱主蘇角",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.s02.deep-material-trace",
        "title": "工箱跌落的雙凹",
        "text": "箱角凹痕與裝車臺沿相合。\n蘇角當時不在裝車名單內。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "工箱跌落的雙凹",
        "lines": [
          "箱角凹痕與裝車臺沿相合。",
          "蘇角當時不在裝車名單內。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪箱主蘇角",
        "lines": [
          "箱角凹痕與裝車臺沿相合。",
          "蘇角當時不在裝車名單內。"
        ],
        "decisionNode": "berserker.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "蘇角領回扣薪，車方另修箱。",
            "修箱不沖銷已經退的工資。"
          ],
          "records": [
            "蘇角自選修補或換箱，車方寫清價。",
            "不把補償選擇改作續工同意。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "損了角的工箱現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v07.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "送別客郭靜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.s03.deep-material-trace",
        "title": "邀帖內的自由格",
        "text": "自由參與格在原帖，唱歌欄是貼條。\n郭靜只願安靜揮手，不同意上臺。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "邀帖內的自由格",
        "lines": [
          "自由參與格在原帖，唱歌欄是貼條。",
          "郭靜只願安靜揮手，不同意上臺。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送別客郭靜",
        "lines": [
          "自由參與格在原帖，唱歌欄是貼條。",
          "郭靜只願安靜揮手，不同意上臺。"
        ],
        "decisionNode": "berserker.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "郭靜坐安靜位，主持不點名叫唱。",
            "羅嫂留飯，不評他忘族歌。"
          ],
          "records": [
            "郭靜核取消強唱後的節目。",
            "有願唱者自報，不按姓編隊。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "不想合唱的族人現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v07.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "修車人許鋪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v07.s04.deep-material-trace",
        "title": "鋪約上的個人軸印",
        "text": "鋪約只蓋本人軸印，族簿護衛格空籤。\n許鋪已買修車鉗，不備軍甲。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v07.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "鋪約上的個人軸印",
        "lines": [
          "鋪約只蓋本人軸印，族簿護衛格空籤。",
          "許鋪已買修車鉗，不備軍甲。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v07.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修車人許鋪",
        "lines": [
          "鋪約只蓋本人軸印，族簿護衛格空籤。",
          "許鋪已買修車鉗，不備軍甲。"
        ],
        "decisionNode": "berserker.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "許鋪核撤護衛預留，鋪約照常辦。",
            "族簿不再宣稱未來已定。"
          ],
          "records": [
            "許鋪選交接工具與開鋪日。",
            "槐生藉手不是把人派到軍務。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "開回自己的小鋪現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v08.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "賬匠呂珠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.m01.deep-material-trace",
        "title": "追徵頁的後穿紅線",
        "text": "紅線穿新永久欄，舊債頁只留斷麻。\n解放日期印在紅線下。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問賬匠呂珠",
        "lines": [
          "呂珠只補書脊，不核役債。",
          "紅線是解放後才送來穿的。"
        ]
      },
      {
        "id": "berserker.v08.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "追徵頁的後穿紅線",
        "lines": [
          "紅線穿新永久欄，舊債頁只留斷麻。",
          "解放日期印在紅線下。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.m01.deep-material-trace"
      },
      {
        "id": "berserker.v08.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對追徵頁的後穿紅線的含意",
        "lines": [
          "永久追徵鏈在解放後接入。",
          "核原賬仍要分別問付款人。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v08.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "永久追徵是解放後續添"
          },
          {
            "id": "assume",
            "label": "舊賬有線便能永久傳債"
          }
        ],
        "hint": "對紅線位置與解放日期印。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪賬匠呂珠",
        "lines": [
          "永久追徵鏈在解放後接入。",
          "核原賬仍要分別問付款人。"
        ],
        "decisionNode": "berserker.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "呂珠隔離現用追徵頁，原帳受限儲存。",
            "夏木通知停止，不要求先承認舊債。"
          ],
          "records": [
            "呂珠給本人核自己的頁，不展出整族名單。",
            "不足證的額留待核。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "未清的血役帳現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v08.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "取樣員陳瓶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.m02.deep-material-trace",
        "title": "輸血票的幹印界",
        "text": "自願墨跨過已乾的取樣印。\n拒絕紙與票保留同一封號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "輸血票的幹印界",
        "lines": [
          "自願墨跨過已乾的取樣印。",
          "拒絕紙與票保留同一封號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.m02.deep-material-trace"
      },
      {
        "id": "berserker.v08.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問取樣員陳瓶",
        "lines": [
          "陳瓶沒問願不願，照表貼籤。",
          "她認得拒絕紙卻未附回票。"
        ]
      },
      {
        "id": "berserker.v08.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對輸血票的幹印界的含意",
        "lines": [
          "自願評語在取樣後新增。",
          "票記更正與照護資格須分開辦。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v08.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "自願字不能覆蓋先前拒絕"
          },
          {
            "id": "assume",
            "label": "取樣有印就證明願意"
          }
        ],
        "hint": "看後加墨跨幹印及同封號拒紙。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪取樣員陳瓶",
        "lines": [
          "自願評語在取樣後新增。",
          "票記更正與照護資格須分開辦。"
        ],
        "decisionNode": "berserker.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "陳瓶撤錯字留改時，拒絕紙附受限頁。",
            "蘭渡不用再輸一次換更正。"
          ],
          "records": [
            "陳瓶停止無同意取樣，井泉接照護。",
            "藥物安排只由醫者核。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "被記作報恩的血現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v08.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "座匠彭扣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.m03.deep-material-trace",
        "title": "血車座扣的外鎖孔",
        "text": "軟帶可自解，鐵鎖孔壓在解釦上。\n車上原驗身單只列賬號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問座匠彭扣",
        "lines": [
          "彭扣只設計防車顛的腰帶。",
          "他沒授權加從外鎖死的鐵孔。"
        ]
      },
      {
        "id": "berserker.v08.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "血車座扣的外鎖孔",
        "lines": [
          "軟帶可自解，鐵鎖孔壓在解釦上。",
          "車上原驗身單只列賬號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.m03.deep-material-trace"
      },
      {
        "id": "berserker.v08.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對血車座扣的外鎖孔的含意",
        "lines": [
          "新孔把安全帶變拘束物。",
          "解開不等於同意血樣核債。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v08.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "鐵鎖孔阻斷原可自行解釦"
          },
          {
            "id": "assume",
            "label": "固定座位天然允許取血"
          }
        ],
        "hint": "比軟帶解釦與後加鎖孔用途。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪座匠彭扣",
        "lines": [
          "新孔把安全帶變拘束物。",
          "解開不等於同意血樣核債。"
        ],
        "decisionNode": "berserker.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "彭扣除鎖後讓本人選下車點。",
            "核債不用交身體樣本。"
          ],
          "records": [
            "彭扣在無取樣席示範可解帶。",
            "同意看座不等於同意醫療取樣。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "庭門前的抽血車現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v08.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "匣匠範銀",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.m04.deep-material-trace",
        "title": "銀匣底的退債灰",
        "text": "灰角退額與匣賬收款同號。\n留款頁卻沒有對應退款劃記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "銀匣底的退債灰",
        "lines": [
          "灰角退額與匣賬收款同號。",
          "留款頁卻沒有對應退款劃記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.m04.deep-material-trace"
      },
      {
        "id": "berserker.v08.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問匣匠範銀",
        "lines": [
          "範銀聽見爐邊燒頁。",
          "他儲存匣底飛入的退款數字角。"
        ]
      },
      {
        "id": "berserker.v08.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對銀匣底的退債灰的含意",
        "lines": [
          "退債頁銷燬會切斷退款對照。",
          "保款和灰都不足獨自核每個人實額。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v08.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "退債記錄與留款對應需保全"
          },
          {
            "id": "assume",
            "label": "燒退頁就代表錢已退完"
          }
        ],
        "hint": "對灰角數字、收款號與空退款劃記。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪匣匠範銀",
        "lines": [
          "退債頁銷燬會切斷退款對照。",
          "保款和灰都不足獨自核每個人實額。"
        ],
        "decisionNode": "berserker.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "範銀分裝灰角與收頁，井泉不拿它猜總退款。",
            "當事人各核原據。"
          ],
          "records": [
            "範銀托住銀匣核封號，普通工款另列。",
            "截轉運不以整匣分族。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "焚帳官的銀匣現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v08.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "退款員沈算",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.m05.deep-material-trace",
        "title": "宗支分款的圓模",
        "text": "圓模孔全相等，原收據金額不同。\n模上寫舊編組，並無代領委託。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問退款員沈算",
        "lines": [
          "沈算只有宗支圓模，沒有個人份額。",
          "她知道同支有人未繳，有人繳兩次。"
        ]
      },
      {
        "id": "berserker.v08.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "宗支分款的圓模",
        "lines": [
          "圓模孔全相等，原收據金額不同。",
          "模上寫舊編組，並無代領委託。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.m05.deep-material-trace"
      },
      {
        "id": "berserker.v08.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對宗支分款的圓模的含意",
        "lines": [
          "宗支分法會覆蓋實際個人支付。",
          "代領須重新核授權，不由族老預設。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v08.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "按宗支均分不符合個人原據"
          },
          {
            "id": "assume",
            "label": "同宗支自然都付同額"
          }
        ],
        "hint": "比等孔圓模與不同額收據。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪退款員沈算",
        "lines": [
          "宗支分法會覆蓋實際個人支付。",
          "代領須重新核授權，不由族老預設。"
        ],
        "decisionNode": "berserker.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "沈算按原據逐人退款，缺據另核。",
            "舊役號不作公開領取榜。"
          ],
          "records": [
            "沈算問本人是否代領及限額。",
            "不代領者也有私領方式。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "血役帳不再傳下去現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v08.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "租屋人羅點",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.s01.deep-material-trace",
        "title": "姓名旁的租頁小洞",
        "text": "租頁小洞對應舊危險墨點，理由只寫拒輸。\n羅點並沒有新的租屋違規記錄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "姓名旁的租頁小洞",
        "lines": [
          "租頁小洞對應舊危險墨點，理由只寫拒輸。",
          "羅點並沒有新的租屋違規記錄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪租屋人羅點",
        "lines": [
          "租頁小洞對應舊危險墨點，理由只寫拒輸。",
          "羅點並沒有新的租屋違規記錄。"
        ],
        "decisionNode": "berserker.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "羅點核現用點撤除，原頁受限查誤標。",
            "房契不因改點重算租金。"
          ],
          "records": [
            "羅點同意公開規則差異，自己的姓名遮去。",
            "蘭渡不用出面才能證明差錯。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "姓氏旁的小墨點現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v08.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "退錢人鍾袋",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.s02.deep-material-trace",
        "title": "私領袋的核金孔",
        "text": "封袋核金孔能驗金額，不用把名字貼榜。\n鍾袋只想領自己的錢，不願講舊役。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "私領袋的核金孔",
        "lines": [
          "封袋核金孔能驗金額，不用把名字貼榜。",
          "鍾袋只想領自己的錢，不願講舊役。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪退錢人鍾袋",
        "lines": [
          "封袋核金孔能驗金額，不用把名字貼榜。",
          "鍾袋只想領自己的錢，不願講舊役。"
        ],
        "decisionNode": "berserker.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "鍾袋私下核領，公示只列已退總額。",
            "各人身份不隨金額公開。"
          ],
          "records": [
            "鍾袋選是否自寫公示名，預設留白。",
            "不署名仍有完整原據。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "想要私下退款的人現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v08.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "收信人錢直",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.s03.deep-material-trace",
        "title": "直送欄的舊族印",
        "text": "直送欄被族印蓋住，本人籤位仍獨立。\n錢直沒交代族老代收退款通知。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "直送欄的舊族印",
        "lines": [
          "直送欄被族印蓋住，本人籤位仍獨立。",
          "錢直沒交代族老代收退款通知。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪收信人錢直",
        "lines": [
          "直送欄被族印蓋住，本人籤位仍獨立。",
          "錢直沒交代族老代收退款通知。"
        ],
        "decisionNode": "berserker.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "錢直核新的直送法，族印停作預設。",
            "成年人的回覆自己確認。"
          ],
          "records": [
            "錢直核補送通知份數，舊路徑受限停用。",
            "不給族老新住址。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "一封不寄給族老的信現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v08.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "來客梁青",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v08.s04.deep-material-trace",
        "title": "慶典書的色布樣",
        "text": "書附藍綠灰樣，紅衣口令後貼。\n梁青已選青布，未同意統一制服。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v08.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "慶典書的色布樣",
        "lines": [
          "書附藍綠灰樣，紅衣口令後貼。",
          "梁青已選青布，未同意統一制服。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v08.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來客梁青",
        "lines": [
          "書附藍綠灰樣，紅衣口令後貼。",
          "梁青已選青布，未同意統一制服。"
        ],
        "decisionNode": "berserker.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "梁青穿青衣入席，不被另排異常位。",
            "主持按本人名字而非衣色招呼。"
          ],
          "records": [
            "梁青選擇不去，邀請記錄標自願退出。",
            "沒有以衣色記錄拒族。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "脫下紅衣的日子現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v09.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "募紙員餘名",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.m01.deep-material-trace",
        "title": "全族頁的同一筆尖",
        "text": "全頁筆尖劃痕相同，簽名欄都空。\n不同人的舊錶還有拒絕記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問募紙員餘名",
        "lines": [
          "餘名受令抄名，未見個人回覆。",
          "她知道有的人早已換職業。"
        ]
      },
      {
        "id": "berserker.v09.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "全族頁的同一筆尖",
        "lines": [
          "全頁筆尖劃痕相同，簽名欄都空。",
          "不同人的舊錶還有拒絕記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.m01.deep-material-trace"
      },
      {
        "id": "berserker.v09.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對全族頁的同一筆尖的含意",
        "lines": [
          "預填族名不構成個人報名。",
          "問意願需避免在全族面前點名逼答。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v09.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "名單隻有抄名沒有個人授權"
          },
          {
            "id": "assume",
            "label": "舊族簿足以代表全族報名"
          }
        ],
        "hint": "看同筆劃痕與空簽名欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪募紙員餘名",
        "lines": [
          "預填族名不構成個人報名。",
          "問意願需避免在全族面前點名逼答。"
        ],
        "decisionNode": "berserker.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "餘名分別私問，拒者不列待說服。",
            "自願者另籤清楚任務。"
          ],
          "records": [
            "餘名撤舊名單送各點停用。",
            "保留抄名責任，不公開拒者。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "最後一次的徵募紙現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v09.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "橋匠艾迴",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.m02.deep-material-trace",
        "title": "單向門的反扣榫",
        "text": "反扣新木色與舊雙向榫不同。\n邀帖的返程箭頭未撤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "單向門的反扣榫",
        "lines": [
          "反扣新木色與舊雙向榫不同。",
          "邀帖的返程箭頭未撤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.m02.deep-material-trace"
      },
      {
        "id": "berserker.v09.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問橋匠艾迴",
        "lines": [
          "艾迴原做雙向門，曾試過回走。",
          "他送完後有人裝了反扣。"
        ]
      },
      {
        "id": "berserker.v09.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對單向門的反扣榫的含意",
        "lines": [
          "返路在邀請之後被改鎖。",
          "恢復雙向也需讓已入橋者知道。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v09.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "返程門是後加反扣限制"
          },
          {
            "id": "assume",
            "label": "上橋即已同意單向入隊"
          }
        ],
        "hint": "對新反扣與原返程箭頭。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪橋匠艾迴",
        "lines": [
          "返路在邀請之後被改鎖。",
          "恢復雙向也需讓已入橋者知道。"
        ],
        "decisionNode": "berserker.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "艾迴去反扣，讓聽完者直接返程。",
            "不需寫拒戰理由才能走。"
          ],
          "records": [
            "艾迴在橋外設座，聽説明不算入隊。",
            "聞樺核離席法可用。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "不能折回的招募橋現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v09.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "鐘匠薛響",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.m03.deep-material-trace",
        "title": "鐘繩後的鎖門杆",
        "text": "新杆同時牽鐘與門鎖，拒紙落在門內。\n鐘體本身沒有同意欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問鐘匠薛響",
        "lines": [
          "薛響只裝集合鍾，未連門閂。",
          "「這個杆是招募隊加的。」"
        ]
      },
      {
        "id": "berserker.v09.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "鐘繩後的鎖門杆",
        "lines": [
          "新杆同時牽鐘與門鎖，拒紙落在門內。",
          "鐘體本身沒有同意欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.m03.deep-material-trace"
      },
      {
        "id": "berserker.v09.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對鐘繩後的鎖門杆的含意",
        "lines": [
          "響鐘機制鎖住所有到場者。",
          "到場與同意入隊必須分開核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v09.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "鐘響拘住仍拒簽的人"
          },
          {
            "id": "assume",
            "label": "聽鍾自然等於報名"
          }
        ],
        "hint": "比新聯杆和有效拒紙所在位置。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鐘匠薛響",
        "lines": [
          "響鐘機制鎖住所有到場者。",
          "到場與同意入隊必須分開核。"
        ],
        "decisionNode": "berserker.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "薛響拆鎖杆，你護拒者離場。",
            "原鐘仍可報訊，不再編隊。"
          ],
          "records": [
            "薛響留自由集合口，聞樺逐人核出口。",
            "沒人需要敲第二次鍾才準離。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "扣隊的九霄鐘現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v09.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "版工康退",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.m04.deep-material-trace",
        "title": "內本的退出齒印",
        "text": "內本頁邊齒印缺在外本相同位。\n外宣寫完整，裝版欄卻少一頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "內本的退出齒印",
        "lines": [
          "內本頁邊齒印缺在外本相同位。",
          "外宣寫完整，裝版欄卻少一頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.m04.deep-material-trace"
      },
      {
        "id": "berserker.v09.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問版工康退",
        "lines": [
          "康退印內本時有退出頁。",
          "外本讓他少裝一片印版。"
        ]
      },
      {
        "id": "berserker.v09.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對內本的退出齒印的含意",
        "lines": [
          "外本系統刪去退出資訊。",
          "補說明前不能把外本簽字當充分同意。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v09.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "外本未告知內本已有退出條"
          },
          {
            "id": "assume",
            "label": "印成薄本只是換小字型"
          }
        ],
        "hint": "對缺齒位置與裝版缺頁欄。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪版工康退",
        "lines": [
          "外本系統刪去退出資訊。",
          "補說明前不能把外本簽字當充分同意。"
        ],
        "decisionNode": "berserker.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "康退儲存兩本和卸下印版。",
            "已報者可核自己是否願繼續。"
          ],
          "records": [
            "康退攔未完整宣告隊令，通知各集點。",
            "補頁不自動替人續籤。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "募官藏起的條款現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v09.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "族會人許手",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.m05.deep-material-trace",
        "title": "舉手板的空委託孔",
        "text": "舉手板按全席人數，個人委託孔全空。\n原契每人留拒絕格。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問族會人許手",
        "lines": [
          "許手不敢舉反對，怕鄰人看。",
          "他從未委託族會代簽工約。"
        ]
      },
      {
        "id": "berserker.v09.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舉手板的空委託孔",
        "lines": [
          "舉手板按全席人數，個人委託孔全空。",
          "原契每人留拒絕格。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.m05.deep-material-trace"
      },
      {
        "id": "berserker.v09.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舉手板的空委託孔的含意",
        "lines": [
          "族會人數不能替個人授權。",
          "互助工料也得由提供者自己答應。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v09.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舉手不能覆蓋個人拒絕權"
          },
          {
            "id": "assume",
            "label": "多數舉手自然能調全族"
          }
        ],
        "hint": "比人數板與空個人委託孔。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪族會人許手",
        "lines": [
          "族會人數不能替個人授權。",
          "互助工料也得由提供者自己答應。"
        ],
        "decisionNode": "berserker.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "許手私核自己的報名，不由族會代表回答。",
            "拒者照樣能參加飯席。"
          ],
          "records": [
            "許手選擇只借普通工料，借期寫明。",
            "借物沒有變成借人。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "不再需要全族答應現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v09.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "學童小筆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.s01.deep-material-trace",
        "title": "道具箱的換物格",
        "text": "換物格給每個學生，姓氏貼紙後加。\n小筆想畫雲，不願拿木斧。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "道具箱的換物格",
        "lines": [
          "換物格給每個學生，姓氏貼紙後加。",
          "小筆想畫雲，不願拿木斧。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪學童小筆",
        "lines": [
          "換物格給每個學生，姓氏貼紙後加。",
          "小筆想畫雲，不願拿木斧。"
        ],
        "decisionNode": "berserker.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "小筆和同學自己選筆或斧。",
            "教師不拿道具測族性。"
          ],
          "records": [
            "小筆按換物格取筆，原斧歸公箱。",
            "換物不需家長報軍職。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "孩子拿到的木斧現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v09.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "赴宴人文家",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.s02.deep-material-trace",
        "title": "邀函裡的散席圖",
        "text": "圖寫家人散坐，列隊號來自軍儀附條。\n文家只是想抱一下歸家的哥哥。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "邀函裡的散席圖",
        "lines": [
          "圖寫家人散坐，列隊號來自軍儀附條。",
          "文家只是想抱一下歸家的哥哥。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪赴宴人文家",
        "lines": [
          "圖寫家人散坐，列隊號來自軍儀附條。",
          "文家只是想抱一下歸家的哥哥。"
        ],
        "decisionNode": "berserker.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "文家不用列隊入飯席，軍鼓停作命令。",
            "羅嫂按現需添碗。"
          ],
          "records": [
            "文家繞自願儀式區到飯桌。",
            "不參加儀式不叫逃席。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "返鄉宴的軍鼓現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v09.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "修鍋匠宋圓",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.s03.deep-material-trace",
        "title": "鍋工單的民用底印",
        "text": "民用鍋底印已核，軍甲欄是空白。\n宋圓沒簽後備，只收這份鍋單。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "鍋工單的民用底印",
        "lines": [
          "民用鍋底印已核，軍甲欄是空白。",
          "宋圓沒簽後備，只收這份鍋單。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修鍋匠宋圓",
        "lines": [
          "民用鍋底印已核，軍甲欄是空白。",
          "宋圓沒簽後備，只收這份鍋單。"
        ],
        "decisionNode": "berserker.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "宋圓退無約軍工，不扣已做鍋款。",
            "舊族籍不作後備合同。"
          ],
          "records": [
            "宋圓看新工價後選不接。",
            "可拒絕三個字真正留在合同。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "沒報名的修鍋匠現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v09.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "來客趙牆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v09.s04.deep-material-trace",
        "title": "刻名片的未開籤槽",
        "text": "名片籤槽都未開，族簿只是抄名來源。\n趙牆沒有被問願不願刻城門。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v09.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "刻名片的未開籤槽",
        "lines": [
          "名片籤槽都未開，族簿只是抄名來源。",
          "趙牆沒有被問願不願刻城門。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v09.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來客趙牆",
        "lines": [
          "名片籤槽都未開，族簿只是抄名來源。",
          "趙牆沒有被問願不願刻城門。"
        ],
        "decisionNode": "berserker.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "趙牆核名字撤下，原提名紙受限存。",
            "拒刻不取消自由資格。"
          ],
          "records": [
            "趙牆選留私物而非牆名。",
            "沒人將私選物再擺成公開英雄格。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "不想上紀念牆的人現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v10.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "圖員周點",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.m01.deep-material-trace",
        "title": "同色點下面的多路筆",
        "text": "顏料下漁村與城路筆線仍在。\n軍港點是同一次模板滾印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問圖員周點",
        "lines": [
          "周點沿舊軍港版刷顏色。",
          "他見原紙有不同去處，卻沒重刻版。"
        ]
      },
      {
        "id": "berserker.v10.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "同色點下面的多路筆",
        "lines": [
          "顏料下漁村與城路筆線仍在。",
          "軍港點是同一次模板滾印。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.m01.deep-material-trace"
      },
      {
        "id": "berserker.v10.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對同色點下面的多路筆的含意",
        "lines": [
          "版圖蓋住個人填寫差異。",
          "重核須回到原紙而非問為何變心。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v10.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "同色軍港點由舊模板覆蓋"
          },
          {
            "id": "assume",
            "label": "所有人原先都自願軍港"
          }
        ],
        "hint": "側光看顏料下多路筆線。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪圖員周點",
        "lines": [
          "版圖蓋住個人填寫差異。",
          "重核須回到原紙而非問為何變心。"
        ],
        "decisionNode": "berserker.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "周點揭舊模板，恢復各人所填點。",
            "聞樺核沒辨清的原字。"
          ],
          "records": [
            "周點給本人選可改的行程圖。",
            "不把改點寫成棄族。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "安置圖上的同色點現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v10.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "寄運人蘇匣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.m02.deep-material-trace",
        "title": "寄存契的可取紐",
        "text": "本人取回紐被新債條壓住。\n船票號與器具號原來獨立。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "寄存契的可取紐",
        "lines": [
          "本人取回紐被新債條壓住。",
          "船票號與器具號原來獨立。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.m02.deep-material-trace"
      },
      {
        "id": "berserker.v10.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問寄運人蘇匣",
        "lines": [
          "蘇匣只檢包裹安全，不收服役債。",
          "他指原規程有可取紐。"
        ]
      },
      {
        "id": "berserker.v10.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對寄存契的可取紐的含意",
        "lines": [
          "安全檢物不等於永久寄存。",
          "合法寄運應說明取回方法。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v10.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "寄存債條超出安全檢物"
          },
          {
            "id": "assume",
            "label": "付船票就同意永久繳械"
          }
        ],
        "hint": "比可取紐與獨立船票號。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪寄運人蘇匣",
        "lines": [
          "安全檢物不等於永久寄存。",
          "合法寄運應說明取回方法。"
        ],
        "decisionNode": "berserker.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "蘇匣按規程檢具，交可取回封條。",
            "本人可不採用倉方寄運。"
          ],
          "records": [
            "蘇匣給幾種合法寄法及價。",
            "選法不附港防義務。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "渡海前的寄存契現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v10.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "港棚匠何開",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.m03.deep-material-trace",
        "title": "鎖棚的向外逃生槽",
        "text": "逃生槽還在，新鎖跨槽裝。\n離港申請紙被壓在鎖簿底。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問港棚匠何開",
        "lines": [
          "何開畫開放出口，後來沒獲新圖。",
          "他不願以怕流亡替人決定留下。"
        ]
      },
      {
        "id": "berserker.v10.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "鎖棚的向外逃生槽",
        "lines": [
          "逃生槽還在，新鎖跨槽裝。",
          "離港申請紙被壓在鎖簿底。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.m03.deep-material-trace"
      },
      {
        "id": "berserker.v10.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對鎖棚的向外逃生槽的含意",
        "lines": [
          "鎖棚違背開放出口與離港意願。",
          "開門還須讓本人知道可選住處。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v10.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新鎖覆蓋原合法離港出口"
          },
          {
            "id": "assume",
            "label": "安置意味能為安全鎖人"
          }
        ],
        "hint": "對逃生槽與被壓離港紙。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪港棚匠何開",
        "lines": [
          "鎖棚違背開放出口與離港意願。",
          "開門還須讓本人知道可選住處。"
        ],
        "decisionNode": "berserker.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "何開去鎖保護通路，本人自由走。",
            "港方仍負正常照護責任。"
          ],
          "records": [
            "何開守自選渡口，先核每班可達。",
            "不登舟者也不送回鎖棚。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "自由港的鎖棚現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v10.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "票員童封",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.m04.deep-material-trace",
        "title": "付款據的雙聯孔",
        "text": "票與據孔可合，義務紙的孔另一規格。\n港防項未在原雙聯上。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "付款據的雙聯孔",
        "lines": [
          "票與據孔可合，義務紙的孔另一規格。",
          "港防項未在原雙聯上。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.m04.deep-material-trace"
      },
      {
        "id": "berserker.v10.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問票員童封",
        "lines": [
          "童封收了全款，沒說港防條。",
          "他保留付款雙聯，願核票不猜義務。"
        ]
      },
      {
        "id": "berserker.v10.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對付款據的雙聯孔的含意",
        "lines": [
          "付款成立在附義務之前。",
          "取票不能以補籤當作領物手續。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v10.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "港防義務不是原購票條件"
          },
          {
            "id": "assume",
            "label": "領票一定要接受後添義務"
          }
        ],
        "hint": "合雙聯孔，再看義務紙不同孔距。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪票員童封",
        "lines": [
          "付款成立在附義務之前。",
          "取票不能以補籤當作領物手續。"
        ],
        "decisionNode": "berserker.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "童封核已付票交本人，不重收手續費。",
            "附條件提出者具名說明。"
          ],
          "records": [
            "童封停發新增義務紙，核已扣票份數。",
            "未籤者不被列欠港務。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "扣在匣裡的船票現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v10.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "照護員柳隨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.m05.deep-material-trace",
        "title": "補助封內的轉介格",
        "text": "封內轉介格可填外岸醫者。\n居港貼條遮住轉介出口。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問照護員柳隨",
        "lines": [
          "柳隨原發的是舊傷照護補助。",
          "她不知道港監何時改成居港獎勵。"
        ]
      },
      {
        "id": "berserker.v10.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "補助封內的轉介格",
        "lines": [
          "封內轉介格可填外岸醫者。",
          "居港貼條遮住轉介出口。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.m05.deep-material-trace"
      },
      {
        "id": "berserker.v10.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對補助封內的轉介格的含意",
        "lines": [
          "補助設計允隨傷者轉介。",
          "離港照護仍要核真實接收醫者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v10.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "居港條件是補助外貼限制"
          },
          {
            "id": "assume",
            "label": "離港必然失去原舊傷補助"
          }
        ],
        "hint": "看原轉介格與後貼居港條。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪照護員柳隨",
        "lines": [
          "補助設計允隨傷者轉介。",
          "離港照護仍要核真實接收醫者。"
        ],
        "decisionNode": "berserker.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "柳隨核外岸接收後交轉介。",
            "本人不需回來出勤換藥。"
          ],
          "records": [
            "柳隨問留港或離港，醫者各核照護。",
            "沒有預勾全族留港。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "自由安置不是新兵舍現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "berserker.v10.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "廚工段淡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.s01.deep-material-trace",
        "title": "兩口鍋的味樣匙",
        "text": "鍋邊有清粥與辣菜兩把匙，表卻統一寫辣。\n段淡看孩子退碗才發現沒問口味。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "兩口鍋的味樣匙",
        "lines": [
          "鍋邊有清粥與辣菜兩把匙，表卻統一寫辣。",
          "段淡看孩子退碗才發現沒問口味。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪廚工段淡",
        "lines": [
          "鍋邊有清粥與辣菜兩把匙，表卻統一寫辣。",
          "段淡看孩子退碗才發現沒問口味。"
        ],
        "decisionNode": "berserker.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "段淡分鍋煮，清粥不用報特殊族類。",
            "辣菜仍給願吃的人。"
          ],
          "records": [
            "段淡逐人問口味，兒童也可改答。",
            "食量不拿族群平均代替。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "不吃辣的族人現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v10.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "繡課人柯針",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.s02.deep-material-trace",
        "title": "練習片的細針路",
        "text": "細針路連續，沒有折針和拉裂。\n柯針的報名書沒有排族群條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "練習片的細針路",
        "lines": [
          "細針路連續，沒有折針和拉裂。",
          "柯針的報名書沒有排族群條。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪繡課人柯針",
        "lines": [
          "細針路連續，沒有折針和拉裂。",
          "柯針的報名書沒有排族群條。"
        ],
        "decisionNode": "berserker.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "柯針按普通報名入課，不先評天性。",
            "教師糾的是針法不評血族。"
          ],
          "records": [
            "柯針試普通針具，壞了按一般工具辦。",
            "體驗不成額外族群考試。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "海邊的縫紉課現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v10.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "爐主鄭火",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.s03.deep-material-trace",
        "title": "爐腳的個人購號",
        "text": "爐腳購號與工錢收據同，安置清單無它。\n鄭火不願拿自己物當報恩抵押。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "爐腳的個人購號",
        "lines": [
          "爐腳購號與工錢收據同，安置清單無它。",
          "鄭火不願拿自己物當報恩抵押。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪爐主鄭火",
        "lines": [
          "爐腳購號與工錢收據同，安置清單無它。",
          "鄭火不願拿自己物當報恩抵押。"
        ],
        "decisionNode": "berserker.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "鄭火按購據帶爐，空屋設施另核。",
            "屋方不列忘恩評語。"
          ],
          "records": [
            "鄭火選搬運時段，避開公共通路。",
            "選日期不承諾長住港。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "搬回自己的爐子現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v10.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "住戶羅聲",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v10.s04.deep-material-trace",
        "title": "晨鐘表的全族聯孔",
        "text": "聯孔來自舊點兵版，住房約只有聯絡格。\n羅聲願留平安法，不願每天報名。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v10.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "晨鐘表的全族聯孔",
        "lines": [
          "聯孔來自舊點兵版，住房約只有聯絡格。",
          "羅聲願留平安法，不願每天報名。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v10.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪住戶羅聲",
        "lines": [
          "聯孔來自舊點兵版，住房約只有聯絡格。",
          "羅聲願留平安法，不願每天報名。"
        ],
        "decisionNode": "berserker.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "羅聲選定自報方式，可日後更換。",
            "聯絡沒有變每日軍名冊。"
          ],
          "records": [
            "羅聲核晨鐘名單停止現用。",
            "急訊仍能正常發，不再集體點兵。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "名字不在點名鍾裡現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "berserker.v11.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "返牌人賀路",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.m01.deep-material-trace",
        "title": "紀念封的舊役三孔",
        "text": "封內寫紀念，三地轉表卻穿舊役三孔。\n新鋪契用的是獨立修軸印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問返牌人賀路",
        "lines": [
          "賀路只託人寄紀念牌。",
          "他沒授權礦、星、海重新啟用役號。"
        ]
      },
      {
        "id": "berserker.v11.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "紀念封的舊役三孔",
        "lines": [
          "封內寫紀念，三地轉表卻穿舊役三孔。",
          "新鋪契用的是獨立修軸印。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.m01.deep-material-trace"
      },
      {
        "id": "berserker.v11.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對紀念封的舊役三孔的含意",
        "lines": [
          "轉表把物件紀念誤接成現役。",
          "修鋪人的現願須獨立核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v11.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊役聯孔誤接現用簿"
          },
          {
            "id": "assume",
            "label": "收到紀念牌就等於復役"
          }
        ],
        "hint": "比紀念封字與新鋪獨立印。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪返牌人賀路",
        "lines": [
          "轉表把物件紀念誤接成現役。",
          "修鋪人的現願須獨立核。"
        ],
        "decisionNode": "berserker.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "賀路核三地更正後各留停用回條。",
            "新鋪不收軍港召工。"
          ],
          "records": [
            "賀路取回原牌，自選留或回收。",
            "返牌不需先報鋪址。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "從礦井送到軍港的牌現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v11.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "送藥人嚴箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.m02.deep-material-trace",
        "title": "藥箱的單用轉籤",
        "text": "轉籤只封藥號，招募欄是外加薄頁。\n薄頁釘穿醫聯絡私格。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "藥箱的單用轉籤",
        "lines": [
          "轉籤只封藥號，招募欄是外加薄頁。",
          "薄頁釘穿醫聯絡私格。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.m02.deep-material-trace"
      },
      {
        "id": "berserker.v11.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送藥人嚴箱",
        "lines": [
          "嚴箱只轉藥，沒答應查人。",
          "她留原籤，上面沒有招募欄。"
        ]
      },
      {
        "id": "berserker.v11.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對藥箱的單用轉籤的含意",
        "lines": [
          "轉藥途徑被改作查人路徑。",
          "停止誤用不能中斷正常送藥。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v11.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "醫聯絡被越用途接入招募"
          },
          {
            "id": "assume",
            "label": "有箱號就有權問所有病人"
          }
        ],
        "hint": "分原單用轉籤與外加招募頁。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送藥人嚴箱",
        "lines": [
          "轉藥途徑被改作查人路徑。",
          "停止誤用不能中斷正常送藥。"
        ],
        "decisionNode": "berserker.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "嚴箱停外查，藥按原授權繼續送。",
            "井泉不因護隱私斷照護。"
          ],
          "records": [
            "嚴箱請本人重核可轉範圍。",
            "不答新範圍仍保舊獲准送藥。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "穿過林界的藥箱現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v11.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "港路人康拒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.m03.deep-material-trace",
        "title": "追役車的失效輪籤",
        "text": "輪簽寫舊徵募號，撤令日刻在旁。\n通行原契沒有新服役章。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問港路人康拒",
        "lines": [
          "康拒在三岸見同一追車。",
          "他只留輪籤拓，不知全車成員。"
        ]
      },
      {
        "id": "berserker.v11.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "追役車的失效輪籤",
        "lines": [
          "輪簽寫舊徵募號，撤令日刻在旁。",
          "通行原契沒有新服役章。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.m03.deep-material-trace"
      },
      {
        "id": "berserker.v11.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對追役車的失效輪籤的含意",
        "lines": [
          "車令引用已失效徵募。",
          "護通行還須通知各岸不再接舊號。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v11.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊號不能產生新的服役權"
          },
          {
            "id": "assume",
            "label": "跨岸車令天然有效"
          }
        ],
        "hint": "比輪籤號與撤令日。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪港路人康拒",
        "lines": [
          "車令引用已失效徵募。",
          "護通行還須通知各岸不再接舊號。"
        ],
        "decisionNode": "berserker.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "康拒護自由車過岸，舊追車另核。",
            "不向被追者索新同意證明。"
          ],
          "records": [
            "康拒給各岸拒役窗撤號樣。",
            "拒役回條各自核收，不公開全族名單。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "舊役追車跨三岸現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v11.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "冊匠尹戶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.m04.deep-material-trace",
        "title": "合冊中裁去的籤翼",
        "text": "每翼有不同個人拒格與簽印。\n合冊戶主籤只跨空白彙總頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "合冊中裁去的籤翼",
        "lines": [
          "每翼有不同個人拒格與簽印。",
          "合冊戶主籤只跨空白彙總頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.m04.deep-material-trace"
      },
      {
        "id": "berserker.v11.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問冊匠尹戶",
        "lines": [
          "尹戶被叫按姓合冊。",
          "他知道同姓不等於一戶，留下裁翼。"
        ]
      },
      {
        "id": "berserker.v11.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對合冊中裁去的籤翼的含意",
        "lines": [
          "彙總籤不能覆蓋已裁的個人意思。",
          "保紙須保原順序而不是隻留一堆翼。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v11.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "合冊缺了個人授權鏈"
          },
          {
            "id": "assume",
            "label": "同姓戶主自然能同意全員"
          }
        ],
        "hint": "對個人翼與戶主彙總籤的不同頁面。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪冊匠尹戶",
        "lines": [
          "彙總籤不能覆蓋已裁的個人意思。",
          "保紙須保原順序而不是隻留一堆翼。"
        ],
        "decisionNode": "berserker.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "尹戶按原頁序裝回護冊。",
            "聞樺請每人核涉己翼。"
          ],
          "records": [
            "尹戶停釋合冊，通知已收到的區域。",
            "不給合冊新名字代替個人拒絕。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "轉運監的合併名冊現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v11.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "議事人葉散",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.m05.deep-material-trace",
        "title": "代表席的可拆小牌",
        "text": "席牌各自可拆，授權紙也各有撤回口。\n統一全族條只是後來裝的橫杆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問議事人葉散",
        "lines": [
          "葉散想只代一個村，不代全族。",
          "他怕說退出會讓大家沒面子。"
        ]
      },
      {
        "id": "berserker.v11.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "代表席的可拆小牌",
        "lines": [
          "席牌各自可拆，授權紙也各有撤回口。",
          "統一全族條只是後來裝的橫杆。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.m05.deep-material-trace"
      },
      {
        "id": "berserker.v11.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對代表席的可拆小牌的含意",
        "lines": [
          "代表是個別可撤授權。",
          "議事便利不能把橫杆變永久約束。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v11.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "統一橫杆不替代個人代表授權"
          },
          {
            "id": "assume",
            "label": "一人任代表就代表永遠全族"
          }
        ],
        "hint": "對可拆牌與獨立撤回口。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪議事人葉散",
        "lines": [
          "代表是個別可撤授權。",
          "議事便利不能把橫杆變永久約束。"
        ],
        "decisionNode": "berserker.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "葉散在自願議事中只說已獲准的事。",
            "未參加者不列缺席役名。"
          ],
          "records": [
            "葉散給各人選區域聯絡，只記授權範圍。",
            "退出族網仍能正常旅行。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "族人不再列隊現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "berserker.v11.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "攝影人許照",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.s01.deep-material-trace",
        "title": "照片背的用途章",
        "text": "章寫紀念，新招募說詞貼在其上。\n許照沒再次問照片內三人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "照片背的用途章",
        "lines": [
          "章寫紀念，新招募說詞貼在其上。",
          "許照沒再次問照片內三人。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪攝影人許照",
        "lines": [
          "章寫紀念，新招募說詞貼在其上。",
          "許照沒再次問照片內三人。"
        ],
        "decisionNode": "berserker.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "許照撤招募展示，原紀念圖受限留。",
            "換職業者不再被寫作備戰。"
          ],
          "records": [
            "許照逐人核新說明，拒的人遮去識別。",
            "不拿多數同意代全圖授權。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "兩地的同一張照片現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v11.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "種子主白圃",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.s02.deep-material-trace",
        "title": "菜種袋的園土層",
        "text": "袋底園土與種植單同，軍糧袋是幹封。\n白圃只帶自用種，不領戰糧份。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "菜種袋的園土層",
        "lines": [
          "袋底園土與種植單同，軍糧袋是幹封。",
          "白圃只帶自用種，不領戰糧份。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪種子主白圃",
        "lines": [
          "袋底園土與種植單同，軍糧袋是幹封。",
          "白圃只帶自用種，不領戰糧份。"
        ],
        "decisionNode": "berserker.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "白圃按普通種子放行，不補役證。",
            "軍糧誤扣欄撤出。"
          ],
          "records": [
            "白圃核品種，用途按自己紙。",
            "驗種不轉為軍務查人。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "跨界的一袋菜種現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v11.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "婚宴人喬喜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.s03.deep-material-trace",
        "title": "邀帖的各自到場線",
        "text": "線畫家門至飯席，不經軍營。\n喬喜沒有要求親屬乘營車。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "邀帖的各自到場線",
        "lines": [
          "線畫家門至飯席，不經軍營。",
          "喬喜沒有要求親屬乘營車。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪婚宴人喬喜",
        "lines": [
          "線畫家門至飯席，不經軍營。",
          "喬喜沒有要求親屬乘營車。"
        ],
        "decisionNode": "berserker.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "喬喜撤強制營車，親屬自由到場。",
            "新人不替全族組織列隊。"
          ],
          "records": [
            "喬喜提供可選返程車，沒上車者也可散席。",
            "婚宴不生成役名單。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "不同路的婚宴現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v11.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "鍋房人盧址",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v11.s04.deep-material-trace",
        "title": "召令下的停用爐票",
        "text": "爐票寫舊屋停用，召令仍套役封。\n盧址不知羅嫂新屋，也沒權代查。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v11.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "召令下的停用爐票",
        "lines": [
          "爐票寫舊屋停用，召令仍套役封。",
          "盧址不知羅嫂新屋，也沒權代查。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v11.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鍋房人盧址",
        "lines": [
          "爐票寫舊屋停用，召令仍套役封。",
          "盧址不知羅嫂新屋，也沒權代查。"
        ],
        "decisionNode": "berserker.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "盧址退回無效令，保留送錯日期。",
            "不把遷居人記逃役。"
          ],
          "records": [
            "盧址按羅嫂允許的法通知有舊令。",
            "通知不問新鍋房在哪。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "找不到人的舊命令現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "berserker.v12.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "簿匠齊空",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.m01.deep-material-trace",
        "title": "職業印版的戰字凸",
        "text": "戰字凸起與舊兵舍版同。\n本人手寫職業被壓在淺墨下。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問簿匠齊空",
        "lines": [
          "齊空沿用舊版，第一格自動落戰字。",
          "他看見木匠被退才去找新約。"
        ]
      },
      {
        "id": "berserker.v12.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "職業印版的戰字凸",
        "lines": [
          "戰字凸起與舊兵舍版同。",
          "本人手寫職業被壓在淺墨下。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.m01.deep-material-trace"
      },
      {
        "id": "berserker.v12.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對職業印版的戰字凸的含意",
        "lines": [
          "格式預設戰士，不是本人選錯。",
          "取消必填也須保原可自述的內容。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v12.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "職業欄由舊版誤定"
          },
          {
            "id": "assume",
            "label": "族人只能填祖傳戰士"
          }
        ],
        "hint": "對版凸與被壓個人手寫。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪簿匠齊空",
        "lines": [
          "格式預設戰士，不是本人選錯。",
          "取消必填也須保原可自述的內容。"
        ],
        "decisionNode": "berserker.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "齊空開普通職業格，讓本人自填。",
            "木匠不用戰職作兼職證明。"
          ],
          "records": [
            "齊空取消必填，願寫者仍可留。",
            "自由不再需要證明新職業。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "自由簿的第一格現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v12.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "工坊人鍾離",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.m02.deep-material-trace",
        "title": "開工鐘下的出口釘",
        "text": "開工釘板有出口線卻未掛聯絡牌。\n離場鈕封在備用工具袋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "開工鐘下的出口釘",
        "lines": [
          "開工釘板有出口線卻未掛聯絡牌。",
          "離場鈕封在備用工具袋。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.m02.deep-material-trace"
      },
      {
        "id": "berserker.v12.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問工坊人鍾離",
        "lines": [
          "鍾離簽過可離場，找不到誰辦。",
          "他怕敲錯鐘又被算集合。"
        ]
      },
      {
        "id": "berserker.v12.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對開工鐘下的出口釘的含意",
        "lines": [
          "離場許可權未落實為可用操作。",
          "公佈須實際試得到人。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v12.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "離場工具被藏作備用而不可達"
          },
          {
            "id": "assume",
            "label": "沒鈴代表合約取消了離場權"
          }
        ],
        "hint": "核工具袋離場鈕與出口線。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪工坊人鍾離",
        "lines": [
          "離場許可權未落實為可用操作。",
          "公佈須實際試得到人。"
        ],
        "decisionNode": "berserker.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "鍾離試即時離場，值者當面接交接。",
            "開工鐘不用來懲拒班。"
          ],
          "records": [
            "鍾離只交自己選的借工具。",
            "個人物不自動扣到下一工。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "沒有離場鈴的工坊現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v12.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "街口人鄒散",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.m03.deep-material-trace",
        "title": "營車上的拒報折片",
        "text": "折片核印有效，車上名板卻寫無異議。\n名板同筆預填，沒有本人籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問街口人鄒散",
        "lines": [
          "鄒散收到拒役回條，不願赴集合。",
          "他被推上車前把折片留街邊。"
        ]
      },
      {
        "id": "berserker.v12.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "營車上的拒報折片",
        "lines": [
          "折片核印有效，車上名板卻寫無異議。",
          "名板同筆預填，沒有本人籤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.m03.deep-material-trace"
      },
      {
        "id": "berserker.v12.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對營車上的拒報折片的含意",
        "lines": [
          "車名板不能消掉現行拒報。",
          "接人後須各自歸物，不再集體送村。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v12.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "營車忽略有效個人拒役"
          },
          {
            "id": "assume",
            "label": "上了車就算改口自願"
          }
        ],
        "hint": "比有效折片與空簽名板。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪街口人鄒散",
        "lines": [
          "車名板不能消掉現行拒報。",
          "接人後須各自歸物，不再集體送村。"
        ],
        "decisionNode": "berserker.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "鄒散和其他人逐一出車，自己選散走方向。",
            "聞樺不再點整隊。"
          ],
          "records": [
            "鄒散在街口留可達求援者，不要求報族籍。",
            "沒集合也正常領生活服務。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "又一次的全族集合現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v12.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "紙匠焦拒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.m04.deep-material-trace",
        "title": "撕紙的順格殘邊",
        "text": "殘邊編號連續，接受欄完整。\n撕口精準繞過每個拒絕印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "撕紙的順格殘邊",
        "lines": [
          "殘邊編號連續，接受欄完整。",
          "撕口精準繞過每個拒絕印。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.m04.deep-material-trace"
      },
      {
        "id": "berserker.v12.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問紙匠焦拒",
        "lines": [
          "焦拒看見只撕拒役格。",
          "他不知族吏想何時發新令，保留邊條。"
        ]
      },
      {
        "id": "berserker.v12.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對撕紙的順格殘邊的含意",
        "lines": [
          "不是平均銷舊紙，針對拒絕證據。",
          "保副本還須讓當事人核範圍。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v12.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "撕紙選擇性抹去拒役格"
          },
          {
            "id": "assume",
            "label": "平安後所有原紙都無用"
          }
        ],
        "hint": "比完整接受欄與繞拒印的撕口。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪紙匠焦拒",
        "lines": [
          "不是平均銷舊紙，針對拒絕證據。",
          "保副本還須讓當事人核範圍。"
        ],
        "decisionNode": "berserker.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "焦拒按號給本人核副本。",
            "沒副本者留待核，不猜拒答。"
          ],
          "records": [
            "焦拒保撕邊與新令時序。",
            "族吏具名說明，不拿毀紙叫人再籤。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "被撕的拒役紙現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v12.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "木工許明",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.m05.deep-material-trace",
        "title": "待調錶旁的木刨花",
        "text": "刨花封在工坊貨籤，待調錶還是空格。\n新菜種紙沒有糧役印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問木工許明",
        "lines": [
          "許明帶哥哥鋪裡的小凳。",
          "「他說這回不用送回軍營了。」"
        ]
      },
      {
        "id": "berserker.v12.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "待調錶旁的木刨花",
        "lines": [
          "刨花封在工坊貨籤，待調錶還是空格。",
          "新菜種紙沒有糧役印。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.m05.deep-material-trace"
      },
      {
        "id": "berserker.v12.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對待調錶旁的木刨花的含意",
        "lines": [
          "日常工作已不依待調錶。",
          "互助聯絡也應能退出，不替人安排未來。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v12.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "族網只可幫助不能再排程人生"
          },
          {
            "id": "assume",
            "label": "保留聯絡就預設可調服役"
          }
        ],
        "hint": "對工坊籤與空待調格，核授權範圍。"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪木工許明",
        "lines": [
          "日常工作已不依待調錶。",
          "互助聯絡也應能退出，不替人安排未來。"
        ],
        "decisionNode": "berserker.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "許明留自願借工具聯絡，拒借也可留網。",
            "羅嫂種菜不列軍糧任務。"
          ],
          "records": [
            "許明退族網名，普通工坊聯絡仍可選擇。",
            "聞樺放下調錶，不追問去哪。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "赤血各有明天現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "berserker.v12.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "畫匠袁冊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.s01.deep-material-trace",
        "title": "展詞中的後貼贊字",
        "text": "作品標題先寫好，文雅贊字另貼。\n袁冊想展畫，不想替族群受評。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "展詞中的後貼贊字",
        "lines": [
          "作品標題先寫好，文雅贊字另貼。",
          "袁冊想展畫，不想替族群受評。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪畫匠袁冊",
        "lines": [
          "作品標題先寫好，文雅贊字另貼。",
          "袁冊想展畫，不想替族群受評。"
        ],
        "decisionNode": "berserker.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "袁冊按作品辦展，撤族性讚詞。",
            "畫好壞只談筆法。"
          ],
          "records": [
            "袁冊逐句核展詞，自己選不述過去。",
            "拒一段不取消畫展。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "不再藏起來的畫冊現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v12.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "短客陶三",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.s02.deep-material-trace",
        "title": "三日客牌的空常住釘",
        "text": "客牌有三日孔，常住釘尚未啟用。\n陶三的城鋪票仍有效。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "三日客牌的空常住釘",
        "lines": [
          "客牌有三日孔，常住釘尚未啟用。",
          "陶三的城鋪票仍有效。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪短客陶三",
        "lines": [
          "客牌有三日孔，常住釘尚未啟用。",
          "陶三的城鋪票仍有效。"
        ],
        "decisionNode": "berserker.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "陶三核短住登記，到日可自由走。",
            "族親不代寫永久回鄉。"
          ],
          "records": [
            "陶三自定離日，牌上改時刻。",
            "改一日不變終身返鄉。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "回鄉只住三天的人現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v12.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "斧主孔織",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.s03.deep-material-trace",
        "title": "舊斧的個人銅價印",
        "text": "價印與個人購據合，公器沒有此私印。\n孔織要換織機，沒動族庫兵器。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "舊斧的個人銅價印",
        "lines": [
          "價印與個人購據合，公器沒有此私印。",
          "孔織要換織機，沒動族庫兵器。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪斧主孔織",
        "lines": [
          "價印與個人購據合，公器沒有此私印。",
          "孔織要換織機，沒動族庫兵器。"
        ],
        "decisionNode": "berserker.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "孔織照普通交易賣斧，自己核價。",
            "自由出售不算賣族榮譽。"
          ],
          "records": [
            "孔織選擇託存而暫不賣，可再改。",
            "託存不授權借上戰場。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "可以賣掉的舊斧現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "berserker.v12.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "飯客莫今",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v12.s04.deep-material-trace",
        "title": "訪談紙的空釋出角",
        "text": "訪紙釋出角空，飯單隻含菜名。\n莫今寫下今天的魚，沒籤舊役訪問。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v12.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "訪談紙的空釋出角",
        "lines": [
          "訪紙釋出角空，飯單隻含菜名。",
          "莫今寫下今天的魚，沒籤舊役訪問。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v12.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪飯客莫今",
        "lines": [
          "訪紙釋出角空，飯單隻含菜名。",
          "莫今寫下今天的魚，沒籤舊役訪問。"
        ],
        "decisionNode": "berserker.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "莫今吃飯不被盤問過去。",
            "來客願聽就談菜，不追加錄稿。"
          ],
          "records": [
            "莫今只准聊今天口味，回憶不入冊。",
            "改話題不用解釋傷痛。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "今日不想說過去現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "shadow.v02.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "封筒人易蠟",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.m01.deep-material-trace",
        "title": "舊封下的細絹",
        "text": "舊蠟夾細絹，新蠟直接覆舊層。\n絹邊三名批註仍在舊層內。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問封筒人易蠟",
        "lines": [
          "易蠟只補新封，沒拆原詞。",
          "她願核蠟，不代猜誰寫供詞。"
        ]
      },
      {
        "id": "shadow.v02.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舊封下的細絹",
        "lines": [
          "舊蠟夾細絹，新蠟直接覆舊層。",
          "絹邊三名批註仍在舊層內。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.m01.deep-material-trace"
      },
      {
        "id": "shadow.v02.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舊封下的細絹的含意",
        "lines": [
          "新封蓋住舊批註，未證其失效。",
          "要讀到哪層仍由核定範圍決定。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v02.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊批註早於新封仍可核"
          },
          {
            "id": "assume",
            "label": "新封必然取代全部舊內容"
          }
        ],
        "hint": "比夾絹層與直接覆蠟層。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪封筒人易蠟",
        "lines": [
          "新封蓋住舊批註，未證其失效。",
          "要讀到哪層仍由核定範圍決定。"
        ],
        "decisionNode": "shadow.v02.m01.decision",
        "linesByChoice": {
          "people": [
            "易蠟分託兩層，不重融為一封。",
            "遊簡保留批註時序。"
          ],
          "records": [
            "易蠟先問證人準讀哪段。",
            "拒讀家庭句不影響查執令責任。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "巖縫裡的供詞筒現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "shadow.v02.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "遞箱人柳箱",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.m02.deep-material-trace",
        "title": "址行的藥繩壓紋",
        "text": "新址行壓在藥繩拓紋旁，正文早已乾。\n供詞原封無地址附件。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "址行的藥繩壓紋",
        "lines": [
          "新址行壓在藥繩拓紋旁，正文早已乾。",
          "供詞原封無地址附件。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.m02.deep-material-trace"
      },
      {
        "id": "shadow.v02.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問遞箱人柳箱",
        "lines": [
          "柳箱只寄藥，沒有轉址授權。",
          "她認得供詞尾的藥繩印。"
        ]
      },
      {
        "id": "shadow.v02.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對址行的藥繩壓紋的含意",
        "lines": [
          "醫療送藥資訊被添進供詞。",
          "刪現用址須保受限來源鏈。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v02.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新址來自額外醫療轉送"
          },
          {
            "id": "assume",
            "label": "正文沒寫就可以任添現址"
          }
        ],
        "hint": "對藥繩紋、墨幹次序與原封附件。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪遞箱人柳箱",
        "lines": [
          "醫療送藥資訊被添進供詞。",
          "刪現用址須保受限來源鏈。"
        ],
        "decisionNode": "shadow.v02.m02.decision",
        "linesByChoice": {
          "people": [
            "柳箱核現用地址撤下，藥路仍安全可用。",
            "證人不需另交新址。"
          ],
          "records": [
            "柳箱分列轉藥與轉詞經手。",
            "聶秋只公開職務，不貼收藥住處。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "供詞沒有說出的住址現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "shadow.v02.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "匣工餘層",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.m03.deep-material-trace",
        "title": "下匣裡的舊折板",
        "text": "下匣板槽與真頁折角合。\n上匣假頁平整，沒有折板號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問匣工餘層",
        "lines": [
          "餘層替原頁做了折板。",
          "他看移庫單把板叫作廢木。"
        ]
      },
      {
        "id": "shadow.v02.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "下匣裡的舊折板",
        "lines": [
          "下匣板槽與真頁折角合。",
          "上匣假頁平整，沒有折板號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.m03.deep-material-trace"
      },
      {
        "id": "shadow.v02.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對下匣裡的舊折板的含意",
        "lines": [
          "下匣保護的是原頁而非廢物。",
          "救匣後還需核頁完整，不能只認匣。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v02.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "原頁隨專用折板藏下匣"
          },
          {
            "id": "assume",
            "label": "上匣受護所以才是真頁"
          }
        ],
        "hint": "合折角與折板槽，不以護衛選擇當證據。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪匣工餘層",
        "lines": [
          "下匣保護的是原頁而非廢物。",
          "救匣後還需核頁完整，不能只認匣。"
        ],
        "decisionNode": "shadow.v02.m03.decision",
        "linesByChoice": {
          "people": [
            "餘層託下匣避溼，遊簡核頁角。",
            "證人的私字只按授權讀。"
          ],
          "records": [
            "餘層停紙車留貨號，普通廢木另列。",
            "真頁原封不重新作假封。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "移庫車上的真頁現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "shadow.v02.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "磨版人高銅",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.m04.deep-material-trace",
        "title": "銅版內的刮字屑",
        "text": "責任凹槽夾殘字屑，住址欄無刮痕。\n印樣原名位置與屑形合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "銅版內的刮字屑",
        "lines": [
          "責任凹槽夾殘字屑，住址欄無刮痕。",
          "印樣原名位置與屑形合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.m04.deep-material-trace"
      },
      {
        "id": "shadow.v02.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問磨版人高銅",
        "lines": [
          "高銅沒寫改版令，只磨字。",
          "「有屑，能看見原來不是空的。」"
        ]
      },
      {
        "id": "shadow.v02.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對銅版內的刮字屑的含意",
        "lines": [
          "版被選擇性刮責任欄。",
          "沒有理由繼續保留活人住址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v02.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "責任被刮而私人址未刪"
          },
          {
            "id": "assume",
            "label": "整版都因損壞均勻磨平"
          }
        ],
        "hint": "比兩個欄的刮痕與原樣字位。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪磨版人高銅",
        "lines": [
          "版被選擇性刮責任欄。",
          "沒有理由繼續保留活人住址。"
        ],
        "decisionNode": "shadow.v02.m04.decision",
        "linesByChoice": {
          "people": [
            "高銅分存令與屑，公開範圍先核。",
            "亡者責任名不由新版抹掉。"
          ],
          "records": [
            "高銅安全作證，只說親做的磨字。",
            "家屬址不作為他的作證附頁。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "刻掉名字的銅版現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "shadow.v02.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "封皮人陸號",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.m05.deep-material-trace",
        "title": "舊封皮的姓名套窗",
        "text": "核定代號紙能放內頁，舊套窗卻露真名。\n印前樣只試視窗，未核私頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問封皮人陸號",
        "lines": [
          "陸號沿用了舊庫姓名套窗。",
          "她沒收到只用代號的版樣。"
        ]
      },
      {
        "id": "shadow.v02.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "舊封皮的姓名套窗",
        "lines": [
          "核定代號紙能放內頁，舊套窗卻露真名。",
          "印前樣只試視窗，未核私頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.m05.deep-material-trace"
      },
      {
        "id": "shadow.v02.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舊封皮的姓名套窗的含意",
        "lines": [
          "洩名來自封皮對位未檢查。",
          "公開責任與私原詞要有不同封皮。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v02.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊套窗暴露已核私存真名"
          },
          {
            "id": "assume",
            "label": "內頁用代號就必然全冊安全"
          }
        ],
        "hint": "合套窗與真名位置，看外面能讀到哪行。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪封皮人陸號",
        "lines": [
          "洩名來自封皮對位未檢查。",
          "公開責任與私原詞要有不同封皮。"
        ],
        "decisionNode": "shadow.v02.m05.decision",
        "linesByChoice": {
          "people": [
            "陸號改代號窗，逐冊核外封。",
            "原責任內容不因護名而縮水。"
          ],
          "records": [
            "陸號做公私不同號封皮。",
            "閱私原詞仍按本人獲準範圍。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "礦窟供詞由本人核定現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "study"
    ]
  },
  "shadow.v02.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "照片主餘影",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.s01.deep-material-trace",
        "title": "相片角的借照孔",
        "text": "孔距對本人辨物卡，展牆孔另大一倍。\n餘影沒有把孩子小名授權展示。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "相片角的借照孔",
        "lines": [
          "孔距對本人辨物卡，展牆孔另大一倍。",
          "餘影沒有把孩子小名授權展示。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪照片主餘影",
        "lines": [
          "孔距對本人辨物卡，展牆孔另大一倍。",
          "餘影沒有把孩子小名授權展示。"
        ],
        "decisionNode": "shadow.v02.s01.decision",
        "linesByChoice": {
          "people": [
            "餘影收原照，借照記標已還。",
            "照片不留作新安全屋識別。"
          ],
          "records": [
            "餘影只准裁物件一角，字背不拍。",
            "裁圖仍由本人核範圍。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "礦塵中的舊照片現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "shadow.v02.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "補詞人陶筆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.s02.deep-material-trace",
        "title": "代號封的落筆記",
        "text": "代號封有原約定的落筆先後記。\n陶筆不願報真名來取自己補詞。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "代號封的落筆記",
        "lines": [
          "代號封有原約定的落筆先後記。",
          "陶筆不願報真名來取自己補詞。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪補詞人陶筆",
        "lines": [
          "代號封有原約定的落筆先後記。",
          "陶筆不願報真名來取自己補詞。"
        ],
        "decisionNode": "shadow.v02.s02.decision",
        "linesByChoice": {
          "people": [
            "陶筆按私記取信，庫吏不補實名。",
            "補詞權與公開名無關。"
          ],
          "records": [
            "陶筆換核記，舊記受限停用。",
            "連羽只更新授權聯絡。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "寄給代號的補筆現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "shadow.v02.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "刻匠吳門",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.s03.deep-material-trace",
        "title": "工房號的付款副籤",
        "text": "副籤只寫結工款，公開稿卻抄到門號。\n吳門願公開職務，不準追到寢房。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "工房號的付款副籤",
        "lines": [
          "副籤只寫結工款，公開稿卻抄到門號。",
          "吳門願公開職務，不準追到寢房。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪刻匠吳門",
        "lines": [
          "副籤只寫結工款，公開稿卻抄到門號。",
          "吳門願公開職務，不準追到寢房。"
        ],
        "decisionNode": "shadow.v02.s03.decision",
        "linesByChoice": {
          "people": [
            "吳門核撤工房門號，工價仍照據結。",
            "查責不靠私宅地點。"
          ],
          "records": [
            "吳門列公務受詢視窗與時段。",
            "來問者不必知道他住哪。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "封皮上的工房號現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "shadow.v02.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "家屬顧樣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v02.s04.deep-material-trace",
        "title": "印樣上的自由領記",
        "text": "印樣領格寫可選，平反正本另封。\n顧樣沒認領，不代表拒收結論。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v02.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "印樣上的自由領記",
        "lines": [
          "印樣領格寫可選，平反正本另封。",
          "顧樣沒認領，不代表拒收結論。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v02.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v02.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪家屬顧樣",
        "lines": [
          "印樣領格寫可選，平反正本另封。",
          "顧樣沒認領，不代表拒收結論。"
        ],
        "decisionNode": "shadow.v02.s04.decision",
        "linesByChoice": {
          "people": [
            "顧樣不收印樣，領冊不填異常。",
            "正式結論仍完整送達。"
          ],
          "records": [
            "顧樣選受限私存，授權不含借展。",
            "紀念物不強作平反身份證。"
          ]
        }
      }
    ],
    "rooms": [
      "玄石洞窟接應站",
      "不想收藏的印樣現場",
      "玄石洞窟覆核室"
    ],
    "roomTypes": [
      "home",
      "forge",
      "inn"
    ]
  },
  "shadow.v03.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "拆屋人梁遷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.m01.deep-material-trace",
        "title": "信袋後的退租紙",
        "text": "半信背夾本人退租記，箱釦完整。\n屋內無破鎖或拖拽層。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拆屋人梁遷",
        "lines": [
          "梁遷搬過箱，只核物件數。",
          "他沒有同意把退租人列失蹤。"
        ]
      },
      {
        "id": "shadow.v03.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "信袋後的退租紙",
        "lines": [
          "半信背夾本人退租記，箱釦完整。",
          "屋內無破鎖或拖拽層。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.m01.deep-material-trace"
      },
      {
        "id": "shadow.v03.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對信袋後的退租紙的含意",
        "lines": [
          "搬遷痕不能單獨證明安全或受押。",
          "核平安須依許可聯絡，不沿箱號追址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v03.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "目前只證自定搬遷而非強押"
          },
          {
            "id": "assume",
            "label": "沒抓痕便可宣佈一切平安"
          }
        ],
        "hint": "區分退租紙能證的意思與未知安危。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪拆屋人梁遷",
        "lines": [
          "搬遷痕不能單獨證明安全或受押。",
          "核平安須依許可聯絡，不沿箱號追址。"
        ],
        "decisionNode": "shadow.v03.m01.decision",
        "linesByChoice": {
          "people": [
            "梁遷按舊約轉平安詢問，不索新屋。",
            "唐青接受只回核收記。"
          ],
          "records": [
            "梁遷撤無據失蹤稿，保留待核安危。",
            "不公開退租紙裡的私人字。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "林屋裡沒燒盡的信現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "shadow.v03.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "樹匠簡皮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.m02.deep-material-trace",
        "title": "刻姓裡的舊導圖屑",
        "text": "姓槽夾舊導圖紙屑，箭向已封小徑。\n新路牌沒有這組箭。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "刻姓裡的舊導圖屑",
        "lines": [
          "姓槽夾舊導圖紙屑，箭向已封小徑。",
          "新路牌沒有這組箭。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.m02.deep-material-trace"
      },
      {
        "id": "shadow.v03.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問樹匠簡皮",
        "lines": [
          "簡皮只清過樹皮，不知誰住舊屋。",
          "他願比圖，不帶人尋地址。"
        ]
      },
      {
        "id": "shadow.v03.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對刻姓裡的舊導圖屑的含意",
        "lines": [
          "舊訪客圖仍在暴露撤用安全屋。",
          "遮字也要核圖副本流向。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v03.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "刻姓來自現已撤用的舊圖"
          },
          {
            "id": "assume",
            "label": "有箭就證明證人仍住那兒"
          }
        ],
        "hint": "對槽內舊圖屑與封閉小徑。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪樹匠簡皮",
        "lines": [
          "舊訪客圖仍在暴露撤用安全屋。",
          "遮字也要核圖副本流向。"
        ],
        "decisionNode": "shadow.v03.m02.decision",
        "linesByChoice": {
          "people": [
            "簡皮遮識別字保留受限拓。",
            "新住戶不繼承舊證人身份。"
          ],
          "records": [
            "簡皮按獲准聯絡通知住戶。",
            "通知不問姓名與遷入緣由。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "印在樹皮上的姓現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "shadow.v03.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "藥棚人章遮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.m03.deep-material-trace",
        "title": "搜車旗的舊會面結",
        "text": "旗籤只列舊會面日期，同姓名頁後添。\n病棚現接單沒有搜人欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問藥棚人章遮",
        "lines": [
          "章遮只接普通病人。",
          "搜旗繩結是舊一次會面記，不是今授權。"
        ]
      },
      {
        "id": "shadow.v03.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "搜車旗的舊會面結",
        "lines": [
          "旗籤只列舊會面日期，同姓名頁後添。",
          "病棚現接單沒有搜人欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.m03.deep-material-trace"
      },
      {
        "id": "shadow.v03.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對搜車旗的舊會面結的含意",
        "lines": [
          "一次會面委託被擴大成同姓搜人。",
          "護棚不阻自願核證的安全通道。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v03.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "搜人超出一次會面的範圍"
          },
          {
            "id": "assume",
            "label": "同姓病人都可視作舊證人"
          }
        ],
        "hint": "比原日期與後添同姓名頁。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪藥棚人章遮",
        "lines": [
          "一次會面委託被擴大成同姓搜人。",
          "護棚不阻自願核證的安全通道。"
        ],
        "decisionNode": "shadow.v03.m03.decision",
        "linesByChoice": {
          "people": [
            "章遮守普通診門，不讓病人被點姓帶走。",
            "醫療安排照常由醫者做。"
          ],
          "records": [
            "章遮給願核者側間，姓名不喊公開。",
            "拒核不影響病床。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "追到藥棚的車現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "shadow.v03.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "繪路人呂跡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.m04.deep-material-trace",
        "title": "腳印圖的訪談針孔",
        "text": "私售圖的針孔和維護圖相同，紙背連著訪談頁。\n售圖多了證人屋箭。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "腳印圖的訪談針孔",
        "lines": [
          "私售圖的針孔和維護圖相同，紙背連著訪談頁。",
          "售圖多了證人屋箭。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.m04.deep-material-trace"
      },
      {
        "id": "shadow.v03.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問繪路人呂跡",
        "lines": [
          "呂跡曾交藥路維護圖。",
          "他不知副本怎到買主手裡。"
        ]
      },
      {
        "id": "shadow.v03.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對腳印圖的訪談針孔的含意",
        "lines": [
          "維護資料被移作追人地圖。",
          "截圖還需記錄額外箭頭何時加入。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v03.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "售圖越過原藥路用途"
          },
          {
            "id": "assume",
            "label": "道路圖隨賣都不需授權"
          }
        ],
        "hint": "對針孔與額外私人屋箭。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪繪路人呂跡",
        "lines": [
          "維護資料被移作追人地圖。",
          "截圖還需記錄額外箭頭何時加入。"
        ],
        "decisionNode": "shadow.v03.m04.decision",
        "linesByChoice": {
          "people": [
            "呂跡收回售圖封存，不公開整路線。",
            "唐青的住處不成展示證據。"
          ],
          "records": [
            "呂跡列抄圖及加箭環節，職務公開。",
            "原採藥訪談私句不全文釋出。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "拿去出售的腳印圖現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "shadow.v03.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "再訪人葉詞",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.m05.deep-material-trace",
        "title": "聯絡紙的可退摺頁",
        "text": "聯絡紙留可改日期折頁，當前已折回。\n原詞責任段未被撤回。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問再訪人葉詞",
        "lines": [
          "葉詞曾答應再訪，今天不願新談。",
          "她只願核已經說過的詞。"
        ]
      },
      {
        "id": "shadow.v03.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "聯絡紙的可退摺頁",
        "lines": [
          "聯絡紙留可改日期折頁，當前已折回。",
          "原詞責任段未被撤回。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.m05.deep-material-trace"
      },
      {
        "id": "shadow.v03.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對聯絡紙的可退摺頁的含意",
        "lines": [
          "今天不追加不等於撤原證詞。",
          "公開結論應按現有已核材料。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v03.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "核原詞與追加訪問是兩種授權"
          },
          {
            "id": "assume",
            "label": "不再訪就等於原詞全無效"
          }
        ],
        "hint": "核折頁當前日期與仍獲准原詞段。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪再訪人葉詞",
        "lines": [
          "今天不追加不等於撤原證詞。",
          "公開結論應按現有已核材料。"
        ],
        "decisionNode": "shadow.v03.m05.decision",
        "linesByChoice": {
          "people": [
            "葉詞逐句核原詞，沒補沒看見的事。",
            "遊簡照範圍公開責任。"
          ],
          "records": [
            "葉詞留下可自選補詞窗，未約必到日。",
            "她不補也能收到結果。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "古林證人能說也能不說現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "study"
    ]
  },
  "shadow.v03.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "鎖匠許鑰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.s01.deep-material-trace",
        "title": "舊鑰的磨斷齒",
        "text": "唐青舊鑰的齒已磨斷，與新鎖號不同，不能據它找到現用門鎖。\n鎖匠許鑰只核停用的齒與鎖號，不替唐青授權展出鑰匙或追查租客。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "舊鑰的磨斷齒",
        "lines": [
          "唐青舊鑰的齒已磨斷，與新鎖號不同，不能據它找到現用門鎖。",
          "鎖匠許鑰只核停用的齒與鎖號，不替唐青授權展出鑰匙或追查租客。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪鎖匠許鑰",
        "lines": [
          "唐青舊鑰的齒已磨斷，與新鎖號不同，不能據它找到現用門鎖。",
          "鎖匠許鑰只核停用的齒與鎖號，不替唐青授權展出鑰匙或追查租客。"
        ],
        "decisionNode": "shadow.v03.s01.decision",
        "linesByChoice": {
          "people": [
            "許鑰核追人說明已撤下，不再用舊鑰指路。",
            "鑰匙展件是否保留仍由唐青核定；鎖匠不替屋主答應。"
          ],
          "records": [
            "許鑰看唐青將舊鑰收回私袋，確認那件展物已撤。",
            "他只留下停用齒與鎖號的受限核記；展館沒有拿鑰匙或核記繼續展示。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "牆上那把舊鑰匙現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "shadow.v03.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "藥方主齊紙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.s02.deep-material-trace",
        "title": "藥袋內的雙點",
        "text": "內記雙點能核領，全文另寫私人用量。\n齊紙沒許人貼方全文。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "藥袋內的雙點",
        "lines": [
          "內記雙點能核領，全文另寫私人用量。",
          "齊紙沒許人貼方全文。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪藥方主齊紙",
        "lines": [
          "內記雙點能核領，全文另寫私人用量。",
          "齊紙沒許人貼方全文。"
        ],
        "decisionNode": "shadow.v03.s02.decision",
        "linesByChoice": {
          "people": [
            "齊紙看失物告示只剩雙點。",
            "藥方原文私下交還。"
          ],
          "records": [
            "齊紙從醫者處領原紙。",
            "告示撤下，拾者不抄病況留念。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "落在路邊的藥方現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "shadow.v03.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "花主蘇枝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.s03.deep-material-trace",
        "title": "花店票的泥印",
        "text": "票泥與新盆土同，日期是當日上午。\n蘇枝沒有以白花發聯絡訊號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "花店票的泥印",
        "lines": [
          "票泥與新盆土同，日期是當日上午。",
          "蘇枝沒有以白花發聯絡訊號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪花主蘇枝",
        "lines": [
          "票泥與新盆土同，日期是當日上午。",
          "蘇枝沒有以白花發聯絡訊號。"
        ],
        "decisionNode": "shadow.v03.s03.decision",
        "linesByChoice": {
          "people": [
            "蘇枝核誤說更正，盆仍放窗臺。",
            "普通種花不標暗線活動。"
          ],
          "records": [
            "蘇枝不想另解釋，票受限核過即可。",
            "連羽不問客人名單。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "窗臺上的白花現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "shadow.v03.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "新客羅租",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v03.s04.deep-material-trace",
        "title": "新租約的後開孔",
        "text": "約孔晚於舊客退租籤，兩紙互不連頁。\n羅租不認識舊客也不需要證明。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v03.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "新租約的後開孔",
        "lines": [
          "約孔晚於舊客退租籤，兩紙互不連頁。",
          "羅租不認識舊客也不需要證明。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v03.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v03.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪新客羅租",
        "lines": [
          "約孔晚於舊客退租籤，兩紙互不連頁。",
          "羅租不認識舊客也不需要證明。"
        ],
        "decisionNode": "shadow.v03.s04.decision",
        "linesByChoice": {
          "people": [
            "羅租不再被問下落，普通租住照常。",
            "唐青封存舊簿。"
          ],
          "records": [
            "羅租得公務申訴窗，不去找舊暗線。",
            "拒追問不記妨礙核查。"
          ]
        }
      }
    ],
    "rooms": [
      "赤霞古林接應站",
      "被多問一次的租客現場",
      "赤霞古林覆核室"
    ],
    "roomTypes": [
      "home",
      "herbs",
      "inn"
    ]
  },
  "shadow.v04.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "石工邱字",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.m01.deep-material-trace",
        "title": "姓名稿的石粉孔",
        "text": "姓名稿夾原石粉，換號稿紙潔淨。\n號稿頁邊蓋的是碑監轉籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問石工邱字",
        "lines": [
          "邱字刻過樣板，知道有授權姓名。",
          "他收到純號稿時沒有問來源。"
        ]
      },
      {
        "id": "shadow.v04.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "姓名稿的石粉孔",
        "lines": [
          "姓名稿夾原石粉，換號稿紙潔淨。",
          "號稿頁邊蓋的是碑監轉籤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.m01.deep-material-trace"
      },
      {
        "id": "shadow.v04.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對姓名稿的石粉孔的含意",
        "lines": [
          "刻工獲原稿後收到另一次換稿。",
          "需查這次轉籤，不拿刻工單獨承擔全責。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v04.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "換號發生在原授權之後"
          },
          {
            "id": "assume",
            "label": "家屬一開始只願留代號"
          }
        ],
        "hint": "核石粉原稿與換號轉籤時序。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪石工邱字",
        "lines": [
          "刻工獲原稿後收到另一次換稿。",
          "需查這次轉籤，不拿刻工單獨承擔全責。"
        ],
        "decisionNode": "shadow.v04.m01.decision",
        "linesByChoice": {
          "people": [
            "邱字照獲准字重刻，寧婉核每筆。",
            "舊號受限存查，不抹責任。"
          ],
          "records": [
            "邱字列收到兩稿的時刻。",
            "唐青安全存原稿，不把家屬住址帶作附件。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "碑上只剩一串號現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v04.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "裱信人祝頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.m02.deep-material-trace",
        "title": "碑背家信的貼膠",
        "text": "貼膠蓋住未授權標記，信尾住址露出。\n展示單隻有生卒尺寸。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "碑背家信的貼膠",
        "lines": [
          "貼膠蓋住未授權標記，信尾住址露出。",
          "展示單隻有生卒尺寸。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.m02.deep-material-trace"
      },
      {
        "id": "shadow.v04.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問裱信人祝頁",
        "lines": [
          "祝頁只拿到一份抄信。",
          "她不知家屬是否準公開，留下原貼邊。"
        ]
      },
      {
        "id": "shadow.v04.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對碑背家信的貼膠的含意",
        "lines": [
          "家信在裝貼時越過授權範圍。",
          "撤公開仍要受限存來源。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v04.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "裝貼遮住了未授權記"
          },
          {
            "id": "assume",
            "label": "貼到碑背就自動成公共文物"
          }
        ],
        "hint": "看膠下未授權字與展示尺寸。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪裱信人祝頁",
        "lines": [
          "家信在裝貼時越過授權範圍。",
          "撤公開仍要受限存來源。"
        ],
        "decisionNode": "shadow.v04.m02.decision",
        "linesByChoice": {
          "people": [
            "祝頁撤信裝私袋，來源籤另核。",
            "寧婉不必交新址來換撤帖。"
          ],
          "records": [
            "祝頁給獲准替字樣，本人確認後才貼。",
            "不寫家信解釋撤帖原因。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "碑背露出的家信現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v04.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "護碑人張痕",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.m03.deep-material-trace",
        "title": "刮刀上的姓名粉",
        "text": "刮刀粉色同姓名凹槽，生卒區粉不同。\n刀先動在姓名不是修裂角。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問護碑人張痕",
        "lines": [
          "張痕見刀抬起才攔。",
          "他沒見新的撤名授權，願說親見動作。"
        ]
      },
      {
        "id": "shadow.v04.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "刮刀上的姓名粉",
        "lines": [
          "刮刀粉色同姓名凹槽，生卒區粉不同。",
          "刀先動在姓名不是修裂角。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.m03.deep-material-trace"
      },
      {
        "id": "shadow.v04.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對刮刀上的姓名粉的含意",
        "lines": [
          "刮刻針對已獲准姓名。",
          "制止後仍需核損字，不把粉當完整命令。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v04.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "刀針對姓名作刮除"
          },
          {
            "id": "assume",
            "label": "只是普通補碑角修理"
          }
        ],
        "hint": "比刀粉與姓名槽，不把刀用途泛化。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪護碑人張痕",
        "lines": [
          "刮刻針對已獲准姓名。",
          "制止後仍需核損字，不把粉當完整命令。"
        ],
        "decisionNode": "shadow.v04.m03.decision",
        "linesByChoice": {
          "people": [
            "張痕護碑後讓家屬核損字。",
            "邱字照原獲准稿補，不擅寫更多。"
          ],
          "records": [
            "張痕陪家屬和稿走安全路。",
            "不是把家屬轉到新公開名單。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "深淵碑前的刮刀現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v04.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "拓工陸粉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.m04.deep-material-trace",
        "title": "責任字下的石樣槽",
        "text": "署名紙壓在石樣槽，拓印版將該槽補平。\n上級簽字並未在原令撤掉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "責任字下的石樣槽",
        "lines": [
          "署名紙壓在石樣槽，拓印版將該槽補平。",
          "上級簽字並未在原令撤掉。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.m04.deep-material-trace"
      },
      {
        "id": "shadow.v04.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問拓工陸粉",
        "lines": [
          "陸粉照命令拓過上級簽字。",
          "他不願只留下自己執行代號。"
        ]
      },
      {
        "id": "shadow.v04.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對責任字下的石樣槽的含意",
        "lines": [
          "不完整拓版主動漏上級責任。",
          "完整公開不必附活人私址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v04.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "拓版漏掉原令上級署名"
          },
          {
            "id": "assume",
            "label": "代號版天然包含全部決策鏈"
          }
        ],
        "hint": "對原令簽字與補平槽位。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪拓工陸粉",
        "lines": [
          "不完整拓版主動漏上級責任。",
          "完整公開不必附活人私址。"
        ],
        "decisionNode": "shadow.v04.m04.decision",
        "linesByChoice": {
          "people": [
            "陸粉護署名原令，公開依核定範圍。",
            "寧婉不須露臉來證明責任。"
          ],
          "records": [
            "陸粉截不全拓版，通知停印份數。",
            "舊版來源保留，不只換新字。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "藏在石粉裡的署名現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v04.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "來祭人沈靜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.m05.deep-material-trace",
        "title": "旁冊的後釘實名頁",
        "text": "實名頁釘在紀念決議後，釘孔較新。\n原決議匿名格沒有劃除。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問來祭人沈靜",
        "lines": [
          "沈靜想放燈不寫名字。",
          "她曾因此被攔，沒同意用來客登記查責。"
        ]
      },
      {
        "id": "shadow.v04.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "旁冊的後釘實名頁",
        "lines": [
          "實名頁釘在紀念決議後，釘孔較新。",
          "原決議匿名格沒有劃除。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.m05.deep-material-trace"
      },
      {
        "id": "shadow.v04.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對旁冊的後釘實名頁的含意",
        "lines": [
          "實名登記是後加參與條件。",
          "公開責任不依來祭者署名。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v04.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "旁冊實名不屬原紀念約"
          },
          {
            "id": "assume",
            "label": "不寫名字就無法核公共責任"
          }
        ],
        "hint": "對新釘頁和未劃匿名格。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來祭人沈靜",
        "lines": [
          "實名登記是後加參與條件。",
          "公開責任不依來祭者署名。"
        ],
        "decisionNode": "shadow.v04.m05.decision",
        "linesByChoice": {
          "people": [
            "沈靜匿名致意，責任結論仍公開。",
            "守者不猜燈主身份。"
          ],
          "records": [
            "沈靜按家屬核過的旁冊選不留字。",
            "寧婉不代為填寫關係。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "深淵碑記人也記責任現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v04.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "燈匠吳油",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.s01.deep-material-trace",
        "title": "燈底的普通油紋",
        "text": "油紋與市售燈相同，只留平安字。\n吳油不儲存購買者住址。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "燈底的普通油紋",
        "lines": [
          "油紋與市售燈相同，只留平安字。",
          "吳油不儲存購買者住址。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪燈匠吳油",
        "lines": [
          "油紋與市售燈相同，只留平安字。",
          "吳油不儲存購買者住址。"
        ],
        "decisionNode": "shadow.v04.s01.decision",
        "linesByChoice": {
          "people": [
            "吳油保留匿名燈，油味不作追人據。",
            "致意未等於聯絡同意。"
          ],
          "records": [
            "吳油說明署名自願，不查哪家來客。",
            "燈還留原祝願。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "沒有名字的燈現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v04.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "家屬程片",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.s02.deep-material-trace",
        "title": "拓片領單的自選格",
        "text": "自選格被強領貼條遮住，原結論已送。\n程片不願帶紀念片回屋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "拓片領單的自選格",
        "lines": [
          "自選格被強領貼條遮住，原結論已送。",
          "程片不願帶紀念片回屋。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪家屬程片",
        "lines": [
          "自選格被強領貼條遮住，原結論已送。",
          "程片不願帶紀念片回屋。"
        ],
        "decisionNode": "shadow.v04.s02.decision",
        "linesByChoice": {
          "people": [
            "程片不領拓片，正式回覆不收回。",
            "領單沒有異常缺領評語。"
          ],
          "records": [
            "程片選只領原案結論。",
            "拓片另處置，不替她選擇收藏。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "不願拓走的碑字現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v04.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "抄信人唐剪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.s03.deep-material-trace",
        "title": "刪名紙的原頁索引",
        "text": "刪名稿仍有受限原頁索引。\n唐剪能核真假，不需公開孩子字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "刪名紙的原頁索引",
        "lines": [
          "刪名稿仍有受限原頁索引。",
          "唐剪能核真假，不需公開孩子字。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪抄信人唐剪",
        "lines": [
          "刪名稿仍有受限原頁索引。",
          "唐剪能核真假，不需公開孩子字。"
        ],
        "decisionNode": "shadow.v04.s03.decision",
        "linesByChoice": {
          "people": [
            "唐剪維持刪名版，索引只供獲準核查。",
            "展方不補回孩子名。"
          ],
          "records": [
            "唐剪保原本受限封，公開本另號。",
            "原真實不借私名證明。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "剪去的孩子姓名現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v04.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "坐祭人韓凳",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v04.s04.deep-material-trace",
        "title": "凳腳的舊碑位泥",
        "text": "凳腳泥來自原安全位，並非堵通道。\n韓凳坐著祭，未違反任何姿勢約。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v04.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "凳腳的舊碑位泥",
        "lines": [
          "凳腳泥來自原安全位，並非堵通道。",
          "韓凳坐著祭，未違反任何姿勢約。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v04.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v04.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪坐祭人韓凳",
        "lines": [
          "凳腳泥來自原安全位，並非堵通道。",
          "韓凳坐著祭，未違反任何姿勢約。"
        ],
        "decisionNode": "shadow.v04.s04.decision",
        "linesByChoice": {
          "people": [
            "韓凳坐回安全位，守者不寫不敬。",
            "通道另核擔架寬。"
          ],
          "records": [
            "韓凳選能看清碑的位置。",
            "傷情不用公開給每位來客。"
          ]
        }
      }
    ],
    "rooms": [
      "幽冥深淵接應站",
      "碑邊的小凳子現場",
      "幽冥深淵覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v05.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "稿匠衛頁",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.m01.deep-material-trace",
        "title": "責任遮條的反貼線",
        "text": "責任欄遮條背有證人欄的舊劃線。\n證人首行卻無相應覆紙。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問稿匠衛頁",
        "lines": [
          "衛頁原稿遮證人，不遮責任人。",
          "她指印前反貼位置，願核版不猜操作者。"
        ]
      },
      {
        "id": "shadow.v05.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "責任遮條的反貼線",
        "lines": [
          "責任欄遮條背有證人欄的舊劃線。",
          "證人首行卻無相應覆紙。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.m01.deep-material-trace"
      },
      {
        "id": "shadow.v05.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對責任遮條的反貼線的含意",
        "lines": [
          "遮條被反貼，實際逆轉公私範圍。",
          "改版要核每層，不僅換標題。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v05.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "遮名操作遮錯了應公開欄"
          },
          {
            "id": "assume",
            "label": "遮得多總比原稿安全"
          }
        ],
        "hint": "比遮條背原劃線與外露證人首行。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪稿匠衛頁",
        "lines": [
          "遮條被反貼，實際逆轉公私範圍。",
          "改版要核每層，不僅換標題。"
        ],
        "decisionNode": "shadow.v05.m01.decision",
        "linesByChoice": {
          "people": [
            "衛頁按可證署名恢復責任欄。",
            "本人真名不作責任名單首行。"
          ],
          "records": [
            "衛頁先撤識別版本核份數。",
            "改責任資料另作完整公版。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "遮名的責任名單現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v05.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "驗稿人袁籤",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.m02.deep-material-trace",
        "title": "雲臺許可的雙層格",
        "text": "家屬格後貼在許可核記上。\n貼前樣板只列私記與案號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "雲臺許可的雙層格",
        "lines": [
          "家屬格後貼在許可核記上。",
          "貼前樣板只列私記與案號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.m02.deep-material-trace"
      },
      {
        "id": "shadow.v05.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問驗稿人袁籤",
        "lines": [
          "袁籤核過供詞私記。",
          "她沒問家屬姓名也能辨原詞。"
        ]
      },
      {
        "id": "shadow.v05.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對雲臺許可的雙層格的含意",
        "lines": [
          "家屬資料不是核詞必需。",
          "安全核籤必須可用已核記號。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v05.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "許可後添無關家屬欄"
          },
          {
            "id": "assume",
            "label": "上臺必須核全家才真實"
          }
        ],
        "hint": "對兩層格與原樣板必填項。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪驗稿人袁籤",
        "lines": [
          "家屬資料不是核詞必需。",
          "安全核籤必須可用已核記號。"
        ],
        "decisionNode": "shadow.v05.m02.decision",
        "linesByChoice": {
          "people": [
            "袁籤撤家屬格，許可沿原核記。",
            "拒無關字不記證言不可信。"
          ],
          "records": [
            "袁籤改安全核籤，只私下對記。",
            "上臺後不公開配對姓名。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "登上雲臺的許可現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v05.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "校稿人董匣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.m03.deep-material-trace",
        "title": "校稿匣的完整職籤",
        "text": "匣職籤與原案一致，奪令只有空號框。\n責任署名頁仍有核準公開記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問校稿人董匣",
        "lines": [
          "董匣只送原案校稿。",
          "他看見奪令沒有自己匣上的案號。"
        ]
      },
      {
        "id": "shadow.v05.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "校稿匣的完整職籤",
        "lines": [
          "匣職籤與原案一致，奪令只有空號框。",
          "責任署名頁仍有核準公開記。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.m03.deep-material-trace"
      },
      {
        "id": "shadow.v05.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對校稿匣的完整職籤的含意",
        "lines": [
          "奪稿沒有對應案件依據。",
          "護署名頁不把證人私頁一起展出。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v05.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "奪令缺真實案件對應"
          },
          {
            "id": "assume",
            "label": "喊遮名便可拿全部稿"
          }
        ],
        "hint": "對空號框與匣職籤真實案號。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪校稿人董匣",
        "lines": [
          "奪稿沒有對應案件依據。",
          "護署名頁不把證人私頁一起展出。"
        ],
        "decisionNode": "shadow.v05.m03.decision",
        "linesByChoice": {
          "people": [
            "董匣護核定署名稿，遊簡點頁。",
            "公開資料與私人附件另護。"
          ],
          "records": [
            "董匣選安全路核送達。",
            "不帶家屬公開作運輸保證。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "校稿車前的奪稿者現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v05.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "副稿人魏價",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.m04.deep-material-trace",
        "title": "價單裡的拆頁釘",
        "text": "拆釘孔只落識別附頁，責任頁孔完整。\n收款根寫附頁號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "價單裡的拆頁釘",
        "lines": [
          "拆釘孔只落識別附頁，責任頁孔完整。",
          "收款根寫附頁號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.m04.deep-material-trace"
      },
      {
        "id": "shadow.v05.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問副稿人魏價",
        "lines": [
          "魏價曾裝訂副本。",
          "他看價單隻買姓名址頁，不買命令頁。"
        ]
      },
      {
        "id": "shadow.v05.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對價單裡的拆頁釘的含意",
        "lines": [
          "交易針對活人識別，不是公開責任資料。",
          "查付款仍不需公佈被售地址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v05.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "售的是未授權識別附頁"
          },
          {
            "id": "assume",
            "label": "只要來源於稿冊都可買賣"
          }
        ],
        "hint": "核拆釘孔與收款附頁號。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪副稿人魏價",
        "lines": [
          "交易針對活人識別，不是公開責任資料。",
          "查付款仍不需公佈被售地址。"
        ],
        "decisionNode": "shadow.v05.m04.decision",
        "linesByChoice": {
          "people": [
            "魏價封價單款根，地址頁受限。",
            "遊簡公開交易職務不刊私址。"
          ],
          "records": [
            "魏價截未送身分稿，點收份數。",
            "通知按原安全法，不新建公示名單。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "一份交換姓名的價目現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v05.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "現職人莊責",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.m05.deep-material-trace",
        "title": "名冊中不變的職印",
        "text": "原令職印與現用職簿相同。\n聲譽申請沒提出任何原令造假證據。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問現職人莊責",
        "lines": [
          "莊責做舊令核查，不願替現職同僚抹名。",
          "他要求分辨公職與家庭。"
        ]
      },
      {
        "id": "shadow.v05.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "名冊中不變的職印",
        "lines": [
          "原令職印與現用職簿相同。",
          "聲譽申請沒提出任何原令造假證據。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.m05.deep-material-trace"
      },
      {
        "id": "shadow.v05.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對名冊中不變的職印的含意",
        "lines": [
          "轉任不改變已經可證的職務事實。",
          "公開依事實，不擴到無關私人親屬。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v05.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "現職聲譽不能否定已核署名"
          },
          {
            "id": "assume",
            "label": "轉任以後舊署名都成隱私"
          }
        ],
        "hint": "對原令職印與申請有沒有反證。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪現職人莊責",
        "lines": [
          "轉任不改變已經可證的職務事實。",
          "公開依事實，不擴到無關私人親屬。"
        ],
        "decisionNode": "shadow.v05.m05.decision",
        "linesByChoice": {
          "people": [
            "莊責核完整責任稿，家庭字另刪。",
            "寧婉不必實名來交換官名公開。"
          ],
          "records": [
            "莊責具名答辯，新舊差異留原時序。",
            "職務核查不變成報復住處。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "天域誰能遮名現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v05.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "購物人朱菜",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.s01.deep-material-trace",
        "title": "供詞夾中的菜票槽",
        "text": "菜票只是夾頁，槽號不在錄詞清單。\n朱菜沒許人寫孩子口味。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "供詞夾中的菜票槽",
        "lines": [
          "菜票只是夾頁，槽號不在錄詞清單。",
          "朱菜沒許人寫孩子口味。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪購物人朱菜",
        "lines": [
          "菜票只是夾頁，槽號不在錄詞清單。",
          "朱菜沒許人寫孩子口味。"
        ],
        "decisionNode": "shadow.v05.s01.decision",
        "linesByChoice": {
          "people": [
            "朱菜取回購物單，供詞按原範圍留。",
            "返物不作撤案說明。"
          ],
          "records": [
            "朱菜核附記刪淨後再收回覆。",
            "孩子食品不列故事細節。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "稿紙背面的購物單現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v05.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "生還人易空",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.s02.deep-material-trace",
        "title": "筆名格的整頁撤籤",
        "text": "撤籤圈的是整頁，未留代稱空屋客。\n易空不想讓鄰人認出生活段。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "筆名格的整頁撤籤",
        "lines": [
          "撤籤圈的是整頁，未留代稱空屋客。",
          "易空不想讓鄰人認出生活段。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪生還人易空",
        "lines": [
          "撤籤圈的是整頁，未留代稱空屋客。",
          "易空不想讓鄰人認出生活段。"
        ],
        "decisionNode": "shadow.v05.s02.decision",
        "linesByChoice": {
          "people": [
            "易空整段取消，編輯不補別稱。",
            "責任結論仍照證據公開。"
          ],
          "records": [
            "易空只准不識別結論。",
            "原生活頁受限封，不拼鄰人可讀線索。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "不願署筆名的人現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v05.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "撤稿人餘印",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.s03.deep-material-trace",
        "title": "桌底紙的先到釘",
        "text": "撤回紙釘在印前，印單頁邊後來壓過它。\n餘印見紙卻照舊蓋準印。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "桌底紙的先到釘",
        "lines": [
          "撤回紙釘在印前，印單頁邊後來壓過它。",
          "餘印見紙卻照舊蓋準印。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪撤稿人餘印",
        "lines": [
          "撤回紙釘在印前，印單頁邊後來壓過它。",
          "餘印見紙卻照舊蓋準印。"
        ],
        "decisionNode": "shadow.v05.s03.decision",
        "linesByChoice": {
          "people": [
            "餘印停印涉頁，先問現願。",
            "本人不用交理由才準撤。"
          ],
          "records": [
            "餘印退原頁，原印錯誤另留記。",
            "沒有拿蓋印當永久授權。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "失效的校稿印現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v05.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "收稿人梁淡",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v05.s04.deep-material-trace",
        "title": "淺墨下的核心號",
        "text": "公開代號淺，私存核號完整。\n梁淡已經核收，不是無名棄稿。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v05.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "淺墨下的核心號",
        "lines": [
          "公開代號淺，私存核號完整。",
          "梁淡已經核收，不是無名棄稿。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v05.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v05.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪收稿人梁淡",
        "lines": [
          "公開代號淺，私存核號完整。",
          "梁淡已經核收，不是無名棄稿。"
        ],
        "decisionNode": "shadow.v05.s04.decision",
        "linesByChoice": {
          "people": [
            "梁淡核補清代號，不增加真名。",
            "退件評語撤出。"
          ],
          "records": [
            "梁淡用私記確認到件，原稿仍歸本人。",
            "沒有把私核號印公開。"
          ]
        }
      }
    ],
    "rooms": [
      "蒼穹天域接應站",
      "看不清的代號現場",
      "蒼穹天域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v06.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "搜救人洪未",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.m01.deep-material-trace",
        "title": "死亡頁的空核孔",
        "text": "死亡頁核孔未穿原證明，失聯紙另有巡查釘。\n兩印同日卻不同籤源。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問搜救人洪未",
        "lines": [
          "洪未只報失聯。",
          "他沒收到死亡核實，也沒準印死者冊。"
        ]
      },
      {
        "id": "shadow.v06.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "死亡頁的空核孔",
        "lines": [
          "死亡頁核孔未穿原證明，失聯紙另有巡查釘。",
          "兩印同日卻不同籤源。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.m01.deep-material-trace"
      },
      {
        "id": "shadow.v06.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對死亡頁的空核孔的含意",
        "lines": [
          "同日印不能補足死亡證據。",
          "應公開差異，而不是反向直接宣告生還。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v06.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "死亡頁缺獨立核證"
          },
          {
            "id": "assume",
            "label": "同日蓋印便證生死相同"
          }
        ],
        "hint": "對空核孔與失聯巡查釘，不猜最終安危。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪搜救人洪未",
        "lines": [
          "同日印不能補足死亡證據。",
          "應公開差異，而不是反向直接宣告生還。"
        ],
        "decisionNode": "shadow.v06.m01.decision",
        "linesByChoice": {
          "people": [
            "洪未核兩簿差異公開措辭。",
            "未知仍寫未知，不補成新的確定。"
          ],
          "records": [
            "洪未先私下告家屬證據邊界。",
            "家屬選何時收下一次核查。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "兩份不相同的死者簿現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v06.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "持印人劉遙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.m02.deep-material-trace",
        "title": "車票袋中的未拆值印",
        "text": "車票時刻對應未拆封袋。\n死亡欄的印泥與借庫當日新泥相合。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "車票袋中的未拆值印",
        "lines": [
          "車票時刻對應未拆封袋。",
          "死亡欄的印泥與借庫當日新泥相合。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.m02.deep-material-trace"
      },
      {
        "id": "shadow.v06.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問持印人劉遙",
        "lines": [
          "劉遙當日坐星路車。",
          "「印借了，封袋我沒拆。」"
        ]
      },
      {
        "id": "shadow.v06.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對車票袋中的未拆值印的含意",
        "lines": [
          "印由借用環節進入死亡頁。",
          "不能把借出與親見當同一事。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v06.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "借印記不能當現場見證"
          },
          {
            "id": "assume",
            "label": "持印者姓名等於當場見證"
          }
        ],
        "hint": "比旅程票時與死亡印泥來源。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪持印人劉遙",
        "lines": [
          "印由借用環節進入死亡頁。",
          "不能把借出與親見當同一事。"
        ],
        "decisionNode": "shadow.v06.m02.decision",
        "linesByChoice": {
          "people": [
            "劉遙核借出時間，借用者另答。",
            "自己不假補在場證言。"
          ],
          "records": [
            "劉遙撤現用假見證欄，原痕受限留。",
            "未知頁恢復正常待核。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "沒到現場的見證印現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v06.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "取箱人曾瓦",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.m03.deep-material-trace",
        "title": "箱內的未結紅葉",
        "text": "紅葉露在箱封下，封紙點頁列未結數。\n私衛取令沒有排除紅葉條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問取箱人曾瓦",
        "lines": [
          "曾瓦曾整理未結搜救頁。",
          "他知道箱不只含確認死亡物。"
        ]
      },
      {
        "id": "shadow.v06.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "箱內的未結紅葉",
        "lines": [
          "紅葉露在箱封下，封紙點頁列未結數。",
          "私衛取令沒有排除紅葉條。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.m03.deep-material-trace"
      },
      {
        "id": "shadow.v06.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對箱內的未結紅葉的含意",
        "lines": [
          "限制取頁沒有令上依據。",
          "救箱需保持未結頁原序。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v06.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "箱封證明含應核未結搜救"
          },
          {
            "id": "assume",
            "label": "只有死頁才屬於這隻箱"
          }
        ],
        "hint": "核紅葉數與原封點頁表。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪取箱人曾瓦",
        "lines": [
          "限制取頁沒有令上依據。",
          "救箱需保持未結頁原序。"
        ],
        "decisionNode": "shadow.v06.m03.decision",
        "linesByChoice": {
          "people": [
            "曾瓦託全箱離瓦堆，再請遊簡點頁。",
            "未知者不被私衛提前劃死。"
          ],
          "records": [
            "曾瓦守原箱現場核封。",
            "各方看可證頁數，不翻私信。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "瓦堆下的名簿箱現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v06.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "爐工丁灰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.m04.deep-material-trace",
        "title": "灰盤的版本頁籤",
        "text": "版簽寫核查原件，焚口沒有廢頁剪角。\n同日新簿另留完整版籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "灰盤的版本頁籤",
        "lines": [
          "版簽寫核查原件，焚口沒有廢頁剪角。",
          "同日新簿另留完整版籤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.m04.deep-material-trace"
      },
      {
        "id": "shadow.v06.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問爐工丁灰",
        "lines": [
          "丁灰只收過清廢令。",
          "他發現爐旁頁籤是舊簿版本。"
        ]
      },
      {
        "id": "shadow.v06.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對灰盤的版本頁籤的含意",
        "lines": [
          "舊版被毀會消掉可追差異。",
          "儲存不是要求公開舊版所有私字。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v06.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "焚的是核查版本而非廢頁"
          },
          {
            "id": "assume",
            "label": "新簿出來就可以毀所有舊簿"
          }
        ],
        "hint": "看原件版籤與缺廢頁剪角。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪爐工丁灰",
        "lines": [
          "舊版被毀會消掉可追差異。",
          "儲存不是要求公開舊版所有私字。"
        ],
        "decisionNode": "shadow.v06.m04.decision",
        "linesByChoice": {
          "people": [
            "丁灰停火託舊簿，受限儲存。",
            "公版差異另按獲准範圍寫。"
          ],
          "records": [
            "丁灰截銷爐工令，記錄送令人職務。",
            "不把爐工姓名當全部責任終點。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "庫官的第二把火現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v06.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "核查人嚴問",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.m05.deep-material-trace",
        "title": "未知格上的空終章",
        "text": "未知格終章圈空，最新巡查只寫未找到。\n刪未知樣頁未附任何新證明。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問核查人嚴問",
        "lines": [
          "嚴問還在收搜救報告。",
          "他不願為完成冊數而蓋終章。"
        ]
      },
      {
        "id": "shadow.v06.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "未知格上的空終章",
        "lines": [
          "未知格終章圈空，最新巡查只寫未找到。",
          "刪未知樣頁未附任何新證明。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.m05.deep-material-trace"
      },
      {
        "id": "shadow.v06.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對未知格上的空終章的含意",
        "lines": [
          "版面完整不使安危變確定。",
          "公私核查都要標尚無足證。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v06.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "刪未知沒有新增證據支援"
          },
          {
            "id": "assume",
            "label": "冊無空格就表示核查完整"
          }
        ],
        "hint": "對最新巡查與空終章，不把未找到寫成死亡。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪核查人嚴問",
        "lines": [
          "版面完整不使安危變確定。",
          "公私核查都要標尚無足證。"
        ],
        "decisionNode": "shadow.v06.m05.decision",
        "linesByChoice": {
          "people": [
            "嚴問公開責任仍保留未知。",
            "家屬不需同意定死才得到回覆。"
          ],
          "records": [
            "嚴問給家屬受限核查頁，公開選擇由其定。",
            "私下儲存不等於放棄追問。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "仙墟生死不由冊決定現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v06.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "碗主陶同",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.s01.deep-material-trace",
        "title": "同名碗的兩年款",
        "text": "兩碗小名同，底年款差十年。\n陶同的認領痕只在較晚那隻。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "同名碗的兩年款",
        "lines": [
          "兩碗小名同，底年款差十年。",
          "陶同的認領痕只在較晚那隻。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪碗主陶同",
        "lines": [
          "兩碗小名同，底年款差十年。",
          "陶同的認領痕只在較晚那隻。"
        ],
        "decisionNode": "shadow.v06.s01.decision",
        "linesByChoice": {
          "people": [
            "陶同按底款領，不讓展方合成一人生平。",
            "另一隻仍待另一失主。"
          ],
          "records": [
            "陶同私下核缺口，旁人不圍觀問身世。",
            "認領只記所需範圍。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "同名的兩隻舊碗現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v06.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "收信人李生",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.s02.deep-material-trace",
        "title": "來信內的既定落筆",
        "text": "內記落筆順與原約相合，死印是後冊分類。\n李生沒授權公開遠處生活。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "來信內的既定落筆",
        "lines": [
          "內記落筆順與原約相合，死印是後冊分類。",
          "李生沒授權公開遠處生活。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪收信人李生",
        "lines": [
          "內記落筆順與原約相合，死印是後冊分類。",
          "李生沒授權公開遠處生活。"
        ],
        "decisionNode": "shadow.v06.s02.decision",
        "linesByChoice": {
          "people": [
            "李生的信安全轉給家屬，封不公開展。",
            "死印不再擋現用投遞。"
          ],
          "records": [
            "李生核聯絡願後才轉平安。",
            "家屬不能借回信查新址。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "沒有蓋死印的來信現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v06.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "家屬方桌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.s03.deep-material-trace",
        "title": "空桌下的自願席票",
        "text": "席票寫自願，空桌無棄祭評語。\n方桌還在等核查，沒答應布紀念。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "空桌下的自願席票",
        "lines": [
          "席票寫自願，空桌無棄祭評語。",
          "方桌還在等核查，沒答應布紀念。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪家屬方桌",
        "lines": [
          "席票寫自願，空桌無棄祭評語。",
          "方桌還在等核查，沒答應布紀念。"
        ],
        "decisionNode": "shadow.v06.s03.decision",
        "linesByChoice": {
          "people": [
            "方桌保空桌，鄰人不登記不悼名單。",
            "她仍能問搜救進度。"
          ],
          "records": [
            "方桌選私下留一盞燈，不準公開署名。",
            "沒有把小燈寫成接受死亡。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "紀念桌上的空位現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v06.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "修簿人徐鋪",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v06.s04.deep-material-trace",
        "title": "安置頁的睡位角",
        "text": "責任頁睡位來自另份安置角紙。\n徐鋪願公開工作，不授權個人寢處。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v06.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "安置頁的睡位角",
        "lines": [
          "責任頁睡位來自另份安置角紙。",
          "徐鋪願公開工作，不授權個人寢處。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v06.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v06.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修簿人徐鋪",
        "lines": [
          "責任頁睡位來自另份安置角紙。",
          "徐鋪願公開工作，不授權個人寢處。"
        ],
        "decisionNode": "shadow.v06.s04.decision",
        "linesByChoice": {
          "people": [
            "徐鋪核睡位撤下，職務仍公開。",
            "撤私址不撤已證責任。"
          ],
          "records": [
            "徐鋪在公務處答辯，不請人去鋪位。",
            "核查範圍不加家庭行程。"
          ]
        }
      }
    ],
    "rooms": [
      "萬劫仙墟接應站",
      "修簿人的睡鋪號現場",
      "萬劫仙墟覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v07.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "袋籤人姜南",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.m01.deep-material-trace",
        "title": "袋籤的二次膠邊",
        "text": "北籤膠邊壓住南記，撤址紙已幹在下。\n是撤址後才覆新膠。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問袋籤人姜南",
        "lines": [
          "姜南按南站新記封過。",
          "她沒準北站舊址覆上自己的籤。"
        ]
      },
      {
        "id": "shadow.v07.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "袋籤的二次膠邊",
        "lines": [
          "北籤膠邊壓住南記，撤址紙已幹在下。",
          "是撤址後才覆新膠。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.m01.deep-material-trace"
      },
      {
        "id": "shadow.v07.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對袋籤的二次膠邊的含意",
        "lines": [
          "轉籤沒有遵守已收到的撤址。",
          "補送要核現用記而不是再問原址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v07.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "北站籤後貼在撤址生效後"
          },
          {
            "id": "assume",
            "label": "只是本人忘記報新記"
          }
        ],
        "hint": "看膠邊與撤址紙幹印先後。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪袋籤人姜南",
        "lines": [
          "轉籤沒有遵守已收到的撤址。",
          "補送要核現用記而不是再問原址。"
        ],
        "decisionNode": "shadow.v07.m01.decision",
        "linesByChoice": {
          "people": [
            "姜南按現記補送，舊北籤封存。",
            "連羽不拿信查新居。"
          ],
          "records": [
            "姜南列換籤時段與經手職務。",
            "證人私記受限不公開對號。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "錯投到北站的密信現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v07.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "借簿員黃夾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.m02.deep-material-trace",
        "title": "聯絡頁的越頁壓線",
        "text": "壓線穿到住址格，名片邊同寬。\n許可頁只開總數頁碼。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "聯絡頁的越頁壓線",
        "lines": [
          "壓線穿到住址格，名片邊同寬。",
          "許可頁只開總數頁碼。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.m02.deep-material-trace"
      },
      {
        "id": "shadow.v07.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問借簿員黃夾",
        "lines": [
          "黃夾只准商人看總數。",
          "她見頁角壓線後才發現對方翻了內頁。"
        ]
      },
      {
        "id": "shadow.v07.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對聯絡頁的越頁壓線的含意",
        "lines": [
          "借閱越過了總數範圍。",
          "查誤用仍不能把住址逐項公示。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v07.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "商人越出獲准借閱頁"
          },
          {
            "id": "assume",
            "label": "能借簿便等於可以抄全文"
          }
        ],
        "hint": "對壓線深度與許可頁碼。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪借簿員黃夾",
        "lines": [
          "借閱越過了總數範圍。",
          "查誤用仍不能把住址逐項公示。"
        ],
        "decisionNode": "shadow.v07.m02.decision",
        "linesByChoice": {
          "people": [
            "黃夾封越界頁受限查，總數可核。",
            "聶秋追借閱責任不出私址。"
          ],
          "records": [
            "黃夾按原安全法通知本人。",
            "更改聯絡自選，不強建新庫。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "借閱過的聯絡簿現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v07.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "舊門主蘇停",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.m03.deep-material-trace",
        "title": "門牌背的銷用字",
        "text": "牌背銷用字壓在舊門號後。\n星衛指令沒有現委託號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問舊門主蘇停",
        "lines": [
          "蘇停已不代收，門牌只是舊物。",
          "他不願替新收件人驗信。"
        ]
      },
      {
        "id": "shadow.v07.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "門牌背的銷用字",
        "lines": [
          "牌背銷用字壓在舊門號後。",
          "星衛指令沒有現委託號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.m03.deep-material-trace"
      },
      {
        "id": "shadow.v07.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對門牌背的銷用字的含意",
        "lines": [
          "舊門牌不能恢復被撤的代收權。",
          "護信應按目前核記。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v07.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊門牌已明確停用"
          },
          {
            "id": "assume",
            "label": "拿著舊牌便永遠可驗信"
          }
        ],
        "hint": "看銷用字與指令缺現委託號。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪舊門主蘇停",
        "lines": [
          "舊門牌不能恢復被撤的代收權。",
          "護信應按目前核記。"
        ],
        "decisionNode": "shadow.v07.m03.decision",
        "linesByChoice": {
          "people": [
            "蘇停不驗私信，連羽按現授權送。",
            "舊屋不留新聯絡資料。"
          ],
          "records": [
            "蘇停幫守自核驛亭通道。",
            "來者不須找舊屋主才領。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "追信車的舊門牌現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v07.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "修輪人錢封",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.m04.deep-material-trace",
        "title": "輪槽副封的鹽痕",
        "text": "副封鹽痕與輪槽水線相合。\n交易紙註明撤址後仍售價。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "輪槽副封的鹽痕",
        "lines": [
          "副封鹽痕與輪槽水線相合。",
          "交易紙註明撤址後仍售價。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.m04.deep-material-trace"
      },
      {
        "id": "shadow.v07.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問修輪人錢封",
        "lines": [
          "錢封修輪發現封，不知買賣全話。",
          "他留輪槽原位拓，沒拆讀地址。"
        ]
      },
      {
        "id": "shadow.v07.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對輪槽副封的鹽痕的含意",
        "lines": [
          "藏封運輸與已知撤址交易相連。",
          "保物須遮識別內容再公開責任。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v07.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "交易者知道地址已撤仍運輸"
          },
          {
            "id": "assume",
            "label": "舊址失效便可任意出售"
          }
        ],
        "hint": "讀交易紙撤址注，核副封運輸痕。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪修輪人錢封",
        "lines": [
          "藏封運輸與已知撤址交易相連。",
          "保物須遮識別內容再公開責任。"
        ],
        "decisionNode": "shadow.v07.m04.decision",
        "linesByChoice": {
          "people": [
            "錢封封存副封和交易紙，地址受限。",
            "責任稿公開收款職務。"
          ],
          "records": [
            "錢封截未售冊點數量。",
            "聶秋按原法通知，不公開受害者名單。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "藏在車輪裡的副封現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v07.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "送達員林數",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.m05.deep-material-trace",
        "title": "公示的私號對照翼",
        "text": "公示翼抄了私核對照，版總數卻未依該翼計算。\n卸翼不改變送達值。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問送達員林數",
        "lines": [
          "林數原只算送達量。",
          "他不曾要求姓名來增加可信度。"
        ]
      },
      {
        "id": "shadow.v07.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "公示的私號對照翼",
        "lines": [
          "公示翼抄了私核對照，版總數卻未依該翼計算。",
          "卸翼不改變送達值。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.m05.deep-material-trace"
      },
      {
        "id": "shadow.v07.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對公示的私號對照翼的含意",
        "lines": [
          "公開統計不用真名對照。",
          "撤翼要核已經外流份數。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v07.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "私號翼不是統計必要證據"
          },
          {
            "id": "assume",
            "label": "送達率必須刊每人真名"
          }
        ],
        "hint": "對統計計算頁與無關識別翼。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送達員林數",
        "lines": [
          "公開統計不用真名對照。",
          "撤翼要核已經外流份數。"
        ],
        "decisionNode": "shadow.v07.m05.decision",
        "linesByChoice": {
          "people": [
            "林數只發總數與責任說明。",
            "私核仍可獨立受限覆核。"
          ],
          "records": [
            "林數請本人逐項核聯絡範圍。",
            "沒有把一項同意變全號公開。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "星路回信能安全到達現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v07.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "寫信人段安",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.s01.deep-material-trace",
        "title": "平安信的單句封",
        "text": "封只一行平安，委託格限交信。\n段安不想交代遷居原因。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "平安信的單句封",
        "lines": [
          "封只一行平安，委託格限交信。",
          "段安不想交代遷居原因。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪寫信人段安",
        "lines": [
          "封只一行平安，委託格限交信。",
          "段安不想交代遷居原因。"
        ],
        "decisionNode": "shadow.v07.s01.decision",
        "linesByChoice": {
          "people": [
            "段安領自己的信，代收不盤問。",
            "沒有因一句短就寫不可信。"
          ],
          "records": [
            "段安換代收人，舊委託停用。",
            "新信不需解釋改人的理由。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "寄給自己的一句話現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v07.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "詩主人許韻",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.s02.deep-material-trace",
        "title": "袋換號的搬裝籤",
        "text": "移裝簽寫詩袋換到證言色，未改用途。\n許韻沒有準刊全詩。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "袋換號的搬裝籤",
        "lines": [
          "移裝簽寫詩袋換到證言色，未改用途。",
          "許韻沒有準刊全詩。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪詩主人許韻",
        "lines": [
          "移裝簽寫詩袋換到證言色，未改用途。",
          "許韻沒有準刊全詩。"
        ],
        "decisionNode": "shadow.v07.s02.decision",
        "linesByChoice": {
          "people": [
            "許韻收回詩，案稿撤誤刊頁。",
            "原詩不繼續當案證展示。"
          ],
          "records": [
            "許韻核誤裝責任頁只寫袋號。",
            "詩句仍私存，不拿來作感人結尾。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "錯色袋裡的詩現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v07.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "代號人梁雙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.s03.deep-material-trace",
        "title": "核記的不同筆序",
        "text": "同代號兩封的筆序相反，各人能私核。\n梁雙沒有授權公佈真名區分。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "核記的不同筆序",
        "lines": [
          "同代號兩封的筆序相反，各人能私核。",
          "梁雙沒有授權公佈真名區分。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪代號人梁雙",
        "lines": [
          "同代號兩封的筆序相反，各人能私核。",
          "梁雙沒有授權公佈真名區分。"
        ],
        "decisionNode": "shadow.v07.s03.decision",
        "linesByChoice": {
          "people": [
            "梁雙按筆序領自己的件。",
            "另一位也獨立核，未合成一人。"
          ],
          "records": [
            "梁雙選新代號，舊記停用時刻私存。",
            "改號訊息不貼公牆。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "同一代號兩位來客現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v07.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "撤詞人朱潮",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v07.s04.deep-material-trace",
        "title": "未印頁的撤回結",
        "text": "撤紙晚到，印頁仍封在待印格。\n朱潮沒許過到日自動不可撤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v07.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "未印頁的撤回結",
        "lines": [
          "撤紙晚到，印頁仍封在待印格。",
          "朱潮沒許過到日自動不可撤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v07.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v07.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪撤詞人朱潮",
        "lines": [
          "撤紙晚到，印頁仍封在待印格。",
          "朱潮沒許過到日自動不可撤。"
        ],
        "decisionNode": "shadow.v07.s04.decision",
        "linesByChoice": {
          "people": [
            "朱潮核立即停印涉頁。",
            "交通延遲不成剝奪撤回理由。"
          ],
          "records": [
            "朱潮私核撤哪段，未撤部分也逐項確定。",
            "編輯不以詢問範圍催留。"
          ]
        }
      }
    ],
    "rooms": [
      "星河古道接應站",
      "遲來的撤回紙現場",
      "星河古道覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v08.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "紅線人費筆",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.m01.deep-material-trace",
        "title": "紅線頭的斷核籤",
        "text": "紅線尾沒接核籤，原錄紋兩句完整。\n刪除紙理由寫現任不利。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問紅線人費筆",
        "lines": [
          "費筆被叫畫線，沒請本人核。",
          "她知道停筆處本應接核定籤。"
        ]
      },
      {
        "id": "shadow.v08.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "紅線頭的斷核籤",
        "lines": [
          "紅線尾沒接核籤，原錄紋兩句完整。",
          "刪除紙理由寫現任不利。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.m01.deep-material-trace"
      },
      {
        "id": "shadow.v08.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對紅線頭的斷核籤的含意",
        "lines": [
          "刪線沒有本人核定支援。",
          "糾正仍要保留原刪令的責任鏈。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v08.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "刪除未經本人確認"
          },
          {
            "id": "assume",
            "label": "劃紅線便等於本人改詞"
          }
        ],
        "hint": "看斷核籤口與完整原錄。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪紅線人費筆",
        "lines": [
          "刪線沒有本人核定支援。",
          "糾正仍要保留原刪令的責任鏈。"
        ],
        "decisionNode": "shadow.v08.m01.decision",
        "linesByChoice": {
          "people": [
            "費筆恢復獲准原詞，紅線版受限留。",
            "本人不再為同一句反覆舉證。"
          ],
          "records": [
            "費筆公開差異與經手職務。",
            "聶秋不附證人生活資訊。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "供詞更正的紅線現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v08.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "窗修人郭角",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.m02.deep-material-trace",
        "title": "視窗背的盲角灰",
        "text": "窗背斜牆擋視線，灰層無開啟痕。\n原詞只說聽到腳步。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "視窗背的盲角灰",
        "lines": [
          "窗背斜牆擋視線，灰層無開啟痕。",
          "原詞只說聽到腳步。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.m02.deep-material-trace"
      },
      {
        "id": "shadow.v08.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問窗修人郭角",
        "lines": [
          "郭角修過那扇窗。",
          "他站該位看不到門前臉。"
        ]
      },
      {
        "id": "shadow.v08.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對視窗背的盲角灰的含意",
        "lines": [
          "物理視線不支援親見人臉。",
          "不能因要查責就逼證人補成親見。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v08.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "親見字超出可證視線"
          },
          {
            "id": "assume",
            "label": "知道腳步等於見過人臉"
          }
        ],
        "hint": "站窗位對斜牆，不把聽見升級為看見。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪窗修人郭角",
        "lines": [
          "物理視線不支援親見人臉。",
          "不能因要查責就逼證人補成親見。"
        ],
        "decisionNode": "shadow.v08.m02.decision",
        "linesByChoice": {
          "people": [
            "郭角核改回聽見範圍，原動詞存差異頁。",
            "證詞可信不靠猜臉。"
          ],
          "records": [
            "郭角提供窗圖給本人逐段核。",
            "不能見的部分明確留空。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "被加進去的親見現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v08.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "壺工蘇音",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.m03.deep-material-trace",
        "title": "摘要壺的淺音槽",
        "text": "摘要槽在反對句處封平。\n原壺同段仍有連續音紋。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問壺工蘇音",
        "lines": [
          "蘇音做過兩壺，原壺槽較深。",
          "他沒準摘要頂替原詞。"
        ]
      },
      {
        "id": "shadow.v08.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "摘要壺的淺音槽",
        "lines": [
          "摘要槽在反對句處封平。",
          "原壺同段仍有連續音紋。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.m03.deep-material-trace"
      },
      {
        "id": "shadow.v08.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對摘要壺的淺音槽的含意",
        "lines": [
          "摘要有選擇刪句，不能代原證物。",
          "護壺還須核能否安全播放。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v08.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "摘要省掉已錄反對句"
          },
          {
            "id": "assume",
            "label": "壺更小所以內容必然相同"
          }
        ],
        "hint": "比兩壺同段封平與連續紋。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪壺工蘇音",
        "lines": [
          "摘要有選擇刪句，不能代原證物。",
          "護壺還須核能否安全播放。"
        ],
        "decisionNode": "shadow.v08.m03.decision",
        "linesByChoice": {
          "people": [
            "蘇音護原壺送核，先查裂口再聽。",
            "公版按已準範圍寫。"
          ],
          "records": [
            "蘇音備本人核聽席，可停可重聽。",
            "赴席不等於同意公開聲音。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "庭衛搶走的原詞壺現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v08.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "更詞人季拒",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.m04.deep-material-trace",
        "title": "免責紙的獨立訂孔",
        "text": "更正紙孔在原程式頁，免責紙另加外孔。\n二者並非一份必須聯籤契。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "免責紙的獨立訂孔",
        "lines": [
          "更正紙孔在原程式頁，免責紙另加外孔。",
          "二者並非一份必須聯籤契。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.m04.deep-material-trace"
      },
      {
        "id": "shadow.v08.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問更詞人季拒",
        "lines": [
          "季拒只求改錯一句。",
          "他沒有給任何人免追責授權。"
        ]
      },
      {
        "id": "shadow.v08.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對免責紙的獨立訂孔的含意",
        "lines": [
          "免責交換不是更正所需。",
          "撤交換後仍需實際辦理那句修正。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v08.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "更正權獨立於新免責紙"
          },
          {
            "id": "assume",
            "label": "要改詞必須接受所有附約"
          }
        ],
        "hint": "對兩紙不同訂孔與原程式位置。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪更詞人季拒",
        "lines": [
          "免責交換不是更正所需。",
          "撤交換後仍需實際辦理那句修正。"
        ],
        "decisionNode": "shadow.v08.m04.decision",
        "linesByChoice": {
          "people": [
            "季拒留原更正號，免責紙停用。",
            "聶秋核錯句確實已改。"
          ],
          "records": [
            "季拒安全拒籤再核詞，個人支持者由他選。",
            "不籤也收到正式更正回條。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "逼籤的免追責更正現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v08.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "版本人田序",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.m05.deep-material-trace",
        "title": "更正頁的日期齒",
        "text": "日期齒在兩版不同位置，新版要直接蓋舊齒。\n舊齒可核首次改動日。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問版本人田序",
        "lines": [
          "田序留舊頁是為了記誰改過。",
          "他不想把舊版私詞公示出去。"
        ]
      },
      {
        "id": "shadow.v08.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "更正頁的日期齒",
        "lines": [
          "日期齒在兩版不同位置，新版要直接蓋舊齒。",
          "舊齒可核首次改動日。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.m05.deep-material-trace"
      },
      {
        "id": "shadow.v08.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對更正頁的日期齒的含意",
        "lines": [
          "直接覆蓋會消失改動時序。",
          "受限儲存可以兼顧私詞與查責。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v08.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "版本齒是查核時序的證據"
          },
          {
            "id": "assume",
            "label": "新版正確就可抹掉舊痕"
          }
        ],
        "hint": "對兩齒日期，核首次改動不可只看新版。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪版本人田序",
        "lines": [
          "直接覆蓋會消失改動時序。",
          "受限儲存可以兼顧私詞與查責。"
        ],
        "decisionNode": "shadow.v08.m05.decision",
        "linesByChoice": {
          "people": [
            "田序公開差異與責任日，私字另封。",
            "更正不是銷證。"
          ],
          "records": [
            "田序請本人核公私兩版範圍。",
            "公開版不露舊筆跡與家名。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "仙庭更正不抹原詞現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v08.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "旁聽畫者柴墨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.s01.deep-material-trace",
        "title": "畫紙的無識別封條",
        "text": "封條只准場景線，臉部卻畫細。\n柴墨承認沒問證人肖像授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "畫紙的無識別封條",
        "lines": [
          "封條只准場景線，臉部卻畫細。",
          "柴墨承認沒問證人肖像授權。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪旁聽畫者柴墨",
        "lines": [
          "封條只准場景線，臉部卻畫細。",
          "柴墨承認沒問證人肖像授權。"
        ],
        "decisionNode": "shadow.v08.s01.decision",
        "linesByChoice": {
          "people": [
            "柴墨撤識別畫，原件受限查。",
            "不是擦一點眉就繼續展。"
          ],
          "records": [
            "柴墨按獲准場景重畫，不保留可拼臉角。",
            "本人核圖後才釋出。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "旁聽席中的臉現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v08.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "校對者莫字",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.s02.deep-material-trace",
        "title": "手寫頁的印刷授權角",
        "text": "授權角寫印刷正文，親筆頁只是校對。\n莫字的熟人能認那幾筆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "手寫頁的印刷授權角",
        "lines": [
          "授權角寫印刷正文，親筆頁只是校對。",
          "莫字的熟人能認那幾筆。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪校對者莫字",
        "lines": [
          "授權角寫印刷正文，親筆頁只是校對。",
          "莫字的熟人能認那幾筆。"
        ],
        "decisionNode": "shadow.v08.s02.decision",
        "linesByChoice": {
          "people": [
            "莫字換印刷字，手寫原頁私存。",
            "公版不再靠筆跡識別。"
          ],
          "records": [
            "莫字讓本人核願公開的圖頁。",
            "拒圖不影響文字更正。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "校對者自己的筆跡現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v08.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "成年證人陳自",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.s03.deep-material-trace",
        "title": "家人欄的空委託線",
        "text": "原紙本人籤清楚，家人線始終空。\n陳自沒授權家屬替更正決定。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "家人欄的空委託線",
        "lines": [
          "原紙本人籤清楚，家人線始終空。",
          "陳自沒授權家屬替更正決定。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪成年證人陳自",
        "lines": [
          "原紙本人籤清楚，家人線始終空。",
          "陳自沒授權家屬替更正決定。"
        ],
        "decisionNode": "shadow.v08.s03.decision",
        "linesByChoice": {
          "people": [
            "陳自刪家屬同意條件，自己核更正。",
            "家人不能代撤他的申請。"
          ],
          "records": [
            "陳自自選協助者及範圍。",
            "協助不是替本人籤全案。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "更正回條上的家人現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v08.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "答辯人郭紙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v08.s04.deep-material-trace",
        "title": "書面回覆的核定角",
        "text": "紙角寫已準書面範圍，原詞仍有效。\n郭紙不想公開露臉。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v08.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "書面回覆的核定角",
        "lines": [
          "紙角寫已準書面範圍，原詞仍有效。",
          "郭紙不想公開露臉。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v08.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v08.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪答辯人郭紙",
        "lines": [
          "紙角寫已準書面範圍，原詞仍有效。",
          "郭紙不想公開露臉。"
        ],
        "decisionNode": "shadow.v08.s04.decision",
        "linesByChoice": {
          "people": [
            "郭紙以書面核證，缺席不撤詞。",
            "主持按獲准題目提問。"
          ],
          "records": [
            "郭紙核安全代讀版本，私人句不念。",
            "本人可隨時停止新增題。"
          ]
        }
      }
    ],
    "rooms": [
      "太虛仙庭接應站",
      "不參加的答辯會現場",
      "太虛仙庭覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v09.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "賬員程單",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.m01.deep-material-trace",
        "title": "兩訂單的異用途釘",
        "text": "命令單釘在公用格，聯絡單原在私格。\n並冊新釘穿壞了用途封線。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問賬員程單",
        "lines": [
          "程單分過公開令與私聯絡單。",
          "他知道買主後來裝成一冊。"
        ]
      },
      {
        "id": "shadow.v09.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "兩訂單的異用途釘",
        "lines": [
          "命令單釘在公用格，聯絡單原在私格。",
          "並冊新釘穿壞了用途封線。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.m01.deep-material-trace"
      },
      {
        "id": "shadow.v09.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對兩訂單的異用途釘的含意",
        "lines": [
          "合法核令不授權購私聯絡。",
          "分開儲存仍保留並冊過程的證據。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v09.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "兩訂單有不同的授權用途"
          },
          {
            "id": "assume",
            "label": "同冊交易就擁有同等許可權"
          }
        ],
        "hint": "核用途封線與新並冊釘。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪賬員程單",
        "lines": [
          "合法核令不授權購私聯絡。",
          "分開儲存仍保留並冊過程的證據。"
        ],
        "decisionNode": "shadow.v09.m01.decision",
        "linesByChoice": {
          "people": [
            "程單分託兩單，公開核令照常可查。",
            "私址不隨原令開放。"
          ],
          "records": [
            "程單封未授權交易受限頁。",
            "聶秋公開款項與經手職務。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "買主的兩張訂單現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v09.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "配針人尤銀",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.m02.deep-material-trace",
        "title": "銀針的買主缺口",
        "text": "針尾缺口對買主匣，撤線令日期更早。\n新針沒有舊公物返庫號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "銀針的買主缺口",
        "lines": [
          "針尾缺口對買主匣，撤線令日期更早。",
          "新針沒有舊公物返庫號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.m02.deep-material-trace"
      },
      {
        "id": "shadow.v09.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問配針人尤銀",
        "lines": [
          "尤銀只賣過這批細針。",
          "他不知道每針跟蹤誰，沒名單可供猜。"
        ]
      },
      {
        "id": "shadow.v09.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對銀針的買主缺口的含意",
        "lines": [
          "新跟蹤器來自撤線後的私人配件。",
          "停記後還得核被抄聯絡用途。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v09.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新跟蹤針不是仍有效舊公務"
          },
          {
            "id": "assume",
            "label": "針法舊就代表追蹤授權還在"
          }
        ],
        "hint": "對缺口來源與撤線日期。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪配針人尤銀",
        "lines": [
          "新跟蹤器來自撤線後的私人配件。",
          "停記後還得核被抄聯絡用途。"
        ],
        "decisionNode": "shadow.v09.m02.decision",
        "linesByChoice": {
          "people": [
            "尤銀撤現用針記，聯絡簿受限封。",
            "不把目標名字貼停線公告。"
          ],
          "records": [
            "尤銀保配針款根和撤令。",
            "公開責任不點出誰被跟蹤。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "暗線留下的銀針現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v09.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "公屋人姜戶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.m03.deep-material-trace",
        "title": "買主名單的租紙孔",
        "text": "名單紙孔來自售址冊，不是公屋租簿。\n住戶同意頁沒附調查授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問公屋人姜戶",
        "lines": [
          "姜戶只管理普通住屋。",
          "他沒答應把住客登記給暗線衛。"
        ]
      },
      {
        "id": "shadow.v09.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "買主名單的租紙孔",
        "lines": [
          "名單紙孔來自售址冊，不是公屋租簿。",
          "住戶同意頁沒附調查授權。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.m03.deep-material-trace"
      },
      {
        "id": "shadow.v09.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對買主名單的租紙孔的含意",
        "lines": [
          "堵門依據是販址來源。",
          "護屋仍讓本人自願到安全處核證。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v09.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "售址名單沒有住戶調查授權"
          },
          {
            "id": "assume",
            "label": "買主出錢就可問全屋姓名"
          }
        ],
        "hint": "比名單售冊孔與租簿不同孔距。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪公屋人姜戶",
        "lines": [
          "堵門依據是販址來源。",
          "護屋仍讓本人自願到安全處核證。"
        ],
        "decisionNode": "shadow.v09.m03.decision",
        "linesByChoice": {
          "people": [
            "姜戶守門不點住客名，普通出入正常。",
            "暗線人另留下令職務。"
          ],
          "records": [
            "姜戶給自願者安全側室，不沿屋號公開。",
            "不願者仍可住。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "暗線衛追到公屋現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v09.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "款根人許灰",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.m04.deep-material-trace",
        "title": "付款根的舊令覆字",
        "text": "款根新日期晚於解放，舊令字同一舊模板。\n領款署名墨卻是新筆。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "付款根的舊令覆字",
        "lines": [
          "款根新日期晚於解放，舊令字同一舊模板。",
          "領款署名墨卻是新筆。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.m04.deep-material-trace"
      },
      {
        "id": "shadow.v09.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問款根人許灰",
        "lines": [
          "許灰只核付款日期。",
          "他看到舊令字被壓在新收款格下。"
        ]
      },
      {
        "id": "shadow.v09.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對付款根的舊令覆字的含意",
        "lines": [
          "新款不是舊令自然結清憑據。",
          "款流與跟蹤行為還須分別對應。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v09.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "解放後新款用了失效舊令模板"
          },
          {
            "id": "assume",
            "label": "舊令印在紙上就證明付款合理"
          }
        ],
        "hint": "對日期、新署名與舊模板字。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪款根人許灰",
        "lines": [
          "新款不是舊令自然結清憑據。",
          "款流與跟蹤行為還須分別對應。"
        ],
        "decisionNode": "shadow.v09.m04.decision",
        "linesByChoice": {
          "people": [
            "許灰護款根與賬櫃，兩額各核。",
            "不把未核差額算成既定交易。"
          ],
          "records": [
            "許灰截最後款箱核封號。",
            "普通工資另列，不一律沒收。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "買主焚掉的付款根現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v09.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "統計人沈量",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.m05.deep-material-trace",
        "title": "總量板的無名校孔",
        "text": "板校孔與私核總數相合，公開金額不缺項。\n附名要求是另添紙。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問統計人沈量",
        "lines": [
          "沈量可用受限核數對總量。",
          "他沒需要把受害者名單掛公牆。"
        ]
      },
      {
        "id": "shadow.v09.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "總量板的無名校孔",
        "lines": [
          "板校孔與私核總數相合，公開金額不缺項。",
          "附名要求是另添紙。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.m05.deep-material-trace"
      },
      {
        "id": "shadow.v09.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對總量板的無名校孔的含意",
        "lines": [
          "規模有可獨立核的匿名證據。",
          "公開責任與本人選署名是不同事。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v09.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "匿名校數可支援規模結論"
          },
          {
            "id": "assume",
            "label": "少名單就不能證明任何數量"
          }
        ],
        "hint": "核校孔總量，不把身份當數值。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪統計人沈量",
        "lines": [
          "規模有可獨立核的匿名證據。",
          "公開責任與本人選署名是不同事。"
        ],
        "decisionNode": "shadow.v09.m05.decision",
        "linesByChoice": {
          "people": [
            "沈量公佈資金鍊與責任署名。",
            "受害名不當報告誠信附件。"
          ],
          "records": [
            "沈量逐人問附件選擇，匿名同樣有效。",
            "不回答者不預設具名。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "九霄買主不能買隱私現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "study"
    ]
  },
  "shadow.v09.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "離職人何像",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.s01.deep-material-trace",
        "title": "畫框後的辭職號",
        "text": "辭職號有效，畫牆新貼未附找人授權。\n何像只是換工作，沒失蹤申報。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "畫框後的辭職號",
        "lines": [
          "辭職號有效，畫牆新貼未附找人授權。",
          "何像只是換工作，沒失蹤申報。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪離職人何像",
        "lines": [
          "辭職號有效，畫牆新貼未附找人授權。",
          "何像只是換工作，沒失蹤申報。"
        ],
        "decisionNode": "shadow.v09.s01.decision",
        "linesByChoice": {
          "people": [
            "何像核畫撤下，不公開新職業。",
            "辭職不記逃避查責。"
          ],
          "records": [
            "何像準轉平安詢問，不準追址。",
            "舊畫只受限存原用途。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "用來找人的舊畫像現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v09.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "書商袁紙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.s02.deep-material-trace",
        "title": "廢紙包的私詞殘墨",
        "text": "購買單隻寫紙料，背面詞仍可讀。\n袁紙以為去字完了才買。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "廢紙包的私詞殘墨",
        "lines": [
          "購買單隻寫紙料，背面詞仍可讀。",
          "袁紙以為去字完了才買。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪書商袁紙",
        "lines": [
          "購買單隻寫紙料，背面詞仍可讀。",
          "袁紙以為去字完了才買。"
        ],
        "decisionNode": "shadow.v09.s02.decision",
        "linesByChoice": {
          "people": [
            "袁紙回收私頁受限交還。",
            "材料買賣不轉出身分授權。"
          ],
          "records": [
            "袁紙換淨料，原涉私紙別混回。",
            "換紙費用不向證人索取。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "買到舊紙的書商現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v09.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "送信人吳行",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.s03.deep-material-trace",
        "title": "英雄稿的外加生平翼",
        "text": "送達記只有時刻，生平翼另貼。\n吳行沒準寫成英雄故事。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "英雄稿的外加生平翼",
        "lines": [
          "送達記只有時刻，生平翼另貼。",
          "吳行沒準寫成英雄故事。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪送信人吳行",
        "lines": [
          "送達記只有時刻，生平翼另貼。",
          "吳行沒準寫成英雄故事。"
        ],
        "decisionNode": "shadow.v09.s03.decision",
        "linesByChoice": {
          "people": [
            "吳行核生平撤下，送達事實可留。",
            "拒英雄名不取消勞動報酬。"
          ],
          "records": [
            "吳行只留獲准時刻與職務。",
            "沒人補匿名傳奇來繞過拒刊。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "不願列為英雄的送信人現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v09.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "學童小周",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v09.s04.deep-material-trace",
        "title": "詢問紙上的空親屬格",
        "text": "學堂頁親屬格無對應證人，只因同姓被圈。\n小周沒有聯絡舊案的人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v09.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "詢問紙上的空親屬格",
        "lines": [
          "學堂頁親屬格無對應證人，只因同姓被圈。",
          "小周沒有聯絡舊案的人。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v09.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v09.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪學童小周",
        "lines": [
          "學堂頁親屬格無對應證人，只因同姓被圈。",
          "小周沒有聯絡舊案的人。"
        ],
        "decisionNode": "shadow.v09.s04.decision",
        "linesByChoice": {
          "people": [
            "小周停止無據被問，照常入學。",
            "不需證明每位同姓是陌生人。"
          ],
          "records": [
            "小周得不問家屬的公務核證說明。",
            "學堂資料不轉新暗線。"
          ]
        }
      }
    ],
    "rooms": [
      "九霄神域接應站",
      "庭外同姓的孩童現場",
      "九霄神域覆核室"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ]
  },
  "shadow.v10.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "客舟人藍客",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.m01.deep-material-trace",
        "title": "行箱內的普通票角",
        "text": "票角普通安全印完整，行箱記與票一致。\n危險字來自港簿空名自動欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問客舟人藍客",
        "lines": [
          "藍客選不用真名，已核過客票。",
          "他只想收信，不再解釋來歷。"
        ]
      },
      {
        "id": "shadow.v10.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "行箱內的普通票角",
        "lines": [
          "票角普通安全印完整，行箱記與票一致。",
          "危險字來自港簿空名自動欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.m01.deep-material-trace"
      },
      {
        "id": "shadow.v10.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對行箱內的普通票角的含意",
        "lines": [
          "無名觸發的是表格推定，不是安全查驗。",
          "改簿不要求本人講過去。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v10.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "港簿無名規則誤判安全客票"
          },
          {
            "id": "assume",
            "label": "不說真名就必然危險"
          }
        ],
        "hint": "對有效安全印與自動危險格來源。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪客舟人藍客",
        "lines": [
          "無名觸發的是表格推定，不是安全查驗。",
          "改簿不要求本人講過去。"
        ],
        "decisionNode": "shadow.v10.m01.decision",
        "linesByChoice": {
          "people": [
            "藍客核撤危險評語，普通住宿照常。",
            "箱記不公開配姓名。"
          ],
          "records": [
            "藍客自選核信法，連羽只問所需記。",
            "送信不附身世訪問。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "無名來客的濕行箱現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v10.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "清址人丁牌",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.m02.deep-material-trace",
        "title": "舊名牌的銷號凹紋",
        "text": "銷號凹紋尚在，港泥只在外層。\n同名船票無舊號對應欄。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "舊名牌的銷號凹紋",
        "lines": [
          "銷號凹紋尚在，港泥只在外層。",
          "同名船票無舊號對應欄。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.m02.deep-material-trace"
      },
      {
        "id": "shadow.v10.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問清址人丁牌",
        "lines": [
          "丁牌清舊屋找到牌。",
          "他沒收到新的尋舟許可。"
        ]
      },
      {
        "id": "shadow.v10.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對舊名牌的銷號凹紋的含意",
        "lines": [
          "舊物漂流不恢復現用識別號。",
          "返物需安全問意，不查同名全舟。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v10.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊牌已銷號不支援搜舟"
          },
          {
            "id": "assume",
            "label": "漂到港邊就代表牌主在此舟"
          }
        ],
        "hint": "核銷號紋與客票缺對應號。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪清址人丁牌",
        "lines": [
          "舊物漂流不恢復現用識別號。",
          "返物需安全問意，不查同名全舟。"
        ],
        "decisionNode": "shadow.v10.m02.decision",
        "linesByChoice": {
          "people": [
            "丁牌停舊號查舟，誤用記錄留。",
            "普通旅客不需證明不是牌主。"
          ],
          "records": [
            "丁牌私下問是否返牌，地址不公開。",
            "不收物也不恢復舊號。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "海港搜到的舊名牌現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v10.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "客舟匠趙舷",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.m03.deep-material-trace",
        "title": "通行板的安全票孔",
        "text": "票板只有船次孔，舊代號查頁外綁。\n船次與乘客票全對。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問客舟匠趙舷",
        "lines": [
          "趙舷只核普通票和救生裝置。",
          "他沒設計暗線代號驗客孔。"
        ]
      },
      {
        "id": "shadow.v10.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "通行板的安全票孔",
        "lines": [
          "票板只有船次孔，舊代號查頁外綁。",
          "船次與乘客票全對。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.m03.deep-material-trace"
      },
      {
        "id": "shadow.v10.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對通行板的安全票孔的含意",
        "lines": [
          "暗線問題不屬現行通行核驗。",
          "護舟仍按正常安全項實檢。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v10.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "乘客安全票足以核通行"
          },
          {
            "id": "assume",
            "label": "舊代號才是所有船的通行依據"
          }
        ],
        "hint": "比票板項與外綁舊查頁。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪客舟匠趙舷",
        "lines": [
          "暗線問題不屬現行通行核驗。",
          "護舟仍按正常安全項實檢。"
        ],
        "decisionNode": "shadow.v10.m03.decision",
        "linesByChoice": {
          "people": [
            "趙舷護舟按票過口，安全項照常核。",
            "不公佈乘客舊身分。"
          ],
          "records": [
            "趙舷守普通靠岸處，不點舊名。",
            "本人可離岸不經暗線問話。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "追衛截住的無名舟現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v10.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "改名員馮對",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.m04.deep-material-trace",
        "title": "對照簿的剪取翼",
        "text": "售單翼孔與私簿相合，公開稿沒有這些號。\n剪取邊留經手日期。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "對照簿的剪取翼",
        "lines": [
          "售單翼孔與私簿相合，公開稿沒有這些號。",
          "剪取邊留經手日期。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.m04.deep-material-trace"
      },
      {
        "id": "shadow.v10.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問改名員馮對",
        "lines": [
          "馮對原只做私密更名索引。",
          "她發現交易翼沿索引整列剪走。"
        ]
      },
      {
        "id": "shadow.v10.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對對照簿的剪取翼的含意",
        "lines": [
          "交易來源是私密程式內部。",
          "保對照簿必須受限，不能以展證再次售名。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v10.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "私密更名索引被內部複製交易"
          },
          {
            "id": "assume",
            "label": "新舊名字相合即可公開出售"
          }
        ],
        "hint": "合剪翼孔與索引，核經手日。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪改名員馮對",
        "lines": [
          "交易來源是私密程式內部。",
          "保對照簿必須受限，不能以展證再次售名。"
        ],
        "decisionNode": "shadow.v10.m04.decision",
        "linesByChoice": {
          "people": [
            "馮對封售單和經手記錄，公版只寫責任。",
            "受害者不必露名作證。"
          ],
          "records": [
            "馮對截未交簿，點份數與封條。",
            "本人按原安全法得通知。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "港冊官的換名簿現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v10.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "會館人顧租",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.m05.deep-material-trace",
        "title": "普通租單的故事空槽",
        "text": "普通單故事槽封死，資助新頁才列公開訪問。\n租款和採訪同意是兩種號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問會館人顧租",
        "lines": [
          "顧租知道普通價可付。",
          "他不願用減租逼人講舊事。"
        ]
      },
      {
        "id": "shadow.v10.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "普通租單的故事空槽",
        "lines": [
          "普通單故事槽封死，資助新頁才列公開訪問。",
          "租款和採訪同意是兩種號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.m05.deep-material-trace"
      },
      {
        "id": "shadow.v10.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對普通租單的故事空槽的含意",
        "lines": [
          "住宿不需交身世換資格。",
          "自選資助也必須能拒訪保持普通租。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v10.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "故事不屬普通住宿條件"
          },
          {
            "id": "assume",
            "label": "減租方便所以可替客人同意訪問"
          }
        ],
        "hint": "對兩種號與普通單封死故事槽。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪會館人顧租",
        "lines": [
          "住宿不需交身世換資格。",
          "自選資助也必須能拒訪保持普通租。"
        ],
        "decisionNode": "shadow.v10.m05.decision",
        "linesByChoice": {
          "people": [
            "顧租按普通約收款，不加訪談。",
            "藍客只作為一般住客。"
          ],
          "records": [
            "顧租解釋私密資助範圍，來者可不選。",
            "拒資助不被調到差房。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "界海來客有權不自證現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "study"
    ]
  },
  "shadow.v10.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "住客餘簾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.s01.deep-material-trace",
        "title": "窗簾內的租屋核邊",
        "text": "核邊寫房內私生活，外巡條沒有室內監看項。\n餘簾只想關燈休息。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "窗簾內的租屋核邊",
        "lines": [
          "核邊寫房內私生活，外巡條沒有室內監看項。",
          "餘簾只想關燈休息。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪住客餘簾",
        "lines": [
          "核邊寫房內私生活，外巡條沒有室內監看項。",
          "餘簾只想關燈休息。"
        ],
        "decisionNode": "shadow.v10.s01.decision",
        "linesByChoice": {
          "people": [
            "餘簾拉簾，巡港不再探看。",
            "閉簾不列可疑記。"
          ],
          "records": [
            "餘簾選門外呼援鈕，室內仍私密。",
            "按鈕故障可報，不用永遠開窗。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "窗內想關起的燈現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v10.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "寄片人葉舊",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.s02.deep-material-trace",
        "title": "明信片的單投籤",
        "text": "單投籤不接港簿更名頁，收者已知舊名。\n葉舊沒授權建新舊對照。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "明信片的單投籤",
        "lines": [
          "單投籤不接港簿更名頁，收者已知舊名。",
          "葉舊沒授權建新舊對照。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪寄片人葉舊",
        "lines": [
          "單投籤不接港簿更名頁，收者已知舊名。",
          "葉舊沒授權建新舊對照。"
        ],
        "decisionNode": "shadow.v10.s02.decision",
        "linesByChoice": {
          "people": [
            "葉舊按單次授權寄，送達後停用籤。",
            "港簿不抄片名配現住處。"
          ],
          "records": [
            "葉舊選代轉信，原封不公開。",
            "連羽只核該次收信記。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "寫給舊朋友的明信片現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v10.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "看海人郭岸",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.s03.deep-material-trace",
        "title": "空椅下的未訂船紙",
        "text": "資訊紙無訂號，陪護者先填回鄉舟。\n郭岸還沒決定離開海岸。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "空椅下的未訂船紙",
        "lines": [
          "資訊紙無訂號，陪護者先填回鄉舟。",
          "郭岸還沒決定離開海岸。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪看海人郭岸",
        "lines": [
          "資訊紙無訂號，陪護者先填回鄉舟。",
          "郭岸還沒決定離開海岸。"
        ],
        "decisionNode": "shadow.v10.s03.decision",
        "linesByChoice": {
          "people": [
            "郭岸取消代訂，繼續看海。",
            "停留不寫成不配合安置。"
          ],
          "records": [
            "郭岸拿可選航行資訊，可收起不看。",
            "查班不算訂返鄉票。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "留在海岸的空椅現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v10.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "湯客周清",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v10.s04.deep-material-trace",
        "title": "資助鍋的零採訪章",
        "text": "資助章只核食物，故事條另夾進湯票。\n周清只願喝湯，不願上稿。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v10.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "資助鍋的零採訪章",
        "lines": [
          "資助章只核食物，故事條另夾進湯票。",
          "周清只願喝湯，不願上稿。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v10.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v10.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪湯客周清",
        "lines": [
          "資助章只核食物，故事條另夾進湯票。",
          "周清只願喝湯，不願上稿。"
        ],
        "decisionNode": "shadow.v10.s04.decision",
        "linesByChoice": {
          "people": [
            "周清領湯不接受採訪，故事條撤下。",
            "供食記錄不附受訪名。"
          ],
          "records": [
            "周清選安靜側窗領湯。",
            "安靜不被當作神秘經歷展出。"
          ]
        }
      }
    ],
    "rooms": [
      "混沌界海接應站",
      "沒有采訪的菜湯現場",
      "混沌界海覆核室"
    ],
    "roomTypes": [
      "home",
      "inn",
      "inn"
    ]
  },
  "shadow.v11.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "圖工章半",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.m01.deep-material-trace",
        "title": "雙稿的互合裁點",
        "text": "兩圖裁點與耳角能合成完整輪廓。\n各同意紙只圈單獨一幅。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問圖工章半",
        "lines": [
          "章半隻裁過單區半圖。",
          "她不知另一稿裁點正好接臉。"
        ]
      },
      {
        "id": "shadow.v11.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "雙稿的互合裁點",
        "lines": [
          "兩圖裁點與耳角能合成完整輪廓。",
          "各同意紙只圈單獨一幅。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.m01.deep-material-trace"
      },
      {
        "id": "shadow.v11.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對雙稿的互合裁點的含意",
        "lines": [
          "單幅授權不包含組合識別。",
          "撤圖需同時核兩端可拼片流向。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v11.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "合圖產生新的未獲準識別"
          },
          {
            "id": "assume",
            "label": "每幅都準過就能任意拼接"
          }
        ],
        "hint": "試對裁點耳角，再看單幅同意圈。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪圖工章半",
        "lines": [
          "單幅授權不包含組合識別。",
          "撤圖需同時核兩端可拼片流向。"
        ],
        "decisionNode": "shadow.v11.m01.decision",
        "linesByChoice": {
          "people": [
            "章半撤可拼影像，原圖受限留。",
            "責任稿不需露臉佐證。"
          ],
          "records": [
            "章半請本人核共同公開範圍。",
            "拒合圖不撤單獨已準的文字。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "兩界拼起的半張臉現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v11.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "核號人楊散",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.m02.deep-material-trace",
        "title": "代號頁的重複冊孔",
        "text": "死冊孔號是舊案，客票是新案另孔。\n兩頁無本人連號授權。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "代號頁的重複冊孔",
        "lines": [
          "死冊孔號是舊案，客票是新案另孔。",
          "兩頁無本人連號授權。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.m02.deep-material-trace"
      },
      {
        "id": "shadow.v11.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問核號人楊散",
        "lines": [
          "楊散知道不同案重複用代號。",
          "他沒做過同一性核定。"
        ]
      },
      {
        "id": "shadow.v11.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對代號頁的重複冊孔的含意",
        "lines": [
          "同代號不能支援同一活人結論。",
          "跨案核連仍需合法授權與獨立證據。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v11.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "代號相同不證明同一個人"
          },
          {
            "id": "assume",
            "label": "號相同便證遷居已查清"
          }
        ],
        "hint": "比不同冊孔與缺連號授權。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪核號人楊散",
        "lines": [
          "同代號不能支援同一活人結論。",
          "跨案核連仍需合法授權與獨立證據。"
        ],
        "decisionNode": "shadow.v11.m02.decision",
        "linesByChoice": {
          "people": [
            "楊散撤錯關聯，不補新址解釋。",
            "未知關聯留未核。"
          ],
          "records": [
            "楊散設授權核連紙，沒簽者不查。",
            "資料便利不自動擴大用途。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "從死者簿接到客票現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v11.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "界門人董車",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.m03.deep-material-trace",
        "title": "對照冊的三種頁齒",
        "text": "冊頁齒來自藥訪、家信和安全屋單。\n每份原授權只限單案目的。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問界門人董車",
        "lines": [
          "董車曾只放單案貨。",
          "這車把三種來源頁全裝同匣。"
        ]
      },
      {
        "id": "shadow.v11.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "對照冊的三種頁齒",
        "lines": [
          "冊頁齒來自藥訪、家信和安全屋單。",
          "每份原授權只限單案目的。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.m03.deep-material-trace"
      },
      {
        "id": "shadow.v11.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對對照冊的三種頁齒的含意",
        "lines": [
          "拼冊跨越各單案授權。",
          "截車保冊須限制閱覽，避免二次洩漏。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v11.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "合冊沒有跨案組合許可"
          },
          {
            "id": "assume",
            "label": "三種都能核查就可共同出售"
          }
        ],
        "hint": "核三種頁齒及各原授權目的。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪界門人董車",
        "lines": [
          "拼冊跨越各單案授權。",
          "截車保冊須限制閱覽，避免二次洩漏。"
        ],
        "decisionNode": "shadow.v11.m03.decision",
        "linesByChoice": {
          "people": [
            "董車截車受限保冊，公開交易責任。",
            "不把合冊懸牆作證。"
          ],
          "records": [
            "董車護通知書按各原法轉。",
            "本人不需到公開界門報姓名。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "販址車穿過兩界門現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v11.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "稿官周公",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.m04.deep-material-trace",
        "title": "地址附頁的空年代格",
        "text": "附頁都是新泊址，年代格空。\n命令原件另有完整職籤和日期。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "地址附頁的空年代格",
        "lines": [
          "附頁都是新泊址，年代格空。",
          "命令原件另有完整職籤和日期。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.m04.deep-material-trace"
      },
      {
        "id": "shadow.v11.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問稿官周公",
        "lines": [
          "周公願核當年命令，拒替官商開全庫。",
          "他沒找到附址與舊令的時間連結。"
        ]
      },
      {
        "id": "shadow.v11.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對地址附頁的空年代格的含意",
        "lines": [
          "新址不支援當年責任事實。",
          "保原令可查責，不須釋無關地址。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v11.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "地址附頁與當年責任無証據關係"
          },
          {
            "id": "assume",
            "label": "寫在同報稿就都屬於必要真相"
          }
        ],
        "hint": "對空年代格與有日期原令。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪稿官周公",
        "lines": [
          "新址不支援當年責任事實。",
          "保原令可查責，不須釋無關地址。"
        ],
        "decisionNode": "shadow.v11.m04.decision",
        "linesByChoice": {
          "people": [
            "周公公開核定命令，地址留私庫。",
            "家屬不成為責任報告附贈。"
          ],
          "records": [
            "周公截未交附頁，已流部分另核。",
            "本人收到安全通知不被迫露面。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "官商的合併公開稿現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v11.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "獨核人沈限",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.m05.deep-material-trace",
        "title": "受限庫的雙人核計",
        "text": "雙人核計封完整，公開總量可對。\n露面要求沒增加新的查核值。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問獨核人沈限",
        "lines": [
          "沈限已獨立點數，只留總量核記。",
          "他不需人在臺上再數一次。"
        ]
      },
      {
        "id": "shadow.v11.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "受限庫的雙人核計",
        "lines": [
          "雙人核計封完整，公開總量可對。",
          "露面要求沒增加新的查核值。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.m05.deep-material-trace"
      },
      {
        "id": "shadow.v11.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對受限庫的雙人核計的含意",
        "lines": [
          "人數已有獨立核證，露面不是必需。",
          "跨區引用仍按個人範圍單獨核。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v11.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "受限核計足以支援公開總量"
          },
          {
            "id": "assume",
            "label": "不上臺就無法證明有人受害"
          }
        ],
        "hint": "對封核總量與露面要求實際增加何證據。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪獨核人沈限",
        "lines": [
          "人數已有獨立核證，露面不是必需。",
          "跨區引用仍按個人範圍單獨核。"
        ],
        "decisionNode": "shadow.v11.m05.decision",
        "linesByChoice": {
          "people": [
            "沈限建立受限覆核入口，公眾可讀結論。",
            "可核責任沒有公開受害身分。"
          ],
          "records": [
            "沈限請本人逐項授權跨區引用。",
            "一地允許不推成兩地全部允許。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "公開與隱私之間現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v11.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "收信人梁分",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.s01.deep-material-trace",
        "title": "並袋中不同落筆結",
        "text": "兩封同姓但筆結不同，目的地分林與墟。\n梁分只按姓並袋，尚未拆信。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "並袋中不同落筆結",
        "lines": [
          "兩封同姓但筆結不同，目的地分林與墟。",
          "梁分只按姓並袋，尚未拆信。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪收信人梁分",
        "lines": [
          "兩封同姓但筆結不同，目的地分林與墟。",
          "梁分只按姓並袋，尚未拆信。"
        ],
        "decisionNode": "shadow.v11.s01.decision",
        "linesByChoice": {
          "people": [
            "梁分分送原核記，姓名不加識別傳聞。",
            "收件各自確認。"
          ],
          "records": [
            "梁分請本人選補救，願重封就重封。",
            "不逼交換兩封來證明。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "同姓不同人的兩封信現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v11.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "碗主孔釉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.s02.deep-material-trace",
        "title": "借展紙的礦村界框",
        "text": "界框只圈礦村工藝，神域故事頁另貼。\n孔釉沒借家族史給第二區。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "借展紙的礦村界框",
        "lines": [
          "界框只圈礦村工藝，神域故事頁另貼。",
          "孔釉沒借家族史給第二區。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪碗主孔釉",
        "lines": [
          "界框只圈礦村工藝，神域故事頁另貼。",
          "孔釉沒借家族史給第二區。"
        ],
        "decisionNode": "shadow.v11.s02.decision",
        "linesByChoice": {
          "people": [
            "孔釉撤家族說明，工藝範圍另核。",
            "舊碗不當跨區查人線索。"
          ],
          "records": [
            "孔釉核新借展地與期限，拒者不延展。",
            "物件與生平授權分別寫。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "跨區展出的舊碗現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v11.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "同車人範座",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.s03.deep-material-trace",
        "title": "相鄰客票的獨立摺頁",
        "text": "兩票獨立付款，無關係勾欄。\n範座同排只是空位，不願講同行人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "相鄰客票的獨立摺頁",
        "lines": [
          "兩票獨立付款，無關係勾欄。",
          "範座同排只是空位，不願講同行人。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪同車人範座",
        "lines": [
          "兩票獨立付款，無關係勾欄。",
          "範座同排只是空位，不願講同行人。"
        ],
        "decisionNode": "shadow.v11.s03.decision",
        "linesByChoice": {
          "people": [
            "範座核親屬推定撤下。",
            "同座不列親屬資料。"
          ],
          "records": [
            "範座只准普通行旅事實。",
            "另一人的範圍也另問，不代答。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "一起出行的代號人現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v11.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "生還人陳不",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v11.s04.deep-material-trace",
        "title": "兩份拒刊的完整封",
        "text": "兩地拒刊封都未撤，合稿沿用同生活片段。\n陳不不想被匿名拼成一本傳。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v11.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "兩份拒刊的完整封",
        "lines": [
          "兩地拒刊封都未撤，合稿沿用同生活片段。",
          "陳不不想被匿名拼成一本傳。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v11.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v11.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪生還人陳不",
        "lines": [
          "兩地拒刊封都未撤，合稿沿用同生活片段。",
          "陳不不想被匿名拼成一本傳。"
        ],
        "decisionNode": "shadow.v11.s04.decision",
        "linesByChoice": {
          "people": [
            "陳不核合拼頁撤下，不以代稱繼續刊。",
            "公開責任依命令完成。"
          ],
          "records": [
            "陳不只準不識別索引，私詞仍封。",
            "兩地編輯各確認停用。"
          ]
        }
      }
    ],
    "rooms": [
      "兩界行旅接應站",
      "兩界都不想刊的生平現場",
      "兩界行旅覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v12.m01": {
    "people": [
      {
        "id": "voice-c",
        "name": "空名人陸白",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.m01.deep-material-trace",
        "title": "空格邊的無代填籤",
        "text": "頁邊簽寫待本人填寫，舊名是另一墨。\n不刊格還在原同意頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.m01.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問空名人陸白",
        "lines": [
          "陸白選代號，暫未寫好。",
          "他沒有請編輯補舊名。"
        ]
      },
      {
        "id": "shadow.v12.m01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "空格邊的無代填籤",
        "lines": [
          "頁邊簽寫待本人填寫，舊名是另一墨。",
          "不刊格還在原同意頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.m01.deep-material-trace"
      },
      {
        "id": "shadow.v12.m01.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對空格邊的無代填籤的含意",
        "lines": [
          "空白不是任何形式代填授權。",
          "重核應保留拒刊選項。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v12.m01.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊名後補沒有本人授權"
          },
          {
            "id": "assume",
            "label": "認得舊名就可幫填空格"
          }
        ],
        "hint": "對待本人填籤與另一墨舊名。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.m01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪空名人陸白",
        "lines": [
          "空白不是任何形式代填授權。",
          "重核應保留拒刊選項。"
        ],
        "decisionNode": "shadow.v12.m01.decision",
        "linesByChoice": {
          "people": [
            "陸白恢復空格，自選何時寫。",
            "編輯不催用真名證明勇敢。"
          ],
          "records": [
            "陸白逐頁核範圍，選整頁不刊。",
            "拒頁沒有留下可識別摘要。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "新冊第一頁的空名現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v12.m02": {
    "people": [
      {
        "id": "voice-c",
        "name": "責任官齊職",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.m02.deep-material-trace",
        "title": "公職印外的私址翼",
        "text": "公職印在命令正文，家庭址在後貼翼。\n址翼不改變指令與款數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.m02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "公職印外的私址翼",
        "lines": [
          "公職印在命令正文，家庭址在後貼翼。",
          "址翼不改變指令與款數。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.m02.deep-material-trace"
      },
      {
        "id": "shadow.v12.m02.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問責任官齊職",
        "lines": [
          "齊職承認原令簽名，只不願家庭公開。",
          "他知道兩項應分開核。"
        ]
      },
      {
        "id": "shadow.v12.m02.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對公職印外的私址翼的含意",
        "lines": [
          "撤家庭資料不須撤職務事實。",
          "具名答辯也不授權搜尋家庭。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v12.m02.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "公職簽名與私人地址可分離"
          },
          {
            "id": "assume",
            "label": "官名也是隱私所以責任不可公開"
          }
        ],
        "hint": "對正文職印與無關私址翼。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.m02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪責任官齊職",
        "lines": [
          "撤家庭資料不須撤職務事實。",
          "具名答辯也不授權搜尋家庭。"
        ],
        "decisionNode": "shadow.v12.m02.decision",
        "linesByChoice": {
          "people": [
            "齊職保核定署名責任，私翼撤下。",
            "寧婉不用露真名換責任人留名。"
          ],
          "records": [
            "齊職具名答辯，只談可證命令。",
            "個人家庭資料不進入問題冊。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "責任人想借隱私退場現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v12.m03": {
    "people": [
      {
        "id": "voice-c",
        "name": "庫護人黃原",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.m03.deep-material-trace",
        "title": "原令架的公用頁籤",
        "text": "架籤都屬公開核定命令，交易根同列。\n私庫頁號使用另一套封色。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.m03.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問庫護人黃原",
        "lines": [
          "黃原只守責任庫。",
          "他沒在此庫儲存證人全名。"
        ]
      },
      {
        "id": "shadow.v12.m03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "原令架的公用頁籤",
        "lines": [
          "架籤都屬公開核定命令，交易根同列。",
          "私庫頁號使用另一套封色。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.m03.deep-material-trace"
      },
      {
        "id": "shadow.v12.m03.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對原令架的公用頁籤的含意",
        "lines": [
          "燒責任庫不會保護另庫證人。",
          "護原件與護私庫同樣要分工。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v12.m03.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "被燒目標是責任證據而非私名"
          },
          {
            "id": "assume",
            "label": "焚原令就能保護全部證人隱私"
          }
        ],
        "hint": "比兩庫頁號封色，不混責任與私詞。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.m03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪庫護人黃原",
        "lines": [
          "燒責任庫不會保護另庫證人。",
          "護原件與護私庫同樣要分工。"
        ],
        "decisionNode": "shadow.v12.m03.decision",
        "linesByChoice": {
          "people": [
            "黃原守原件，焦邊逐頁核。",
            "已核公開範圍不因搶救擴充套件。"
          ],
          "records": [
            "黃原護副本出庫，接處確認頁數。",
            "原庫另有人守，不棄唯一原件。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "舊線衛的最後一把火現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v12.m04": {
    "people": [
      {
        "id": "voice-c",
        "name": "私櫃人江限",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.m04.deep-material-trace",
        "title": "櫃鎖的獨核封翼",
        "text": "獨核封翼記錄核時與總量，私鎖完整。\n新釋出令未有本人擴權籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.m04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "櫃鎖的獨核封翼",
        "lines": [
          "獨核封翼記錄核時與總量，私鎖完整。",
          "新釋出令未有本人擴權籤。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.m04.deep-material-trace"
      },
      {
        "id": "shadow.v12.m04.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問私櫃人江限",
        "lines": [
          "江限已讓獲準核者確認身份。",
          "她不肯把全名給圍觀的人。"
        ]
      },
      {
        "id": "shadow.v12.m04.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對櫃鎖的獨核封翼的含意",
        "lines": [
          "獨核完成不產生公開全名許可權。",
          "護櫃也須保當事人取回與撤授權渠道。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v12.m04.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新釋出令沒有個人擴權支援"
          },
          {
            "id": "assume",
            "label": "結案總要開啟所有私人櫃"
          }
        ],
        "hint": "對獨核封翼與新令空授權格。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.m04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪私櫃人江限",
        "lines": [
          "獨核完成不產生公開全名許可權。",
          "護櫃也須保當事人取回與撤授權渠道。"
        ],
        "decisionNode": "shadow.v12.m04.decision",
        "linesByChoice": {
          "people": [
            "江限護授權櫃，本人仍可核自己的頁。",
            "不靠無限封鎖假裝護私。"
          ],
          "records": [
            "江限截越權令，向各端停釋。",
            "公共結論照常可讀，不附全名。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "被強開的私人櫃現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v12.m05": {
    "people": [
      {
        "id": "voice-c",
        "name": "冊主陶名",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.m05.deep-material-trace",
        "title": "三種選擇的獨立頁齒",
        "text": "冊齒分別標姓名、代號、不刊。\n資金責任頁獨立，不靠三類人數署名。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.m05.deep-witness-interview",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "詢問冊主陶名",
        "lines": [
          "陶名看寧婉寫名字，自己只選代號。",
          "「她願意的事，不用替我也做。」"
        ]
      },
      {
        "id": "shadow.v12.m05.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "三種選擇的獨立頁齒",
        "lines": [
          "冊齒分別標姓名、代號、不刊。",
          "資金責任頁獨立，不靠三類人數署名。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.m05.deep-material-trace"
      },
      {
        "id": "shadow.v12.m05.deep-test-inference",
        "type": "deduce",
        "targetId": "deep-test-inference",
        "room": 2,
        "label": "核對三種選擇的獨立頁齒的含意",
        "lines": [
          "平反結論不依人人公開名字。",
          "私庫存用要隨本人現授權而變。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v12.m05.deep-material-trace"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "三類選擇都不減損公共平反"
          },
          {
            "id": "assume",
            "label": "只有實名冊才算真正完成"
          }
        ],
        "hint": "看獨立責任頁與三類不同頁齒。"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.m05.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪冊主陶名",
        "lines": [
          "平反結論不依人人公開名字。",
          "私庫存用要隨本人現授權而變。"
        ],
        "decisionNode": "shadow.v12.m05.decision",
        "linesByChoice": {
          "people": [
            "陶名核代號頁，寧婉核姓名頁。",
            "言朔按逐頁現願完冊。"
          ],
          "records": [
            "陶名選擇不刊生活，僅讀責任結論。",
            "私頁封存範圍仍可本人撤回。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "把名字還給人現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "study"
    ]
  },
  "shadow.v12.s01": {
    "people": [
      {
        "id": "voice-c",
        "name": "來客梁晨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.s01.deep-material-trace",
        "title": "無花票的普通入亭格",
        "text": "入亭票沒有花額，名單是守者臨添。\n梁晨只是早上走過，沒表達不悼。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.s01.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "無花票的普通入亭格",
        "lines": [
          "入亭票沒有花額，名單是守者臨添。",
          "梁晨只是早上走過，沒表達不悼。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.s01.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.s01.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪來客梁晨",
        "lines": [
          "入亭票沒有花額，名單是守者臨添。",
          "梁晨只是早上走過，沒表達不悼。"
        ],
        "decisionNode": "shadow.v12.s01.decision",
        "linesByChoice": {
          "people": [
            "梁晨無花入亭，名單撤下。",
            "沒有另填解釋供人評心意。"
          ],
          "records": [
            "梁晨選坐一會兒不留字。",
            "安靜離開不記不敬。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "可以不放花的早晨現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v12.s02": {
    "people": [
      {
        "id": "voice-c",
        "name": "寫紙人莫留",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.s02.deep-material-trace",
        "title": "私紙的未開釋出角",
        "text": "釋出角沒簽，收回摺痕清楚。\n莫留寫完只想自己留著。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.s02.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "私紙的未開釋出角",
        "lines": [
          "釋出角沒簽，收回摺痕清楚。",
          "莫留寫完只想自己留著。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.s02.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.s02.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪寫紙人莫留",
        "lines": [
          "釋出角沒簽，收回摺痕清楚。",
          "莫留寫完只想自己留著。"
        ],
        "decisionNode": "shadow.v12.s02.decision",
        "linesByChoice": {
          "people": [
            "莫留拿回紙，編輯不留擅抄副本。",
            "書寫不變採訪同意。"
          ],
          "records": [
            "莫留選私存封袋，索引不寫內容。",
            "想取回時仍有本人通道。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "一份留給自己的紙現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v12.s03": {
    "people": [
      {
        "id": "voice-c",
        "name": "畫門童小扉",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.s03.deep-material-trace",
        "title": "門畫背的家內釘孔",
        "text": "孔只為家牆，借展籤為空。\n小扉自己畫門，沒說想代表整案。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.s03.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 1,
        "label": "門畫背的家內釘孔",
        "lines": [
          "孔只為家牆，借展籤為空。",
          "小扉自己畫門，沒說想代表整案。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.s03.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.s03.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪畫門童小扉",
        "lines": [
          "孔只為家牆，借展籤為空。",
          "小扉自己畫門，沒說想代表整案。"
        ],
        "decisionNode": "shadow.v12.s03.decision",
        "linesByChoice": {
          "people": [
            "小扉不借展，家裡繼續掛畫。",
            "照護者不替孩子宣稱授權。"
          ],
          "records": [
            "小扉與照護者核僅準範圍。",
            "可以仍選全不借，不損家屋修繕。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "孩子自己畫的門現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "shadow.v12.s04": {
    "people": [
      {
        "id": "voice-c",
        "name": "普通客許常",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v12.s04.deep-material-trace",
        "title": "租約的零展示欄",
        "text": "租約無身份展示欄，平反牌來自舊名單。\n許常只願住屋，不願每天被來訪。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v12.s04.deep-material-trace",
        "type": "inspect",
        "targetId": "deep-material-trace",
        "room": 0,
        "label": "租約的零展示欄",
        "lines": [
          "租約無身份展示欄，平反牌來自舊名單。",
          "許常只願住屋，不願每天被來訪。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v12.s04.deep-material-trace"
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v12.s04.deep-witness-return",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "再訪普通客許常",
        "lines": [
          "租約無身份展示欄，平反牌來自舊名單。",
          "許常只願住屋，不願每天被來訪。"
        ],
        "decisionNode": "shadow.v12.s04.decision",
        "linesByChoice": {
          "people": [
            "許常按普通約入住，門上沒有身份牌。",
            "受付不問舊證言換租金。"
          ],
          "records": [
            "許常自選一般聯絡，不接公開採訪。",
            "今天的客人不被寫成紀念設施。"
          ]
        }
      }
    ],
    "rooms": [
      "新約之後接應站",
      "今日只是普通來客現場",
      "新約之後覆核室"
    ],
    "roomTypes": [
      "home",
      "gallery",
      "inn"
    ]
  },
  "guardian.v01.m01": {
    "rooms": [
      "雨夜接應屋",
      "鐘簿查證室",
      "鐘亭繩房",
      "村外傷棚"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "herbs"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "換繩人許結",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.m01.deep-artifact-a",
        "title": "鐘繩的偏磨結",
        "text": "你扶住繩讓他解外結。\n內芯單側磨亮，另一側仍粗。\n偏磨點在回聲鈴接頭處。"
      },
      {
        "id": "guardian.v01.m01.deep-artifact-b",
        "title": "回應鈴的停用簽",
        "text": "停用籤藏在回程簿夾縫。\n簽上註明回應鈴卡榫待修。\n值者只抄出勤，沒抄裝置停用。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.m01.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "問許結第三聲鐘",
        "lines": [
          "許結搓著磨紅的掌心。",
          "「第三回不是風撞的。」",
          "他記得拉繩忽然鬆了一段。"
        ],
        "emphasis": [
          "第三回不是風撞的"
        ]
      },
      {
        "id": "guardian.v01.m01.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "鐘繩的偏磨結",
        "lines": [
          "你扶住繩讓他解外結。",
          "內芯單側磨亮，另一側仍粗。",
          "偏磨點在回聲鈴接頭處。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m01.deep-artifact-a"
      },
      {
        "id": "guardian.v01.m01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "訪傷棚的空擔架",
        "lines": [
          "傷棚有摺好卻未出發的擔架。",
          "何婆說等過三聲鐘。",
          "棚內藥水未換，傷者仍在等。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "guardian.v01.m01.deep-interview-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "讓許結重示拉繩",
        "lines": [
          "許結只拉到原先停頓處。",
          "接頭卡了一下，鈴沒有回聲。",
          "「我又拉，不知道城裡聽了幾聲。」"
        ]
      },
      {
        "id": "guardian.v01.m01.deep-artifact-05",
        "type": "inspect",
        "targetId": "deep-b-05",
        "room": 1,
        "label": "回應鈴的停用簽",
        "lines": [
          "停用籤藏在回程簿夾縫。",
          "簽上註明回應鈴卡榫待修。",
          "值者只抄出勤，沒抄裝置停用。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.m01.deep-artifact-b"
      },
      {
        "id": "guardian.v01.m01.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "第三聲之後誰能回話",
        "lines": [
          "偏磨點和停用籤能互相核。",
          "城鐘可能響了，回應仍未到。",
          "求援人不能由沉默辨救援已停。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v01.m01.deep-artifact-a",
          "guardian.v01.m01.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "回應故障讓求援者無法核是否接案"
          },
          {
            "id": "assume",
            "label": "鐘響就等於救援者已經答應"
          }
        ],
        "hint": "分清城鍾與回應鈴，對卡榫位置和停用日。"
      },
      {
        "id": "guardian.v01.m01.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把未回應另外記下",
        "lines": [
          "孟巡接過裝置籤。",
          "他只確認自己離崗的時間。",
          "你保留尚未證明誰知故障的空格。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.m01.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "何婆核重新受理",
        "lines": [
          "何婆鋪開原求援紙。",
          "傷棚門外仍留那張擔架。",
          "她先摸清回條的案號。"
        ],
        "decisionNode": "guardian.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "何婆跟你再求援，要求接者親口回應。",
            "這次受理沒有替那晚結案。"
          ],
          "records": [
            "何婆等守衛核簿，不想去值房重複講傷情。",
            "她選只由孟巡帶回具名說明。"
          ]
        }
      },
      {
        "id": "guardian.v01.m01.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "孟巡核裝置責任",
        "lines": [
          "孟巡把停用籤放在自己名下。",
          "他沒把卡鈴說成漏援的全部理由。",
          "許結只核那一段卡榫。"
        ],
        "decisionNode": "guardian.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "孟巡安排補接人，再查誰漏交停用籤。",
            "他不請何婆先說原諒。"
          ],
          "records": [
            "孟巡召當班者逐人核交接時刻。",
            "無人能代另一人認故障知情。"
          ]
        }
      },
      {
        "id": "guardian.v01.m01.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "許結試回應",
        "lines": [
          "許結換了卡住的接頭。",
          "你護繩，他只做輕拉試響。",
          "村外有人回了一聲。"
        ],
        "decisionNode": "guardian.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "許結給傷棚留故障替代訊號。",
            "求援者可查受理，不只等鐘響。"
          ],
          "records": [
            "許結把試響結果送核班席。",
            "裝置故障與當班決定仍分別追查。"
          ]
        }
      }
    ]
  },
  "guardian.v01.m02": {
    "rooms": [
      "借住接應屋",
      "章程抄本室",
      "鐘亭側門",
      "繩匠工房"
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
        "name": "繩匠梁扣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.m02.deep-artifact-a",
        "title": "側門短繩的斷毛",
        "text": "短繩的斷毛新白。\n舊長繩仍在梁扣工具箱。\n截短段並非自然磨斷。"
      },
      {
        "id": "guardian.v01.m02.deep-artifact-b",
        "title": "抄稿旁的裁繩尺寸",
        "text": "副本邊寫按戶主身高截短。\n章程底稿沒有任何尺寸限定。\n改字與裁繩是同次工單。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.m02.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 3,
        "label": "側門短繩的斷毛",
        "lines": [
          "短繩的斷毛新白。",
          "舊長繩仍在梁扣工具箱。",
          "截短段並非自然磨斷。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.m02.deep-artifact-a"
      },
      {
        "id": "guardian.v01.m02.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "梁扣為何留長段",
        "lines": [
          "梁扣把長段鋪在臺上。",
          "「叫我剪短，說戶主站得高。」",
          "她沒問站低的人怎樣敲。"
        ]
      },
      {
        "id": "guardian.v01.m02.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "阿照走到側門",
        "lines": [
          "阿照不用墊腳便碰到舊繩位置。",
          "新繩卻比他手高。",
          "門內有人聽見，但叫他等戶主。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "guardian.v01.m02.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "抄稿旁的裁繩尺寸",
        "lines": [
          "副本邊寫按戶主身高截短。",
          "章程底稿沒有任何尺寸限定。",
          "改字與裁繩是同次工單。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m02.deep-artifact-b"
      },
      {
        "id": "guardian.v01.m02.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "核工單不是猜主意",
        "lines": [
          "梁扣只認自己受的剪繩單。",
          "她沒見底稿，願留工記。",
          "阿照說被擋的不止一回。"
        ]
      },
      {
        "id": "guardian.v01.m02.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "副本限制怎樣落在手上",
        "lines": [
          "剪繩與改抄不只是字不同。",
          "門口實物也改成指定人才能用。",
          "撤字後必須確認敲鐘可操作。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v01.m02.deep-artifact-a",
          "guardian.v01.m02.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "資格限制同時改變了實際敲鐘器具"
          },
          {
            "id": "assume",
            "label": "撤下紙告示就必然人人能敲"
          }
        ],
        "hint": "對裁繩尺寸與阿照站位，不只核底稿文字。",
        "emphasis": [
          "撤字後必須確認敲鐘可操作"
        ]
      },
      {
        "id": "guardian.v01.m02.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "給未到者保留試用",
        "lines": [
          "你將能單手拉的繩樣放低。",
          "羅安請阿照先核操作。",
          "沒有替所有借住者說已方便。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.m02.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 2,
        "label": "阿照核自己敲鐘",
        "lines": [
          "阿照走到舊繩痕旁。",
          "他先看羅安會不會回應。",
          "這次沒有戶主站在前面。"
        ],
        "decisionNode": "guardian.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "阿照自己敲鐘，羅安當場接話。",
            "短繩與附加規定都留拆除記。"
          ],
          "records": [
            "阿照說流程要能自己選聯絡人。",
            "共同核定不是讓戶主換名代敲。"
          ]
        }
      },
      {
        "id": "guardian.v01.m02.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "羅安交清改動",
        "lines": [
          "羅安分開底稿與副本。",
          "他圈出裁繩尺寸來源。",
          "工單不再夾回當成沒事。"
        ],
        "decisionNode": "guardian.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "羅安宣佈舊規停用，補查以前被擋者。",
            "當場撤告示不替舊事結案。"
          ],
          "records": [
            "羅安讓借住者核聯絡範圍與退出法。",
            "原抄送鏈列明誰接下修改。"
          ]
        }
      },
      {
        "id": "guardian.v01.m02.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "梁扣交回長繩",
        "lines": [
          "梁扣把長段重新接上。",
          "阿照試拉，她守著接頭。",
          "試完才在工單寫合格。"
        ],
        "decisionNode": "guardian.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "梁扣拆下的短段仍存工記。",
            "後人可看到曾怎樣排除矮身者。"
          ],
          "records": [
            "梁扣留可調整的繩釦給輪值。",
            "不同身高都能試，不固定唯一高度。"
          ]
        }
      }
    ]
  },
  "guardian.v01.m03": {
    "rooms": [
      "橋外接應屋",
      "兩衙派工室",
      "橋工修繕棚",
      "病人候渡屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "herbs"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "擔架工餘抬",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.m03.deep-artifact-b",
        "title": "空毯的未解結",
        "text": "毯結還是初發雙結。\n病人未被移上橋面。\n兩封回函都沒有核到這條毯。"
      },
      {
        "id": "guardian.v01.m03.deep-artifact-a",
        "title": "派工板上的斷接箭頭",
        "text": "箭頭從修橋欄指向護送欄。\n終點卻蓋另一衙口不歸我字。\n同一箭頭沒有真正接收籤。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.m03.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "餘抬記得哪次停步",
        "lines": [
          "餘抬說先被叫去修橋。",
          "到橋上又被問為什麼帶人。",
          "他把沒開封的毯交你看。"
        ]
      },
      {
        "id": "guardian.v01.m03.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-b-02",
        "room": 3,
        "label": "空毯的未解結",
        "lines": [
          "毯結還是初發雙結。",
          "病人未被移上橋面。",
          "兩封回函都沒有核到這條毯。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m03.deep-artifact-b"
      },
      {
        "id": "guardian.v01.m03.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "只勘橋的擔架轉角",
        "lines": [
          "橋工棚存一隻縮尺車。",
          "派工驗圖只畫車輪，不畫擔架頭尾。",
          "餘抬指實物轉角會碰欄。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "guardian.v01.m03.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-a-04",
        "room": 1,
        "label": "派工板上的斷接箭頭",
        "lines": [
          "箭頭從修橋欄指向護送欄。",
          "終點卻蓋另一衙口不歸我字。",
          "同一箭頭沒有真正接收籤。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m03.deep-artifact-a"
      },
      {
        "id": "guardian.v01.m03.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "讓餘抬核誰實際等候",
        "lines": [
          "餘抬只說見過病人等。",
          "他不說病人會一直等同一安排。",
          "陶河請先問現在最需要什麼。"
        ]
      },
      {
        "id": "guardian.v01.m03.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "共同值守還缺哪一步",
        "lines": [
          "箭頭證實兩方沒有核接。",
          "空毯證實護送未真正開始。",
          "共同值守若只同站，仍可能沒人接毯。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v01.m03.deep-artifact-a",
          "guardian.v01.m03.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "需具名確認接收護送與通路驗收"
          },
          {
            "id": "assume",
            "label": "兩方同站橋頭就天然完成護送"
          }
        ],
        "hint": "核箭頭終點籤與毯雙結，分清到場和接手。",
        "emphasis": [
          "共同值守若只同站"
        ]
      },
      {
        "id": "guardian.v01.m03.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "寫清擔架誰先接",
        "lines": [
          "你給派工板增加可核接手格。",
          "徐薄讀出雙方的範圍。",
          "餘抬沒有替醫者承諾搬動安全。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.m03.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "陶河核病人過橋",
        "lines": [
          "陶河先鋪原兩封信。",
          "病人只核自己獲准的護送內容。",
          "餘抬將毯搭在旁邊等醫者。"
        ],
        "decisionNode": "guardian.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "陶河先組護送，過橋後補每次轉交時刻。",
            "沒讓安全渡過抹掉漏接責任。"
          ],
          "records": [
            "陶河請兩值者先核擔架通路。",
            "病人有權不在公開交接席講病況。"
          ]
        }
      },
      {
        "id": "guardian.v01.m03.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "徐薄留下交接人",
        "lines": [
          "徐薄把斷箭頭畫成已核和未核兩段。",
          "每段後留不同責任名。",
          "兩封回函仍不銷燬。"
        ],
        "decisionNode": "guardian.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "徐薄承接護送後續查問。",
            "橋務另答路面問題，不再互推病人。"
          ],
          "records": [
            "徐薄與橋務當面點接頁數。",
            "值守換人時接手格也同步換。"
          ]
        }
      },
      {
        "id": "guardian.v01.m03.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "餘抬量完轉角",
        "lines": [
          "餘抬將縮尺車放回架。",
          "你陪他推空擔架過轉角。",
          "欄邊多留一段可握空間。"
        ],
        "decisionNode": "guardian.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "餘抬把護送實測記入修繕單。",
            "以後修橋不只驗空輪。"
          ],
          "records": [
            "餘抬交共同值者一份實物尺寸表。",
            "下班者不帶走唯一驗圖。"
          ]
        }
      }
    ]
  },
  "guardian.v01.m04": {
    "rooms": [
      "夜路接應屋",
      "印庫借還室",
      "橋頭路障棚",
      "晚禾暫住間"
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
        "name": "鋪路人許楔",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.m04.deep-artifact-a",
        "title": "路障腳下的舊腳印",
        "text": "路障腳壓住夜行草鞋印。\n紙禁令膠尚新，腳印泥已乾。\n設障時間早於貼紙。"
      },
      {
        "id": "guardian.v01.m04.deep-artifact-b",
        "title": "未寫期限的備紙邊",
        "text": "備紙邊剪自慶典佈告。\n原期限格被折進背面。\n禁令並非沒有紙位可填。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.m04.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 2,
        "label": "路障腳下的舊腳印",
        "lines": [
          "路障腳壓住夜行草鞋印。",
          "紙禁令膠尚新，腳印泥已乾。",
          "設障時間早於貼紙。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.m04.deep-artifact-a"
      },
      {
        "id": "guardian.v01.m04.deep-action-02",
        "type": "event",
        "targetId": "deep-e-02",
        "room": 3,
        "label": "晚禾核安全出口",
        "lines": [
          "晚禾帶老人等在背風處。",
          "她不願用老人試闖路障。",
          "你先量平路和側坡。"
        ],
        "position": [
          20,
          12
        ]
      },
      {
        "id": "guardian.v01.m04.deep-interview-03",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "許楔只認自己夯過的位",
        "lines": [
          "許楔說楔子是昨日打的。",
          "有人今天才給禁令。",
          "他不知借印兩人商量什麼。"
        ]
      },
      {
        "id": "guardian.v01.m04.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "未寫期限的備紙邊",
        "lines": [
          "備紙邊剪自慶典佈告。",
          "原期限格被折進背面。",
          "禁令並非沒有紙位可填。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m04.deep-artifact-b"
      },
      {
        "id": "guardian.v01.m04.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "核何時接到安全評估",
        "lines": [
          "許楔交出未籤的評估頁。",
          "工單叫先設障再補理由。",
          "他承認沒量老人可走寬度。"
        ]
      },
      {
        "id": "guardian.v01.m04.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "無署名之外的風險",
        "lines": [
          "楔痕證明障先立。",
          "期限格未填意味著沒有明確再核日。",
          "安全理由還要有現地量測，不能只補姓名。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v01.m04.deep-artifact-a",
          "guardian.v01.m04.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "禁令掩蓋未經評估的先設障"
          },
          {
            "id": "assume",
            "label": "補署名便足以證明夜路安全"
          }
        ],
        "hint": "對未籤評估與藏起期限格，不把姓名當測路結果。"
      },
      {
        "id": "guardian.v01.m04.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "留下未測路段",
        "lines": [
          "姜衡先圈已量平路。",
          "你把側坡標為尚未核。",
          "撤障與查借印可同時分工。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.m04.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "晚禾核老人出路",
        "lines": [
          "晚禾把老人披衣釦好。",
          "她先問老人是否願走。",
          "路障仍有最後一根待穩楔。"
        ],
        "decisionNode": "guardian.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "晚禾按安全次序帶老人走過。",
            "願等的人留接應，不被全員趕路。"
          ],
          "records": [
            "晚禾看借印名單仍不報住處。",
            "老人由另一組按安全線接應。"
          ]
        }
      },
      {
        "id": "guardian.v01.m04.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "姜衡分開借印與測路",
        "lines": [
          "姜衡留下原借印單。",
          "側坡實測頁放在另夾。",
          "兩種證據不互代。"
        ],
        "decisionNode": "guardian.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "姜衡守撤障，另找借印者具名說明。",
            "撤路障不是撤掉追責。"
          ],
          "records": [
            "姜衡公開借印職務和時段。",
            "現場測路仍另做，不能用答辯代安全。"
          ]
        }
      },
      {
        "id": "guardian.v01.m04.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "許楔拆掉最後一根",
        "lines": [
          "許楔先穩橫木。",
          "你護住側面，才拔最後楔。",
          "草鞋印留下原位拓。"
        ],
        "decisionNode": "guardian.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "許楔在工單寫先設後評的錯序。",
            "後次佈告須先核可行退路。"
          ],
          "records": [
            "許楔給核印席原位拓和工時。",
            "他不把兩位借印者之外的傳聞添入。"
          ]
        }
      }
    ]
  },
  "guardian.v01.m05": {
    "rooms": [
      "路口受理屋",
      "未結交接室",
      "輪值鐘亭",
      "村落聯絡舍"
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
        "name": "替班人韓應",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.m05.deep-artifact-a",
        "title": "輪值牌的單人掛孔",
        "text": "掛孔只容一個名牌。\n換人時必須摘掉原名。\n案號線卻繼續沿舊人槽走。"
      },
      {
        "id": "guardian.v01.m05.deep-artifact-b",
        "title": "未結袋的無人核頁",
        "text": "袋封點頁只寫已交物。\n接案確認格仍空。\n韓應拿過袋，未說自己可辦那些事。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.m05.deep-action-01",
        "type": "event",
        "targetId": "deep-e-01",
        "room": 2,
        "label": "空值席不是空案",
        "lines": [
          "鐘亭椅上有一隻溫杯。",
          "任芷剛離席，案袋仍在。",
          "牆牌沒有寫替班在哪裡。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "guardian.v01.m05.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "韓應願接哪一段",
        "lines": [
          "韓應答應只介面述件。",
          "他沒有查印庫的職權。",
          "「別寫我能回答全部。」"
        ]
      },
      {
        "id": "guardian.v01.m05.deep-artifact-03",
        "type": "inspect",
        "targetId": "deep-a-03",
        "room": 2,
        "label": "輪值牌的單人掛孔",
        "lines": [
          "掛孔只容一個名牌。",
          "換人時必須摘掉原名。",
          "案號線卻繼續沿舊人槽走。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.m05.deep-artifact-a"
      },
      {
        "id": "guardian.v01.m05.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "未結袋的無人核頁",
        "lines": [
          "袋封點頁只寫已交物。",
          "接案確認格仍空。",
          "韓應拿過袋，未說自己可辦那些事。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.m05.deep-artifact-b"
      },
      {
        "id": "guardian.v01.m05.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "何婆自己的追問法",
        "lines": [
          "韓應問何婆願用誰聯絡。",
          "何婆要能查進度，不願求人替她撤案。",
          "他記下這兩項分別需求。"
        ]
      },
      {
        "id": "guardian.v01.m05.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "盟約如何跨過離席",
        "lines": [
          "單人掛孔使外人只認原值者。",
          "案袋交物未等於責任接手。",
          "輪值應同時改可達資訊與核權責。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "guardian.v01.m05.deep-artifact-a",
          "guardian.v01.m05.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "交接須確認許可權並更新可達值者"
          },
          {
            "id": "assume",
            "label": "袋放在新椅就天然完成責任移轉"
          }
        ],
        "hint": "比名牌孔的換法與案封空接手格。",
        "emphasis": [
          "交物未等於責任接手"
        ]
      },
      {
        "id": "guardian.v01.m05.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把未核權責列空",
        "lines": [
          "你和任芷分開可接與待轉。",
          "韓應只籤已答應的部分。",
          "方嵐待回答的舊案另留問號。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.m05.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 0,
        "label": "何婆試問第一件舊案",
        "lines": [
          "何婆沒帶新的村籍紙。",
          "她只出示原受理條。",
          "韓應找到自己的接手欄。"
        ],
        "decisionNode": "guardian.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "何婆在公開臺查原案。",
            "方嵐的未答問題仍列到回覆時限。"
          ],
          "records": [
            "何婆選村落聯絡，不交撤案權。",
            "她仍能繞過聯絡人直接追問。"
          ]
        }
      },
      {
        "id": "guardian.v01.m05.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "任芷不再只作承諾",
        "lines": [
          "任芷翻開未結頁。",
          "她把自己離席時刻寫上。",
          "可接範圍逐欄由接者核。"
        ],
        "decisionNode": "guardian.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "任芷讓輪值臺公告真實在崗點。",
            "沒有人接的段明確寫備援。"
          ],
          "records": [
            "任芷登記各村接案人與接手回報。",
            "村落代表不能代填村民放棄。"
          ]
        }
      },
      {
        "id": "guardian.v01.m05.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "韓應把杯留給下一班",
        "lines": [
          "韓應洗好原溫杯。",
          "他把案頁留在共同架。",
          "自己的私記帶走，不帶走唯一進度。"
        ],
        "decisionNode": "guardian.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "韓應下一班用自己的名接問。",
            "公共臺不靠永遠等任芷。"
          ],
          "records": [
            "韓應只轉本人獲準的聯絡紙。",
            "村落拒當代辦時案件也能繼續。"
          ]
        }
      }
    ]
  },
  "guardian.v01.s01": {
    "rooms": [
      "借住收信屋",
      "代收簿室",
      "夜燈小間"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "收信人陸燈",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.s01.deep-artifact-a",
        "title": "領信簿的被覆小格",
        "text": "借住格被後貼紙遮住。\n紙下仍留本人核收空欄。\n陸燈能認自己的舊記。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.s01.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "陸燈想何時看信",
        "lines": [
          "陸燈想飯後自己讀。",
          "何婆不願信先被戶主看。",
          "你只問兩人的收信選擇。"
        ]
      },
      {
        "id": "guardian.v01.s01.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 1,
        "label": "領信簿的被覆小格",
        "lines": [
          "借住格被後貼紙遮住。",
          "紙下仍留本人核收空欄。",
          "陸燈能認自己的舊記。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "guardian.v01.s01.deep-artifact-a"
      },
      {
        "id": "guardian.v01.s01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "把燈放在可讀桌邊",
        "lines": [
          "陸燈試著展開原信。",
          "燈照不到最後一行。",
          "你移燈，沒有替她讀出私句。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.s01.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "陸燈核領信後的安排",
        "lines": [
          "陸燈把桌收乾淨。",
          "何婆留下一隻信袋。",
          "袋上只寫本人準的核記。"
        ],
        "decisionNode": "guardian.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "陸燈自己領信，飯後安靜讀。",
            "戶主不再先拆代收件。"
          ],
          "records": [
            "陸燈核自己選的代收者只交封袋。",
            "下次可改回自己領。"
          ]
        }
      }
    ]
  },
  "guardian.v01.s02": {
    "rooms": [
      "補牌接應屋",
      "舊號檢索室",
      "畫記小間"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "畫記人小枝",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.s02.deep-artifact-a",
        "title": "求援牌的舊繩槽",
        "text": "槽內繩結與舊冊相合。\n阿照舊號仍可讀。\n沒有故鄉欄也能核此牌。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.s02.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "求援牌的舊繩槽",
        "lines": [
          "槽內繩結與舊冊相合。",
          "阿照舊號仍可讀。",
          "沒有故鄉欄也能核此牌。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.s02.deep-artifact-a"
      },
      {
        "id": "guardian.v01.s02.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "小枝不替阿照畫來處",
        "lines": [
          "小枝拿空白木片。",
          "「你想畫哪一道？」",
          "她沒把不知故鄉填成別村。"
        ]
      },
      {
        "id": "guardian.v01.s02.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "試兩種能摸的記",
        "lines": [
          "阿照摸過圓與雙橫。",
          "圓痕太淺，雨天難辨。",
          "小枝重新刻深，再由他選。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.s02.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "小枝等本人核記",
        "lines": [
          "小枝收起未選樣牌。",
          "舊牌原繩存入本人袋。",
          "新牌尚未替阿照決定圖形。"
        ],
        "decisionNode": "guardian.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "阿照選保留舊號，小枝不補故鄉。",
            "新繩便於攜帶，不生新籍。"
          ],
          "records": [
            "阿照選雙橫，小枝記由本人核定。",
            "摸記不暗示任何出身。"
          ]
        }
      }
    ]
  },
  "guardian.v01.s03": {
    "rooms": [
      "鐘亭接應屋",
      "補班簿室",
      "村口茶棚"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "茶棚人孟杯",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.s03.deep-artifact-a",
        "title": "村口牌的空時段",
        "text": "牌仍寫隨到，背面補班條未貼。\n孟杯認得那條紙。\n村外停步者從未看到真實時段。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.s03.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "孟杯見過哪些等待",
        "lines": [
          "孟杯給兩位等待者倒過水。",
          "他們不知羅安生病。",
          "他不知誰有權補班，不願冒答。"
        ]
      },
      {
        "id": "guardian.v01.s03.deep-action-02",
        "type": "event",
        "targetId": "deep-e-02",
        "room": 0,
        "label": "羅安留下可交接的頁",
        "lines": [
          "羅安只核自己未結頁。",
          "他需要休息，沒有答應帶病值守。",
          "你把補班和照護分開記。"
        ],
        "position": [
          20,
          12
        ]
      },
      {
        "id": "guardian.v01.s03.deep-artifact-03",
        "type": "inspect",
        "targetId": "deep-a-03",
        "room": 1,
        "label": "村口牌的空時段",
        "lines": [
          "牌仍寫隨到，背面補班條未貼。",
          "孟杯認得那條紙。",
          "村外停步者從未看到真實時段。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.s03.deep-artifact-a"
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.s03.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "孟杯核茶棚如何接人",
        "lines": [
          "孟杯備一隻乾案夾。",
          "茶杯與案頁不混放。",
          "羅安的休假沒有變成棄守。"
        ],
        "decisionNode": "guardian.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "孟杯貼真實時段及備援點。",
            "不會受理時不冒稱能作決定。"
          ],
          "records": [
            "孟杯先核臨時接案人權責。",
            "羅安病癒只接明確未結頁。"
          ]
        }
      }
    ]
  },
  "guardian.v01.s04": {
    "rooms": [
      "候援接應屋",
      "長凳工單室",
      "避雨亭廊"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "洗凳人周木",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "guardian.v01.s04.deep-artifact-a",
        "title": "凳腳的清掃粉線",
        "text": "粉線對應清掃臨放位。\n使用工單仍寫候援者可坐。\n亭門限制沒列長凳為值者專用。"
      }
    ],
    "beforeDecision": [
      {
        "id": "guardian.v01.s04.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "凳腳的清掃粉線",
        "lines": [
          "粉線對應清掃臨放位。",
          "使用工單仍寫候援者可坐。",
          "亭門限制沒列長凳為值者專用。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "guardian.v01.s04.deep-artifact-a"
      },
      {
        "id": "guardian.v01.s04.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "周木為何沒搬回來",
        "lines": [
          "周木怕雨把凳弄壞。",
          "晚禾說一直等在雨裡的人會更冷。",
          "他願試屋簷，但不替所有人選。"
        ]
      },
      {
        "id": "guardian.v01.s04.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "空凳試擔架經過",
        "lines": [
          "你先推空擔架過亭廊。",
          "凳頭卡在彎處。",
          "周木挪短一段才留平路。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "guardian.v01.s04.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "周木把凳擦乾",
        "lines": [
          "周木備兩條幹布。",
          "晚禾先核能否看見亭口。",
          "風雨仍從一側吹入。"
        ],
        "decisionNode": "guardian.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "周木將凳放回擋雨安全處。",
            "清掃後有歸位核記。"
          ],
          "records": [
            "周木讓候援者選向內的座面。",
            "羅安能聽到他們，不隔門等。"
          ]
        }
      }
    ]
  },
  "berserker.v01.m01": {
    "rooms": [
      "工牌接應屋",
      "呼叫名冊室",
      "鍛牌工房",
      "家屬聯絡舍"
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
        "name": "牌匠郭燙",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.m01.deep-artifact-a",
        "title": "牌架調槽的鐵屑",
        "text": "調槽內鐵屑剛落。\n離場格空洞卻留舊灰。\n格子是在牌離場後才另移。"
      },
      {
        "id": "berserker.v01.m01.deep-artifact-b",
        "title": "調頁的先印後填字",
        "text": "舊火印先壓紙。\n後來名字墨穿過乾印裂紋。\n簽字欄始終沒有本人字。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.m01.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭燙只認舊火印",
        "lines": [
          "郭燙隔布拿起工牌。",
          "「火印不是我新做的。」",
          "他認得舊匣裂痕，不認識所有用印者。"
        ]
      },
      {
        "id": "berserker.v01.m01.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "牌架調槽的鐵屑",
        "lines": [
          "調槽內鐵屑剛落。",
          "離場格空洞卻留舊灰。",
          "格子是在牌離場後才另移。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m01.deep-artifact-a"
      },
      {
        "id": "berserker.v01.m01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "陳芽不替哥哥選路",
        "lines": [
          "陳芽願留下聯絡。",
          "她不知道哥哥現願去哪。",
          "你把尋人與送返分兩張紙。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "berserker.v01.m01.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "調頁的先印後填字",
        "lines": [
          "舊火印先壓紙。",
          "後來名字墨穿過乾印裂紋。",
          "簽字欄始終沒有本人字。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m01.deep-artifact-b",
        "emphasis": [
          "簽字欄始終沒有本人字"
        ]
      },
      {
        "id": "berserker.v01.m01.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭燙核可以證到哪裡",
        "lines": [
          "郭燙用空紙拓匣裂。",
          "他不說印在哪戶家。",
          "夏木同意另查借匣環節。"
        ]
      },
      {
        "id": "berserker.v01.m01.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "先蓋印如何變成派人",
        "lines": [
          "移槽與後填名字可核順序。",
          "工牌不是本人簽約。",
          "舊印先壓的空紙可以後來納人名。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v01.m01.deep-artifact-a",
          "berserker.v01.m01.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "呼叫紙可能由先印空頁後填人名組成"
          },
          {
            "id": "assume",
            "label": "本人有工牌便同意任何舊印調動"
          }
        ],
        "hint": "看乾印裂紋上名字墨與空本人籤位。"
      },
      {
        "id": "berserker.v01.m01.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "給尋人留不公開欄",
        "lines": [
          "陳芽只勾願公開的名字。",
          "其餘聯絡人封在內袋。",
          "夏木不以整族名單替代本人選擇。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.m01.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "陳芽核迴音怎麼收",
        "lines": [
          "陳芽攤開空聯絡紙。",
          "她不急著填返回兵舍。",
          "哥哥的工牌仍在自己袋裡。"
        ],
        "decisionNode": "berserker.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "陳芽通知家屬時區分可公開與私記。",
            "哥哥的去留依然要自己答。"
          ],
          "records": [
            "陳芽核名冊封存，但不準公開家裡住處。",
            "她等安全迴音，不替哥哥受調。"
          ]
        }
      },
      {
        "id": "berserker.v01.m01.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "夏木點清兩種名冊",
        "lines": [
          "夏木把移槽拓與調頁分放。",
          "每頁保留收到時刻。",
          "沒有把舊印碎了就當結束。"
        ],
        "decisionNode": "berserker.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "夏木先接家屬聯絡，再查先印空紙。",
            "新搜尋不把人按役號點隊。"
          ],
          "records": [
            "夏木點頁、封兩份原冊。",
            "他自己留場說明曾接過哪些調頁。"
          ]
        }
      },
      {
        "id": "berserker.v01.m01.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭燙保留工牌原樣",
        "lines": [
          "郭燙擦去外層新灰。",
          "內火印仍留完整。",
          "陳芽確認不必再燒新號。"
        ],
        "decisionNode": "berserker.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "郭燙給家屬可核的印裂樣。",
            "樣上不抄未願公開的姓名。"
          ],
          "records": [
            "郭燙把舊匣借記交封存人。",
            "搜人無需繼續使用那枚徵用印。"
          ]
        }
      }
    ]
  },
  "berserker.v01.m02": {
    "rooms": [
      "河灣接應屋",
      "橋票核驗室",
      "車匠修輪棚",
      "乘客候車舍"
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
        "name": "修簾人梁布",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.m02.deep-artifact-a",
        "title": "座板下的扣帶孔",
        "text": "扣帶孔有新翻白木屑。\n帶子從內側被拆下。\n椅下留一段被藏的舊扣。"
      },
      {
        "id": "berserker.v01.m02.deep-artifact-b",
        "title": "免驗票的留縫小格",
        "text": "票內小格原用來記通風縫。\n押車票該格被免驗章覆蓋。\n梁布的封簾工記與票同日。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.m02.deep-action-01",
        "type": "event",
        "targetId": "deep-e-01",
        "room": 2,
        "label": "槐生核空車承重",
        "lines": [
          "你幫槐生穩住車。",
          "空車後輪陷得比前輪深。",
          "他先核軸，不拿重量猜乘客族群。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "berserker.v01.m02.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "座板下的扣帶孔",
        "lines": [
          "扣帶孔有新翻白木屑。",
          "帶子從內側被拆下。",
          "椅下留一段被藏的舊扣。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m02.deep-artifact-a"
      },
      {
        "id": "berserker.v01.m02.deep-interview-03",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "梁布記得誰拉過簾",
        "lines": [
          "梁布只縫車簾。",
          "「裡頭有人叫別把縫封死。」",
          "她沒看見臉，不報猜的名字。"
        ]
      },
      {
        "id": "berserker.v01.m02.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "免驗票的留縫小格",
        "lines": [
          "票內小格原用來記通風縫。",
          "押車票該格被免驗章覆蓋。",
          "梁布的封簾工記與票同日。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m02.deep-artifact-b"
      },
      {
        "id": "berserker.v01.m02.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "讓梁布區分聽見與看見",
        "lines": [
          "梁布只聽見一次求開縫。",
          "她不知道十人還是兩人。",
          "秋紗按這範圍記口述。"
        ]
      },
      {
        "id": "berserker.v01.m02.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "車簾遮住了哪項檢驗",
        "lines": [
          "扣帶及通風請求證實內有人。",
          "免驗章遮住原安全驗項。",
          "護車須先核乘客安全，不只順車轍趕路。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v01.m02.deep-artifact-a",
          "berserker.v01.m02.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "免驗操作跳過了載人通風檢查"
          },
          {
            "id": "assume",
            "label": "免驗章證明車只載安全器械"
          }
        ],
        "hint": "對留縫格與簾工記，不用聽聲猜人數。"
      },
      {
        "id": "berserker.v01.m02.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "留下查車的邊界",
        "lines": [
          "秋紗提供確實見過的押車特徵。",
          "不認識者欄留空。",
          "槐生另核礦路可攔車的位置。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.m02.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "槐生安排能離開的車",
        "lines": [
          "槐生把安全車鑰放低。",
          "救出者自行核行李。",
          "空車上沒有預填全員返村單。"
        ],
        "decisionNode": "berserker.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "槐生讓乘客各自報目的地。",
            "願留城者不被寫作沒救完。"
          ],
          "records": [
            "槐生等秋紗指認後攔同批後車。",
            "未核乘客仍不預定終點。"
          ]
        }
      },
      {
        "id": "berserker.v01.m02.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "秋紗核自己的證詞",
        "lines": [
          "秋紗把聽到與看到分欄。",
          "梁布只在聽到欄核記。",
          "押車特徵沒有加陌生名字。"
        ],
        "decisionNode": "berserker.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "秋紗把辨車資訊交接應隊。",
            "沿轍救人不以車況掩蓋轉運責任。"
          ],
          "records": [
            "秋紗本人同行指認，保留可停作證的權利。",
            "同行不是被轉入新的護送名冊。"
          ]
        }
      },
      {
        "id": "berserker.v01.m02.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "梁布縫可開的簾",
        "lines": [
          "梁布先留可解釦。",
          "你試一次由內開啟。",
          "她再補被扯裂的布邊。"
        ],
        "decisionNode": "berserker.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "梁佈讓乘客自行開縫，不強讀私人物。",
            "簾不再遮住人的聲音。"
          ],
          "records": [
            "梁布交同批簾工號，未交私人來往簿。",
            "指認範圍只到確知工批。"
          ]
        }
      }
    ]
  },
  "berserker.v01.m03": {
    "rooms": [
      "兵舍伙房",
      "糧庫對賬室",
      "磨米作坊",
      "離場人飯舍"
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
        "name": "磨米人鄭糠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.m03.deep-artifact-a",
        "title": "磨盤裡的舊米皮",
        "text": "磨盤殘皮是上週批號。\n新批的袋繩還沒拆。\n鄭糠並未磨過賬上那車新米。"
      },
      {
        "id": "berserker.v01.m03.deep-artifact-b",
        "title": "供餐板的固定人數釘",
        "text": "人數釘死在舊冊數。\n離場欄換紙，釘卻沒有移。\n付款槽仍寫折血役，不列交付。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.m03.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 2,
        "label": "磨盤裡的舊米皮",
        "lines": [
          "磨盤殘皮是上週批號。",
          "新批的袋繩還沒拆。",
          "鄭糠並未磨過賬上那車新米。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.m03.deep-artifact-a"
      },
      {
        "id": "berserker.v01.m03.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "鄭糠只核出過什麼",
        "lines": [
          "鄭糠說舊兵舍還來要磨整冊。",
          "他沒見離場者吃了那些份。",
          "「我能報袋，不會報誰欠。」"
        ]
      },
      {
        "id": "berserker.v01.m03.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "羅嫂試煮一小鍋",
        "lines": [
          "羅嫂分給眼前需要者。",
          "有人坐下，有人拿飯走。",
          "沒人因不住兵舍少一口。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "berserker.v01.m03.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "供餐板的固定人數釘",
        "lines": [
          "人數釘死在舊冊數。",
          "離場欄換紙，釘卻沒有移。",
          "付款槽仍寫折血役，不列交付。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m03.deep-artifact-b"
      },
      {
        "id": "berserker.v01.m03.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "核少米與多餐是兩件事",
        "lines": [
          "鄭糠拆開新袋驗還完整。",
          "他說廚房缺米是真的。",
          "但缺米不能自動化成所有人的役債。"
        ]
      },
      {
        "id": "berserker.v01.m03.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "名額為何一直不變",
        "lines": [
          "未磨新米證明紙付不等於物交。",
          "固定釘證實供餐仍按舊冊。",
          "補食物不應把固定虛名寫成個人新欠債。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v01.m03.deep-artifact-a",
          "berserker.v01.m03.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "舊固定名額與未交付同時製造虛欠糧"
          },
          {
            "id": "assume",
            "label": "留下做飯者天然承擔全冊糧債"
          }
        ],
        "hint": "比人數釘與未拆新袋，分清人數賬和實際米。",
        "emphasis": [
          "不應把固定虛名寫成個人新欠債"
        ]
      },
      {
        "id": "berserker.v01.m03.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把這餐記成當日需求",
        "lines": [
          "羅嫂核領到的實米。",
          "你讓領飯者只答本餐需要。",
          "糧庫尚欠的數留獨立欄。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.m03.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "羅嫂核飯不要綁人",
        "lines": [
          "羅嫂擦乾飯桌。",
          "舊席位牌暫收在匣。",
          "這餐無人按役號列隊。"
        ],
        "decisionNode": "berserker.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "羅嫂先分眼前食物，欠糧另追。",
            "走的人可帶飯，不需承諾返舍。"
          ],
          "records": [
            "羅嫂讀折抵帳，領食者可不同意公開身分。",
            "拒折抵不失飯份。"
          ]
        }
      },
      {
        "id": "berserker.v01.m03.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "鄧實回應真實交付",
        "lines": [
          "鄧實看兩只未拆新袋。",
          "固定人數板放在旁邊。",
          "他不能只指總額稱已付。"
        ],
        "decisionNode": "berserker.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "鄧實逐袋補交，不把補米列自願復役。",
            "羅嫂核入灶實際量。"
          ],
          "records": [
            "鄧實公開折抵規則和責任款。",
            "各人宣告只按其願意的範圍保留。"
          ]
        }
      },
      {
        "id": "berserker.v01.m03.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "鄭糠換可移人數釘",
        "lines": [
          "鄭糠把釘換成可滑木點。",
          "羅嫂按當餐人數試一次。",
          "未到者不記不忠。"
        ],
        "decisionNode": "berserker.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "鄭糠實磨新米，交料與役債分票。",
            "來者需要飯，不需認祖債。"
          ],
          "records": [
            "鄭糠給對賬席留舊釘板。",
            "新做法沒有銷掉虛名額的形成證據。"
          ]
        }
      }
    ]
  },
  "berserker.v01.m04": {
    "rooms": [
      "藥室接應屋",
      "試驗原錄室",
      "停藥照護間",
      "藥袋縫補棚"
    ],
    "roomTypes": [
      "home",
      "study",
      "herbs",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "記夜人範眠",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.m04.deep-artifact-a",
        "title": "空睡格的夜燈灰",
        "text": "夜燈三格灰都用盡。\n睡格旁卻空白。\n試驗摘要只取清醒時數。"
      },
      {
        "id": "berserker.v01.m04.deep-artifact-b",
        "title": "量測尺的未使用封",
        "text": "耐力尺封仍完整。\n摘要紙卻寫力量增益。\n原簿沒有對應尺讀數。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.m04.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "範眠記的是夜不是戰力",
        "lines": [
          "範眠每天看送藥時刻。",
          "她見蘭渡沒睡，不知力量有沒有提高。",
          "「別替我寫成測過耐力。」"
        ]
      },
      {
        "id": "berserker.v01.m04.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "空睡格的夜燈灰",
        "lines": [
          "夜燈三格灰都用盡。",
          "睡格旁卻空白。",
          "試驗摘要只取清醒時數。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m04.deep-artifact-a"
      },
      {
        "id": "berserker.v01.m04.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "井泉讓藥袋回到本人手裡",
        "lines": [
          "井泉核藥物由醫者處置。",
          "你只替蘭渡保原袋。",
          "沒有自行改劑量或安排療程。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "berserker.v01.m04.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "量測尺的未使用封",
        "lines": [
          "耐力尺封仍完整。",
          "摘要紙卻寫力量增益。",
          "原簿沒有對應尺讀數。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.m04.deep-artifact-b"
      },
      {
        "id": "berserker.v01.m04.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "範眠為什麼沒早說",
        "lines": [
          "範眠怕自己被說拖累試驗。",
          "蘭渡請她只核親見部分。",
          "她終於把空睡格圈出來。"
        ]
      },
      {
        "id": "berserker.v01.m04.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "副作用怎樣被裝成成果",
        "lines": [
          "夜灰支援不眠，尺封排除那次量測。",
          "摘要不是把同一測值寫好聽。",
          "它加入了原紀錄沒有的功效判定。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v01.m04.deep-artifact-a",
          "berserker.v01.m04.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "摘要在未測耐力下添了功效解釋"
          },
          {
            "id": "assume",
            "label": "清醒時數就是已測力量數值"
          }
        ],
        "hint": "比未開尺封與夜燈格，不把生活狀態當戰力量測。"
      },
      {
        "id": "berserker.v01.m04.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "讓退出和更正各自成立",
        "lines": [
          "井泉核停藥照護由他負責。",
          "蘭渡可先退出再核文字。",
          "範眠不把作證當領照護條件。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.m04.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 2,
        "label": "井泉接退出後照護",
        "lines": [
          "井泉把空試驗簽收回。",
          "蘭渡坐到普通照護桌。",
          "桌上沒有下次戰試日期。"
        ],
        "decisionNode": "berserker.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "井泉按退出後需求照護。",
            "蘭渡自己簽退出，不由護送者代簽。"
          ],
          "records": [
            "井泉照護同時保原錄。",
            "更正記錄不延遲退出生效。"
          ]
        }
      },
      {
        "id": "berserker.v01.m04.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "蘭渡核原始記錄",
        "lines": [
          "蘭渡只圈自己的夜格。",
          "他不公開其他人的編號。",
          "範眠在親見段核記。"
        ],
        "decisionNode": "berserker.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "蘭渡可日後再改摘要，不需現在講完痛苦。",
            "退出不等於原錄丟棄。"
          ],
          "records": [
            "蘭渡留一份獲准原錄，錯詞標更正序。",
            "本人可拒絕公開露面。"
          ]
        }
      },
      {
        "id": "berserker.v01.m04.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 3,
        "label": "範眠改寫夜格用途",
        "lines": [
          "範眠把耐力結論線劃為未測。",
          "夜灰原物另封。",
          "記錄不知道不叫意志不穩。"
        ],
        "decisionNode": "berserker.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "範眠在照護交接只寫獲準夜況。",
            "蘭渡不再按編號被喊戰試。"
          ],
          "records": [
            "範眠給原錄核對席留未測尺封。",
            "查責不需要她替醫者判斷療效。"
          ]
        }
      }
    ]
  },
  "berserker.v01.m05": {
    "rooms": [
      "安置接應屋",
      "返程派車室",
      "木工借具房",
      "個人短住舍"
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
        "name": "短住人陳榫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.m05.deep-artifact-a",
        "title": "派車板的聯結木點",
        "text": "全員木點穿在一根杆上。\n杆頭固定兵舍終點。\n個人申請無法移動單點。"
      },
      {
        "id": "berserker.v01.m05.deep-artifact-b",
        "title": "短住鑰的空終期",
        "text": "短住鑰只刻可自行續問。\n沒有必須返營字。\n接應單卻把持鑰者全畫上車。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.m05.deep-action-01",
        "type": "event",
        "targetId": "deep-e-01",
        "room": 3,
        "label": "哥哥不是待調的木點",
        "lines": [
          "陳芽哥哥先看三種住處資訊。",
          "他沒立刻答。",
          "聞樺說可以先短住，不強加終點。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "berserker.v01.m05.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "陳榫想把工具送哪",
        "lines": [
          "陳榫想留城學做櫃。",
          "他願與哥哥聊，但不替哥哥選。",
          "自己的銼刀先放借具架。"
        ]
      },
      {
        "id": "berserker.v01.m05.deep-artifact-03",
        "type": "inspect",
        "targetId": "deep-a-03",
        "room": 1,
        "label": "派車板的聯結木點",
        "lines": [
          "全員木點穿在一根杆上。",
          "杆頭固定兵舍終點。",
          "個人申請無法移動單點。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.m05.deep-artifact-a"
      },
      {
        "id": "berserker.v01.m05.deep-interview-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "陳榫試一張空表",
        "lines": [
          "空表只列回村或回營。",
          "他把城鋪寫在紙邊。",
          "填表者說邊字不算答案。"
        ]
      },
      {
        "id": "berserker.v01.m05.deep-artifact-05",
        "type": "inspect",
        "targetId": "deep-b-05",
        "room": 3,
        "label": "短住鑰的空終期",
        "lines": [
          "短住鑰只刻可自行續問。",
          "沒有必須返營字。",
          "接應單卻把持鑰者全畫上車。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.m05.deep-artifact-b"
      },
      {
        "id": "berserker.v01.m05.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "暫停選擇能否留下",
        "lines": [
          "聯杆剝奪個別方向。",
          "短住鑰支援尚未決定的安排。",
          "逐人確認還應允許暫不回答。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "berserker.v01.m05.deep-artifact-a",
          "berserker.v01.m05.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "自選去處包括合法暫未決定"
          },
          {
            "id": "assume",
            "label": "獲救後每人必須立刻選永久住處"
          }
        ],
        "hint": "比聯杆唯一終點與短住鑰沒有返營義務。",
        "emphasis": [
          "暫不回答"
        ]
      },
      {
        "id": "berserker.v01.m05.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "給未決定者可再問的路",
        "lines": [
          "聞樺寫可再問的接應點。",
          "你核短住舍不會按日自動派車。",
          "陳芽保留平安法，沒接哥哥決定權。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.m05.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "陳芽聽哥哥的現願",
        "lines": [
          "陳芽坐在門外小凳。",
          "哥哥把空表拿在手上。",
          "她沒有伸手幫填。"
        ],
        "decisionNode": "berserker.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "陳芽等哥哥自己說住處。",
            "暫住答案也照實登記，不催返村。"
          ],
          "records": [
            "陳芽看統返令撤掉，仍不替哥哥決定。",
            "空表補出可暫不選一欄。"
          ]
        }
      },
      {
        "id": "berserker.v01.m05.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "聞樺交清派車責任",
        "lines": [
          "聞樺把聯杆拆為獨立點。",
          "原終點牌留查。",
          "新車次尚未替本人訂。"
        ],
        "decisionNode": "berserker.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "聞樺逐人核派車，返村者和留城者各有行李。",
            "不把不同路叫散隊。"
          ],
          "records": [
            "聞樺撤舊命令並通知車匠。",
            "已經裝車的物也按本人願歸還。"
          ]
        }
      },
      {
        "id": "berserker.v01.m05.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "陳榫借一把普通銼",
        "lines": [
          "陳榫試銼木角。",
          "他沒有領軍器編號。",
          "借具紙只記歸期。"
        ],
        "decisionNode": "berserker.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "陳榫留城學工，願返鄉的朋友另走自己的路。",
            "互助不是統一返舍。"
          ],
          "records": [
            "陳榫等新表補好才填城鋪。",
            "聞樺不因他寫邊字扣短住資格。"
          ]
        }
      }
    ]
  },
  "berserker.v01.s01": {
    "rooms": [
      "返牌接應屋",
      "借物庫室",
      "私人物件棚"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "離場人阮木",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.s01.deep-artifact-a",
        "title": "工牌背的木工劃線",
        "text": "劃線是櫃腳量記，不是役印。\n借物單核個人使用。\n阮木沒簽永遠收繳。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.s01.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "阮木為何想留工牌",
        "lines": [
          "阮木只想記得自己做過的櫃。",
          "他不願再讓工牌代表可調。",
          "夏木問留原物還是副本。"
        ]
      },
      {
        "id": "berserker.v01.s01.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 1,
        "label": "工牌背的木工劃線",
        "lines": [
          "劃線是櫃腳量記，不是役印。",
          "借物單核個人使用。",
          "阮木沒簽永遠收繳。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "berserker.v01.s01.deep-artifact-a"
      },
      {
        "id": "berserker.v01.s01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "給牌添停用護套",
        "lines": [
          "你備可拆護套。",
          "阮木試能否看到舊劃線。",
          "護套不重新刻役號。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.s01.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "阮木核紀念物處理",
        "lines": [
          "阮木把櫃腳尺收好。",
          "原牌與副本放在兩邊。",
          "夏木等本人伸手選。"
        ],
        "decisionNode": "berserker.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "阮木取原牌，庫簿寫返物與停用。",
            "沒人以領牌再召工。"
          ],
          "records": [
            "阮木只留副本，原物受限封存。",
            "副本不印可用調號。"
          ]
        }
      }
    ]
  },
  "berserker.v01.s02": {
    "rooms": [
      "伙房小屋",
      "席位分餐室",
      "來客飯間"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "飯客阿禾",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.s02.deep-artifact-a",
        "title": "席位木牌的份數孔",
        "text": "孔是計餐數，不刻族誓。\n離開者牌上只寫不在此餐。\n羅嫂過去把空牌當離族訊號。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.s02.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "席位木牌的份數孔",
        "lines": [
          "孔是計餐數，不刻族誓。",
          "離開者牌上只寫不在此餐。",
          "羅嫂過去把空牌當離族訊號。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.s02.deep-artifact-a"
      },
      {
        "id": "berserker.v01.s02.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "阿禾今天只想吃飯",
        "lines": [
          "阿禾帶一籃菜。",
          "「我不會每天都來。」",
          "羅嫂沒有叫他先答永留。"
        ]
      },
      {
        "id": "berserker.v01.s02.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "試一張可換座的飯桌",
        "lines": [
          "阿禾坐到工友旁。",
          "固定木牌沒有再攔座。",
          "羅嫂先核還需幾碗。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.s02.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "阿禾把菜分到桌上",
        "lines": [
          "阿禾留下一把菜葉。",
          "有人先走，有人續坐。",
          "這餐沒有點役名。"
        ],
        "decisionNode": "berserker.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "阿禾與來客自由找位，羅嫂按現需分餐。",
            "空位不判忘恩。"
          ],
          "records": [
            "阿禾選不留固定席，下次仍可來。",
            "留席者也可改變答案。"
          ]
        }
      }
    ]
  },
  "berserker.v01.s03": {
    "rooms": [
      "平安聯絡屋",
      "安全回信室",
      "自願會面亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "城住人郭住",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.s03.deep-artifact-a",
        "title": "平安紙的可會面翼",
        "text": "紙翼寫可另約，未定地點。\n原封內址格空著。\n郭住沒承諾見面就返兵舍。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.s03.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭住不想回舊鋪位",
        "lines": [
          "郭住只想家人知道平安。",
          "他不願講新店在哪。",
          "陳芽將這兩項分別記錄。"
        ]
      },
      {
        "id": "berserker.v01.s03.deep-action-02",
        "type": "event",
        "targetId": "deep-e-02",
        "room": 0,
        "label": "陳芽不把關心變成追址",
        "lines": [
          "陳芽收起尋人紙。",
          "她想見人，但等他的回覆。",
          "平安訊沒有授權她轉寄新地址。"
        ],
        "position": [
          20,
          12
        ]
      },
      {
        "id": "berserker.v01.s03.deep-artifact-03",
        "type": "inspect",
        "targetId": "deep-a-03",
        "room": 1,
        "label": "平安紙的可會面翼",
        "lines": [
          "紙翼寫可另約，未定地點。",
          "原封內址格空著。",
          "郭住沒承諾見面就返兵舍。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.s03.deep-artifact-a"
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.s03.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭住核聯絡結果",
        "lines": [
          "郭住把私封收回袋。",
          "會面亭尚未訂席。",
          "他可先回平安而不解釋遷居。"
        ],
        "decisionNode": "berserker.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "郭住核平安已轉交，家屬停止失蹤紙。",
            "新址仍不公開。"
          ],
          "records": [
            "郭住自選中立亭與日期。",
            "會面後仍可回城，不搭返營車。"
          ]
        }
      }
    ]
  },
  "berserker.v01.s04": {
    "rooms": [
      "藥袋接應屋",
      "私索引室",
      "縫袋工房"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "縫袋人餘名",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "berserker.v01.s04.deep-artifact-a",
        "title": "袋內的可換籤扣",
        "text": "外編號籤可拆，內索引仍完整。\n井泉可以核關聯。\n更名不需把號印在街面。"
      }
    ],
    "beforeDecision": [
      {
        "id": "berserker.v01.s04.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "袋內的可換籤扣",
        "lines": [
          "外編號籤可拆，內索引仍完整。",
          "井泉可以核關聯。",
          "更名不需把號印在街面。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "berserker.v01.s04.deep-artifact-a"
      },
      {
        "id": "berserker.v01.s04.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "餘名不猜新姓名",
        "lines": [
          "餘名拿空籤給本人。",
          "「你想怎樣被叫？」",
          "她不照族簿替人填姓。"
        ]
      },
      {
        "id": "berserker.v01.s04.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "試外籤而不拆藥",
        "lines": [
          "你只試空袋的扣。",
          "井泉另外核醫藥安全。",
          "新籤可讀，舊醫號私存。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "berserker.v01.s04.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "餘名把空簽收好",
        "lines": [
          "餘名等本人核寫法。",
          "她的針不穿藥包。",
          "索引副頁在井泉私夾裡。"
        ],
        "decisionNode": "berserker.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "餘名縫本人核定姓名，街面不帶試藥號。",
            "舊號只供獲準醫療查核。"
          ],
          "records": [
            "餘名縫自選代號，不添兵器等級。",
            "以後更改仍由本人確認。"
          ]
        }
      }
    ]
  },
  "shadow.v01.m01": {
    "rooms": [
      "空屋接應間",
      "租簿查證室",
      "搬箱修具棚",
      "安全短住屋"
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
        "name": "鎖匠周榫",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.m01.deep-artifact-a",
        "title": "行箱底的南坡泥",
        "text": "兩箱底都嵌南坡紅泥。\n北城路樣是灰砂。\n泥證物件走南坡，不單獨證明誰隨箱走。"
      },
      {
        "id": "shadow.v01.m01.deep-artifact-b",
        "title": "租頁口的雙向刀痕",
        "text": "割口先從內往外。\n餘刀痕再反向削齊。\n原租簿留書脊頁角，不是整頁自然脫落。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.m01.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 2,
        "label": "行箱底的南坡泥",
        "lines": [
          "兩箱底都嵌南坡紅泥。",
          "北城路樣是灰砂。",
          "泥證物件走南坡，不單獨證明誰隨箱走。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.m01.deep-artifact-a",
        "emphasis": [
          "物件走南坡"
        ]
      },
      {
        "id": "shadow.v01.m01.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "周榫記得哪次換鎖",
        "lines": [
          "周榫在客人退租後換鎖。",
          "「沒人叫我替北城開門。」",
          "他不知客人最後去哪。"
        ]
      },
      {
        "id": "shadow.v01.m01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "唐青先試安全聯絡",
        "lines": [
          "唐青選只留代號。",
          "你給她不需地址的回信記。",
          "小蔓可拒公開自己家人資料。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "shadow.v01.m01.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "租頁口的雙向刀痕",
        "lines": [
          "割口先從內往外。",
          "餘刀痕再反向削齊。",
          "原租簿留書脊頁角，不是整頁自然脫落。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m01.deep-artifact-b"
      },
      {
        "id": "shadow.v01.m01.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "周榫核取頁與換鎖不同人",
        "lines": [
          "周榫只認自己修鎖時間。",
          "割頁已發生在他到來之前。",
          "他沒看見持刀者，不補陌生姓名。"
        ]
      },
      {
        "id": "shadow.v01.m01.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "空屋記錄能證到哪一步",
        "lines": [
          "刀痕支援主動取頁。",
          "箱泥支援南坡轉運，不能證明本人當前址。",
          "追查應核取頁過程，不據泥去追全條路。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v01.m01.deep-artifact-a",
          "shadow.v01.m01.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "主動取頁與物件南運可核，現住處仍未知"
          },
          {
            "id": "assume",
            "label": "南泥足以公開證人的新家"
          }
        ],
        "hint": "分清物件路線與本人地址，刀痕只核取頁行為。"
      },
      {
        "id": "shadow.v01.m01.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把可公開與受限分夾",
        "lines": [
          "唐青核工序事實。",
          "你另封箱上可能識別的記。",
          "誰可讀原物由授權紙說明。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.m01.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "唐青核暫住選項",
        "lines": [
          "唐青把鑰匙放桌邊。",
          "臨住圖沒有預定名字。",
          "她還可以選不公開去哪。"
        ],
        "decisionNode": "shadow.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "唐青安全離屋，只給獲准接者聯絡。",
            "新簿不公佈全員住址。"
          ],
          "records": [
            "唐青留安全接應，取頁追查另做。",
            "她不需守空屋等調查。"
          ]
        }
      },
      {
        "id": "shadow.v01.m01.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "小蔓核自己的口述",
        "lines": [
          "小蔓說確實搬過兩箱。",
          "她沒說親眼看客人入住南屋。",
          "兩段話不混寫。"
        ],
        "decisionNode": "shadow.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "小蔓以代號留工序口述。",
            "護唐青不抹去取頁責任線。"
          ],
          "records": [
            "小蔓核接觸名單的受限範圍。",
            "追查取頁不公開新的箱送地址。"
          ]
        }
      },
      {
        "id": "shadow.v01.m01.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "周榫封存舊門鎖",
        "lines": [
          "周榫留下舊鎖號。",
          "新鎖的開齒不拓公開。",
          "你將兩種記錄分盒。"
        ],
        "decisionNode": "shadow.v01.m01.decision",
        "linesByChoice": {
          "people": [
            "周榫給唐青可自行求援的門外記。",
            "暫住不是再被鎖成證人。"
          ],
          "records": [
            "周榫交換鎖時刻與原頁刀痕拓。",
            "不交新安全屋的鑰匙樣。"
          ]
        }
      }
    ]
  },
  "shadow.v01.m02": {
    "rooms": [
      "家屬接應屋",
      "碑文委託室",
      "石匠刻碑房",
      "私信核稿間"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "校字人柳墨",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.m02.deep-artifact-a",
        "title": "石樣下的姓名字槽",
        "text": "原樣字槽與家屬稿筆畫合。\n代號後來蓋在樣板旁。\n不是石匠從未收到姓名樣。"
      },
      {
        "id": "shadow.v01.m02.deep-artifact-b",
        "title": "委託單的兩種訂頁孔",
        "text": "原單孔距短，附私頁孔距長。\n附頁印日期晚一天。\n授權籤不跨附頁接縫。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.m02.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "柳墨先問如何念名字",
        "lines": [
          "柳墨沒見過亡者。",
          "她請寧婉讀獲准姓名，不問家族來歷。",
          "陸砥拿原稿等核。"
        ]
      },
      {
        "id": "shadow.v01.m02.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "石樣下的姓名字槽",
        "lines": [
          "原樣字槽與家屬稿筆畫合。",
          "代號後來蓋在樣板旁。",
          "不是石匠從未收到姓名樣。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m02.deep-artifact-a"
      },
      {
        "id": "shadow.v01.m02.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "私信沒有擺上展臺",
        "lines": [
          "寧婉把信收回自己袋。",
          "你只留獲准生卒抄本。",
          "孩子名字不作敘事旁白。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "shadow.v01.m02.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "委託單的兩種訂頁孔",
        "lines": [
          "原單孔距短，附私頁孔距長。",
          "附頁印日期晚一天。",
          "授權籤不跨附頁接縫。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m02.deep-artifact-b"
      },
      {
        "id": "shadow.v01.m02.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "柳墨核哪頁見過家屬",
        "lines": [
          "柳墨只見家屬核原短孔頁。",
          "她沒在補頁現場。",
          "陸砥承認印前沒核附件範圍。"
        ]
      },
      {
        "id": "shadow.v01.m02.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "重刻之外如何阻止再洩露",
        "lines": [
          "姓名樣說明原授權可執行。",
          "後訂私頁沒有核定支援。",
          "改碑也要停掉相同附件副本，不能只磨一處字。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v01.m02.deep-artifact-a",
          "shadow.v01.m02.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "需同時核停用越權附件的副本鏈"
          },
          {
            "id": "assume",
            "label": "石碑磨掉私字便代表資料從未外流"
          }
        ],
        "hint": "對後訂孔與核籤接縫，再查副本傳送記。"
      },
      {
        "id": "shadow.v01.m02.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "給家屬可撤頁的稿夾",
        "lines": [
          "寧婉標願留句子。",
          "沒標的仍待問，不能當默許。",
          "柳墨把未核附頁隔開。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.m02.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "寧婉核新的碑文",
        "lines": [
          "寧婉先核姓名每筆。",
          "孩子資料頁不在手邊。",
          "她沒有因糾錯承諾整家受訪。"
        ],
        "decisionNode": "shadow.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "寧婉確認重刻範圍，原錯稿受限留證。",
            "責任查明仍不曝光孩子。"
          ],
          "records": [
            "寧婉等轉交來源說清，再核最後碑文。",
            "她可撤一段而保留其餘授權。"
          ]
        }
      },
      {
        "id": "shadow.v01.m02.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "陸砥核停印份數",
        "lines": [
          "陸砥把已印與待印分堆。",
          "沒發的稿不再出工房。",
          "發過的另列待回收。"
        ],
        "decisionNode": "shadow.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "陸砥停舊稿，重刻不沖銷越權附件來源。",
            "他核自己漏問的印前步驟。"
          ],
          "records": [
            "陸砥逐站記哪些資料轉過。",
            "公開職務，不抄家屬私信。"
          ]
        }
      },
      {
        "id": "shadow.v01.m02.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "柳墨改了校字方法",
        "lines": [
          "柳墨分別夾姓名與附件。",
          "每一夾留獨立核籤。",
          "代號不再覆蓋本人準留姓名。"
        ],
        "decisionNode": "shadow.v01.m02.decision",
        "linesByChoice": {
          "people": [
            "柳墨請寧婉核完才交刻字。",
            "校正不延長原案等待期限。"
          ],
          "records": [
            "柳墨在來源鏈只交接縫與日期拓。",
            "私頁原文只依受限授權開讀。"
          ]
        }
      }
    ]
  },
  "shadow.v01.m03": {
    "rooms": [
      "供詞接應屋",
      "版本覆核室",
      "錄壺工房",
      "安全核聽間"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "留聲人吳陶",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.m03.deep-artifact-a",
        "title": "壺口的原錄圈",
        "text": "原錄第二圈連續。\n後封圈沒有覆蓋它。\n人數句未出現聲音斷口。"
      },
      {
        "id": "shadow.v01.m03.deep-artifact-b",
        "title": "兩版紙的同序頁齒",
        "text": "兩版都用原頁序齒。\n一人字樣墨更晚，卻蓋原件章。\n改版未留獨立更正頁。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.m03.deep-action-01",
        "type": "event",
        "targetId": "deep-e-01",
        "room": 3,
        "label": "證人可不公開露面",
        "lines": [
          "你給核聽人一隻代號牌。",
          "聶秋說明可停可重聽。",
          "進室沒有拍臉的手續。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "shadow.v01.m03.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "吳陶記得原聲在哪段",
        "lines": [
          "吳陶只封錄壺。",
          "他記得三人句在第二段。",
          "他不認識三人的身份。"
        ]
      },
      {
        "id": "shadow.v01.m03.deep-artifact-03",
        "type": "inspect",
        "targetId": "deep-a-03",
        "room": 2,
        "label": "壺口的原錄圈",
        "lines": [
          "原錄第二圈連續。",
          "後封圈沒有覆蓋它。",
          "人數句未出現聲音斷口。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.m03.deep-artifact-a"
      },
      {
        "id": "shadow.v01.m03.deep-interview-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "核聲不等於核到真相全貌",
        "lines": [
          "吳陶說只知原話講三人。",
          "不能由音紋證明三人都做了什麼。",
          "遊簡保留證人親見範圍。"
        ]
      },
      {
        "id": "shadow.v01.m03.deep-artifact-05",
        "type": "inspect",
        "targetId": "deep-b-05",
        "room": 1,
        "label": "兩版紙的同序頁齒",
        "lines": [
          "兩版都用原頁序齒。",
          "一人字樣墨更晚，卻蓋原件章。",
          "改版未留獨立更正頁。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.m03.deep-artifact-b"
      },
      {
        "id": "shadow.v01.m03.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "被改的是數量還是全部行為",
        "lines": [
          "音圈與頁齒支援原話未中斷。",
          "新版減少人數不附更正出處。",
          "恢復三人仍不能替證人補未知各自行為。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v01.m03.deep-artifact-a",
          "shadow.v01.m03.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "新版減人且沒有核定更正來源"
          },
          {
            "id": "assume",
            "label": "原話三人就證三人負同等罪責"
          }
        ],
        "hint": "比連續音圈與缺更正頁，行為範圍另核本人所見。",
        "emphasis": [
          "不能替證人補未知"
        ]
      },
      {
        "id": "shadow.v01.m03.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把不確定留在正式稿",
        "lines": [
          "證人圈確實看見的句。",
          "聶秋把口頭指示另記。",
          "遊簡不讓現職名字先決定刪詞。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.m03.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "遊簡核本人原詞",
        "lines": [
          "遊簡放原版與對照稿。",
          "核聽人可選文字而非聲音。",
          "沒有公開臉的要求。"
        ],
        "decisionNode": "shadow.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "遊簡按本人確見範圍恢復原詞。",
            "不逼補第三人的細節來湊完整。"
          ],
          "records": [
            "遊簡先保版本，核聽人仍有私下確認法。",
            "封存不等於刪掉現職責任。"
          ]
        }
      },
      {
        "id": "shadow.v01.m03.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "聶秋給口頭指示具名",
        "lines": [
          "聶秋寫收到指示的時刻。",
          "她把親耳聽到與推測來源分開。",
          "兩版紙邊原齒都保留。"
        ],
        "decisionNode": "shadow.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "聶秋核原詞送新機構，個人識別另受限。",
            "查現職不追證人家庭。"
          ],
          "records": [
            "聶秋說明口頭更正鏈，不替下令者美化。",
            "證人不公開也能繼續核詞。"
          ]
        }
      },
      {
        "id": "shadow.v01.m03.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "吳陶留原錄可核",
        "lines": [
          "吳陶不重融第二圈。",
          "他做另一隻受限回放壺。",
          "原壺封號仍獨立。"
        ],
        "decisionNode": "shadow.v01.m03.decision",
        "linesByChoice": {
          "people": [
            "吳陶讓本人選要聽的段，停下也不記撤詞。",
            "聲音不被當作新展品。"
          ],
          "records": [
            "吳陶封原與新版兩種序，禁止混稱原件。",
            "封物記不含證人姓名。"
          ]
        }
      }
    ]
  },
  "shadow.v01.m04": {
    "rooms": [
      "回信接應屋",
      "撤址核對室",
      "信袋縫補房",
      "現用核收亭"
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
        "name": "縫袋人郭封",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.m04.deep-artifact-a",
        "title": "二封袋的未開回翼",
        "text": "兩封回翼仍連袋。\n只有第一封有本人核收斷口。\n三次送記不等於三次收到。"
      },
      {
        "id": "shadow.v01.m04.deep-artifact-b",
        "title": "撤址紙的舊鑰壓痕",
        "text": "舊鑰壓在已幹撤印上。\n同抽屜取鑰給後兩封舊線用。\n撤址與送袋本在同一值席可見。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.m04.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 2,
        "label": "二封袋的未開回翼",
        "lines": [
          "兩封回翼仍連袋。",
          "只有第一封有本人核收斷口。",
          "三次送記不等於三次收到。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.m04.deep-artifact-a"
      },
      {
        "id": "shadow.v01.m04.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭封收過哪一張撤址紙",
        "lines": [
          "郭封修袋時見撤紙在抽屜。",
          "他沒被授權抄新址。",
          "他能認外折日期。"
        ]
      },
      {
        "id": "shadow.v01.m04.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "連羽先試核收方法",
        "lines": [
          "連羽按本人獲准記號試一封空袋。",
          "收者能核，不報家裡地址。",
          "新法未把暗線門號當必填。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "shadow.v01.m04.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "撤址紙的舊鑰壓痕",
        "lines": [
          "舊鑰壓在已幹撤印上。",
          "同抽屜取鑰給後兩封舊線用。",
          "撤址與送袋本在同一值席可見。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m04.deep-artifact-b"
      },
      {
        "id": "shadow.v01.m04.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭封的看到不等於全知",
        "lines": [
          "郭封只見紙與鑰在一起。",
          "他不知道傅石讀沒讀撤紙。",
          "知情範圍要另問，不能替證人斷罪。"
        ]
      },
      {
        "id": "shadow.v01.m04.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "補送還需封住什麼誤用",
        "lines": [
          "回翼證二封未核收。",
          "同抽屜鑰說明停址未落實到器具。",
          "刪位址列還要停用舊核收鑰，不再把舊屋主當收者。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v01.m04.deep-artifact-a",
          "shadow.v01.m04.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "撤址未同步停用舊鑰核收流程"
          },
          {
            "id": "assume",
            "label": "只改回信抬頭就一定安全送達"
          }
        ],
        "hint": "比兩封完整回翼與撤印上的舊鑰痕。",
        "emphasis": [
          "舊核收鑰"
        ]
      },
      {
        "id": "shadow.v01.m04.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把聯絡權逐封核",
        "lines": [
          "傅石列待補兩封。",
          "連羽不替收者決定要換聯絡人。",
          "每封仍按原案號補。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.m04.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "連羽核現用收法",
        "lines": [
          "連羽先給本人看封號。",
          "空袋試記受限收回。",
          "實際信仍沒拆讀。"
        ],
        "decisionNode": "shadow.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "連羽停舊線後按現記補送。",
            "本人不交新住址也可收。"
          ],
          "records": [
            "連羽先通知受影響者自己選法。",
            "未選者待安全聯絡，不擅改公開。"
          ]
        }
      },
      {
        "id": "shadow.v01.m04.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "傅石把舊鑰移出",
        "lines": [
          "傅石交舊鑰封存記。",
          "撤址紙仍保原印。",
          "新名下沒有預填代收人。"
        ],
        "decisionNode": "shadow.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "傅石核後兩封到件回翼。",
            "補送不改寫原來的三次送錯事實。"
          ],
          "records": [
            "傅石按通知後的現授權封舊址。",
            "回執不再印舊門號。"
          ]
        }
      },
      {
        "id": "shadow.v01.m04.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "郭封改袋上兩種記",
        "lines": [
          "郭封把送出與收到分兩翼。",
          "你試空袋的拆翼順序。",
          "本人私記只在封內。"
        ],
        "decisionNode": "shadow.v01.m04.decision",
        "linesByChoice": {
          "people": [
            "郭封讓送人留髮送翼，收到才留核收翼。",
            "不再以一枚章算完兩步。"
          ],
          "records": [
            "郭封給新聯絡人說明各翼許可權。",
            "代收只交信，不替本人撤案。"
          ]
        }
      }
    ]
  },
  "shadow.v01.m05": {
    "rooms": [
      "紀念接應屋",
      "授權逐頁室",
      "印冊工房",
      "自選留白間"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "版匠施空",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.m05.deep-artifact-a",
        "title": "匿名版槽的填塞木",
        "text": "原版槽還在，木塊後塞。\n代號與不刊兩槽同樣被堵。\n不是版面積本來放不下。"
      },
      {
        "id": "shadow.v01.m05.deep-artifact-b",
        "title": "印前名錶的換字痕",
        "text": "原表自選籤只跨頁邊。\n新版全名欄換紙，未重新核。\n言朔的總印蓋在換紙後。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.m05.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "施空為何少印一格",
        "lines": [
          "施空按印前樣刪匿名格。",
          "「說留白看著像沒平反。」",
          "他沒問當事人有沒有同意。"
        ]
      },
      {
        "id": "shadow.v01.m05.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 2,
        "label": "匿名版槽的填塞木",
        "lines": [
          "原版槽還在，木塊後塞。",
          "代號與不刊兩槽同樣被堵。",
          "不是版面積本來放不下。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m05.deep-artifact-a"
      },
      {
        "id": "shadow.v01.m05.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 3,
        "label": "讓留白不受圍觀",
        "lines": [
          "你在留白間備三種空紙。",
          "來者可自己收走，不寫也能離開。",
          "寧婉不猜哪張屬於誰。"
        ],
        "position": [
          8,
          12
        ]
      },
      {
        "id": "shadow.v01.m05.deep-artifact-04",
        "type": "inspect",
        "targetId": "deep-b-04",
        "room": 1,
        "label": "印前名錶的換字痕",
        "lines": [
          "原表自選籤只跨頁邊。",
          "新版全名欄換紙，未重新核。",
          "言朔的總印蓋在換紙後。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.m05.deep-artifact-b"
      },
      {
        "id": "shadow.v01.m05.deep-interview-05",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "施空願認工序不替人認名",
        "lines": [
          "施空拿出填塞木。",
          "他不知道所有已知舊名誰準公開。",
          "他說願等本人核，而不是按名單快印。"
        ]
      },
      {
        "id": "shadow.v01.m05.deep-deduction-06",
        "type": "deduce",
        "targetId": "deep-d-06",
        "room": 1,
        "label": "公開責任為何不靠全名格",
        "lines": [
          "塞槽和換紙可核越過原選擇。",
          "責任結論另有獨立命令頁。",
          "恢復選擇不減少公職責任資料。"
        ],
        "position": [
          20,
          12
        ],
        "requiresEvidence": [
          "shadow.v01.m05.deep-artifact-a",
          "shadow.v01.m05.deep-artifact-b"
        ],
        "answer": "trace",
        "options": [
          {
            "id": "trace",
            "label": "實名格式不是公共平反證據的必要條件"
          },
          {
            "id": "assume",
            "label": "名單填得滿就證明真相更完整"
          }
        ],
        "hint": "對獨立命令頁與三種原槽，不把個人選擇當證據數量。",
        "emphasis": [
          "獨立命令頁"
        ]
      },
      {
        "id": "shadow.v01.m05.deep-action-07",
        "type": "event",
        "targetId": "deep-e-07",
        "room": 0,
        "label": "把撤頁通道寫給本人",
        "lines": [
          "言朔列可改與可撤的方式。",
          "你核不刊者仍收到公共結論。",
          "沒有用匿名頁推人數猜身分。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.m05.deep-response-08",
        "type": "talk",
        "targetId": "voice-a",
        "room": 3,
        "label": "寧婉核自己那一頁",
        "lines": [
          "寧婉先寫自己願留的名字。",
          "旁頁還空，沒人代填。",
          "她只核自己的授權範圍。"
        ],
        "decisionNode": "shadow.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "寧婉選姓名，旁人可選代號或不入。",
            "沒人以她勇敢來勸別人實名。"
          ],
          "records": [
            "寧婉逐頁核願意的內容。",
            "未核頁暫停，不用既知資料自動補足。"
          ]
        }
      },
      {
        "id": "shadow.v01.m05.deep-response-09",
        "type": "talk",
        "targetId": "voice-b",
        "room": 1,
        "label": "言朔交清印前責任",
        "lines": [
          "言朔把舊樣與新版分放。",
          "總印不掩未核換紙。",
          "責任頁照常留可核來源。"
        ],
        "decisionNode": "shadow.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "言朔恢復三種槽，已印錯頁另追回收。",
            "選擇多不意味責任少。"
          ],
          "records": [
            "言朔核每位本人當前意願再印。",
            "撤頁不公開點誰反悔。"
          ]
        }
      },
      {
        "id": "shadow.v01.m05.deep-response-10",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "施空拿掉填塞木",
        "lines": [
          "施空先抽匿名塊。",
          "另兩塊分別存原工記。",
          "版空處沒有新增舊名。"
        ],
        "decisionNode": "shadow.v01.m05.decision",
        "linesByChoice": {
          "people": [
            "施空印三種相同可讀字級。",
            "匿名版不小字、不排末頁。"
          ],
          "records": [
            "施空只印逐頁獲准稿，未核留等待。",
            "等待不記成本人不配合。"
          ]
        }
      }
    ]
  },
  "shadow.v01.s01": {
    "rooms": [
      "致意接應屋",
      "自願留言室",
      "花燈亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "gallery"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "賣花人程瓣",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.s01.deep-artifact-a",
        "title": "花紙上的無名格",
        "text": "花紙只寫平安，沒有身份授權。\n留言冊自願角仍完整。\n實名字是守者另貼條。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.s01.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "程瓣不記花客來處",
        "lines": [
          "程瓣只賣過一束白花。",
          "她沒問來者姓氏。",
          "寧婉也只想花安靜放著。"
        ]
      },
      {
        "id": "shadow.v01.s01.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 1,
        "label": "花紙上的無名格",
        "lines": [
          "花紙只寫平安，沒有身份授權。",
          "留言冊自願角仍完整。",
          "實名字是守者另貼條。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.s01.deep-artifact-a"
      },
      {
        "id": "shadow.v01.s01.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "給花留不寫名的位置",
        "lines": [
          "你把空花罐放平。",
          "程瓣試雨水不會沖走花。",
          "沒有依花色追誰來過。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.s01.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "程瓣換一罐清水",
        "lines": [
          "程瓣只撥開落葉。",
          "寧婉不拆花紙。",
          "亭裡沒有核人關係的隊伍。"
        ],
        "decisionNode": "shadow.v01.s01.decision",
        "linesByChoice": {
          "people": [
            "程瓣保留匿名花，守者不猜身分。",
            "無名致意同樣可留。"
          ],
          "records": [
            "程瓣讓來人選寫名、短句或只放花。",
            "她不代替來客補記錄。"
          ]
        }
      }
    ]
  },
  "shadow.v01.s02": {
    "rooms": [
      "租屋接應間",
      "新約核對室",
      "普通起居屋"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "新租客邵窗",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.s02.deep-artifact-a",
        "title": "新約的獨立鎖號",
        "text": "新約鎖號在舊客退租後才開。\n沒有繼承舊證人資料的欄。\n住同屋不等於同一個人。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.s02.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "新約的獨立鎖號",
        "lines": [
          "新約鎖號在舊客退租後才開。",
          "沒有繼承舊證人資料的欄。",
          "住同屋不等於同一個人。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.s02.deep-artifact-a"
      },
      {
        "id": "shadow.v01.s02.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "邵窗只想開窗晾衣",
        "lines": [
          "邵窗擔心鄰人認作舊客。",
          "他沒認識舊證人。",
          "唐青先問他願怎樣聯絡。"
        ]
      },
      {
        "id": "shadow.v01.s02.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "把舊租簿收進私箱",
        "lines": [
          "你不把原簿鋪到街邊。",
          "唐青核封存索引。",
          "邵窗能看到新約，不讀舊客行蹤。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.s02.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "邵窗掛好普通窗簾",
        "lines": [
          "邵窗把衣架放進屋。",
          "門外沒有證人標牌。",
          "唐青按普通租約交鑰。"
        ],
        "decisionNode": "shadow.v01.s02.decision",
        "linesByChoice": {
          "people": [
            "邵窗看到僅房屋可租告示。",
            "他不用拿舊客資料證明安全入住。"
          ],
          "records": [
            "邵窗選安全聯絡法，舊簿保持私封。",
            "兩位租客生活不互接公開。"
          ]
        }
      }
    ]
  },
  "shadow.v01.s03": {
    "rooms": [
      "代號收信屋",
      "私記核對室",
      "送信小亭"
    ],
    "roomTypes": [
      "home",
      "study",
      "inn"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "收信人木點",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.s03.deep-artifact-a",
        "title": "封內筆序的雙停點",
        "text": "筆序有兩次停點，私存樣完全相同。\n公開冊只寫代號。\n兩者不必公開配對才能驗信。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.s03.deep-interview-01",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "木點不想再報舊名",
        "lines": [
          "木點能認自己筆序。",
          "他怕當街寫姓名引來熟人。",
          "連羽請他只核封內記。"
        ]
      },
      {
        "id": "shadow.v01.s03.deep-artifact-02",
        "type": "inspect",
        "targetId": "deep-a-02",
        "room": 1,
        "label": "封內筆序的雙停點",
        "lines": [
          "筆序有兩次停點，私存樣完全相同。",
          "公開冊只寫代號。",
          "兩者不必公開配對才能驗信。"
        ],
        "position": [
          20,
          12
        ],
        "evidenceId": "shadow.v01.s03.deep-artifact-a"
      },
      {
        "id": "shadow.v01.s03.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "試不暴露筆跡的核紙",
        "lines": [
          "你把核紙藏在小夾內。",
          "木點自己看過再蓋住。",
          "旁人只見交件，不見親筆。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.s03.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "木點核這次送達",
        "lines": [
          "木點拿著原封不拆。",
          "連羽只記送達時刻。",
          "亭外沒有姓名對照榜。"
        ],
        "decisionNode": "shadow.v01.s03.decision",
        "linesByChoice": {
          "people": [
            "木點按原代號收信，回執不添名字。",
            "舊約定完整履行。"
          ],
          "records": [
            "木點自選新核記，舊樣受限停用。",
            "改號沒有公開張貼。"
          ]
        }
      }
    ]
  },
  "shadow.v01.s04": {
    "rooms": [
      "不刊接應屋",
      "授權私存室",
      "普通紙匠房"
    ],
    "roomTypes": [
      "home",
      "study",
      "forge"
    ],
    "people": [
      {
        "id": "voice-c",
        "name": "紙主人林私",
        "x": 20,
        "y": 10
      }
    ],
    "evidence": [
      {
        "id": "shadow.v01.s04.deep-artifact-a",
        "title": "拒刊紙的整頁外框",
        "text": "外框圈全頁，不是隻圈名字。\n私代號也在拒刊範圍。\n言朔不能換稱呼後又刊生活。"
      }
    ],
    "beforeDecision": [
      {
        "id": "shadow.v01.s04.deep-artifact-01",
        "type": "inspect",
        "targetId": "deep-a-01",
        "room": 1,
        "label": "拒刊紙的整頁外框",
        "lines": [
          "外框圈全頁，不是隻圈名字。",
          "私代號也在拒刊範圍。",
          "言朔不能換稱呼後又刊生活。"
        ],
        "position": [
          8,
          12
        ],
        "evidenceId": "shadow.v01.s04.deep-artifact-a"
      },
      {
        "id": "shadow.v01.s04.deep-interview-02",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "林私只願拿回紙",
        "lines": [
          "林私不想解釋為何拒絕。",
          "「寫過的也可以不給別人。」",
          "言朔聽完，沒有勸留感人片段。"
        ]
      },
      {
        "id": "shadow.v01.s04.deep-action-03",
        "type": "event",
        "targetId": "deep-e-03",
        "room": 2,
        "label": "核冊中有沒有替代痕",
        "lines": [
          "你比空頁索引。",
          "沒放同尺寸的匿名生活稿。",
          "林私只核這項，不讀其他人。"
        ],
        "position": [
          8,
          12
        ]
      }
    ],
    "beforeReport": [
      {
        "id": "shadow.v01.s04.deep-response-04",
        "type": "talk",
        "targetId": "voice-c",
        "room": 2,
        "label": "林私收回未刊原頁",
        "lines": [
          "林私把紙折向內。",
          "桌上不留可見筆跡。",
          "言朔的新稿仍有公共責任頁。"
        ],
        "decisionNode": "shadow.v01.s04.decision",
        "linesByChoice": {
          "people": [
            "林私整頁撤下，不以缺頁暗示過錯。",
            "公共結論不要求他貢獻生平。"
          ],
          "records": [
            "林私核私存授權只用於防誤刊。",
            "受限索引不帶識別替代資料。"
          ]
        }
      }
    ]
  }
};
    const api={cases};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelLongformInvestigationsA=api;
})(typeof window!=='undefined'?window:globalThis);
