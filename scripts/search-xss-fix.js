/**
 * Butterfly 本地搜索 XSS 构建期修复。
 *
 * node_modules 会在 CI 的 npm ci 中重建，因此不能直接把修复写进依赖目录。
 * 这里在 after_generate 对固定版本的 local-search.js 路由内容做锚点替换：
 * 标题/摘要/统计均改为 DOM + textContent，不再把索引内容拼进 innerHTML。
 * 主题升级导致锚点漂移时直接让构建失败，避免静默发布未修复版本。
 */

function replaceOnce(source, before, after, label) {
  const first = source.indexOf(before);
  if (first < 0 || source.indexOf(before, first + before.length) >= 0) {
    throw new Error(`[search-xss-fix] ${label}: expected exactly one anchor`);
  }
  return source.slice(0, first) + after + source.slice(first + before.length);
}

function replaceBetween(source, start, end, replacement, label) {
  const first = source.indexOf(start);
  if (first < 0 || source.indexOf(start, first + start.length) >= 0) {
    throw new Error(`[search-xss-fix] ${label}: expected exactly one start anchor`);
  }
  const last = source.indexOf(end, first + start.length);
  if (last < 0) throw new Error(`[search-xss-fix] ${label}: end anchor not found`);
  return source.slice(0, first) + replacement + source.slice(last);
}

