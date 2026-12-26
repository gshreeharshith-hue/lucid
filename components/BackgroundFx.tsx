/**
 * Decorative page backdrop: a violet glow at the top over a slowly drifting grid.
 * Pure CSS, so it is a server component and adds no JavaScript.
 */
export function BackgroundFx() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* The mask lives on this static wrapper so the fade stays put while the
          grid moves underneath it. */}
      <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]">
        {/* Starts one 64px cell above the top so no gap shows as it drifts down. */}
        <div className="absolute inset-x-0 -top-16 bottom-0 animate-grid-drift bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-size-[64px_64px] bg-position-[center_top]" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,var(--glow),transparent)]" />
    </div>
  );
}
