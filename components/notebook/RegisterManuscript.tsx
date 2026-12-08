import { memo, type ReactNode } from "react";

type Ink = "blue" | "red" | "green";
function Note({ x, y, size = 24, ink, children, tilt, squeezed = false }: {
  x: number; y: number; size?: number; ink?: Ink; children: ReactNode; tilt?: number; squeezed?: boolean;
}) {
  return <text x={x} y={y} fontSize={size} className={ink ? `pen-${ink}` : undefined}
    transform={tilt ? `rotate(${tilt} ${x} ${y})` : undefined}
    style={squeezed ? { letterSpacing: "-.8px" } : undefined}>{children}</text>;
}
const Sub = ({ children }: { children: ReactNode }) => <tspan dy="5" fontSize=".67em">{children}<tspan dy="-5"> </tspan></tspan>;
const Sup = ({ children }: { children: ReactNode }) => <tspan dy="-9" fontSize=".69em">{children}<tspan dy="9"> </tspan></tspan>;

function Pen({ d, ink, width = 1.25 }: { d: string; ink?: Ink; width?: number }) {
  return <path d={d} className={ink ? `pen-${ink}` : undefined} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round"/>;
}

function LineFit() {
  return <>
    <Note x={37} y={45} size={21} ink="blue">least squares / working</Note>
    <Note x={556} y={55} size={16}>keep x fixed.</Note>
    <Note x={35} y={90}>Suppose y = a + bx.  Given (x<Sub>i</Sub>, y<Sub>i</Sub>)</Note>
    <Note x={44} y={122} size={22}>there is <tspan dy="1.2" fontSize="21">no line</tspan><tspan dy="-1.2"> through all the points, so</tspan></Note>
    <Note x={71} y={165} size={28}>e<Sub>i</Sub> = y<Sub>i</Sub> − a − bx<Sub>i</Sub></Note>
    <Note x={131} y={205} size={27}>S(a,b) = ∑ e<Sub>i</Sub><Sup>2</Sup></Note>
    <Pen d="M146 215Q273 213 402 216"/>
    <Note x={465} y={148} size={19} ink="red" tilt={-4}>signed sum cancels!</Note>
    <Note x={490} y={180} size={20}>∑ e<Sub>i</Sub></Note>
    <Pen d="M479 175l82 12m-76 2 69-18" ink="red"/>
    <Pen d="M476 154q-12 55-60 51m8-5-8 5 8 3" ink="red"/>
    <Note x={32} y={257} size={23}>∂S / ∂a = −2∑(y<Sub>i</Sub>−a−bx<Sub>i</Sub>) = 0</Note>
    <Note x={58} y={291} size={25}>⇒ na + b∑x<Sub>i</Sub> = ∑y<Sub>i</Sub></Note>
    <Note x={82} y={327} size={26}>a = ȳ − bx̄</Note>
    <Pen d="M70 307Q126 299 238 306L244 334Q177 340 74 335Z" ink="blue"/>
    <Note x={280} y={332} size={17} ink="blue">substitute back, then <tspan dy="1.5">differentiate in b</tspan></Note>
    <Pen d="M306 345q12 23-17 35m4-7-4 7 9-1" ink="blue"/>
    <Note x={36} y={385} size={24}>∑ x<Sub>i</Sub>(y<Sub>i</Sub> − ȳ) = b ∑ x<Sub>i</Sub>(x<Sub>i</Sub> − x̄)</Note>
    <Note x={45} y={424} size={25}>∑(x<Sub>i</Sub>−x̄)(y<Sub>i</Sub>−ȳ) = b ∑(x<Sub>i</Sub>−x̄)<Sup>2</Sup></Note>
    <Note x={39} y={458} size={17} ink="red">because ∑(x<Sub>i</Sub>−x̄)=0  — the extra term vanishes</Note>
    <Note x={75} y={516} size={28}>b =</Note>
    <Note x={155} y={492} size={25}>∑(x<Sub>i</Sub>−x̄)(y<Sub>i</Sub>−ȳ)</Note>
    <Pen d="M150 500q102 1 237-1"/>
    <Note x={207} y={536} size={25}>∑(x<Sub>i</Sub>−x̄)<Sup>2</Sup></Note>
    <Pen d="M411 502q78 9 87-31m-7 6 7-6 1 9" ink="red"/>
    <Note x={491} y={455} size={18} ink="red" squeezed>unless all x are equal</Note>

    {/* One rough residual plot interrupts the lower calculation. */}
    <g transform="translate(418 546)">
      <Pen d="M14 23L12 169L222 167m-8-4 8 4-7 4 M12 169l5-8m-5 8-3-7"/>
      <Pen d="M23 148Q89 115 208 49" ink="blue" width={1.6}/>
      <Pen d="M37 134v7M62 140v-12M83 99v18M123 111v-15M153 69v10M183 77v-15" ink="red"/>
      <Pen d="M37 134h.2 M62 140h.2 M83 99h.2 M123 111h.2 M153 69h.2 M183 77h.2" width={4}/>
      <Note x={21} y={18} size={18}>y</Note><Note x={227} y={180} size={18}>x</Note>
      <Note x={77} y={199} size={17} ink="red">residuals (schematic)</Note>
      <Pen d="M130 185q17-25 26-101m-4 6 4-6 3 8" ink="red"/>
    </g>
    <Note x={36} y={613} size={21}>Try the small case first:</Note>
    <Note x={55} y={650} size={24}>x :  0    1    2</Note>
    <Note x={60} y={681} size={24}>y :  1    2    2</Note>
    <Pen d="M57 655q80 3 198 0" ink="blue" width={.8}/>
    <Note x={44} y={722} size={23}>x̄ = 1,    ȳ = 5/3</Note>
    <Note x={66} y={756} size={23}>b = 1/2    a = 7/6</Note>
    <Note x={278} y={710} size={16} ink="red" tilt={-3}>7/3</Note>
    <Pen d="M277 707l52 8m-50 2 48-15" ink="red"/>
    <Note x={284} y={742} size={16} ink="red">divide by n first!</Note>
    <Note x={30} y={822} size={22}>e = (−1/6, 1/3, −1/6)</Note>
    <Note x={40} y={856} size={24}>∑e<Sub>i</Sub> = 0    and   ∑ x<Sub>i</Sub>e<Sub>i</Sub> = 0</Note>
    <Pen d="M31 866q99-2 277 1"/>
    <Note x={382} y={841} size={19} ink="blue" tilt={-4}>So the residual is orthogonal</Note>
    <Note x={398} y={871} size={20} ink="blue">to both columns of X.</Note>
    <Pen d="M361 860q-21 9-42-3m6-4-6 4 7 3" ink="blue"/>
  </>;
}

