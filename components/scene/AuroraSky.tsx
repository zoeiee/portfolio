/** A static, softly feathered curtain, animated as one cached compositor layer. */
export function AuroraSky() {
  return <div className="aurora-sky" aria-hidden="true"><div className="aurora-ribbon">
    <svg viewBox="0 0 1440 900" preserveAspectRatio="none" focusable="false">
      <g mask="url(#aurora-horizon)" fill="url(#aurora-curtain)" filter="url(#aurora-soften)">
        <path d="M-80 2C130-35 260 80 435 26S730-20 900 12S1190 25 1510-20L1510 133C1250 108 1120 210 927 144S650 194 445 120S150 135-80 158Z"/>
        <path opacity=".64" d="M-90 25C160 8 310 118 478 64S770-10 960 55S1230 36 1520 40L1520 178C1280 150 1120 241 944 191S660 226 470 166S150 161-90 211Z"/>
        <path opacity=".4" d="M-60 26C180 43 314 149 499 96S801 27 1006 78S1234 77 1515 51L1515 231C1290 196 1182 275 1008 229S710 274 507 208S196 237-60 253Z"/>
      </g>
    </svg>
  </div></div>;
}
