/**
 * Keep the home page focused on original writing. Automated reports remain in
 * their category archives and are surfaced through a compact, static digest.
 */
const pagination = require('hexo-pagination');
const { escapeHTML, stripHTML } = require('hexo-util');
const urlFor = require('hexo-util').url_for.bind(hexo);

const REPORT_CATEGORIES = ['足球日报', 'GitHub 日报'];

function categoriesOf(post) {
  if (!post.categories) return [];
  return post.categories.toArray().map(category => category.name);
}

function isReport(post) {
  const names = categoriesOf(post);
  return REPORT_CATEGORIES.some(name => names.includes(name));
}

function byDateDesc(a, b) {
  return (b.sticky || 0) - (a.sticky || 0) || b.date.valueOf() - a.date.valueOf();
}

hexo.extend.generator.register('index', function (locals) {
  const config = this.config;
  // Keep Hexo's Query wrapper: hexo-pagination slices it and Butterfly reads
  // page.posts.data. Converting to a plain Array here breaks that contract.
  const posts = locals.posts.filter(post => !isReport(post)).sort(byDateDesc);
  const paginationDir = config.pagination_dir || 'page';
  return pagination(config.index_generator.path || '', posts, {
    perPage: config.index_generator.per_page,
    layout: ['index', 'archive'],
    format: paginationDir + '/%d/',
    data: { __index: true }
  });
});

function cleanSummary(post) {
  const source = post.description || post.excerpt || '';
  return stripHTML(String(source)
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' '))
    .replace(/\|/g, ' · ')
    .replace(/([·•])\s*/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

function reportPanel(category, id, active) {
  const archiveCategory = hexo.locals.get('categories').findOne({ name: category });
  const posts = hexo.locals.get('posts').toArray()
    .filter(post => categoriesOf(post).includes(category))
    .sort(byDateDesc)
    .slice(0, 3);
  const archive = archiveCategory ? urlFor(archiveCategory.path) : null;
  const items = posts.map(post => {
    const title = String(post.title || '').replace(/\s+/g, ' ').trim();
    const date = post.date.format('YYYY-MM-DD');
    return `<li class="home-digest-item">
      <a href="${urlFor(post.path)}">
        <time datetime="${date}">${date}</time>
        <div class="home-digest-copy">
          <h3>${escapeHTML(title)}</h3>
          <p>${escapeHTML(cleanSummary(post))}</p>
        </div>
        <span class="home-digest-arrow" aria-hidden="true">↗</span>
      </a>
    </li>`;
  }).join('');
  return `<div class="home-digest-panel" id="home-digest-${id}" role="tabpanel" aria-labelledby="home-digest-tab-${id}"${active ? '' : ' hidden'}>
    <ul class="home-digest-list">${items}</ul>
    ${archive ? `<a class="home-digest-all" href="${escapeHTML(archive)}">查看全部${escapeHTML(category)} <span aria-hidden="true">→</span></a>` : ''}
  </div>`;
}

hexo.extend.filter.register('after_render:html', function (data) {
  if (!data || data.indexOf('id="recent-posts"') === -1) return data;
  const canonical = data.match(/canonical["']?\s*href=["']([^"']+)["']/);
  if (!canonical || !/(?:^|\/\/)(?:www\.)?(?:axtrivc\.github\.io|axtrivc\.com)\/(?:index\.html)?$/.test(canonical[1])) return data;
  const anchor = '<div class="recent-post-items">';
  if (!data.includes(anchor)) return data;

  const heading = `<div class="home-originals-heading">
    <div><span class="home-section-kicker">ORIGINAL WRITING</span><h2>原创文章</h2></div>
    <a href="/archives/">全部归档 <span aria-hidden="true">→</span></a>
  </div>`;
  const digest = `<section class="home-digest" aria-labelledby="home-digest-title">
    <div class="home-digest-header">
      <div><span class="home-section-kicker">AUTOMATED BRIEF</span><h2 id="home-digest-title">每日简报</h2></div>
      <div class="home-digest-tabs" role="tablist" aria-label="日报类型">
        <button type="button" role="tab" id="home-digest-tab-football" aria-controls="home-digest-football" aria-selected="true" data-digest-tab="football">足球日报</button>
        <button type="button" role="tab" id="home-digest-tab-github" aria-controls="home-digest-github" aria-selected="false" tabindex="-1" data-digest-tab="github">GitHub 日报</button>
      </div>
    </div>
    ${reportPanel('足球日报', 'football', true)}
    ${reportPanel('GitHub 日报', 'github', false)}
  </section>`;
  return data.replace(anchor, heading + digest + anchor);
});
