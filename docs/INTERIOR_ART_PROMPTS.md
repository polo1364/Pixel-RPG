# 室內素材生成記錄

日期：2026-09-28。工具：內建 imagegen。兩次生成皆引用 `assets/pixel-world/props.png` 與 `assets/pixel-world/terrain.png` 作為風格參考，未修改兩份原圖。

## 透明家具圖集

輸出：`assets/pixel-world/interior-props.png`。`transparent_background: true`。原始生成檔 `exec-8ffb7f80-72fe-4bbf-81bd-f964cf768d97.png` 複製進專案；程式以 4×4 格取樣，家具維持圖集比例。

完整 prompt：

> Create a production game sprite atlas for the SAME Chinese cultivation top-down RPG as reference images. References are STYLE ONLY: match the richly textured detailed pixel art, restrained warm brown woods, jade greens, muted warm brass, exact front-facing slightly overhead orthographic camera of the reference house. NO smooth vector/simple geometric placeholder art, no isometric diamonds, no text or people. Square atlas EXACTLY 4 columns by 4 rows equal-sized cells, 16 separate furniture sprites on TRUE TRANSPARENT background, one centered isolated complete object per cell with 10% transparent gutters, no gridlines. All objects face down toward player. Crisp small pixel clusters, sculpted shaded carved timber, dense material texture consistent with reference house, mild top-left lighting. In row-major exact order: 1 wooden bed jade quilt cream pillow (no tall canopy), 2 wooden cabinet brass drawers, 3 bookcase scrolls/books, 4 apothecary shelf jars herbs; 5 upright wooden weapons rack swords, 6 stone charcoal forge warm embers, 7 metal anvil wooden base, 8 broad shop counter medicine jars; 9 scholar desk open scroll brush ink, 10 tea table tea cups, 11 carved lattice window warm paper (front flat), 12 pair small red hanging lanterns; 13 ceramic plant pot green leaves, 14 woven supply baskets, 15 low wooden chest, 16 wooden doorway frame with dark opening. Consistent object scale but each sprite uses its cell efficiently, bookcases and cabinets broad horizontal faces. True transparent background around all objects, not black. Output only the asset sheet.

## 材質圖集

輸出：`assets/pixel-world/interior-tiles.png`。`transparent_background: false`。原始生成檔 `exec-b763cb3b-0eda-49e6-8667-d07c80d687b9.png` 複製進專案；程式以 2×2 格取樣。

完整 prompt：

> Create a production square terrain texture atlas for the SAME richly detailed pixel-art Chinese top-down RPG as these STYLE reference images. Exact 2 by 2 equal square cells covering canvas edge-to-edge, no gutters, borders, words or objects. Texture sampling sheet, NOT a scene. Upper left: worn warm medium-brown horizontal hardwood floor planks, fine pixel wood grain, subtle small scratches and staggered joints; upper right: pale warm plaster Chinese interior wall with dark weathered timber horizontal base beam along bottom edge and top trim, fine mottled plaster texture, front orthographic; lower left: muted jade-green woven carpet fine traditional geometric brocade repeat, no outer border; lower right: weathered grey stone floor slab texture with warm charcoal and subdued mineral shading. Match the reference terrain atlas pixel density and hand-painted pixel clusters, no antialiased vector drawing, no glossy 3D, no large flat empty colors. Textures within each cell tile seamlessly, aligned straight-on top-down for floor/carpets, front-on wall. Restrained palette fitting reference grey-roof timber houses. Output only the 4-texture sheet.

## 接入檢查

已在遊戲 Canvas 取格繪製並截圖，檢查風格、透明背景、房門位置與家具比例。室內牆／地板快取在圖片 load 時重建；測試截圖額外等待 decode。沒有將文字烘焙到場景圖，也沒有重新生成原有戶外地圖。
