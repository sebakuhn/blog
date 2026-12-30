import Link from 'next/link'

import type * as types from '@/lib/types'
import * as config from '@/lib/config'
import { useDarkMode } from '@/lib/use-dark-mode'

import { PageHead } from './PageHead'
import styles from './styles.module.css'

export function Page404({ site }: types.PageProps) {
  // sets the body class; nothing else on this page would
  useDarkMode()

  return (
    <>
      <PageHead
        site={site}
        title={`Seite nicht gefunden – ${config.name}`}
        description='Diese Seite gibt es nicht oder nicht mehr.'
      />

      <div className={styles.container}>
        <main className={styles.main}>
          <h1>Seite nicht gefunden</h1>

          <p>Diese Seite gibt es nicht oder nicht mehr.</p>

          <p>
            <Link href='/' className={styles.errorLink}>
              Zur Startseite
            </Link>
          </p>
        </main>
      </div>
    </>
  )
}
