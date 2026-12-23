import { Link } from 'react-router-dom'

interface Props {
  onAbout: () => void
}

export default function Footer({ onAbout }: Props) {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-rule px-5 py-8 text-center">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
        <button type="button" onClick={onAbout} className="transition-colors hover:text-foreground">
          About
        </button>
        <Link to="/privacy" className="transition-colors hover:text-foreground">
          Privacy
        </Link>
        <Link to="/accessibility" className="transition-colors hover:text-foreground">
          Accessibility
        </Link>
      </div>
      <p className="mt-4 text-xs text-dim">
        © {year} Drift · a Mithryl Labs project
      </p>
    </footer>
  )
}