function Projection() {
  return <>
    <Note x={36} y={47} size={18} ink="blue">continuing → matrix form</Note>
    <Note x={46} y={87} size={25}>X = [1  x],   θ = (a,b)</Note>
    <Note x={40} y={123} size={24}>y = Xθ + e</Note>
    <Note x={53} y={157} size={25}>Xᵀe = 0 ⇒ XᵀXθ = Xᵀy</Note>
    <Note x={33} y={197} size={22}>projection onto the column space:</Note>
    <Note x={76} y={234} size={28}>ŷ = Xθ      e = y − ŷ</Note>
    <g transform="translate(367 231)">
      <Pen d="M-20 127L197 143L240 92L22 85Z" width={.9}/>
      <Pen d="M28 126L175 20m-4 10 4-10-10 2 M28 126L175 115m-10-4 10 4-9 5"/>
      <Pen d="M175 21L175 115 M166 115v-9h9" ink="blue"/>
      <Note x={175} y={12} size={22}>y</Note><Note x={186} y={75} ink="red" size={21}>e</Note>
      <Note x={176} y={139} size={22}>ŷ</Note><Note x={15} y={167} size={17}>col(X)</Note>
      <Pen d="M109 43q-10 27-47 39m8-5-8 5 8 2" ink="red"/>
    </g>
    <Note x={30} y={284} size={20}>same equations, <tspan dy="1" letterSpacing="-.6">a different</tspan><tspan dy="-1"> picture.</tspan></Note>
    <Note x={40} y={327} size={24}>S = ||y − Xθ||²</Note>
    <Note x={41} y={364} size={23}>∇S = −2Xᵀ(y − Xθ)</Note>
    <Note x={43} y={398} size={24}>H = 2XᵀX</Note>
    <Note x={74} y={436} size={21} ink="blue">positive definite if <tspan fontSize="18" dy="1">columns independent</tspan></Note>
    <Pen d="M54 411Q30 418 33 446m0 0 17 2" ink="blue"/>
    <Note x={41} y={505} size={23}>Can solve without forming an inverse.</Note>
    <Note x={52} y={544} size={24}>X = QR  ⇒  Rθ = Qᵀy</Note>
    <Pen d="M41 553Q175 559 423 550"/>
    <Note x={433} y={522} size={16} ink="red" tilt={-5}>better for nearly</Note>
    <Note x={449} y={547} size={17} ink="red">dependent columns</Note>

    <Note x={39} y={604} size={25}>What if the residuals curve?</Note>
    <Note x={52} y={639} size={23}>try [1, x, x²] as the columns.</Note>
    <Note x={49} y={673} size={22}>Still linear in the coefficients.</Note>
    <Pen d="M381 640q34-7 36-42m-3 7 3-7 4 8" ink="blue"/>
    <Note x={438} y={595} size={20} ink="blue" tilt={-3}>not “linear in x”</Note>
    <Pen d="M437 602q78 3 168-2" ink="blue"/>
    <g transform="translate(58 700)">
      <Pen d="M0 74H236M13 6v123" width={.95}/>
      <Pen d="M26 40Q122 138 219 39" ink="blue"/>
      <Pen d="M30 42h.1M56 66h.1M91 86h.1M137 92h.1M177 70h.1M213 38h.1" width={3}/>
      <Note x={38} y={149} size={17} ink="red">pattern left over → change the basis</Note>
    </g>
    <Note x={354} y={725} size={20}>centering x first:</Note>
    <Note x={381} y={764} size={26}>z = x − x̄</Note>
    <Note x={367} y={799} size={21}>∑z = 0  ⇒  cross term gone.</Note>
    <Pen d="M372 739Q422 730 533 738L537 774Q457 783 369 775Z" ink="blue"/>
    <Note x={390} y={881} size={19} ink="green" tilt={-2}>check residuals again.</Note>
    <Pen d="M381 865q-28-21-61-100m-4 8 4-8 4 7" ink="green"/>
    <Note x={50} y={902} size={17}>next: conditioning / scale the columns before solving</Note>
  </>;
}

