# 汤圆🍡&粽🍙 · 世界足迹与旅行手账

这是一个**纯静态只读、不可在线修改或上传下载**的个人旅行主页，采用暖纸杂志配色（`#F6F3EC` / `#FBF9F4`）与赤陶强调色（`#C65B3B`），记录去过的国家、历年旅程、每日行程路线、心情见闻与旅途影像。

## 页面结构

- **足迹（`#/`）**：整合「世界足迹」统计与「历年旅程」归档为单一首页，展示支持桌面悬停、触屏点按、双击/双指缩放与大洲进度条联动聚焦的交互式世界地图，以及常驻年份/大洲筛选栏与简洁旅程卡片（从详情页返回会自动恢复原滚动位置）。
- **旅程详情（`#/trip/:id?day=N`）**：支持定位到具体某一天的深链 URL；桌面端左侧为可缩放的 Esri 地形路线地图（弱网自动切换 CartoDB Voyager，暗色模式同步切换暖调 CartoDB Dark Matter，支持全景视角、每日定位联动、酒店品牌徽标、防重叠地标胶囊以及**地标↔照片双向联动**），吸顶日期条内置「行程目录」弹层便于长游记直达任意一天，移动端日期切换栏提供保持状态的「地图」弹窗入口；右侧为每日随笔与按横竖图比例自适应的紧凑杂志拼图（触屏常显单行地点标签，支持点击定位图标在地图中查看），底部提供「上一趟 / 下一趟」旅程切换。
- **日/夜双主题**：顶栏右上角一键切换暖纸日间模式（`#F6F3EC`）与暖炭暗色模式（`#161412`），偏好保存在本地浏览器，无闪烁直出。
- **瞬间（`#/moments`）**：汇总全部旅程精选照片的防跳动等宽瀑布流画廊，支持「换个顺序」实时重新洗牌、大图灯箱双击/双指缩放与平移，以及一键深链跳转回对应旅程的当日游记。

## 内容维护与性能规范

所有内容与静态资源均直接存放在仓库中，新增或更新旅程规则详见 [`AGENTS.md`](./AGENTS.md)：

- `src/content/site.ts`：站点配置与未写游记但去过的国家/地区列表。
- `src/content/trips/manifest.ts`：首页轻量元数据索引（各趟旅程详情数据按需分包懒加载）。
- `src/content/trips/*.ts`：每趟旅程一个独立文件（地图轨迹与每日随笔、路线 `stops`、照片 `photos`）。
- `public/photos/<trip-id>/`：全站图片采用 **WebP** 轻量化流水线，分级存放 `1600px` 正文大图、`thumbs/` `800px` 网格缩略图、`cover-card.webp`（`760×420` 首页轻量卡片封面）以及响应式宽屏头图 `cover-hero.webp`（`2880×900`）/ `cover-hero-sm.webp`（`1920×600`）。
- `public/favicon.svg` & `public/og-cover.jpg`：站内自定义汤圆&粽矢量标签页图标及社交分享预览封面。
- `public/sw.js`：为站内 WebP 图片与地图瓦片（Esri + CartoDB Voyager）提供纯 Cache-First 秒开缓存，避免二次访问后台抢带宽。
- `scripts/generate-world-map.mjs`：通过 `npm run gen:world` 构建期预烘焙世界地图相对路径 SVG 与大洲聚焦参数到 `src/data/worldMapPrebaked.ts`，浏览器零 `d3-geo` / `topojson` 运行时开销。
- `scripts/audit.mjs`：通过 `npm run audit` 自动校验行程元数据、引用完整性、头图/卡片封面尺寸与缩略图一一对应（已接入 GitHub Actions）。

## 本地预览与自动部署

```powershell
npm.cmd run dev
```

推送代码到 `main` 分支后，[`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) 会自动构建并发布到 GitHub Pages。
