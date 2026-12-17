# Axtrivc 的博客

Hexo 7 + `themes/dusk`，部署到 GitHub Pages，域名 https://axtrivc.cv。ToolHub 是独立项目，域名 https://axtrivc.com（`Axtrivc/toolhub`）。

## Git 与构建

- 改完代码常规 commit/push，提交消息用中文 conventional commits。force-push、rebase main、删分支需要先问。Git 代理使用 `http://127.0.0.1:7897`，连接失败先确认代理。
- `main` 是生产源码，日报读取并推送 `main`。`redesign` 的视觉改动待截图确认后再合并。旧 `master` 历史保留。
- GitHub Pages 工作流共用 `pages` 并发组和 `queue: max`，避免多个等待任务互相替换。构建 `npx hexo clean && npx hexo generate`，`public/`、`db.json`、`node_modules/` 不提交。
- 构建前 CI 会运行 `python scripts-py/freebie_daily.py --normalize`，把 Muse 推到 main 的自由格式白嫖日报规整成表格。
- 修改用字后先运行 `python -m pip install -r scripts-py/requirements-fonts.txt` 与 `python scripts-py/subset_fonts.py`。扫描范围含 `themes/dusk/layout`、`scripts/`、`source/espanol`、`source/tools`、`source/music`、`source/about` 与 `source/js/lesson.js`。三种 WOFF2 字体从本地同源加载。标题宋体、正文系统黑体、数字等宽，Instrument Serif 专用字标。
- `node serve.js` 预览 public/，`scripts-py/_shot_public.py` 截 1536×864 和 390×844。运行 `python scripts-py/audit_public.py --strict` 检查站内链接、图片、H1 和脚本以外的 HTML emoji，音乐按钮的 ♪ 除外。

## 页面与主题

- Hexo 自动加载 `scripts/` 下的 JS。`scripts/home-content.js` 生成首页、文章库、逐月足球归档。首页只列原创，今日卡从日报 front matter 构建。日常文章由 `themes/dusk/layout/post.ejs` 处理。过往内容的装饰字符在渲染和生成目录前清理，名单与课件前端只输出文字和等宽编号。
- `tokens.css` 是浅色、夜色色值的唯一来源。其他 CSS、模板和脚本里不写十六进制色值，只用语义令牌（`--bg`、`--fg`、`--fg-2/3`、`--line`、`--accent`、`--accent-fg` 等）；例外只有 mask 里的 `#000`、打印样式和 v8 日报 `.fd` 的固定色。`--accent` 只用于色面，小字用满足 AA 的 `--accent-fg`。旧色名（`--paper`、`--ink` 等）只作别名保留，新代码不用。默认跟随系统，兼容旧主题存储并派发 `themechange`。入场动效只用 `translate` 和 `opacity`。
- SEO 路由由 `scripts/editorial-feeds.js` 统一生成。日报页面 noindex，独立足球 Feed 为 `football.xml`，原创 Feed 为 `atom.xml`。CMS 仅从 `/admin/` 访问。
- 站内没有留言板和评论。`/guestbook/` 只是 noindex 跳转首页的页面，保留旧链接。
- 独立页面都用 `layout: standalone`，共用 `source/css/pages.css` 的 `.pg` 版式：`source/tools/`（站内本地小工具，脚本 `tools.js`）、`source/music/`（Spotify 歌单，脚本 `music.js`，封面在 `covers/`）、`source/about/`（关于页，只写站点已公开的信息）。

## 西语学习中心

- 课程数据只有一份：`source/espanol/data/{a1,a2,b1,b2,c1}.js`，每级若干单元（id 形如 `a1-01`）。`scripts/espanol-course.js` 用 `source/espanol/_course/render.js` 生成 `/espanol/` 课程地图、`/espanol/<单元>/` 单元页和 noindex 的 `/espanol/review/` 复习页，并通过 `hexo.locals.espanol_units` 把单元页交给 sitemap。
- 课文是 `source/_posts/espanol-<级别>-<两位序号>-<slug>.md`，front matter 用 `unit: a1-01` 关联单元。`post.ejs` 用 `espanol_unit(page)` 读单元位置（第 N 单元 / 共 M 单元）并渲染去单元页的链接，课文正文里不再手写单元链接。
- 前端脚本 `source/js/lesson.js`：点读、语速（手机上移到标题下方）、测验和间隔复习。进度只存在本机 localStorage（`espanol_progress`、`espanol_review`），所以学习中心的进度计数默认 `hidden`，只有脚本运行后才显示。

