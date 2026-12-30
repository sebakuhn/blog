import type { GetServerSideProps } from 'next'
import { getBlockValue, uuidToId } from 'notion-utils'

import type { SiteMap } from '@/lib/types'
import { host, rootNotionPageId } from '@/lib/config'
import { getSiteMap } from '@/lib/get-site-map'

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  if (req.method !== 'GET') {
    res.statusCode = 405
    res.setHeader('Content-Type', 'application/json')
    res.write(JSON.stringify({ error: 'method not allowed' }))
    res.end()
    return {
      props: {}
    }
  }

  const siteMap = await getSiteMap()

  // cache for up to 8 hours
  res.setHeader(
    'Cache-Control',
    'public, max-age=28800, stale-while-revalidate=28800'
  )
  res.setHeader('Content-Type', 'text/xml')
  res.write(createSitemap(siteMap))
  res.end()

  return {
    props: {}
  }
}

// the root page is already listed as "/", and a bare database view is only the
// raw source of the blog gallery
const isListed = (siteMap: SiteMap, pageId: string) => {
  if (uuidToId(pageId) === uuidToId(rootNotionPageId)) return false

  const block = getBlockValue(siteMap.pageMap[pageId]?.block[pageId])
  return block?.type !== 'collection_view_page'
}

const createSitemap = (siteMap: SiteMap) =>
  `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
      <loc>${host}/</loc>
    </url>

    ${Object.entries(siteMap.canonicalPageMap)
      .filter(([, pageId]) => isListed(siteMap, pageId))
      .map(([canonicalPagePath]) =>
        `
          <url>
            <loc>${host}/${canonicalPagePath}</loc>
          </url>
        `.trim()
      )
      .join('')}
  </urlset>
`

export default function noop() {
  return null
}
