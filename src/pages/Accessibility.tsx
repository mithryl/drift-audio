import LegalPage from '../components/LegalPage'

export default function Accessibility() {
  return (
    <LegalPage title="Accessibility">
      <p>Drift is built to be usable by everyone and aims for WCAG 2.1 AA.</p>
      <ul className="list-disc space-y-2 pl-5 marker:text-dim">
        <li>Every control is keyboard operable, with a visible focus ring.</li>
        <li>Buttons and sliders carry ARIA labels and state, and value changes are announced.</li>
        <li>Color is never the only signal; a text label accompanies every state.</li>
        <li>Contrast targets AA against the dark background.</li>
      </ul>
      <p>
        <strong className="font-medium text-foreground">Motion and light.</strong> The visualizer is
        decorative and intentionally calm. It breathes slowly, well under one pulse per second, and
        never flashes at the beat frequency, so it stays far below the range associated with
        photosensitive seizures. With "reduce motion" enabled in your system settings, the orb and
        all ambient motion freeze.
      </p>
      <p>
        <strong className="font-medium text-foreground">Sound.</strong> Start the volume low. If a
        sound is ever uncomfortable, stop. Drift makes no health claims and is not a treatment for
        any condition.
      </p>
      <p>
        If something is hard to use, tell us:{' '}
        <a className="text-accent transition-colors hover:text-accent-bright" href="https://github.com/mithryl/drift-audio/issues">
          Open a GitHub issue
        </a>
        .
      </p>
    </LegalPage>
  )
}
