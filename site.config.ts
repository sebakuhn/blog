import { siteConfig } from './lib/site-config'

export default siteConfig({
  // the site's root Notion page (required)
  rootNotionPageId: '17246312895c814e8219d8d801a40cdc',

  // if you want to restrict pages to a single notion workspace (optional)
  // (this should be a Notion ID; see the docs for how to extract this)
  rootNotionSpaceId: null,

  // basic site info (required)
  name: 'Sebastian Kuhn',
  // must match the actually reachable domain; baked into canonical URLs,
  // og:image, RSS and sitemap at build time -- switch to sebakuhn.de on cutover
  domain: 'blog-one-sage.vercel.app',
  author: 'Sebastian Kuhn',

  // feeds the RSS `<language>` tag; without it `lib/config.ts` falls back to
  // 'en', which contradicted `<Html lang='de'>` in `pages/_document.tsx`
  language: 'de',

  // open graph metadata (optional)
  description: 'Blog über Musik & Kultur, Politik & Gesellschaft, Daten & KI',

  // social usernames (optional)
  // twitter: '#', // optional twitter username (without the @)
  github: 'sebakuhn',
  linkedin: 'sebastian-kuhn-b69ba1144',
  mastodon: 'https://mastodon.social/@Sebastian_Kuhn',
  bluesky: 'sebastiankuhn.bsky.social',
  // newsletter: '#', // optional newsletter URL
  // youtube: '#', // optional youtube channel name or `channel/UCGbXXXXXXXXXXXXXXXXXXXXXX`

  // default notion icon and cover images for site-wide consistency (optional)
  // page-specific values will override these site-wide defaults
  defaultPageIcon: null,
  defaultPageCover: null,
  defaultPageCoverPosition: 0.5,

  // whether or not to enable support for LQIP preview images (optional)
  isPreviewImageSupportEnabled: true,

  // notion only searches below the root page, but the posts live in a database
  // next to it, so the search never found a single post
  isSearchEnabled: false,

  // whether or not redis is enabled for caching generated preview images (optional)
  // NOTE: if you enable redis, you need to set the `REDIS_HOST` and `REDIS_PASSWORD`
  // environment variables. see the readme for more info
  isRedisEnabled: false,

  // map of notion page IDs to URL paths (optional)
  // any pages defined here will override their default URL paths
  // example:
  //
  // pageUrlOverrides: {
  //   '/foo': '067dd719a912471ea9a3ac10710e7fdf',
  //   '/bar': '0be6efce9daf42688f65c76b89f8eb27'
  // }
  pageUrlOverrides: null,

  // whether to use the default notion navigation style or a custom one with links to
  // important pages. To use `navigationLinks`, set `navigationStyle` to `custom`.
  navigationStyle: 'custom',

  // the page IDs come from the Notion pages themselves -- if a page is deleted and
  // recreated in Notion its ID changes and the link here has to be updated
  navigationLinks: [
    {
      title: 'Blog',
      pageId: '17246312895c81298d9dc48ee00cf5f2'
    },
    {
      title: 'Über mich',
      pageId: '17246312895c81e38fddc89fd9ab11aa'
    },
    {
      title: 'Kontakt & Impressum',
      pageId: '17246312895c81dcbe88ee2269e0cd0b'
    }
  ]
})
