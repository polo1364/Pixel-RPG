(function(root){
    'use strict';
    // Source rectangles are metadata only. The original generated atlas files are unchanged.
    // door is the front doorstep / open workshop entrance in pixels relative to the trimmed frame.
    const frames={
    "lantern_ferry": {
        "width": 1254,
        "height": 1254,
        "sha256": "8c2666f5adff2a20a52f1b0cd901e5827c91e221e7e5218f6af4e884dca17a25",
        "frames": [
            {
                "x": 10,
                "y": 71,
                "width": 414,
                "height": 325,
                "door": {
                    "x": 205,
                    "y": 306
                }
            },
            {
                "x": 460,
                "y": 45,
                "width": 346,
                "height": 361,
                "door": {
                    "x": 222,
                    "y": 323
                }
            },
            {
                "x": 849,
                "y": 77,
                "width": 389,
                "height": 331,
                "door": {
                    "x": 239,
                    "y": 298
                }
            },
            {
                "x": 13,
                "y": 429,
                "width": 413,
                "height": 394,
                "door": {
                    "x": 205,
                    "y": 374
                }
            },
            {
                "x": 446,
                "y": 459,
                "width": 371,
                "height": 365,
                "door": {
                    "x": 215,
                    "y": 342
                }
            },
            {
                "x": 850,
                "y": 417,
                "width": 373,
                "height": 401,
                "door": {
                    "x": 202,
                    "y": 320
                }
            },
            {
                "x": 13,
                "y": 878,
                "width": 404,
                "height": 316,
                "door": {
                    "x": 183,
                    "y": 286
                }
            },
            {
                "x": 427,
                "y": 863,
                "width": 402,
                "height": 326,
                "door": {
                    "x": 204,
                    "y": 312
                }
            },
            {
                "x": 845,
                "y": 829,
                "width": 395,
                "height": 387,
                "door": {
                    "x": 168,
                    "y": 360
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "listening_cloud": {
        "width": 1254,
        "height": 1254,
        "sha256": "eb94ba233f960357715506f1b03bab7624ae8dc0c94a7c0eecff9f35fdda51d5",
        "frames": [
            {
                "x": 21,
                "y": 0,
                "width": 406,
                "height": 419,
                "door": {
                    "x": 213,
                    "y": 399
                }
            },
            {
                "x": 449,
                "y": 75,
                "width": 373,
                "height": 349,
                "door": {
                    "x": 242,
                    "y": 329
                }
            },
            {
                "x": 835,
                "y": 66,
                "width": 406,
                "height": 357,
                "door": {
                    "x": 201,
                    "y": 333
                }
            },
            {
                "x": 6,
                "y": 446,
                "width": 434,
                "height": 388,
                "door": {
                    "x": 218,
                    "y": 367
                }
            },
            {
                "x": 462,
                "y": 462,
                "width": 363,
                "height": 362,
                "door": {
                    "x": 183,
                    "y": 343
                }
            },
            {
                "x": 865,
                "y": 428,
                "width": 375,
                "height": 391,
                "door": {
                    "x": 111,
                    "y": 368
                }
            },
            {
                "x": 16,
                "y": 919,
                "width": 419,
                "height": 284,
                "door": {
                    "x": 190,
                    "y": 264
                }
            },
            {
                "x": 448,
                "y": 852,
                "width": 410,
                "height": 362,
                "door": {
                    "x": 164,
                    "y": 332
                }
            },
            {
                "x": 907,
                "y": 827,
                "width": 322,
                "height": 407,
                "door": {
                    "x": 157,
                    "y": 390
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "ore_stream": {
        "width": 1254,
        "height": 1254,
        "sha256": "489d274b47394b30337a443abc0ead2731b4ae1b9922fd1aa8bc32bf36856d9e",
        "frames": [
            {
                "x": 13,
                "y": 31,
                "width": 393,
                "height": 388,
                "door": {
                    "x": 194,
                    "y": 379
                }
            },
            {
                "x": 414,
                "y": 64,
                "width": 419,
                "height": 357,
                "door": {
                    "x": 150,
                    "y": 329
                }
            },
            {
                "x": 850,
                "y": 60,
                "width": 389,
                "height": 358,
                "door": {
                    "x": 193,
                    "y": 333
                }
            },
            {
                "x": 11,
                "y": 431,
                "width": 402,
                "height": 388,
                "door": {
                    "x": 204,
                    "y": 379
                }
            },
            {
                "x": 423,
                "y": 450,
                "width": 395,
                "height": 369,
                "door": {
                    "x": 197,
                    "y": 351
                }
            },
            {
                "x": 840,
                "y": 423,
                "width": 402,
                "height": 395,
                "door": {
                    "x": 202,
                    "y": 380
                }
            },
            {
                "x": 14,
                "y": 858,
                "width": 388,
                "height": 348,
                "door": {
                    "x": 188,
                    "y": 327
                }
            },
            {
                "x": 417,
                "y": 882,
                "width": 421,
                "height": 325,
                "door": {
                    "x": 210,
                    "y": 310
                }
            },
            {
                "x": 847,
                "y": 827,
                "width": 398,
                "height": 379,
                "door": {
                    "x": 186,
                    "y": 367
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "red_maple": {
        "width": 1254,
        "height": 1254,
        "sha256": "693e4bc053a072bbfbca4c8ff8f68d1e7aebf7897f71bb90902197720e0b64c3",
        "frames": [
            {
                "x": 21,
                "y": 0,
                "width": 422,
                "height": 410,
                "door": {
                    "x": 211,
                    "y": 399
                }
            },
            {
                "x": 448,
                "y": 71,
                "width": 385,
                "height": 342,
                "door": {
                    "x": 124,
                    "y": 303
                }
            },
            {
                "x": 846,
                "y": 55,
                "width": 390,
                "height": 364,
                "door": {
                    "x": 192,
                    "y": 341
                }
            },
            {
                "x": 7,
                "y": 428,
                "width": 446,
                "height": 381,
                "door": {
                    "x": 221,
                    "y": 360
                }
            },
            {
                "x": 445,
                "y": 433,
                "width": 364,
                "height": 377,
                "door": {
                    "x": 208,
                    "y": 355
                }
            },
            {
                "x": 822,
                "y": 434,
                "width": 422,
                "height": 385,
                "door": {
                    "x": 273,
                    "y": 363
                }
            },
            {
                "x": 10,
                "y": 839,
                "width": 427,
                "height": 353,
                "door": {
                    "x": 210,
                    "y": 337
                }
            },
            {
                "x": 438,
                "y": 845,
                "width": 420,
                "height": 365,
                "door": {
                    "x": 210,
                    "y": 345
                }
            },
            {
                "x": 863,
                "y": 826,
                "width": 377,
                "height": 381,
                "door": {
                    "x": 171,
                    "y": 358
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "returning_tide": {
        "width": 1254,
        "height": 1254,
        "sha256": "ed8d309f2ab3cff6168f2d7c78c72185b963991679d3fdc9968059fc722951bc",
        "frames": [
            {
                "x": 25,
                "y": 46,
                "width": 381,
                "height": 386,
                "door": {
                    "x": 188,
                    "y": 361
                }
            },
            {
                "x": 428,
                "y": 75,
                "width": 405,
                "height": 358,
                "door": {
                    "x": 244,
                    "y": 321
                }
            },
            {
                "x": 850,
                "y": 84,
                "width": 389,
                "height": 348,
                "door": {
                    "x": 194,
                    "y": 329
                }
            },
            {
                "x": 15,
                "y": 457,
                "width": 419,
                "height": 364,
                "door": {
                    "x": 204,
                    "y": 337
                }
            },
            {
                "x": 451,
                "y": 490,
                "width": 387,
                "height": 327,
                "door": {
                    "x": 227,
                    "y": 305
                }
            },
            {
                "x": 847,
                "y": 441,
                "width": 395,
                "height": 381,
                "door": {
                    "x": 208,
                    "y": 359
                }
            },
            {
                "x": 12,
                "y": 865,
                "width": 396,
                "height": 337,
                "door": {
                    "x": 210,
                    "y": 311
                }
            },
            {
                "x": 427,
                "y": 856,
                "width": 403,
                "height": 347,
                "door": {
                    "x": 195,
                    "y": 321
                }
            },
            {
                "x": 846,
                "y": 875,
                "width": 391,
                "height": 334,
                "door": {
                    "x": 171,
                    "y": 292
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "star_ford": {
        "width": 1254,
        "height": 1254,
        "sha256": "79fd6eb4aeb732c82beb9a2db11b0abc8d26136cdae7d3f1997aacdb623b3d80",
        "frames": [
            {
                "x": 81,
                "y": 119,
                "width": 293,
                "height": 234,
                "door": {
                    "x": 142,
                    "y": 222
                }
            },
            {
                "x": 508,
                "y": 90,
                "width": 264,
                "height": 264,
                "door": {
                    "x": 109,
                    "y": 245
                }
            },
            {
                "x": 898,
                "y": 102,
                "width": 269,
                "height": 253,
                "door": {
                    "x": 135,
                    "y": 240
                }
            },
            {
                "x": 89,
                "y": 476,
                "width": 276,
                "height": 304,
                "door": {
                    "x": 134,
                    "y": 290
                }
            },
            {
                "x": 497,
                "y": 487,
                "width": 281,
                "height": 293,
                "door": {
                    "x": 135,
                    "y": 276
                }
            },
            {
                "x": 901,
                "y": 471,
                "width": 263,
                "height": 324,
                "door": {
                    "x": 116,
                    "y": 318
                }
            },
            {
                "x": 70,
                "y": 888,
                "width": 310,
                "height": 230,
                "door": {
                    "x": 156,
                    "y": 215
                }
            },
            {
                "x": 496,
                "y": 880,
                "width": 282,
                "height": 245,
                "door": {
                    "x": 143,
                    "y": 231
                }
            },
            {
                "x": 892,
                "y": 868,
                "width": 281,
                "height": 267,
                "door": {
                    "x": 124,
                    "y": 250
                }
            }
        ],
        "note": "Regenerated separated sprites. Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "town": {
        "width": 1254,
        "height": 1254,
        "sha256": "c426440f02dc1ae3ada707ec597ae8498d0c51c8d7a3fe2c94ee4c7396b6c66e",
        "frames": [
            {
                "x": 32,
                "y": 41,
                "width": 377,
                "height": 390,
                "door": {
                    "x": 185,
                    "y": 382
                }
            },
            {
                "x": 433,
                "y": 91,
                "width": 391,
                "height": 343,
                "door": {
                    "x": 195,
                    "y": 322
                }
            },
            {
                "x": 865,
                "y": 40,
                "width": 357,
                "height": 393,
                "door": {
                    "x": 178,
                    "y": 378
                }
            },
            {
                "x": 19,
                "y": 473,
                "width": 405,
                "height": 384,
                "door": {
                    "x": 200,
                    "y": 365
                }
            },
            {
                "x": 470,
                "y": 435,
                "width": 317,
                "height": 422,
                "door": {
                    "x": 156,
                    "y": 407
                }
            },
            {
                "x": 900,
                "y": 445,
                "width": 300,
                "height": 415,
                "door": {
                    "x": 146,
                    "y": 404
                }
            },
            {
                "x": 18,
                "y": 893,
                "width": 407,
                "height": 304,
                "door": {
                    "x": 204,
                    "y": 291
                }
            },
            {
                "x": 436,
                "y": 930,
                "width": 398,
                "height": 267,
                "door": {
                    "x": 190,
                    "y": 253
                }
            },
            {
                "x": 853,
                "y": 897,
                "width": 383,
                "height": 307,
                "door": {
                    "x": 178,
                    "y": 294
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    },
    "village": {
        "width": 1254,
        "height": 1254,
        "sha256": "78618e9bbb58e18c8335fe33a2df5274c0121fb3529d1c02bdf8aba26c8be158",
        "frames": [
            {
                "x": 26,
                "y": 95,
                "width": 388,
                "height": 307,
                "door": {
                    "x": 190,
                    "y": 286
                }
            },
            {
                "x": 448,
                "y": 70,
                "width": 384,
                "height": 336,
                "door": {
                    "x": 238,
                    "y": 306
                }
            },
            {
                "x": 867,
                "y": 81,
                "width": 357,
                "height": 326,
                "door": {
                    "x": 175,
                    "y": 299
                }
            },
            {
                "x": 22,
                "y": 466,
                "width": 378,
                "height": 331,
                "door": {
                    "x": 187,
                    "y": 315
                }
            },
            {
                "x": 431,
                "y": 473,
                "width": 392,
                "height": 319,
                "door": {
                    "x": 197,
                    "y": 307
                }
            },
            {
                "x": 846,
                "y": 472,
                "width": 392,
                "height": 328,
                "door": {
                    "x": 192,
                    "y": 308
                }
            },
            {
                "x": 40,
                "y": 861,
                "width": 335,
                "height": 326,
                "door": {
                    "x": 165,
                    "y": 315
                }
            },
            {
                "x": 432,
                "y": 878,
                "width": 382,
                "height": 324,
                "door": {
                    "x": 214,
                    "y": 302
                }
            },
            {
                "x": 863,
                "y": 877,
                "width": 368,
                "height": 335,
                "door": {
                    "x": 160,
                    "y": 293
                }
            }
        ],
        "note": "Read-only alpha component bounds, including 3px transparent/antialias padding."
    }
};
    if(typeof module==='object'&&module.exports)module.exports=frames;
    root.PixelBuildingFrames=frames;
})(typeof window!=='undefined'?window:globalThis);
