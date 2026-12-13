/** These are Aditi's exact words, including their original informal spelling. */
export const LIFE_NOTES={
  odd:"i have a perfectly linear relationship of hate with odd semesters, always fumbling around.",
  nights:"not a single night gone without all nighters",
  caffeine:"i had to cut my caffeine off, some days it got that bad. yes",
  library:"i've been on more trips to the library than to anywhere else",
  curiosity:"nerding out on everything is fun, whats the harm in trying to know a bit about everything",
  teamwork:"hackathons TAUGHT me everything there was to know about team management, ive stressed over keeping the team together more than the working on the idea lol tehee",
  hardware:"hardware is so risky and yet so much fun to work with, do i see myself interested in hardware or physical ai in the future? well only time will tell",
  presentations:"presentations, so many of them, communicating what u've worked on is harder than working on the idea itself",
} as const;
export type LifeNote=keyof typeof LIFE_NOTES;
export type LifePhoto={id:string;src:string;full:string;width:number;height:number;alt:string;tag:string;note?:LifeNote;tilt:number;tone:"mint"|"peach"|"blue";};
const photo=(id:string,portrait:boolean,details:Omit<LifePhoto,"id"|"src"|"full"|"width"|"height">):LifePhoto=>({id,src:`/images/life/${id}-small.jpg`,full:`/images/life/${id}.jpg`,width:portrait?1500:2000,height:portrait?2000:1500,...details});
export const LIFE_PHOTOS:readonly LifePhoto[]=[
  photo("0628",true,{alt:"A green campus courtyard between warm yellow buildings",tag:"the main quest",note:"odd",tilt:-1.8,tone:"mint"}),
  photo("1058",true,{alt:"A laptop on a library table, surrounded by bookshelves and yellow columns",tag:"frequent flyer status",note:"library",tilt:1.4,tone:"blue"}),
  photo("0805",true,{alt:"A hand holding a glass slide during a laboratory session",tag:"side quest: lab edition",note:"curiosity",tilt:-1.2,tone:"peach"}),
  photo("1113",true,{alt:"An audience watching a presentation in a campus auditorium",tag:"a seat in the audience",tilt:1.7,tone:"mint"}),
  photo("0593",true,{alt:"Looking up through a sweeping curved atrium toward an illustrated ceiling",tag:"the ceiling deserved a photo",tilt:1.8,tone:"peach"}),
  photo("0537",false,{alt:"C++ code open on a laptop beside a desktop monitor",tag:"too many tabs open",note:"nights",tilt:-2.1,tone:"mint"}),
  photo("1702",false,{alt:"A group working around a laptop, a breadboard and electronic components on a table",tag:"tiny wires, big feelings",note:"hardware",tilt:1.2,tone:"blue"}),
  photo("0599",true,{alt:"Students working at library tables beside tall windows",tag:"caffeine privileges: revoked",note:"caffeine",tilt:-1.2,tone:"blue"}),
  photo("0638",true,{alt:"Data-structures notes on a laptop beside a sunlit campus archway",tag:"an outdoor coding situation",tilt:1.9,tone:"mint"}),
  photo("1799",false,{alt:"An engineering process simulation displayed on a computer monitor",tag:"a different kind of plot",tilt:-1.5,tone:"peach"}),
  photo("2252",false,{alt:"A laptop showing an audio-processing presentation beside a pair of headphones",tag:"the idea needs slides now",note:"presentations",tilt:1.3,tone:"mint"}),
];
export const LIFE_COLUMNS=[LIFE_PHOTOS.slice(0,4),LIFE_PHOTOS.slice(4,7),LIFE_PHOTOS.slice(7)] as const;
export function nextLifePhoto(index:number,direction:1|-1){return(index+direction+LIFE_PHOTOS.length)%LIFE_PHOTOS.length;}
