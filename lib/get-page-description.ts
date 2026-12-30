import {
  type Block,
  type ExtendedRecordMap,
  type PageBlock
} from 'notion-types'
import { getBlockValue, getPageProperty, getTextContent } from 'notion-utils'

import * as config from './config'

// search engines cut the snippet off at roughly this length
const MAX_LENGTH = 155
// keep adding paragraphs until the snippet is reasonably filled
const MIN_LENGTH = 110

function truncate(text: string): string {
  if (text.length <= MAX_LENGTH) return text

  const cut = text.slice(0, MAX_LENGTH)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : MAX_LENGTH).replace(/[\s,;:–-]+$/, '')}…`
}

/**
 * Description for search results and link previews. Our notion database has no
 * `Description` property, so without this every page shared the site-wide one.
 */
export function getPageDescription(
  block: Block,
  recordMap: ExtendedRecordMap,
  title: string
): string {
  const explicit = getPageProperty<string>('Description', block, recordMap)
  if (explicit) return explicit

  if (
    block.id.replaceAll('-', '') === config.rootNotionPageId.replaceAll('-', '')
  ) {
    return config.description
  }

  const isBlogPost =
    block.type === 'page' && block.parent_table === 'collection'

  let text = ''
  for (const id of (block as PageBlock).content || []) {
    const child = getBlockValue(recordMap.block[id])
    const isText = child?.type === 'text'

    // posts may open with a heading, so skip ahead to their first paragraph.
    // other pages only count if they open with prose: the first paragraph on
    // the contact page, for example, is legal boilerplate.
    if (!isText && (text || !isBlogPost)) break
    if (!isText) continue

    const paragraph = getTextContent((child as any).properties?.title)
      .replaceAll(/\s+/g, ' ')
      .trim()
    text = `${text} ${paragraph}`.trim()
    if (text.length >= MIN_LENGTH) break
  }

  return text ? truncate(text) : `${title} – ${config.description}`
}
