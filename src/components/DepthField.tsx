/** Ambient, drifting background orbs. Purely decorative; reduced-motion users
 *  get a static field via the global prefers-reduced-motion rule. */
export default function DepthField() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="depth-orb depth-orb-1" />
      <div className="depth-orb depth-orb-2" />
      <div className="depth-orb depth-orb-3" />
    </div>
  )
}
