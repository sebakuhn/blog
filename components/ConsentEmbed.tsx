import { type Block } from 'notion-types'
import { getTextContent } from 'notion-utils'
import * as React from 'react'

import styles from './ConsentEmbed.module.css'

function getProviderName(block: any, src: string): string {
  return (
    block.format?.link_provider || new URL(src).hostname.replace(/^www\./, '')
  )
}

function getHttpUrl(url: string | undefined): string | undefined {
  try {
    return /^https?:$/.test(new URL(url!).protocol) ? url : undefined
  } catch {
    return undefined
  }
}

/**
 * Third-party embeds only load after an explicit click. react-notion-x renders
 * them as a plain iframe, which hands the visitor's IP to the provider (and
 * lets it set cookies) before they agreed to anything. The choice is kept in
 * component state on purpose: storing it would itself need a legal basis, and
 * the privacy policy says it only applies to the current page view.
 */
export function ConsentEmbed({ block }: { blockId: string; block: Block }) {
  const [isAllowed, setIsAllowed] = React.useState(false)
  const iframeRef = React.useRef<HTMLIFrameElement>(null)

  // the button that had focus is gone after the click
  React.useEffect(() => {
    if (isAllowed) iframeRef.current?.focus({ preventScroll: true })
  }, [isAllowed])

  const { format, properties } = block as any
  const link = getHttpUrl(properties?.source?.[0]?.[0])
  const src = getHttpUrl(format?.display_source) || link
  if (!src) return null

  const provider = getProviderName(block, src)
  const title = format?.link_title || `Inhalt von ${provider}`
  const caption = getTextContent(properties?.caption)

  return (
    <figure className={styles.embed}>
      {isAllowed ? (
        <iframe
          ref={iframeRef}
          className={styles.frame}
          style={{ height: format?.block_height || 450 }}
          src={src}
          title={`${title} (${provider})`}
          allow='encrypted-media; fullscreen; picture-in-picture'
        />
      ) : (
        <div className={styles.placeholder}>
          <p className={styles.title}>{title}</p>
          <p className={styles.notice}>
            Beim Laden werden Daten wie deine IP-Adresse an {provider}{' '}
            übertragen, und es können Cookies gesetzt werden.
          </p>
          <div className={styles.actions}>
            <button
              type='button'
              className={styles.button}
              onClick={() => setIsAllowed(true)}
            >
              {provider === 'Spotify' ? 'Player laden' : 'Inhalt laden'}
            </button>
            <a
              className={styles.link}
              href={link || src}
              target='_blank'
              rel='noopener noreferrer'
            >
              Auf {provider} öffnen
            </a>
          </div>
        </div>
      )}

      {caption && (
        <figcaption className='notion-asset-caption'>{caption}</figcaption>
      )}
    </figure>
  )
}
