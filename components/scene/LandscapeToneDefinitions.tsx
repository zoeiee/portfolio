/** Shared, non-destructive colour curves. Keep these definitions outside the
 * cloned scene-content so the homepage and the world camera resolve the same
 * filter IDs. No geometry, texture, alpha or animation is changed. */
export function LandscapeToneDefinitions() {
  return <svg className="landscape-tone-definitions" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <filter id="landscape-mountain-tone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          {/* Lift coloured shadows/midtones without a pale black-level offset. */}
          <feFuncR type="gamma" amplitude="1" exponent="0.72" offset="0"/>
          <feFuncG type="gamma" amplitude="1" exponent="0.76" offset="0"/>
          <feFuncB type="gamma" amplitude="1" exponent="0.80" offset="0"/>
        </feComponentTransfer>
        <feColorMatrix type="saturate" values="1.06"/>
      </filter>
      <filter id="landscape-sky-tone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          {/* A fresh blue response, with white starlight still anchored at 1. */}
          <feFuncR type="gamma" amplitude="0.992" exponent="0.72" offset="0.008"/>
          <feFuncG type="gamma" amplitude="0.988" exponent="0.66" offset="0.012"/>
          <feFuncB type="gamma" amplitude="0.982" exponent="0.60" offset="0.018"/>
        </feComponentTransfer>
      </filter>
    </defs>
  </svg>;
}
