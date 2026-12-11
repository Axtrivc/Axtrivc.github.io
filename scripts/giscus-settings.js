const { escapeHTML } = require('hexo-util');

const guestbookCategoryId = process.env.GISCUS_GUESTBOOK_ID || '';

hexo.extend.filter.register('after_render:html', html => {
  if (!guestbookCategoryId) return html;
  const attribute = 'data-comments="Guestbook"';
  const value = ' data-category-id="' + escapeHTML(guestbookCategoryId) + '"';
  return html.replace(attribute, attribute + value);
});