function MobileFit() {
  return <>
    <Note x={22} y={38} size={17} ink="blue">least squares / working</Note>
    <Note x={24} y={81} size={22}>y = a + bx, given (x<Sub>i</Sub>,y<Sub>i</Sub>)</Note>
    <Note x={22} y={114} size={19}>No line passes through every point.</Note>
    <Note x={33} y={158} size={24}>e<Sub>i</Sub> = y<Sub>i</Sub> − a − bx<Sub>i</Sub></Note>
    <Note x={55} y={197} size={24}>S = ∑e<Sub>i</Sub><Sup>2</Sup></Note>
    <Note x={215} y={200} size={16} ink="red">∑e<Sub>i</Sub> cancels!</Note>
    <Pen d="M216 181l108 22m-93 0 81-22" ink="red"/>
    <Note x={23} y={254} size={22}>∂S/∂a = −2∑(y<Sub>i</Sub>−a−bx<Sub>i</Sub>) = 0</Note>
    <Note x={28} y={296} size={22}>na + b∑x<Sub>i</Sub> = ∑y<Sub>i</Sub></Note>
    <Note x={47} y={339} size={25}>a = ȳ − bx̄</Note>
    <Pen d="M34 315Q119 309 229 314L232 347L34 350Z" ink="blue"/>
    <Note x={235} y={341} size={15} ink="blue">substitute back</Note>
    <Pen d="M264 353q-2 22-30 30m7-7-7 7h10" ink="blue"/>
    <Note x={22} y={400} size={21}>∑ x<Sub>i</Sub>(y<Sub>i</Sub>−ȳ) = b∑ x<Sub>i</Sub>(x<Sub>i</Sub>−x̄)</Note>
    <Note x={26} y={445} size={19}>∑(x<Sub>i</Sub>−x̄)(y<Sub>i</Sub>−ȳ) = b∑(x<Sub>i</Sub>−x̄)<Sup>2</Sup></Note>
    <Note x={21} y={478} size={15} ink="red">∑(x<Sub>i</Sub>−x̄) = 0, so the extra term goes.</Note>
    <Note x={28} y={543} size={25}>b =</Note>
    <Note x={92} y={520} size={21}>∑(x<Sub>i</Sub>−x̄)(y<Sub>i</Sub>−ȳ)</Note>
    <Pen d="M89 527L340 526"/>
    <Note x={139} y={564} size={22}>∑(x<Sub>i</Sub>−x̄)<Sup>2</Sup></Note>
    <Note x={195} y={602} size={15} ink="red">unless all x are equal</Note>
    <Pen d="M182 570q3 24 21 19" ink="red"/>
    <Note x={21} y={658} size={21}>Try a small case:</Note>
    <Note x={26} y={697} size={22}>x :  0   1   2</Note>
    <Note x={26} y={730} size={22}>y :  1   2   2</Note>
    <Note x={23} y={779} size={20}>x̄ = 1,   ȳ = 5/3</Note>
    <Note x={21} y={812} size={21}>b = 1/2,  a = 7/6</Note>
    <g transform="translate(222 712) scale(.68)">
      <Pen d="M0 127H230M15 14v151M22 133L214 28" ink="blue"/>
      <Pen d="M42 113v9M73 125v-20M112 71v13M156 79V60M195 41v-4" ink="red"/>
      <Pen d="M42 113h.1M73 125h.1M112 71h.1M156 79h.1M195 41h.1" width={4}/>
      <Note x={21} y={191} size={20}>schematic residuals</Note>
    </g>
    <Note x={23} y={904} size={22}>e = (−1/6, 1/3, −1/6)</Note>
    <Note x={29} y={949} size={22}>∑e<Sub>i</Sub> = 0,   ∑x<Sub>i</Sub>e<Sub>i</Sub> = 0</Note>
    <Pen d="M24 957q143 4 324-2"/>
    <Note x={41} y={1002} size={19} ink="blue">residual orthogonal to both</Note>
    <Note x={57} y={1034} size={20} ink="blue">columns of X →</Note>
    <Note x={23} y={1101} size={16}>continue with the matrix form</Note>
  </>;
}

