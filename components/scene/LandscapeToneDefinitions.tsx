/** Shared, non-destructive colour curves. Keep these definitions outside the
 * cloned scene-content so the homepage and the world camera resolve the same
 * filter IDs. No geometry, texture, alpha or animation is changed. */
export function LandscapeToneDefinitions() {
  return <svg className="landscape-tone-definitions" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <filter id="landscape-mountain-tone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          {/* Lift coloured shadows/midtones without a pale black-level offset. */}
          <feFuncR type="gamma" amplitude="1" exponent="0.84" offset="0"/>
          <feFuncG type="gamma" amplitude="1" exponent="0.77" offset="0"/>
          <feFuncB type="gamma" amplitude="1" exponent="0.70" offset="0"/>
        </feComponentTransfer>
        <feColorMatrix type="saturate" values="1.12"/>
      </filter>
      <filter id="landscape-cloud-tone" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer><feFuncR type="gamma" exponent="0.72"/><feFuncG type="gamma" exponent="0.76"/><feFuncB type="gamma" exponent="0.80"/></feComponentTransfer>
        <feColorMatrix type="saturate" values="1.06"/>
      </filter>
      <filter id="aurora-soften" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      <linearGradient id="aurora-curtain" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#417f98" stopOpacity="0"/>
        <stop offset="0.40" stopColor="#55a99c" stopOpacity="0.04"/>
        <stop offset="0.70" stopColor="#67c6ad" stopOpacity="0.22"/>
        <stop offset="0.88" stopColor="#91cdb9" stopOpacity="0.32"/>
        <stop offset="1" stopColor="#63b9ad" stopOpacity="0"/>
      </linearGradient>
      <linearGradient id="aurora-taper"><stop stopColor="white" stopOpacity="0"/><stop offset=".18" stopColor="white"/><stop offset=".78" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
      <mask id="aurora-horizon"><rect width="1440" height="900" fill="url(#aurora-taper)"/></mask>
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
