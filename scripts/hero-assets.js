const fs = require('node:fs');
const path = require('node:path');

hexo.extend.filter.register('after_generate', () => {
  const asset = 'hero/river-hero.js';
  const source = fs.readFileSync(path.join(hexo.source_dir, asset), 'utf8');
  // Strip standalone comments and GLSL uniform annotations. Leave the
  // program text, JS strings and Worker function bodies intact.
  const optimized = source
    .replace(/^[ \t]*\/\/[^\n]*\n/gm, '')
    .replace(/^[ \t]+/gm, '')
    .replace(/^(uniform \w+[ \t]+u_\w+;)[ \t]+\/\/[^\n]*/gm, '$1')
    .replace(/\n{3,}/g, '\n\n');
  hexo.route.set(asset, optimized);
});
