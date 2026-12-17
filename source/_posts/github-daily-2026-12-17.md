---
title: GitHub 日报 · 12月17日
date: 2026-12-17 23:59:00
excerpt: 2026年12月17日（星期四）共 48 次提交，涉及 1 个仓库：Axtrivc.github.io
description: 2026年12月17日（星期四）共 48 次提交，涉及 1 个仓库：Axtrivc.github.io
tags:
  - GitHub
  - 开发日志
  - 自动化
categories:
  - GitHub 日报
---

## 概览

2026年12月17日（北京时间）共向 1 个仓库推送 48 次提交，自动任务的提交不计入。

| 仓库 | 提交数 | 主要内容 |
| --- | --- | --- |
| [Axtrivc/Axtrivc.github.io](https://github.com/Axtrivc/Axtrivc.github.io) | 48 | 11 新功能、13 修复、5 重构、2 样式、1 文档、3 测试、2 CI、4 杂项、7 其他 |

## Axtrivc/Axtrivc.github.io

### 新功能

- `14:05` [feat(football): 日报改为报纸版并补进球者、技术统计与联赛排名](https://github.com/Axtrivc/Axtrivc.github.io/commit/f9e93f31cc791b29241da4edf06b337eede7e447) `f9e93f3`
- `14:45` [feat(football): 日报改为硬新闻版式，头版大比分与进球时间线，加入微交互](https://github.com/Axtrivc/Axtrivc.github.io/commit/0d9de9d9eb70786a5f3de5f839172db64a775e0b) `0d9de9d`
- `15:53` [feat(football): 头版加入 ESPN 赛后图与视频集锦，详情接口熔断并补转义与回归测试](https://github.com/Axtrivc/Axtrivc.github.io/commit/2f01f59786152f5571a2a5e2997293c6792cd599) `2f01f59`
- `16:10` [feat(design): 新增设计系统语义令牌，颜色、字号、间距、圆角与动效](https://github.com/Axtrivc/Axtrivc.github.io/commit/c048c6869ea453761a6694a985764009ddc205cb) `c048c68`
- `19:51` [feat(football): 足球栏目门面与逐月归档改版，修正数字实体残留](https://github.com/Axtrivc/Axtrivc.github.io/commit/48c332b96c64193c4f1e94f27b82e1558350190d) `48c332b`
- `19:52` [feat(football): 旧期头条中文译题缓存与补译脚本，栏目首页标题改为「足球」](https://github.com/Axtrivc/Axtrivc.github.io/commit/dc2076db3b03969dc79c8edcd1bf30afb767d82d) `dc2076d`
- `20:00` [feat(football): 日报 front matter 新增 digest_title_zh、digest_lead、digest_next](https://github.com/Axtrivc/Axtrivc.github.io/commit/b5e871154ee8eb14022cefd5a19f80ccea3e3b87) `b5e8711`
- `20:39` [feat(post): 文章目录仅在 3 个以上 h2 时显示，代码块复制与图片放大](https://github.com/Axtrivc/Axtrivc.github.io/commit/23b73c76d24d975a468909fff13e492e6c45aed6) `23b73c7`
- `20:39` [feat(espanol): 学习中心每日一词，按北京日期从课程词汇确定选词并可朗读](https://github.com/Axtrivc/Axtrivc.github.io/commit/cd4602838bc1bff59572f62055aa4517df4506f9) `cd46028`
- `20:39` [feat(football): 球队页赛季档案（积分走势与赛果）与 .ics 赛程订阅，快照任务累积赛季数据](https://github.com/Axtrivc/Axtrivc.github.io/commit/624a11e7b0413d1350ddd5ba9bc6484706c5c5a7) `624a11e`
- `20:39` [feat(football): 栏目首页最新一期按关注队与五大联赛选头版，队名用中文，头条优先中文译题；新增订阅赛程](https://github.com/Axtrivc/Axtrivc.github.io/commit/9449e5a1398399320caf595ba0bb89bb5122db7e) `9449e5a`

### 修复

- `11:34` [fix(football): 补杯赛比分、球队下一场、翻译兜底与头条去重](https://github.com/Axtrivc/Axtrivc.github.io/commit/4cf41ae214128bfb1472ae176647919db98410aa) `4cf41ae`
- `15:53` [fix(fonts): 字体子集收录拉丁变音与足球日报固定栏目字](https://github.com/Axtrivc/Axtrivc.github.io/commit/6260ac679917d1f5e0d33a8c7e9cf86ad833cadf) `6260ac6`
- `19:46` [fix(github-daily): 排除机器人与自动任务提交，去掉 emoji 并缩短标题](https://github.com/Axtrivc/Axtrivc.github.io/commit/ed31c553f1a13b6cc15b01e6ceefbffbfcfd5b39) `ed31c55`
- `19:48` [fix(football): ESPN 无队徽的球队只留占位，不再外链 404](https://github.com/Axtrivc/Axtrivc.github.io/commit/140847a6e8e57643993aeab73fa7540b77a338b9) `140847a`
- `19:52` [fix(espanol): 课程地图入场只播视口内的行，去掉双线，讲义列表显示摘要，朗读文本清理](https://github.com/Axtrivc/Axtrivc.github.io/commit/d35c898dce099749c84c4a1347706a8c6d9d3e5b) `d35c898`
- `19:53` [fix(shell): 无脚本时隐藏弹窗类控件，手机顶栏直接列出栏目；404 横幅限高](https://github.com/Axtrivc/Axtrivc.github.io/commit/1d82564f1378e523adb17faa3c8f12d908a96f5b) `1d82564`
- `19:53` [fix(freebie): 标题缩短为月日，摘要改成条数说明，来源只显示主域名](https://github.com/Axtrivc/Axtrivc.github.io/commit/f91a661214e2c4f6d60791fc38eadcc85fadc83d) `f91a661`
- `19:55` [fix(pages): 音乐头版在矮视口缩小、手机 GPA 隐藏绩点表头、关于页列表对齐](https://github.com/Axtrivc/Axtrivc.github.io/commit/aacab758e18846d5a9322b273aa58a8a70e56a88) `aacab75`
- `19:55` [fix(fonts): 子集扫描加入 scripts/ 与 source/about，移除留言板目录](https://github.com/Axtrivc/Axtrivc.github.io/commit/46c0f036c8f3510e02a91d6bbba3d66a256b61f2) `46c0f03`
- `19:57` [fix(feeds): Feed 与 sitemap 改用 XML 转义，不再输出 &#x2F; 与二次转义实体](https://github.com/Axtrivc/Axtrivc.github.io/commit/fbc21082c8a1b93d8e3c7cabb8ce16af735fae4e) `fbc2108`
- `19:58` [fix(espanol): 课文页语速控件对齐，手机目录不再压住控件，无脚本时隐藏朗读工具，导出单元页供 sitemap 使用](https://github.com/Axtrivc/Axtrivc.github.io/commit/cc46fe96fc1e2fe5ffd60264007916ca612d6bfc) `cc46fe9`
- `19:59` [fix(espanol): 减少动态效果时朗读按钮不再闪动](https://github.com/Axtrivc/Axtrivc.github.io/commit/6794d31e6d8e37c97c4f911701c1544e70bd1da6) `6794d31`
- `20:39` [fix(football): 头版优先关注队与主流赛事，有更好场次时不选沙特联等次级联赛](https://github.com/Axtrivc/Axtrivc.github.io/commit/7a1520f1fd496c24ab9af0be6fcad130ae543236) `7a1520f`

### 重构

- `16:12` [refactor(theme): 按工作流拆分样式与归档脚本，渲染结果不变](https://github.com/Axtrivc/Axtrivc.github.io/commit/744ee77e76b54601b96ee1dc695cd9c1e73d3b9d) `744ee77`
- `19:48` [refactor(shell): 移除留言板入口，导航、抽屉、页脚与站点地图不再链接 /guestbook/](https://github.com/Axtrivc/Axtrivc.github.io/commit/318bfbb991360b104104747737045e0aed74dde8) `318bfbb`
- `19:50` [refactor(post): 移除文章评论区与 Giscus 引用](https://github.com/Axtrivc/Axtrivc.github.io/commit/b9f0a79b3dcbfb52f411d85a6640b59f6afced09) `b9f0a79`
- `19:51` [refactor(pages): 下线留言板与 giscus 评论，旧留言地址改为 noindex 跳转首页](https://github.com/Axtrivc/Axtrivc.github.io/commit/df2447169e3d8352922376b413f7cc6ffc12a093) `df24471`
- `19:59` [refactor(football): v8 日报写死的颜色与入场动效改读令牌，浅色与手机像素不变](https://github.com/Axtrivc/Axtrivc.github.io/commit/482f07099e1306a2d1f1617fc35b7037f3ad32bf) `482f070`

### 样式

- `15:53` [style(football): 日报细节修整，长队名、窄屏事件单列与跨日待赛胶囊](https://github.com/Axtrivc/Axtrivc.github.io/commit/2485670361d9f84a21878e44a2989603bfc902a9) `2485670`
- `19:57` [style(football): 旧版日报与世界杯期的纯 CSS 换肤，夜色修正 body 底色，隐藏过期的休赛期提示](https://github.com/Axtrivc/Axtrivc.github.io/commit/cdd2259ce68ece11703d933984094638341dd858) `cdd2259`

### 文档

- `20:02` [docs(worker): 修正部署步骤序号与核对方法](https://github.com/Axtrivc/Axtrivc.github.io/commit/413566dac9b520e2a88a1d98eb89d48c12cfa34f) `413566d`

### 测试

- `19:54` [test(audit): 审计加入双重转义实体、sitemap 范围、分页 noindex 与 football.xml 体积检查](https://github.com/Axtrivc/Axtrivc.github.io/commit/78f21df3906131645d97d97ce985b13eccb95db3) `78f21df`
- `19:57` [test(audit): Feed 正文 HTML 载荷不计入二次转义检查](https://github.com/Axtrivc/Axtrivc.github.io/commit/4de14cef2dbe1b2bef97b1743910c97812d23247) `4de14ce`
- `20:05` [test(football): 球队快照、队徽缺失、日报新字段与二次转义实体的离线回归测试](https://github.com/Axtrivc/Axtrivc.github.io/commit/2d64557e95b4650c0bec29e346d2a31c25f2be09) `2d64557`

### CI

- `19:54` [ci: 构建步骤传入 GITHUB_TOKEN，供首页读取 ToolHub 最近提交](https://github.com/Axtrivc/Axtrivc.github.io/commit/1c3ecd9a5e7f5bbefee615e11a8124274be649f2) `1c3ecd9`
- `20:01` [ci(football): 新增球队快照计划任务（北京 06–24 点每 3 小时），日报顺带更新快照与旧期译题](https://github.com/Axtrivc/Axtrivc.github.io/commit/4e008db64155573b039b2a43e0378e5bd5a57610) `4e008db`

### 杂项

- `19:55` [chore(github-daily): 历史日报标题缩短为月日，去掉自动汇总字样与废弃字段](https://github.com/Axtrivc/Axtrivc.github.io/commit/5e0cac157a22f38642c9189d8fb0a60b7ba0a920) `5e0cac1`
- `20:02` [chore(worker): 调度 Worker 钉住 wrangler 4.175.0，补全部署步骤](https://github.com/Axtrivc/Axtrivc.github.io/commit/c9bc5828914e4be616dde4d0d9c465559ff9de8b) `c9bc582`
- `20:09` [chore(int): 集成 A/C/D 的跨工作流改动](https://github.com/Axtrivc/Axtrivc.github.io/commit/5f31c8ec33c336d961e009d347ee9055599bf46d) `5f31c8e`
- `20:15` [chore(int): 集成工作流 B 并修复集成回归](https://github.com/Axtrivc/Axtrivc.github.io/commit/a5cb0215a4ad5847013bba4aceb56f897bd3ed93) `a5cb021`

### 其他

- `19:40` [wip(refactor-a): 保存进行中的重构改动](https://github.com/Axtrivc/Axtrivc.github.io/commit/1bc26350b129f33f7bb921de9cacb2d183443dea) `1bc2635`
- `19:40` [wip(refactor-b): 保存进行中的重构改动](https://github.com/Axtrivc/Axtrivc.github.io/commit/432b6e69a2e6dbadd965f3b66d964c786bab70c5) `432b6e6`
- `19:40` [wip(refactor-c): 保存进行中的重构改动](https://github.com/Axtrivc/Axtrivc.github.io/commit/7f3612dd93cb699d8b3921a23f98b39d5007e683) `7f3612d`
- `19:41` [wip(refactor-d): 保存进行中的重构改动](https://github.com/Axtrivc/Axtrivc.github.io/commit/8683b2ee3dff391255deadbce27f8a448d59d3ec) `8683b2e`
- `20:04` [merge: 合入工作流 A（外壳、首页、文章库）](https://github.com/Axtrivc/Axtrivc.github.io/commit/8b1642f08fbb4a3e1f209f4d500868fb13755e4f) `8b1642f`
- `20:04` [merge: 合入工作流 C（西语学习中心与课文）](https://github.com/Axtrivc/Axtrivc.github.io/commit/16299d8e7343fcaef0a65f5c9580be2f50ccc4d8) `16299d8`
- `20:09` [merge: 合入工作流 B（足球日报、归档与球队页）](https://github.com/Axtrivc/Axtrivc.github.io/commit/33c25ab3715fcd51ada8d7e88603dd8731d83c89) `33c25ab`

---

> 每日 0 点（北京时间）由 GitHub Actions 汇总，数据来自 GitHub Search API 与近期活跃分支。
