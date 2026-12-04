import localFont from "next/font/local";

const editorial = localFont({
  src: "../../public/fonts/bodoni-moda-name.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  fallback: ["Baskerville", "Georgia"],
});

/** A classic display serif, scoped to the name alone.
 * The surrounding heading supplies the accessible name. */
export function NameLettering() {
  return (
    <span className={`name-lettering ${editorial.className}`} aria-hidden="true">
      <span className="name-given">Aditi</span>{" "}<span className="name-family">Jha<span className="name-period">.</span></span>
    </span>
  );
}
