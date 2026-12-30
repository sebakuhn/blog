import { useDarkMode } from '@/lib/use-dark-mode'

import { PageHead } from './PageHead'
import styles from './styles.module.css'

export function ErrorPage({ statusCode }: { statusCode: number }) {
  // sets the body class; nothing else on this page would
  useDarkMode()

  return (
    <>
      <PageHead title='Fehler' />

      <div className={styles.container}>
        <main className={styles.main}>
          <h1>Da ist etwas schiefgegangen</h1>

          <p>
            Die Seite konnte nicht geladen werden. Versuch es später noch
            einmal.
          </p>

          {statusCode && <p>Fehlercode: {statusCode}</p>}

          <p>
            {/* a full page load on purpose, the client state may be broken */}
            <a href='/' className={styles.errorLink}>
              Zur Startseite
            </a>
          </p>
        </main>
      </div>
    </>
  )
}