hexo.extend.filter.register('after_generate', function () {
  const routePath = 'js/search/local-search.js';
  const stream = hexo.route.get(routePath);
  if (!stream) throw new Error('[search-xss-fix] local-search.js route not found');

  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', chunk => chunks.push(Buffer.from(chunk)));
    stream.once('error', reject);
    stream.once('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  }).then(source => {

  source = replaceBetween(
    source,
    '  // Highlight title and content\n  highlightKeyword (val, slice) {',
    '\n  getResultItems (keywords) {',
    `  // Append highlighted text without parsing any article data as HTML.
  appendHighlightedText (parent, val, slice) {
    let index = slice.start
    for (const { position, length } of slice.hits) {
      parent.appendChild(document.createTextNode(val.substring(index, position)))
      const mark = document.createElement('mark')
      mark.className = 'search-keyword'
      mark.textContent = val.substr(position, length)
      parent.appendChild(mark)
      index = position + length
    }
    parent.appendChild(document.createTextNode(val.substring(index, slice.end)))
  }
`,
    'highlight renderer'
  );

  source = replaceBetween(
    source,
    "      let resultItem = ''",
    '      resultItems.push({\n        item: resultItem,',
    `      url = new URL(url, location.origin)
      if (!['http:', 'https:'].includes(url.protocol)) return
      url.searchParams.append('highlight', keywords.join(' '))

      const resultItem = document.createElement('li')
      resultItem.className = 'local-search-hit-item'
      const link = document.createElement('a')
      link.href = url.href
      const titleSpan = document.createElement('span')
      titleSpan.className = 'search-result-title'
      if (slicesOfTitle.length !== 0) {
        this.appendHighlightedText(titleSpan, title, slicesOfTitle[0])
      } else {
        titleSpan.textContent = title
      }
      link.appendChild(titleSpan)

      slicesOfContent.forEach(slice => {
        const paragraph = document.createElement('p')
        paragraph.className = 'search-result'
        this.appendHighlightedText(paragraph, content, slice)
        paragraph.appendChild(document.createTextNode('...'))
        link.appendChild(paragraph)
      })

      resultItem.appendChild(link)
`,
    'result DOM construction'
  );

  source = replaceBetween(
    source,
    '    // Add numbering to items',
    '\n\n    // Update stats',
    `    // Add numbering and render through DOM nodes; article data stays text.
    const list = document.createElement('ol')
    list.className = 'search-result-list'
    itemsToDisplay.forEach((result, index) => {
      const itemNumber = enablePagination
        ? currentPage * hitsPerPage + index + 1
        : index + 1
      result.item.setAttribute('value', String(itemNumber))
      list.appendChild(result.item)
    })
    container.replaceChildren(list)`,
    'safe result list'
  );

  source = replaceOnce(
    source,
    '    statsItem.innerHTML = `<hr><div class="search-result-stats">${stats}</div>`',
    `    const statsDivider = document.createElement('hr')
    const statsDiv = document.createElement('div')
    statsDiv.className = 'search-result-stats'
    statsDiv.textContent = stats
    statsItem.replaceChildren(statsDivider, statsDiv)`,
    'safe hit stats'
  );

  source = replaceOnce(
    source,
    '    statsItem.innerHTML = statsDiv.outerHTML',
    "    statsItem.replaceChildren(statsDiv)",
    'safe empty stats'
  );

  source = replaceOnce(
    source,
    '    window.pjax && window.pjax.refresh(container)',
    '    // Results contain only text and links; no PJAX reinitialization is needed.',
    'remove unsafe cross-renderer refresh'
  );

  source = replaceOnce(
    source,
    '    if (enablePagination) {\n      const nbPages = Math.ceil(currentResultItems.length / hitsPerPage)\n      renderPagination(currentPage, nbPages, searchText)\n    }',
    '    if (enablePagination) renderPagination()',
    'remove unused pagination query flow'
  );

  source = replaceBetween(
    source,
    '  // Render pagination\n  const renderPagination',
    '\n\n  // Clear search results and stats',
    `  // Render pagination with DOM nodes; result counts never become HTML.
  const renderPagination = () => {
    const page = currentPage
    const nbPages = Math.ceil(currentResultItems.length / hitsPerPage)
    const list = elements.paginationList
    if (nbPages <= 1) {
      elements.pagination.style.display = 'none'
      list.textContent = ''
      return
    }

    elements.pagination.style.display = 'block'
    list.textContent = ''
    const isFirstPage = page === 0
    const isLastPage = page === nbPages - 1

    const appendNav = (type, disabled, targetPage, iconClass, label) => {
      const item = document.createElement('li')
      item.className = 'ais-Pagination-item ais-Pagination-item--' + type
      if (disabled) item.classList.add('ais-Pagination-item--disabled')
      const control = document.createElement(disabled ? 'span' : 'button')
      control.className = 'ais-Pagination-link'
      if (disabled) control.classList.add('ais-Pagination-link--disabled')
      control.setAttribute('aria-label', label)
      if (!disabled) {
        control.type = 'button'
        control.dataset.page = String(targetPage)
      }
      const icon = document.createElement('i')
      icon.className = iconClass
      control.appendChild(icon)
      item.appendChild(control)
      list.appendChild(item)
    }
    const appendEllipsis = () => {
      const item = document.createElement('li')
      item.className = 'ais-Pagination-item ais-Pagination-item--ellipsis'
      const text = document.createElement('span')
      text.className = 'ais-Pagination-link'
      text.textContent = '...'
      item.appendChild(text)
      list.appendChild(item)
    }
    const appendPage = pageIndex => {
      const selected = pageIndex === page
      const item = document.createElement('li')
      item.className = 'ais-Pagination-item ais-Pagination-item--page'
      if (selected) item.classList.add('ais-Pagination-item--selected')
      const control = document.createElement(selected ? 'span' : 'button')
      control.className = 'ais-Pagination-link'
      control.setAttribute('aria-label', 'Page ' + String(pageIndex + 1))
      control.textContent = String(pageIndex + 1)
      if (!selected) {
        control.type = 'button'
        control.dataset.page = String(pageIndex)
      }
      item.appendChild(control)
      list.appendChild(item)
    }

    appendNav('previousPage', isFirstPage, page - 1, 'fas fa-angle-left', 'Previous Page')

    const isMobile = window.innerWidth < 768
    const maxVisiblePages = isMobile ? 3 : 5
    let startPage = Math.max(0, page - Math.floor(maxVisiblePages / 2))
    const endPage = Math.min(nbPages - 1, startPage + maxVisiblePages - 1)
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1)
    }

    if (nbPages > maxVisiblePages && startPage > 0) {
      appendPage(0)
      if (startPage > 1) appendEllipsis()
    }
    for (let i = startPage; i <= endPage; i++) appendPage(i)
    if (nbPages > maxVisiblePages && endPage < nbPages - 1) {
      if (endPage < nbPages - 2) appendEllipsis()
      appendPage(nbPages - 1)
    }

    appendNav('nextPage', isLastPage, page + 1, 'fas fa-angle-right', 'Next Page')
  }`,
    'safe pagination DOM'
  );

  source = replaceOnce(source, "e.target.closest('a[data-page]')", "e.target.closest('button[data-page]')", "pagination button delegation");
  source = replaceOnce(source, "    isXml && (searchText = searchText.replace(/</g, '&lt;').replace(/>/g, '&gt;'))\n", "", "match decoded XML text");
  source = replaceOnce(source, "    $loadDataItem.remove()", "    $loadDataItem.remove()\n    inputEventFunction()", "run queued searches");
  source = replaceOnce(source, "    const keywords = searchText.split(/[-\\s]+/)", `    const synonyms = [
      ['巴萨', '巴塞罗那'], ['曼城', '曼彻斯特城'], ['皇马', '皇家马德里'], ['西语', '西班牙语']
    ]
    const terms = searchText.split(/[-\\s]+/)
    const keywords = [...new Set(terms.flatMap(term => synonyms.find(group => group.includes(term)) || [term]))]`, "search synonyms");

  source = replaceOnce(
    source,
    `      // Sort results by relevance
      resultItems.sort((left, right) => {
        if (left.includedCount !== right.includedCount) {
          return right.includedCount - left.includedCount
        } else if (left.hitCount !== right.hitCount) {
          return right.hitCount - left.hitCount
        }
        return right.id - left.id
      })`,
    `      // Default to reverse publication date; relevance only breaks date ties.
      const publicationTime = result => {
        const link = result.item.querySelector('a')
        const match = link ? link.pathname.match(/\\/(\\d{4})\\/(\\d{2})\\/(\\d{2})\\//) : null
        return match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : 0
      }
      resultItems.sort((left, right) => {
        const isTeam = entry => entry.item.querySelector('a').pathname.startsWith('/football/teams/')
        return Number(isTeam(right)) - Number(isTeam(left)) || publicationTime(right) - publicationTime(left) || right.id - left.id
      })`,
    'reverse publication date order'
  );

  hexo.route.set(routePath, Buffer.from(source, 'utf8'));

    hexo.log.info('[search-xss-fix] local-search.js 已切换为 DOM/textContent 安全渲染');
  });
});
