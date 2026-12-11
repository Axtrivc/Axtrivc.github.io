const fs = require('node:fs');
const path = require('node:path');

hexo.extend.filter.register('after_generate', () => {
  const asset = 'hero/river-hero.js';
  const source = fs.readFileSync(path.join(hexo.source_dir, asset), 'utf8');
  // Remove comment-only lines from the distributed copy without rewriting the shader or Worker code.
  const optimized = source.replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/^[ \t]+/gm, '').replace(/\n{3,}/g, '\n\n');
  hexo.route.set(asset, optimized);
});
