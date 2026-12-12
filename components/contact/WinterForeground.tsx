import { CONTACT_SCENE } from "@/lib/contact/model";

/** Passing pine cutouts use the uploaded painting itself. These lightweight
 * masks never manufacture a replacement landscape or a new cabin. */
export function WinterForeground({near=false}:{near?:boolean}){
  const id=near?"near":"far";
  return <svg className={near?"contact-forest contact-forest-near":"contact-forest contact-forest-far"} viewBox="0 0 1440 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <clipPath id={`contact-pine-left-${id}`}><path d="M35 8C32 17 30 22 25 26Q18 30 24 34L28 33C23 40 17 43 12 46Q7 51 15 53L20 51Q15 60 7 64C3 67 5 72 13 71L20 68C14 79 7 81 5 87Q4 93 16 89L22 86C16 99 8 102 7 108Q9 113 22 109L27 105C22 118 13 124 10 130Q10 136 26 130L31 126C25 139 16 146 13 152Q13 158 30 151L34 148C30 164 21 170 18 178Q20 184 35 176L41 170L41 215L52 215L50 174Q61 183 73 181Q79 178 71 172L61 159Q78 168 82 161Q81 155 73 150L63 139Q79 146 81 139Q81 133 71 128L61 115Q75 123 78 117Q78 111 69 106L60 96Q72 102 74 96Q72 90 64 86L56 76Q69 80 68 74L55 59Q64 63 64 58L51 45Q59 47 56 41L46 30Q52 32 49 27C43 23 39 16 35 8Z"/></clipPath>
      <clipPath id={`contact-pine-right-${id}`}><path d="M510 13C507 25 503 31 497 37Q490 42 495 45L502 43Q495 54 488 59Q484 66 495 63L501 60C492 72 485 77 480 82Q480 88 492 85L499 81C491 93 482 98 479 104Q479 111 493 105L501 102C491 116 482 121 479 127Q480 135 494 129L503 124C494 139 483 144 480 152Q481 159 498 151L505 147C496 164 485 172 482 178Q484 184 503 176L508 172L508 222L518 222L517 177Q532 184 537 179Q540 174 531 167L522 153Q535 160 538 155Q539 149 529 142L519 129Q533 137 536 131Q537 125 526 118L519 107Q532 113 534 107Q533 101 524 96L518 84Q529 91 531 85Q531 79 521 73L516 63Q526 68 527 63L516 46Q523 49 521 44C516 35 513 25 510 13Z"/></clipPath>
      <g id={`contact-painted-left-${id}`} clipPath={`url(#contact-pine-left-${id})`}><image href={CONTACT_SCENE.image} width="540" height="268"/></g>
      <g id={`contact-painted-right-${id}`} clipPath={`url(#contact-pine-right-${id})`}><image href={CONTACT_SCENE.image} width="540" height="268"/></g>
    </defs>
    {near?<g><use href={`#contact-painted-left-${id}`} transform="translate(0 -40) scale(4.4)"/><g transform="translate(600 -65) scale(4.6)"><use href={`#contact-painted-right-${id}`} x="-470"/></g><use href={`#contact-painted-left-${id}`} transform="translate(1190 90) scale(3.8)"/></g>:<g><use href={`#contact-painted-left-${id}`} transform="translate(-35 240) scale(3.1)"/><g transform="translate(510 325) scale(2.8)"><use href={`#contact-painted-right-${id}`} x="-470"/></g><use href={`#contact-painted-left-${id}`} transform="translate(1160 200) scale(3.3)"/></g>}
  </svg>;
}