function MobileProjection() {
  return <>
    <Note x={26} y={40} size={17} ink="blue">continuing → matrix form</Note>
    <Note x={24} y={88} size={24}>X = [1 x],   θ = (a,b)</Note>
    <Note x={24} y={130} size={24}>y = Xθ + e</Note>
    <Note x={27} y={173} size={23}>Xᵀe = 0 ⇒ XᵀXθ = Xᵀy</Note>
    <Note x={23} y={218} size={20}>project onto the column space</Note>
    <Note x={44} y={260} size={24}>ŷ = Xθ,    e = y−ŷ</Note>
    <g transform="translate(49 282)">
      <Pen d="M-4 108l249 28 65-43L62 72Z M43 113L218 2m-10 0 10 0-4 10 M43 113L216 105"/>
      <Pen d="M218 4L216 105m-10 0v-10h10" ink="blue"/>
      <Note x={221} y={1} size={21}>y</Note><Note x={228} y={59} size={20} ink="red">e</Note>
      <Note x={221} y={128} size={21}>ŷ</Note><Note x={13} y={151} size={17}>col(X)</Note>
    </g>
    <Note x={24} y={483} size={23}>S = ||y−Xθ||²</Note>
    <Note x={28} y={524} size={22}>∇S = −2Xᵀ(y−Xθ)</Note>
    <Note x={29} y={565} size={23}>H = 2XᵀX</Note>
    <Note x={24} y={607} size={17} ink="blue">positive definite if <tspan fontSize="18" dy="1">columns independent</tspan></Note>
    <Note x={24} y={666} size={21}>Solve without forming an inverse:</Note>
    <Note x={30} y={708} size={24}>X = QR ⇒ Rθ = Qᵀy</Note>
    <Pen d="M24 717q125 6 350 0"/>
    <Note x={146} y={753} size={16} ink="red">especially if columns nearly depend</Note>
    <Note x={24} y={813} size={22}>Residuals curve? Try [1,x,x²].</Note>
    <Note x={34} y={851} size={19}>Still linear in the coefficients.</Note>
    <Note x={43} y={888} size={17} ink="blue">not “linear in x”</Note>
    <Note x={28} y={953} size={20}>center first:  z = x−x̄</Note>
    <Note x={29} y={991} size={21}>∑z = 0, cross term disappears.</Note>
    <Pen d="M27 933q141-4 351 1L379 997Q196 1006 24 1001Z" ink="blue"/>
    <Note x={30} y={1053} size={19} ink="green">then check the residuals again</Note>
    <Note x={29} y={1104} size={16}>next: conditioning / scale the columns</Note>
  </>;
}

export const RegisterManuscript = memo(function RegisterManuscript({ page }: { page: number }) {
  return <>
    <svg className="manuscript manuscript-wide" viewBox="0 0 720 940" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
      {page === 0 ? <LineFit/> : <Projection/>}
    </svg>
    <svg className="manuscript manuscript-narrow" viewBox="0 0 430 1140" aria-hidden="true">
      {page === 0 ? <MobileFit/> : <MobileProjection/>}
    </svg>
  </>;
});

/** One continuous marker layer stays attached to the camera during focus and panning. */
export function BoardWorking() {
  return <>
    <svg className="board-working manuscript marker-manuscript manuscript-wide" viewBox="0 0 1450 950" aria-hidden="true">
      <g><LineFit/></g><g transform="translate(730 0)"><Projection/></g>
    </svg>
    <svg className="board-working manuscript marker-manuscript manuscript-narrow" viewBox="0 0 870 1140" aria-hidden="true">
      <g><MobileFit/></g><g transform="translate(440 0)"><MobileProjection/></g>
    </svg>
  </>;
}
