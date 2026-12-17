'use strict';
// 西语学习中心（工作流 C）：从 source/espanol/data/*.js 这一份课程数据生成
// /espanol/ 课程地图、/espanol/<单元>/ 40 个单元页和 /espanol/review/ 复习页。
// 课文（_posts/espanol-*.md）用 front matter `unit: a1-01` 关联单元。
const fs = require('node:fs');
const path = require('node:path');
const { url_for } = require('hexo-util');
const render = require('../source/espanol/_course/render.js');

const DATA_DIR = path.join(hexo.source_dir, 'espanol', 'data');
let cache = null;

function loadLevels() {
  if (cache) return cache;
  const levels = {};
  for (const id of render.LEVEL_IDS) {
    const file = path.join(DATA_DIR, id + '.js');
    if (!fs.existsSync(file)) continue;
    const source = fs.readFileSync(file, 'utf8').replace(/^\s*export\s+default\s+/m, 'return ');
    levels[id] = new Function(source)();
  }
  cache = levels;
  return levels;
}
hexo.on('generateBefore', () => { cache = null; });

function lessonsFrom(locals) {
  const index = render.courseIndex(loadLevels());
  const ids = new Set(index.map(unit => unit.id));
  return locals.posts.toArray()
    .filter(post => post.unit && ids.has(post.unit))
    .sort((a, b) => index.findIndex(u => u.id === a.unit) - index.findIndex(u => u.id === b.unit))
    .map(post => ({
      unit: post.unit, href: url_for.call(hexo, post.path),
      title: post.title, short: String(post.title).split(/[：:]/).at(-1).trim(),
      date: post.date.format('YYYY.MM.DD'),
      description: String(post.description || '').trim()
    }));
}

const pageData = (title, description, content, extra = {}) => Object.assign({
  title, description, content, courseHub: true, magazineStandalone: true
}, extra);

hexo.extend.generator.register('espanol-course', locals => {
  const levels = loadLevels();
  const index = render.courseIndex(levels);
  const lessons = lessonsFrom(locals);
  const routes = [{
    path: 'espanol/index.html', layout: ['standalone'],
    data: pageData('西班牙语学习中心', '西班牙语课程：' + index.length + ' 个单元，从 A1 字母发音到 C1 书面语，含讲解、词汇、对话和测验。', render.renderHub(levels, lessons))
  }];
  index.forEach((item, i) => {
    const level = levels[item.level.toLowerCase()];
    const unit = level.units[item.number - 1];
    const lesson = lessons.find(entry => entry.unit === unit.id);
    routes.push({
      path: 'espanol/' + unit.id + '/index.html', layout: ['standalone'],
      data: pageData(item.level + ' · ' + unit.title + ' · 西班牙语', '西班牙语 ' + item.level + ' 第 ' + render.pad(item.number) + ' 单元「' + unit.title + '」：' + unit.summary.replace(/ · /g, '、') + '。',
        render.renderUnit(level, unit, item.number, [index[i - 1], index[i + 1]], lesson), { espanolUnit: unit.id })
    });
  });
  routes.push({
    path: 'espanol/review/index.html', layout: ['standalone'],
    data: pageData('复习 · 西班牙语', '西班牙语词汇复习：间隔重复，按记忆程度安排下一次出现的时间。', render.renderReview(levels), { noindex: true })
  });
  return routes;
});

// 课文页用：返回课文所属单元及其在等级中的位置，供 post.ejs 渲染「第 x 单元 / 共 y」和学习中心链接。
hexo.extend.helper.register('espanol_unit', page => {
  if (!page || !page.unit) return null;
  const item = render.courseIndex(loadLevels()).find(unit => unit.id === page.unit);
  return item ? Object.assign({ href: '/espanol/' + item.id + '/' }, item) : null;
});

// 给 sitemap（scripts/editorial-feeds.js，工作流 A）用：40 个可索引的单元页路径，不含 noindex 的复习页。
// 生成器里读 `locals.espanol_units || []`，每项形如 'espanol/a1-01/'。
hexo.locals.set('espanol_units', () => render.courseIndex(loadLevels()).map(unit => 'espanol/' + unit.id + '/'));