## 河谷 Hero

- 首页卡片 `--hero-tail: 0`。`river-hero.js` 从容器 `getBoundingClientRect()` 取尺寸，卡片 `u_sceneH` 等于 canvas 设备像素高度。尾部溶解仅在确实有尾部时启用，保持 shader 的 `u_sceneH` 计算约定以及 vignette/grain 的顺序。调参参考页在 `dev/hero/index.html`。
- 禁止恢复独立渐变桥接、`__heroFrameHook` 和旧 `u_mouse/u_mAmt` 河弯代码。保留 shader 的 `u_par` 相机视差，限定鼠标在卡片内，触屏关闭。视口外暂停循环，恢复可见时重启，并保留 bfcache 恢复路径。
- 打字机只在首页现有 H1 的两个定高行内更新，读屏标题固定。不再叠加独立文案层或双斜线光标。文案放在 `source/_data/hero.yml`，以 `|` 分行，每行至多 7 个汉字。`opening` 随首屏字库加载，首句从中随机选取，`more` 和开场句一起每轮洗牌。改动后重新运行字体子集脚本。
- `magazine.js` 的暂停按钮通过 `heropausechange` 同时控制 `typewriter.js` 和 WebGL。打字机不依赖 GPU，河谷回到静态封面后仍可无限轮播。移出视口、页面隐藏或手动暂停时停止计时和光标，减少动态效果时只显示完整静态句。
- 日景保留夕阳、飞鸟和网点云，夜景显示月牙、星空和蓝紫极光。窄卡片用 `portraitShift()` 同步右移谷口与倒影，主射线、抗锯齿采样都从 `valleyRay()` 加入同一份视差。卡片的标题是 HTML，首帧必须是 `u_boot=0`、`u_reveal=1` 的完整场景，旧调参页开场不能用于卡片。
- `#heroStill` eager 且 `fetchpriority="high"`。先用 picture 按系统主题和卡片宽度选择 WebP，`magazine.js` 同步手动主题。等场景连续绘制两帧再淡出。首次开启减少动态效果不能创建 WebGL，播放中切换该设置也要停绘并还原静态图。手动暂停、离开视口、切到后台不累计场景时间。首页连续 90 秒无交互时，河谷以约 20 FPS 继续播放，不按时长冻结画面或释放 GPU。鼠标在卡片内移动、触摸、聚焦、切换主题或恢复可见时回到正常帧率。空闲限帧和后台暂停不参与掉帧判定。保留设备性能保护，正常播放已经降至最低画质仍严重掉帧时，才回到当前主题的封面并在淡入后释放 GPU。
- 改动光照、地形或默认构图后，先构建并启动 `node serve.js`，运行 `python scripts-py/_hero_stills.py` 从构建产物导出两种主题、两种尺寸的首帧，再重新构建。执行 `python scripts-py/_check_hero.py` 回归首帧、Worker、暂停、主题和减少动态效果。改动播放生命周期时加 `--idle`，两种尺寸都要验证跨过 90 秒后继续绘制且交互能恢复正常帧率。手工验收动画时可用 `/?riverLive` 强制实时模式，等 still 撤岗后再看。软件 WebGL 编译可能较慢。
- detect-gpu 与基准数据同源托管。高配并行提交 fast/full/cloud/aurora，首帧只等 fast 与当前天空（亮色云、暗色极光），full 之后接管。低配跑 fast，无并行扩展保留单 full。uniform 只在程序就绪后读取，所有程序的 `a_pos` 绑定位置 0。GLSL 的构建分段用独立模板常量，注释移除和缩进优化后也能正确拼装。
- 近景峡谷在 shader 内计算，远山三层高度由 Worker 与 shader 编译并行生成，失败用同一函数同步生成。恢复 WebGL 时复用高度纹理数据。IIFE 顶层 const 在首次执行前声明，特别是 Worker 使用的 `TERRAIN_WORKER_TIMEOUT_MS`，以及 `sizeText()` 之前的 `sceneHDev/pageBg/readPageBg`。Promise executor 内异常交给 `finish(null)` 进入同步退路。

## 日报与球队

