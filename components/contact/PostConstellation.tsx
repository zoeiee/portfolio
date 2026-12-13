import { CONTACT,contactLinks } from "@/data/contact";
export type Channel="email"|"linkedin"|"github"|null;
const stars=[{x:133,y:126,r:1.4},{x:340,y:92,r:1.6},{x:421,y:214,r:1.3},{x:224,y:269,r:1.8},{x:113,y:222,r:1.2},{x:206,y:56,r:.9},{x:458,y:146,r:.7},{x:179,y:302,r:.9},{x:303,y:326,r:.6},{x:86,y:78,r:.7},{x:470,y:286,r:.8},{x:42,y:247,r:.6}];
export function PostConstellation({active,onActive}:{active:Channel;onActive:(channel:Channel)=>void}){
  const links=contactLinks(CONTACT).filter(link=>link.id!=="resume");
  return <div className="post-map" data-channel={active||undefined}>
    <svg className="post-chart" viewBox="0 0 540 360" fill="none" aria-hidden="true">
      <path className="post-chart-arc" d="M79 268C36 192 83 78 172 48M424 59C489 115 497 199 447 270"/>
      <path className="post-draw post-main-constellation" pathLength="1" d="M133 126 340 92 421 214 224 269 113 222 133 126 265 182 340 92M113 222 265 182 421 214"/>
      <path className="post-draw post-chart-thread" pathLength="1" d="M86 78 133 126 206 56 340 92M224 269 179 302 303 326 360 303"/>
      <path className={`post-route ${active==="email"?"is-active":""}`} d="M265 182Q326 107 413 87"/>
      <path className={`post-route ${active==="linkedin"?"is-active":""}`} d="M265 182Q163 143 70 164"/>
      <path className={`post-route ${active==="github"?"is-active":""}`} d="M265 182Q300 261 360 303"/>
      {stars.map((s,i)=><circle key={i} className="post-chart-star" cx={s.x} cy={s.y} r={s.r} style={{animationDelay:`${-i*.87}s`,animationDuration:`${5+i*.71}s`}}/>)}
      <g className="post-heart"><circle cx="265" cy="182" r="19" className="post-heart-ring"/><path d="M265 169Q267 180 278 182Q267 184 265 195Q263 184 252 182Q263 180 265 169Z"/><circle cx="265" cy="182" r="2"/></g>
      <path className="post-chart-tick" d="M262 42V49M262 314V321M64 180H71M458 180H465"/>
    </svg>
    <nav className="post-coordinates" aria-label="Contact constellation">
      {links.map(link=><a key={link.id} className={`post-coordinate post-coordinate-${link.id}`} href={link.href} target={link.external?"_blank":undefined} rel={link.external?"noopener noreferrer":undefined} onPointerEnter={()=>onActive(link.id as Channel)} onPointerLeave={()=>onActive(null)} onFocus={()=>onActive(link.id as Channel)} onBlur={()=>onActive(null)} aria-label={`${link.label}: ${link.text}`}><span className="post-coordinate-star" aria-hidden="true">✦</span><span>{link.label}</span></a>)}
    </nav>
    <span className="post-map-caption" aria-hidden="true">a few ways for our paths to cross</span>
  </div>;
}
