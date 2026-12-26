import { load } from 'cheerio'

const palettes = {
  quiet: { accent: '#526b86', tint: '#f3f6f9', ink: '#303640', size: '17px', leading: '1.9' },
  technical: { accent: '#2563a6', tint: '#f1f6fc', ink: '#243447', size: '17px', leading: '1.85' },
  reading: { accent: '#8c5839', tint: '#faf5ef', ink: '#39332e', size: '17px', leading: '1.95' },
  business: { accent: '#496052', tint: '#f2f6f3', ink: '#283a30', size: '16px', leading: '1.85' }
}

// Inline declarations survive platforms that discard stylesheets and classes.
// Only presentation changes: never replace text, URLs, code or image attributes.
export function applyTheme(content, name) {
  const theme = palettes[name]
  if (!theme) throw new Error(`未知排版主题：${name}`)
  const $ = load(content, null, false)
  const rules = {
    p: { color: theme.ink, 'font-size': theme.size, 'line-height': theme.leading, margin: '16px 0' },
    li: { color: theme.ink, 'font-size': theme.size, 'line-height': theme.leading },
    'h1,h2,h3,h4': { color: theme.ink },
    h1: { 'font-size': '25px', 'line-height': '1.45', margin: '30px 0 20px' },
    h2: { 'border-bottom': `2px solid ${theme.accent}`, 'font-size': '21px', margin: '34px 0 18px' },
    h3: { color: theme.accent, 'font-size': '19px' },
    blockquote: { 'border-left': `3px solid ${theme.accent}`, background: theme.tint, padding: '12px 16px' },
    'blockquote p': { margin: '0', color: theme.ink },
    a: { color: theme.accent },
    strong: { color: theme.ink },
    th: { background: theme.tint, color: theme.ink },
    td: { color: theme.ink },
    'code:not(pre code)': { color: theme.accent, background: theme.tint }
  }
  if (name === 'reading') {
    rules.h2['border-bottom'] = '0'
    rules.h2.padding = '0'
    rules.h2.margin = '38px 0 20px'
    rules.h2['font-size'] = '22px'
  }
  if (name === 'business') {
    rules.h2['border-bottom'] = '1px solid #cbd8ce'
    rules.table = { 'font-size': '14px', 'line-height': '1.65' }
    rules['th,td'] = { padding: '10px 7px' }
  }
  if (name === 'quiet') {
    rules.h2 = { color: '#243447', 'border-bottom': '0', padding: '0', 'font-size': '22px', 'line-height': '1.5', margin: '38px 0 20px' }
    rules.h3 = { color: theme.accent, 'font-size': '19px', 'line-height': '1.6', margin: '28px 0 14px' }
    rules['ul,ol'] = { 'padding-left': '1em', 'margin-left': '0', margin: '12px 0', color: theme.ink }
    rules.ul = { 'list-style-position': 'outside' }
    rules.li['list-style-position'] = 'outside'
    rules.li['padding-left'] = '0'
    rules.li['margin-left'] = '0'
    rules.li['text-indent'] = '0'
    rules.li.margin = '8px 0'
    rules['img[alt="工作经历"]:not([width])'] = { width: '480px !important', 'max-width': '100% !important', height: 'auto !important' }
    // The mobile editor flattens nested section blocks even when web previews
    // look correct. Explicit BRs retain the boundaries after wrappers/styles go.
    $('li > ul').toArray().reverse().forEach(node => {
      const list = $(node)
      const block = $('<p></p>').attr('data-nested-list', 'true').attr('style', `margin:0;padding:0;padding-left:1em;color:${theme.ink};font-size:${theme.size};line-height:${theme.leading};text-align:left;`)
      block.append('<br>')
      list.children('li').each((index, item) => {
        if (index) block.append('<br><br>')
        const row = $('<span></span>').attr('data-nested-list-item', 'true')
        row.append($('<span></span>').attr('data-list-marker', 'true').attr('aria-hidden', 'true').attr('style', 'font-size:24px;font-family:Arial,sans-serif;line-height:0;vertical-align:baseline;').text('• '))
        row.append($(item).contents())
        block.append(row)
      })
      list.replaceWith(block)
    })
  }
  for (const [selector, style] of Object.entries(rules)) $(selector).css(style)
  return $.html()
}