- **v1 仅保留在 `_reference/football-daily-v1.js`**，移回 `scripts/` 会在构建时覆盖 v2。v2 为 `scripts-py/football_daily_v2.py`，支持 `--date`、`--archive-only` 与 `--preview`。归档入口由生成器维护，Hexo 读各期 front matter 按月生成页面。归档用当日早报比较晚报头条，遇到重复展示晚报中的下一条独立标题；未翻译的英文标题显示「英」。
- v8 版式样式在 `magazine.css` 的 `.fd` 段，头版取当期关注队已赛，否则取最大的一场。微交互在 `source/js/football-daily.js`，由日报正文引用，只加类名，减少动态效果与无脚本时内容完整显示。预览可用 `--lead-event <ESPN id>` 指定头版比赛。头版的 ESPN 赛后图与视频缩略图和新闻图一样存进 `source/football/assets/news`，视频只外链 ESPN。新闻标题、视频标题等外来文字用 `--sans`，宋体只给生成器里的固定栏目字与拉丁队名（`subset_fonts.py` 收录这两类）。
- `tools/cf-dispatch-worker/` 是 Cloudflare Cron Worker（准点 `workflow_dispatch` 足球早晚报与 GitHub 日报），含部署步骤，**尚未部署**，目前只靠 GitHub schedule。球队快照不经 Worker。Worker 使用计划触发时间确定北京刊期。生成器遇同日期同一期已存在就跳过，晚报优先选择与早报不同的头条。GitHub 日报汇总北京时间前一日，可用 `GH_ACTIVITY_TOKEN` 纳入其有权读取的私有仓库。
- 足球赛程沿用 sports_skills、ESPN 与联赛白名单，关注队的杯赛始终保留。未赛判定同时检查状态和未来开球时间。赛程按北京时间分桶，沙特联、中超和关注球队赛程作覆盖补充。
- 关注队本地徽标和详情页保持现有 9 个 slug。其余队徽用 ESPN CDN 与 no-referrer。**保留 `.fm-container img{margin:0}`**。新版不使用 Butterfly lazyload 重写，发布页图片用浏览器原生 lazy，hero still 优先加载。
- 生成器在日报 front matter 写首页与归档用的字段：`digest_title_zh`（头条中文译题）、`digest_lead`（头版比赛：主客队中文名、比分、状态 ft/live/up、开球时间、赛事、是否关注队）、`digest_next`（每支关注队最近一场未赛）。首页今日卡和 `/football/` 只读这些字段，不解析正文。
- 旧日报正文只读不改写。归档要显示的旧头条中文译题存在 `source/_data/football_titles_zh.json`（按原题指纹），由 `python scripts-py/football_titles_zh.py` 补译（`--limit`、`--dry-run`），指纹规则与 `scripts/football-archive.js` 的 `headlineKey()` 一致。
- 新闻可用 Actions secret `DEEPL_API_KEY` 批量翻译，失败以「英」标注原题。新日报的 Sky/BBC 图下载为同源 WebP 缩略图。无图时显示占位。
- 球队页用北京日期计算赛季，欧洲联赛 7 月 1 日起算，MLS 和国家队采用自然年。九个球队页共用 team.ejs；展示赛季与 ESPN 请求由同一次 currentSeason() 结果计算。8 秒超时，2.5 秒后重试一次，5 分钟自动刷新。球队页先读同源快照 `source/football/data/<slug>.json` 与汇总 `teams.json`，再按需直连 ESPN 刷新。
- 快照由 `.github/workflows/team-snapshot.yml` 运行 `scripts-py/team_snapshot.py` 生成：北京时间 06–24 点每 3 小时一次（`41 22,1,4,7,10,13,16 * * *` UTC），提交带 `[skip ci]`，自己构建部署，与其他 Pages 任务共用 `pages` 并发组。对手队徽缓存为 `source/football/assets/crests/<ESPN id>.webp`（64px），下载失败的 id 记在 `crests/missing.json`，不再重试，页面回退 ESPN CDN。
- `python scripts-py/freebie_daily.py --input <JSON 文件>` 生成限制 15 条的四列表格；`--normalize [文件…]` 把 Muse 的自由格式日报改写成同样的表格（不给文件时处理全部，已规整的跳过，CI 构建前自动运行）；`--clean-history` 批量清理隐私内容；`--check` 检查所有白嫖日报是否符合约定，不符合时返回非零。
- GitHub 日报排除机器人和自动任务提交。只汇报了自动提交的旧日报保留文件和地址，但在 front matter 写 `noindex: true`，不进 sitemap 和 Feed。旧文公开版本的清理不改写 Git 提交历史。
