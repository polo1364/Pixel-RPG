(function(root){
    'use strict';
    // Source rectangles are metadata only. Exported from the V2 building atlases.
    // door is the front doorstep / open workshop entrance in pixels relative to the trimmed frame.
    const frames={
    "lantern_ferry": {
        "width": 1254,
        "height": 1254,
        "sha256": "0ee409300ee1767df502711dd0238e97a3b28a029713c169cb2689020ca1e782",
        "frames": [
            {
                "x": 7,
                "y": 52,
                "width": 404,
                "height": 315,
                "door": {
                    "x": 202,
                    "y": 299
                }
            },
            {
                "x": 432,
                "y": 7,
                "width": 391,
                "height": 404,
                "door": {
                    "x": 196,
                    "y": 384
                }
            },
            {
                "x": 843,
                "y": 40,
                "width": 404,
                "height": 339,
                "door": {
                    "x": 202,
                    "y": 322
                }
            },
            {
                "x": 7,
                "y": 435,
                "width": 404,
                "height": 384,
                "door": {
                    "x": 202,
                    "y": 365
                }
            },
            {
                "x": 425,
                "y": 431,
                "width": 404,
                "height": 393,
                "door": {
                    "x": 202,
                    "y": 373
                }
            },
            {
                "x": 857,
                "y": 425,
                "width": 377,
                "height": 404,
                "door": {
                    "x": 189,
                    "y": 384
                }
            },
            {
                "x": 7,
                "y": 887,
                "width": 404,
                "height": 317,
                "door": {
                    "x": 202,
                    "y": 301
                }
            },
            {
                "x": 425,
                "y": 882,
                "width": 404,
                "height": 327,
                "door": {
                    "x": 202,
                    "y": 311
                }
            },
            {
                "x": 843,
                "y": 850,
                "width": 404,
                "height": 390,
                "door": {
                    "x": 202,
                    "y": 371
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "listening_cloud": {
        "width": 1254,
        "height": 1254,
        "sha256": "284f33c81a464a8aacae09e93282c2bd0b79f3805e732c232982a8bdfe5fb3e9",
        "frames": [
            {
                "x": 11,
                "y": 7,
                "width": 396,
                "height": 404,
                "door": {
                    "x": 198,
                    "y": 384
                }
            },
            {
                "x": 425,
                "y": 21,
                "width": 404,
                "height": 376,
                "door": {
                    "x": 202,
                    "y": 357
                }
            },
            {
                "x": 843,
                "y": 33,
                "width": 404,
                "height": 353,
                "door": {
                    "x": 202,
                    "y": 335
                }
            },
            {
                "x": 7,
                "y": 447,
                "width": 404,
                "height": 360,
                "door": {
                    "x": 202,
                    "y": 342
                }
            },
            {
                "x": 425,
                "y": 430,
                "width": 404,
                "height": 395,
                "door": {
                    "x": 202,
                    "y": 375
                }
            },
            {
                "x": 848,
                "y": 425,
                "width": 395,
                "height": 404,
                "door": {
                    "x": 198,
                    "y": 384
                }
            },
            {
                "x": 7,
                "y": 908,
                "width": 404,
                "height": 275,
                "door": {
                    "x": 202,
                    "y": 261
                }
            },
            {
                "x": 425,
                "y": 868,
                "width": 404,
                "height": 354,
                "door": {
                    "x": 202,
                    "y": 336
                }
            },
            {
                "x": 884,
                "y": 843,
                "width": 322,
                "height": 404,
                "door": {
                    "x": 161,
                    "y": 384
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "ore_stream": {
        "width": 1254,
        "height": 1254,
        "sha256": "2d019948065121565d4710fbc5167c51b40b9d0ca123c646094f284cfdcb6c14",
        "frames": [
            {
                "x": 7,
                "y": 9,
                "width": 404,
                "height": 401,
                "door": {
                    "x": 202,
                    "y": 381
                }
            },
            {
                "x": 425,
                "y": 37,
                "width": 404,
                "height": 344,
                "door": {
                    "x": 202,
                    "y": 327
                }
            },
            {
                "x": 843,
                "y": 23,
                "width": 404,
                "height": 373,
                "door": {
                    "x": 202,
                    "y": 354
                }
            },
            {
                "x": 7,
                "y": 432,
                "width": 404,
                "height": 390,
                "door": {
                    "x": 202,
                    "y": 371
                }
            },
            {
                "x": 425,
                "y": 437,
                "width": 404,
                "height": 380,
                "door": {
                    "x": 202,
                    "y": 361
                }
            },
            {
                "x": 843,
                "y": 430,
                "width": 404,
                "height": 394,
                "door": {
                    "x": 202,
                    "y": 374
                }
            },
            {
                "x": 7,
                "y": 863,
                "width": 404,
                "height": 364,
                "door": {
                    "x": 202,
                    "y": 346
                }
            },
            {
                "x": 425,
                "y": 890,
                "width": 404,
                "height": 311,
                "door": {
                    "x": 202,
                    "y": 295
                }
            },
            {
                "x": 843,
                "y": 851,
                "width": 404,
                "height": 388,
                "door": {
                    "x": 202,
                    "y": 369
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "red_maple": {
        "width": 1254,
        "height": 1254,
        "sha256": "475387a85b5cfd2e02950158d92495e59bcc42dd5f1d75a7480959f1bfc14a1f",
        "frames": [
            {
                "x": 7,
                "y": 17,
                "width": 404,
                "height": 385,
                "door": {
                    "x": 202,
                    "y": 366
                }
            },
            {
                "x": 425,
                "y": 30,
                "width": 404,
                "height": 359,
                "door": {
                    "x": 202,
                    "y": 341
                }
            },
            {
                "x": 843,
                "y": 19,
                "width": 404,
                "height": 381,
                "door": {
                    "x": 202,
                    "y": 362
                }
            },
            {
                "x": 7,
                "y": 454,
                "width": 404,
                "height": 346,
                "door": {
                    "x": 202,
                    "y": 329
                }
            },
            {
                "x": 431,
                "y": 425,
                "width": 393,
                "height": 404,
                "door": {
                    "x": 197,
                    "y": 384
                }
            },
            {
                "x": 843,
                "y": 443,
                "width": 404,
                "height": 368,
                "door": {
                    "x": 202,
                    "y": 350
                }
            },
            {
                "x": 7,
                "y": 877,
                "width": 404,
                "height": 336,
                "door": {
                    "x": 202,
                    "y": 319
                }
            },
            {
                "x": 425,
                "y": 873,
                "width": 404,
                "height": 345,
                "door": {
                    "x": 202,
                    "y": 328
                }
            },
            {
                "x": 845,
                "y": 843,
                "width": 401,
                "height": 404,
                "door": {
                    "x": 201,
                    "y": 384
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "returning_tide": {
        "width": 1254,
        "height": 1254,
        "sha256": "f3d525187b2ce36e128895001c1f7f912f4a640ce9cf9a2665c4b77a06227ec8",
        "frames": [
            {
                "x": 11,
                "y": 7,
                "width": 397,
                "height": 404,
                "door": {
                    "x": 199,
                    "y": 384
                }
            },
            {
                "x": 425,
                "y": 29,
                "width": 404,
                "height": 360,
                "door": {
                    "x": 202,
                    "y": 342
                }
            },
            {
                "x": 843,
                "y": 29,
                "width": 404,
                "height": 360,
                "door": {
                    "x": 202,
                    "y": 342
                }
            },
            {
                "x": 7,
                "y": 452,
                "width": 404,
                "height": 351,
                "door": {
                    "x": 202,
                    "y": 333
                }
            },
            {
                "x": 425,
                "y": 457,
                "width": 404,
                "height": 340,
                "door": {
                    "x": 202,
                    "y": 323
                }
            },
            {
                "x": 843,
                "y": 431,
                "width": 404,
                "height": 392,
                "door": {
                    "x": 202,
                    "y": 372
                }
            },
            {
                "x": 7,
                "y": 873,
                "width": 404,
                "height": 345,
                "door": {
                    "x": 202,
                    "y": 328
                }
            },
            {
                "x": 425,
                "y": 872,
                "width": 404,
                "height": 347,
                "door": {
                    "x": 202,
                    "y": 330
                }
            },
            {
                "x": 843,
                "y": 872,
                "width": 404,
                "height": 346,
                "door": {
                    "x": 202,
                    "y": 329
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "star_ford": {
        "width": 1254,
        "height": 1254,
        "sha256": "a031fbad9bf0db7c4f965fff7769b5b3120496f2e9c4bda956ffa57e72e88765",
        "frames": [
            {
                "x": 7,
                "y": 42,
                "width": 404,
                "height": 335,
                "door": {
                    "x": 202,
                    "y": 318
                }
            },
            {
                "x": 425,
                "y": 12,
                "width": 404,
                "height": 395,
                "door": {
                    "x": 202,
                    "y": 375
                }
            },
            {
                "x": 843,
                "y": 24,
                "width": 404,
                "height": 371,
                "door": {
                    "x": 202,
                    "y": 352
                }
            },
            {
                "x": 22,
                "y": 425,
                "width": 375,
                "height": 404,
                "door": {
                    "x": 188,
                    "y": 384
                }
            },
            {
                "x": 436,
                "y": 425,
                "width": 383,
                "height": 404,
                "door": {
                    "x": 192,
                    "y": 384
                }
            },
            {
                "x": 874,
                "y": 425,
                "width": 343,
                "height": 404,
                "door": {
                    "x": 172,
                    "y": 384
                }
            },
            {
                "x": 7,
                "y": 896,
                "width": 404,
                "height": 299,
                "door": {
                    "x": 202,
                    "y": 284
                }
            },
            {
                "x": 425,
                "y": 866,
                "width": 404,
                "height": 358,
                "door": {
                    "x": 202,
                    "y": 340
                }
            },
            {
                "x": 843,
                "y": 861,
                "width": 404,
                "height": 369,
                "door": {
                    "x": 202,
                    "y": 351
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "town": {
        "width": 1254,
        "height": 1254,
        "sha256": "ee08a729bb2c087553f0a3303991b34e5c5e7756e9703f88e2cdbb3fd813c6fb",
        "frames": [
            {
                "x": 15,
                "y": 7,
                "width": 388,
                "height": 404,
                "door": {
                    "x": 194,
                    "y": 384
                }
            },
            {
                "x": 425,
                "y": 29,
                "width": 404,
                "height": 361,
                "door": {
                    "x": 202,
                    "y": 343
                }
            },
            {
                "x": 861,
                "y": 7,
                "width": 368,
                "height": 404,
                "door": {
                    "x": 184,
                    "y": 384
                }
            },
            {
                "x": 7,
                "y": 434,
                "width": 404,
                "height": 386,
                "door": {
                    "x": 202,
                    "y": 367
                }
            },
            {
                "x": 472,
                "y": 425,
                "width": 311,
                "height": 404,
                "door": {
                    "x": 156,
                    "y": 384
                }
            },
            {
                "x": 897,
                "y": 425,
                "width": 297,
                "height": 404,
                "door": {
                    "x": 149,
                    "y": 384
                }
            },
            {
                "x": 7,
                "y": 895,
                "width": 404,
                "height": 300,
                "door": {
                    "x": 202,
                    "y": 285
                }
            },
            {
                "x": 425,
                "y": 909,
                "width": 404,
                "height": 272,
                "door": {
                    "x": 202,
                    "y": 258
                }
            },
            {
                "x": 843,
                "y": 882,
                "width": 404,
                "height": 327,
                "door": {
                    "x": 202,
                    "y": 311
                }
            }
        ],
        "note": "V2 front entrances, full silhouettes."
    },
    "village": {
        "width": 1254,
        "height": 1254,
        "sha256": "2973029c9a80c6039d7c072b75f8a658a863dd80252732931981eb2f01c3a084",
        "frames": [
            {
                "x": 19,
                "y": 60,
                "width": 379,
                "height": 297,
                "door": {
                    "x": 190,
                    "y": 287
                }
            },
            {
                "x": 439,
                "y": 42,
                "width": 376,
                "height": 333,
                "door": {
                    "x": 244,
                    "y": 315
                }
            },
            {
                "x": 860,
                "y": 56,
                "width": 369,
                "height": 306,
                "door": {
                    "x": 188,
                    "y": 286
                }
            },
            {
                "x": 22,
                "y": 466,
                "width": 374,
                "height": 322,
                "door": {
                    "x": 190,
                    "y": 311
                }
            },
            {
                "x": 432,
                "y": 470,
                "width": 389,
                "height": 313,
                "door": {
                    "x": 195,
                    "y": 300
                }
            },
            {
                "x": 853,
                "y": 465,
                "width": 384,
                "height": 324,
                "door": {
                    "x": 190,
                    "y": 309
                }
            },
            {
                "x": 32,
                "y": 883,
                "width": 353,
                "height": 323,
                "door": {
                    "x": 171,
                    "y": 310
                }
            },
            {
                "x": 435,
                "y": 888,
                "width": 383,
                "height": 314,
                "door": {
                    "x": 126,
                    "y": 281
                }
            },
            {
                "x": 859,
                "y": 886,
                "width": 372,
                "height": 317,
                "door": {
                    "x": 163,
                    "y": 298
                }
            }
        ],
        "note": "V2 measured silhouettes and front thresholds."
    }
};
    if(typeof module==='object'&&module.exports)module.exports=frames;
    root.PixelBuildingFrames=frames;
})(typeof window!=='undefined'?window:globalThis);
