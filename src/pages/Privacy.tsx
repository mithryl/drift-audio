import LegalPage from '../components/LegalPage'

export default function Privacy() {
  return (
    <LegalPage title="Privacy">
      <p>
        Drift runs entirely in your browser. There is no backend, no account, no analytics, no
        cookies, and no tracking of any kind.
      </p>
      <p>
        Your settings, saved presets, and session stats are stored only in your browser's
        local storage, on this device. They never leave it and are never sent anywhere. Clearing
        your browser data for this site removes them.
      </p>
      <p>
        The only network request Drift makes is loading the app itself. After that, it works fully
        offline.
      </p>
      <p>
        Questions:{' '}
        <a className="text-accent transition-colors hover:text-accent-bright" href="https://github.com/mithryl/drift-audio/issues">
          Open a GitHub issue
        </a>
        .
      </p>
    </LegalPage>
  )
}
