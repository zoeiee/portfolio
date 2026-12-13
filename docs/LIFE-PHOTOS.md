# A Bit of Life — off the syllabus

A loose campus photo wall over the existing mountain world. All eleven photographs are supplied by Aditi. All eight personal lines are preserved verbatim in `data/life.ts`; the layout pairs them with campus, library, coding, laboratory, hardware and presentation photographs. The odd-semester graph and crossed-out coffee mug are small code-native doodles outside the photographs.

The “Tidy up” control straightens the prints without reordering or hiding memories. Every photo opens in a keyboard-accessible viewer with previous/next navigation, full framing and the associated caption. Escape closes the photo first, then returns home. Mobile uses normal vertical scrolling. The entry and return use lightweight compositor animation; original homepage styles are restored on exit, hidden pages pause and reduced motion skips travel.

## Image handling

No AI generation, retouching, colour grading, cropping or filters are used. HEIC originals stay unchanged in their original location. macOS `sips` decodes them, then Sharp applies only EXIF orientation, proportional downsizing and JPEG encoding. Embedded colour profiles are retained; EXIF/GPS metadata is omitted from browser copies. Full-view files have a maximum 2000-pixel edge, thumbnails a maximum 900-pixel edge. Only thumbnails load with the photo wall; the larger version and adjacent photos load when the viewer is opened.

| Supplied original | Browser copy | Full-view dimensions | Original SHA-256 |
| --- | --- | --- | --- |
| IMG_0537.HEIC | `0537.jpg` / `0537-small.jpg` | 2000 × 1500 | `abb4f67d839dd95874116bd3328161aaa69a88f3124b6b0410f09c9cd865d88a` |
| IMG_0593.HEIC | `0593.jpg` / `0593-small.jpg` | 1500 × 2000 | `5082973fda44b2e3b1468331dbd4476ac84fb12d154ac800d94cbdb98c6c4b9c` |
| IMG_0599.HEIC | `0599.jpg` / `0599-small.jpg` | 1500 × 2000 | `65d371ccdbcf011ffb2a7f7907858b51851d453c75c2930cae1dce11b9dfb992` |
| IMG_0628.HEIC | `0628.jpg` / `0628-small.jpg` | 1500 × 2000 | `1a6235c51d1e6b8f9f694ba0f41abe8ad7afeda59e65e5ea11e1361ea8eeb462` |
| IMG_0638.HEIC | `0638.jpg` / `0638-small.jpg` | 1500 × 2000 | `1b23d42c6c155baa4ce569ef6ff32ba48d920a831eb3696e65f4a6b83870372f` |
| IMG_0805.HEIC | `0805.jpg` / `0805-small.jpg` | 1500 × 2000 | `fd8a329aa9d0a941c9f78f04cbdcb3fb2c36e5b7ac6b9d055e359d9de2063ec5` |
| IMG_1058.HEIC | `1058.jpg` / `1058-small.jpg` | 1500 × 2000 | `96fa0add05f0d2b47354f2dfc4bcc47c92586f438b1f617f4c33608d6aff342c` |
| IMG_1113.HEIC | `1113.jpg` / `1113-small.jpg` | 1500 × 2000 | `95cbfd8783c7855e9cb0f79a72656536e82d5f27fbca7b9d97c33ffc5eef16c0` |
| IMG_1702.HEIC | `1702.jpg` / `1702-small.jpg` | 2000 × 1500 | `f3fed1b0210c5d07bf698fdab9787b05dfd7d035516bea734fbb8173885caaa3` |
| IMG_1799.HEIC | `1799.jpg` / `1799-small.jpg` | 2000 × 1500 | `4f4743b58c6fe80c5967465d2cb2ca9cca966e1ec5f0b342bcacdb0c61dbbfab` |
| IMG_2252.HEIC | `2252.jpg` / `2252-small.jpg` | 2000 × 1500 | `cec28a7d9aead69876d27488dc299c77839092b0d309b9298752109b186464fe` |

Assets: `public/images/life/`. Scope: new Life components/data/assets/entry/tests plus the minimal landing-scene navigation hook and a Life-only background hold. Homepage art, palette, typography, stars and all other sections are unchanged.

Checkpoint: `checkpoint/before-life-scrapbook-20261213`.
