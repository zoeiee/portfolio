export function MathematicalSketch({kind="parabola",className=""}:{kind?:"parabola"|"distribution";className?:string}){
  const curve=Array.from({length:101},(_,i)=>{
    const x=-2.4+i*4.8/100,y=kind==="parabola"?x*x/4:Math.exp(-x*x/2);
    return `${i?"L":"M"}${(150+x*48).toFixed(2)},${(148-y*(kind==="parabola"?68:100)).toFixed(2)}`;
  }).join(" ");
  return <svg className={`notebook-sketch ${className}`} viewBox="0 0 300 190" role="img" aria-label={kind==="parabola"?"A mathematical sketch of y equals x squared, symmetric about the vertical axis. This is an illustration, not a project result.":"A bell-shaped Gaussian curve, a mathematical illustration rather than project data."}>
    <g fill="none" stroke="currentColor" strokeWidth="1.1"><path d="M22 148H278 M150 172V15" opacity=".62"/><path d="m272 144 6 4-6 4 M146 21l4-6 4 6" opacity=".6"/>
      {[54,102,198,246].map(x=><path key={x} d={`M${x} 145v6`} opacity=".5"/>)}
      <path d={curve} strokeWidth="1.6" strokeLinecap="round"/>
      {kind==="parabola"&&<><path d="M198 131V148 M150 131H198" strokeDasharray="3 4" opacity=".45"/><circle cx="198" cy="131" r="2.4" fill="currentColor"/></>}
    </g>
    <g fill="currentColor" fontSize="13" fontFamily="Georgia,serif" fontStyle="italic"><text x="280" y="163">x</text><text x="159" y="20">y</text><text x="137" y="164">0</text><text x="205" y="36">{kind==="parabola"?"y = x²":"e⁻ˣ²/²"}</text></g>
  </svg>;
}
