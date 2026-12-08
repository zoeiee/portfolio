import { memo } from "react";

type Ink = "blue" | "red" | "green";
type Line = [x: number, y: number, text: string, ink?: Ink, size?: number, tilt?: number];
type Drawing = [path: string, ink?: Ink, weight?: number];
type Note = { id: string; title: string; lines: Line[]; drawings: Drawing[] };

export const workingNotes: Note[] = [
  {
    id: "geometry", title: "Circle construction",
    lines: [
      [15, 23, "a chord, not a diameter", "blue", 18, -3],
      [201, 45, "OA = OB = r"], [193, 65, "AM = MB"], [198, 87, "OM ⟂ AB"],
      [188, 115, "AM² + OM² = r²", undefined, 20, -2],
      [182, 151, "AB = 2√(r² − d²)", undefined, 21, 1],
      [184, 175, "only if 0 ≤ d ≤ r", "red", 15, -4],
      [11, 187, "If d = 0 the chord is longest.", "blue", 17, -2],
      [49, 82, "A"], [158, 82, "B"], [107, 91, "M"], [102, 129, "O"], [112, 109, "d", "blue", 13],
    ],
    drawings: [
      ["M102 44C64 42 37 66 36 104C34 139 63 163 99 164C135 165 166 140 166 103C165 67 138 43 102 44Z", undefined, 1.7],
      ["M43 84L160 84 M43 84L101 115L160 84 M101 84L101 115 M101 94h10V84 M68 79l2 10 M129 79l2 10"],
      ["M186 130Q242 126 311 132L313 161Q247 162 181 160Z", "blue"],
      ["M178 154q-8 1-22-11m0 0 9 1m-9-1 5 8", "red"],
    ],
  },
  {
    id: "tangent", title: "Tangent to a parabola",
    lines: [
      [12, 26, "local slope near x = 1", undefined, 22, -2],
      [12, 50, "f(x) = x²"], [13, 73, "(f(1+h) − f(1))/h"],
      [21, 98, "= (2h + h²)/h"], [26, 121, "= 2 + h   →   2", "blue", 21],
      [15, 147, "y − 1 = 2(x − 1)"], [25, 172, "y = 2x − 1", undefined, 22, -2],
      [185, 186, "secant → tangent", "red", 17, 2],
      [253, 103, "(1,1)", "blue", 14], [312, 133, "x", undefined, 13], [225, 42, "y", undefined, 13],
    ],
    drawings: [
      ["M177 129L316 129m-6-4 6 4-6 4M224 171V46m-4 7 4-7 4 7"],
      ["M170 55Q224 202 285 49", undefined, 1.9],
      ["M219 142l67-73", "blue", 1.6],
      ["M251 107l.2-.1", "blue", 5],
      ["M22 156Q64 150 118 156L122 178Q70 183 20 179Z"],
      ["M215 165q29-8 34-38m-5 5 5-5 3 7", "red"],
    ],
  },
  {
    id: "fit", title: "Least squares",
    lines: [
      [16, 25, "a line through noisy points", "blue", 20, -2],
      [16, 51, "ŷᵢ = a + bxᵢ"], [12, 74, "eᵢ = yᵢ − ŷᵢ"], [18, 99, "minimize Σeᵢ²"],
      [14, 124, "Σ eᵢ = 0 ⇒ a = ȳ − bx̄"], [19, 148, "Σ xᵢeᵢ = 0"],
      [14, 172, "b = Σ (xᵢ−x̄)(yᵢ−ȳ) / Σ (xᵢ−x̄)²", undefined, 19, -1.5],
      [158, 201, "unless all xᵢ coincide", "red", 16, -3],
      [205, 41, "residuals", "blue", 15, 3], [309, 137, "x"], [204, 56, "y"],
    ],
    drawings: [
      ["M202 58v83l108-1 M211 134l94-61"],
      ["M220 117v11 M240 123v-9 M259 94v7 M281 94v-8 M295 73v5", "blue"],
      ["M220 117h.1m19.9 6h.1m18.9-29h.1m21.9 0h.1m13.9-21h.1", undefined, 4],
      ["M16 179q115 1 228-8 M228 185l15-10", "red"],
    ],
  },
  {
    id: "orbit", title: "Circular orbit",
    lines: [
      [14, 23, "circular orbit  /  point mass", undefined, 22, -2],
      [14, 48, "F = GMm / r²"], [17, 72, "a = v² / r"],
      [16, 99, "GM / r² = v² / r"], [30, 124, "v = √(GM/r)", "blue", 22],
      [14, 151, "T = 2πr/v"], [24, 175, "T² = 4π²r³ / GM", undefined, 21, -2],
      [166, 196, "mass m cancels out", "red", 16, -4], [228, 115, "M"], [268, 108, "r"],
      [289, 67, "v", "blue"], [269, 134, "toward M", "red", 14],
    ],
    drawings: [
      ["M232 60C187 58 175 137 222 153C272 174 319 116 285 76Q267 58 232 60Z M242 105l48-4 M242 105h.2", undefined, 1.6],
      ["M290 101l-6-39m-3 8 3-8 6 6", "blue", 1.9],
      ["M285 109l-34 2m0 0 7-5m-7 5 7 4", "red", 1.7],
      ["M20 183q54 1 141-5"],
    ],
  },
  {
    id: "integrate", title: "Trapezoid estimate",
    lines: [
      [12, 26, "area by strips", undefined, 22, -2], [13, 53, "∫₀² x² dx = 8/3"],
      [15, 80, "h = 1 : f₀ = 0, f₁ = 1, f₂ = 4"], [14, 107, "T₂ = ½(0 + 2·1 + 4)"],
      [27, 134, "= 3", "blue", 22], [14, 172, "overshoot = 3 − 8/3 = 1/3", "red", 18, -2],
      [201, 162, "0"], [249, 163, "1"], [298, 163, "2"],
      [216, 194, "convex ⇒ above", "blue", 16, 3],
    ],
    drawings: [
      ["M201 46L201 147H314 M201 147Q249 146 299 48 M201 147L250 122L299 48L299 147 M250 122v25", undefined, 1.7],
      ["M238 144l10-11m8 9 23-41m-13 42 32-53m-21 52 20-35m-9 36 10-18", "blue", .7],
      ["M12 178q110 4 180-8", "red"], ["M30 114q-35 20 1 28q35-2 36-14q-4-15-35-14", "blue"],
    ],
  },
  {
    id: "probability", title: "Conditional probability",
    lines: [
      [16, 24, "condition on B", undefined, 24, -2],
      [15, 51, "P(A | B) = P(A∩B) / P(B)"], [13, 75, "P(B) > 0", "red"],
      [13, 102, "20 draws: 12 in A, 8 in B"], [16, 125, "5 fall in both"],
      [15, 150, "P(A | B) = (5/20)/(8/20)"],
      [25, 180, "= 5/8   ≠   5/12", "blue", 21, -2],
      [185, 187, "reverse condition!", "red", 16, -2],
      [222, 96, "7"], [255, 97, "5", "blue"], [290, 98, "3"], [208, 57, "A"], [296, 58, "B"],
    ],
    drawings: [
      ["M253 72C211 53 190 106 226 122C262 139 291 87 253 72Z M284 70C244 71 240 117 278 128C322 130 327 70 284 70Z"],
      ["M250 88l19 13m-20-7 15 11m-12-24 20 12", "blue", .8],
      ["M194 180q-57-26-78-7m8-1-8 1 4-7", "red"],
    ],
  },
  {
    id: "iterate", title: "Newton iteration",
    lines: [
      [16, 24, "sqrt(2) without a root key", undefined, 21, -2],
      [15, 50, "g(x) = x² − 2,  g′(x) = 2x"], [13, 74, "xₙ₊₁ = xₙ − g(xₙ)/g′(xₙ)"],
      [19, 101, "= ½(xₙ + 2/xₙ)", "blue", 21], [15, 132, "x₀ = 1     →  x₁ = 3/2"],
      [15, 155, "x₂ = 17/12     x₃ = 577/408"], [13, 184, "check |xₙ² − 2| before stopping", "red", 17, -2],
      [263, 157, "√2", "blue", 15], [217, 159, "1", undefined, 15], [292, 154, "1.5", undefined, 14],
      [196, 87, "g(x)", undefined, 15, -4],
    ],
    drawings: [
      ["M204 144L315 144 M218 163V80 M218 166Q271 150 305 103 M219 165L301 144 M301 144V111 M301 111L268 144", undefined, 1.55],
      ["M22 106q41 3 128-4", "blue"],
    ],
  },
  {
    id: "vectors", title: "Vector projection",
    lines: [
      [14, 24, "separate along / across", undefined, 22, -1],
      [13, 51, "u = (3, 4),  v = (2, 0)"], [12, 78, "t = (u·v)/(v·v) = 6/4"],
      [14, 104, "projᵥ u = tv = (3, 0)", "blue", 20], [13, 130, "u − projᵥ u = (0, 4)"],
      [14, 159, "check: (0,4)·(2,0) = 0", "green", 17, 1],
      [15, 189, "numerator alone", "red", 17, -2], [245, 90, "u"], [278, 153, "(3,0)", "blue", 14],
      [289, 53, "(3,4)", undefined, 14], [250, 154, "v", "green", 17],
    ],
    drawings: [
      ["M205 57V136L313 137 M205 136L286 62m-10 1 10-1-2 10", undefined, 1.8],
      ["M286 64L286 136 M206 136h80m-8-4 8 4-8 4 M276 136v-10h10", "blue"],
      ["M208 140h50m-6-4 6 4-6 4", "green"], ["M12 184l113-7 M136 181q45-17 37-55m-4 7 4-7 5 7", "red"],
    ],
  },
  {
    id: "ellipse", title: "Ellipse and its foci",
    lines: [[14,25,"elliptic cross-section",undefined,22,-2],[12,53,"x²/25 + y²/9 = 1"],[14,80,"a = 5, b = 3"],[12,106,"c² = a² − b² = 16"],[14,130,"F₁ = (−4,0)   F₂ = (4,0)","blue"],[14,160,"PF₁ + PF₂ = 2a = 10"],[196,187,"same for every P","green",17,-3],[261,62,"P"],[216,112,"F₁","blue"],[290,112,"F₂","blue"]],
    drawings: [["M185 98C190 52 317 55 318 97C319 139 183 140 185 98Z M177 98H321 M251 51v93 M211 98l49-34l32 34"],["M211 98h.1M292 98h.1","blue",4],["M170 155q42 5 62-35m-6 4 6-4 1 7","green"]],
  },
  {
    id: "differentiate", title: "Logistic derivative",
    lines: [[15,26,"rate is fastest at the midpoint",undefined,20,-3],[15,53,"s(x) = 1/(1+e⁻ˣ)"],[13,77,"s′ = e⁻ˣ/(1+e⁻ˣ)²"],[16,102,"= s(1−s)","blue",22],[13,133,"s(1−s) = ¼ − (s−½)²"],[13,161,"max slope ¼ at x = 0","red",20,-1],[225,164,"s(0) = ½","blue",16],[198,72,"1"],[253,140,"0"]],
    drawings: [["M204 132H317 M257 147V46 M211 123C257 123 255 72 310 70 M203 69H315"],["M231 120l55-48 M257 97h.1","blue",1.55],["M14 169q96-3 173-2","red"]],
  },
  {
    id: "matrix", title: "Solve a linear system",
    lines: [[14,27,"eliminate the second variable",undefined,20,-2],[15,55,"2x + y = 7"],[18,80,"x − y = 2"],[12,108,"add → 3x = 9","blue"],[22,137,"x = 3   →   y = 1",undefined,22],[14,168,"check 6+1=7 and 3−1=2","green",17,-1],[221,179,"(3,1)","blue"],[292,99,"y=x−2",undefined,15],[195,62,"y=7−2x",undefined,15]],
    drawings: [["M200 160H315 M218 171V61 M226 70l57 91 M230 158l78-64"],["M266 128h.1","blue",5],["M17 117l151 2l-4 27l-150-3Z","blue"],["M240 163l23-29m-6 2 6-2-1 8","blue"]],
  },
  {
    id: "variance", title: "Variance by expansion",
    lines: [[12,26,"spread about the mean",undefined,22,-2],[15,53,"μ = E[X]"],[12,78,"Var(X) = E[(X−μ)²]"],[14,103,"= E[X²] − 2μE[X] + μ²"],[14,128,"= E[X²] − μ²","blue",21],[17,158,"for {1,2,3}:  E[X²] = 14/3"],[14,182,"14/3 − 4 = 2/3","green",22,-2],[230,109,"1"],[264,108,"2"],[298,109,"3"],[249,59,"μ = 2","blue",16]],
    drawings: [["M214 115L319 115 M236 110v10 M270 110v10 M303 110v10 M236 120q31 26 34 0 M270 120q33 26 33 0"],["M270 65v35m-4-7 4 7 4-7","blue"],["M9 161q24-10 101-3q36 16 2 30q-99 12-103-6Z","green"]],
  },
];

export const WorkingInk = memo(function WorkingInk({ note, marker = false }: { note: Note; marker?: boolean }) {
  return <svg className={marker ? "working-ink marker-ink" : "working-ink"} viewBox="0 0 325 211" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {note.drawings.map(([d, ink, weight = 1.15], i) => <path key={i} d={d} className={ink ? `ink-${ink}` : undefined} strokeWidth={weight * (marker ? 1.56 : 1)}/>)}
    </g>
    {note.lines.map(([x, y, content, ink, size = 19, tilt], i) => <text
      key={i} x={x} y={y} fontSize={size} fontWeight={marker ? (i % 4 === 0 ? 645 : 520) : 400 + ((i * 31) % 140)}
      className={ink ? `ink-${ink}` : undefined} opacity={.78 + (i % 5) * .045}
      transform={`rotate(${tilt ?? [-1.3, .45, -2.2, 1.15, 0][i % 5]} ${x} ${y})`}
    >{content}</text>)}
  </svg>;
});
