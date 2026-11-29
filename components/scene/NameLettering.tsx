/** A light, rounded display wordmark inspired by the supplied space lettering.
 * The semantic name remains text in the surrounding heading. */
export function NameLettering() {
  return (
    <svg className="name-lettering" viewBox="0 0 492 80" fill="none" aria-hidden="true" focusable="false">
      <g stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 65 30 9Q32 4 34 9L56 65M23 45H43" />
        <path d="M79 9H97C116 9 125 20 125 37S116 65 97 65H79V29" />
        <path d="M149 9V65" />
        <path d="M169 9H211M190 25V65" />
        <path d="M235 9V65" />
        <path d="M325 9V44C325 58 318 65 305 65H298C287 65 280 58 280 48" />
        <path d="M350 9V65M389 9V65M350 37H377" />
        <path d="M410 65 432 9Q434 4 436 9L458 65M425 45H445" />
      </g>
      <circle cx="482" cy="65" r="3.5" fill="currentColor" />
    </svg>
  );
}
