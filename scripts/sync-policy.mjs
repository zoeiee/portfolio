import { createHash } from "node:crypto";

const blocked=/(^|\/)(?:\.env[^/]*|node_modules|\.next|\.git|backups|qa|\.credentials|\.aws|\.ssh|\.codex|\.agents)(?:\/|$)|\.(?:pem|key|p12|pfx|log|tar|gz|zip|tsbuildinfo)$/i;
const allowed=/\.(?:[cm]?[jt]sx?|css|json|md|txt|ya?ml|svg|png|jpe?g|webp|avif|ico|woff2?|ttf|otf|sh|plist)$|^(?:\.gitignore|LICENSE)$/i;
const signatures=[/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,/gh[pousr]_[A-Za-z0-9]{30,}/,/github_pat_[A-Za-z0-9_]{40,}/,/AKIA[0-9A-Z]{16}/,/sk-(?:proj-)?[A-Za-z0-9_-]{32,}/,/(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*[:=]\s*["'][^"'\s]{18,}["']/i];
export function pathAllowed(path){return !path.includes("\n")&&!path.startsWith("/")&&!path.split("/").includes("..")&&!blocked.test(path)&&allowed.test(path);}
export function containsSecret(bytes){if(bytes.includes(0))return false;const text=bytes.toString("utf8");return signatures.some(pattern=>pattern.test(text));}
export function snapshotHash(head,branch,files){const hash=createHash("sha256");hash.update(head+"\0"+branch+"\0");for(const file of [...files].sort((a,b)=>a.path.localeCompare(b.path))){hash.update(file.path+"\0"+file.status+"\0");hash.update(file.bytes);}return hash.digest("hex");}
export function dailyWindow(now,lastCompleted){const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(now).map(p=>[p.type,p.value]));const date=`${parts.year}-${parts.month}-${parts.day}`;return {date,due:Number(parts.hour)>=21&&lastCompleted!==date};}
export function meaningfulMessage(message){return /^(?:feat|fix|style|refactor|docs|test|chore|perf)(?:\([^)]+\))?:\s\S.{8,}$/.test(message||"")&&!/[\r\n]/.test(message);}
