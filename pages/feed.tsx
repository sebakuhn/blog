import type { GetServerSideProps } from 'next'
import { type ExtendedRecordMap } from 'notion-types'
import {
  getBlockTitle,
  getBlockValue,
  getPageProperty
} from 'notion-utils'
import RSS from 'rss'

import * as config from '@/lib/config'
import { getPageDescription } from '@/lib/get-page-description'
import { getSiteMap } from '@/lib/get-site-map'
import { getSocialImageUrl } from '@/lib/get-social-image-url'
import { getCanonicalPageUrl } from '@/lib/map-page-url'

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  if (req.method !== 'GET') {
    res.statusCode = 405
    res.setHeader('Content-Type', 'application/json')
    res.write(JSON.stringify({ error: 'method not allowed' }))
    res.end()
    return { props: {} }
  }

  const siteMap = await getSiteMap()
  const ttlMinutes = 24 * 60 // 24 hours
  const ttlSeconds = ttlMinutes * 60

  const feed = new RSS({
    title: config.name,
    site_url: config.host,
    // the route is `pages/feed.tsx`, so the self-referencing url is `/feed` --
    // `/feed.xml` doesn't exist and `PageHead.tsx` already links to `/feed`
    feed_url: `${config.host}/feed`,
    language: config.language,
    ttl: ttlMinutes
  })

  const items: Array<{
    date: Date
    options: Parameters<typeof feed.item>[0]
  }> = []

  for (const pagePath of Object.keys(siteMap.canonicalPageMap)) {
    const pageId = siteMap.canonicalPageMap[pagePath]!
    const recordMap = siteMap.pageMap[pageId] as ExtendedRecordMap
    if (!recordMap) continue

    const keys = Object.keys(recordMap?.block || {})
    const block = getBlockValue(recordMap?.block?.[keys[0]!])
    if (!block) continue

    // a blog post is any page whose parent is a collection (database), matching
    // the check in `components/NotionPage.tsx`. don't compare against the root
    // page here: `getBlockParentPage` can't resolve a collection parent and
    // returns undefined, which silently emptied the entire feed.
    const isBlogPost =
      block.type === 'page' && block.parent_table === 'collection'
    if (!isBlogPost) {
      continue
    }

    const title = getBlockTitle(block, recordMap) || config.name
    const description = getPageDescription(block, recordMap, title)
    const url = getCanonicalPageUrl(config.site, recordMap)(pageId)

    // 'Publication Date' is the actual property name in the notion database;
    // fall back to the block's own timestamp rather than to "now"
    const publicationDate = getPageProperty<number>(
      'Publication Date',
      block,
      recordMap
    )
    const date = new Date(publicationDate || block.created_time)
    const socialImageUrl = getSocialImageUrl(pageId)

    items.push({
      date,
      options: {
        title,
        url,
        date,
        description,
        enclosure: socialImageUrl
          ? {
              url: socialImageUrl,
              type: 'image/jpeg'
            }
          : undefined
      }
    })
  }

  // newest first — the notion traversal order is unrelated to publication date
  items.sort((a, b) => b.date.getTime() - a.date.getTime())

  for (const { options } of items) {
    feed.item(options)
  }

  const feedText = feed.xml({ indent: true })

  res.setHeader(
    'Cache-Control',
    `public, max-age=${ttlSeconds}, stale-while-revalidate=${ttlSeconds}`
  )
  res.setHeader('Content-Type', 'text/xml; charset=utf-8')
  res.write(feedText)
  res.end()

  return { props: {} }
}

export default function noop() {
  return null
}
