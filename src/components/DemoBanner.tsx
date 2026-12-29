/** Shown on every page of the demo, so nobody takes a prewritten answer for real advice. */
export function DemoBanner() {
  return (
    <aside
      aria-label="About this demo"
      className="w-full bg-[#2b4e40] text-white text-center text-xs sm:text-sm leading-snug px-4 py-2"
    >
      <strong className="font-semibold">Demo.</strong> Answers are prewritten, not live AI or medical
      advice. What you add stays in this browser.
    </aside>
  )
}
