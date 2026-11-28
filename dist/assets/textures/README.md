# 刑務所の繰り返しテクスチャ

壁・床・天井の専用画像。組み込み画像生成ツールで新規生成し、ゲーム向けに512×512のJPEGへ縮小・圧縮した。

| 対象 | ファイル | 画像1枚が覆う寸法（模様の大きさ1倍） |
| --- | --- | --- |
| 石積みの壁 | prison-wall.jpg | 横3.2m × 縦2.4m |
| 擦れたコンクリート床 | prison-floor.jpg | 2.4m × 2.4m |
| 古い漆喰天井 | prison-ceiling.jpg | 4m × 4m |

WebGLと軽量表示で同じ画像を使う。境界では反転して繰り返すため、端同士の色が完全に一致しない画像でも切れ目を作らない。負の座標でも同じ方式。3D側はミップマップを使い、遠方の細かな模様のちらつきを抑える。デコードはページごとに一度、GPUへの転送は描画エンジンごとに一度。読み込みに失敗した場合は従来の表示へ戻る。

開発者モードの「部品・質感を調整」で色、汚れ（画像の濃淡）、模様の大きさを変更できる。既存の保存設定にも対応。建物の形や衝突判定には影響しない。

## 生成に使ったプロンプト

### 壁

A square seamlessly tileable albedo texture for the walls of an abandoned early-1900s prison horror game. Orthographic straight-on scanned material, old rough grey-green rectangular stone blocks in staggered courses, slightly crumbling pale mortar, subtle damp mottling and small cracks. 4 blocks across and 5 courses high. Even diffuse neutral lighting, no directional shadows, no perspective, no vignette, no objects, no writing, no border. Opposite edges must match perfectly for endless horizontal and vertical tiling. Restrained variation and no distinctive large marks, no huge dramatic cracks; realistic material detail visible with a flashlight. Fill the entire square with this single wall texture.

### 床

A square seamlessly tileable albedo texture for an abandoned early-1900s prison floor in a horror game. Orthographic top-down scanned material, worn grey brown cement floor with very subtle square concrete slab joints, 4 by 4 large square slabs, small aggregate and scuff marks, patches of grime, subtle neutral desaturated variations. Flat diffuse neutral lighting, no directional shadows, no perspective, no vignette, no objects, no writing, no border. Opposite edges match perfectly for endless horizontal and vertical tiling. No distinctive repeated large stains or dramatic cracks. Entire image is this single realistic floor texture.

### 天井

A square seamlessly tileable albedo texture for the ceiling of an abandoned early-1900s prison horror game. Orthographic flat scanned material, aged off-white grey plaster over concrete, fine crazing hairline cracks, sparse subtle flaking and faint damp mottling, tiny surface granules. Broadly even mid-light neutral grey brightness with no dominant stains. Flat diffuse lighting without shadows, no perspective, no vignette, no objects, no writing, no border. Opposite edges match perfectly for endless horizontal and vertical repeating. Restrained realistic fine detail, no large cracks, no holes. Entire square filled with this single plaster texture.

## 家具・扉・設備の追加素材

| 材質 | ファイル | 1倍時の寸法 |
| --- | --- | --- |
| 木目 | prison-wood.jpg | 1.2m × 1.8m |
| 剥がれた塗装金属 | prison-metal.jpg | 1.4m × 1.4m |
| 古い寝具の布 | prison-fabric.jpg | 1m × 1m |

この3枚も組み込み画像生成ツールで新規生成し、512×512 JPEGに圧縮。UVを部品自身に固定し、扉を開いたり家具を回転しても模様がその表面に残る。家具は props.js の共通部品を本編・プレビュー・軽量表示で使用。机の引き出し、戸棚の扉、ベッドの枠・枕・毛布、設備の操作部・配管を追加した。判定や配置は world.js のまま。

### 木目の生成プロンプト

Square seamless repeating albedo texture, aged abandoned prison furniture timber. Orthographic straight-on material scan, long vertical tight wood grain in faded grey brown oak with small scratches and worn surface, subdued tiny knots and faint dirt, no large distinctive stains. Uniform medium-light brown-grey value, realistic fine detail, no baked shadows or highlights. No perspective, no border, no furniture, no nails, no text. Entire image is flat wood material, opposite edges tile seamlessly. Intended for low polygon horror game desks, cupboards and benches. Even diffuse illumination.

### 金属の生成プロンプト

Square seamless repeating albedo texture, old prison door painted steel. Orthographic straight-on material scan, desaturated grey green industrial paint, restrained scattered small chips exposing dull metal and brown rust underneath, fine scratches, dusty mottling, no strong recognizable shapes. Mid-grey-green brightness and even flat diffuse illumination, no highlights, no perspective, no edges of door, no hinges, no holes, no text, no border. Opposite edges must match seamlessly. Entire square is one continuous painted steel surface for horror game metal doors, bed frames and machinery.

### 布の生成プロンプト

Square seamless repeating albedo texture, old prison mattress canvas. Orthographic material scan, coarse woven grey beige cotton canvas, faint distributed dirty yellow brown stains, fine woven fiber texture and mild wear. Uniform desaturated medium beige-grey value, no strong distinctive stains, no blood, no tears or holes, no seams, no folded cloth, no shadows, no perspective, no text, no border. Diffuse even neutral illumination. Opposite edges tile seamlessly. Entire square a single realistic fabric material intended for low polygon prison bed mattresses in dark horror game.
