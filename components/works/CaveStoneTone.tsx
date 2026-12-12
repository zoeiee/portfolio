/** Correct the cool rock pigment without changing alpha, brushwork or practical lights.
 * The warm-chroma mask protects firelight; the remaining stone becomes slate,
 * charcoal and mineral grey with a little blue/violet variation. */
export function CaveStoneTone() {
  return <svg className="cave-colour-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <filter id="cave-stone-tone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values=".30 .30 .40 0 0  .34 .40 .26 0 0  .18 .30 .52 0 0  0 0 0 1 0" result="stone"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  6 -3 -3 0 -.04" result="warm-mask"/>
        <feComposite in="SourceGraphic" in2="warm-mask" operator="in" result="warm-light"/>
        <feComposite in="stone" in2="warm-mask" operator="out" result="cool-stone"/>
        <feComposite in="warm-light" in2="cool-stone" operator="arithmetic" k2="1" k3="1"/>
      </filter>
    </defs>
  </svg>;
}
