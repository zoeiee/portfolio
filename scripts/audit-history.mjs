import { spawnSync } from "node:child_process";
import { containsSecret,pathAllowed } from "./sync-policy.mjs";
// Audit only user branches/tags that can be pushed. Codex's private capture refs
// are local recovery records and are never exported or included in a mirror push.
const list=spawnSync("git",["rev-list","--objects","--branches","--tags"],{encoding:"utf8"});if(list.status!==0)throw new Error("History could not be inspected.");
let checked=0;const seen=new Set();
for(const line of list.stdout.split("\n")){
  const space=line.indexOf(" ");if(space<0)continue;const sha=line.slice(0,space),path=line.slice(space+1);if(seen.has(sha))continue;seen.add(sha);
  const type=spawnSync("git",["cat-file","-t",sha],{encoding:"utf8"});if(type.stdout.trim()!=="blob")continue;
  if(!pathAllowed(path))throw new Error(`History contains a file requiring review before initial push: ${path}`);
  const size=Number(spawnSync("git",["cat-file","-s",sha],{encoding:"utf8"}).stdout);if(size>95*1024*1024)throw new Error(`History contains an oversized asset: ${path}`);
  if(/\.(?:[cm]?[jt]sx?|css|json|md|txt|ya?ml|sh|plist)$|(?:gitignore|LICENSE)$/.test(path)){
    const blob=spawnSync("git",["cat-file","blob",sha],{maxBuffer:30*1024*1024});if(blob.status!==0)throw new Error(`Unable to inspect historical file: ${path}`);if(containsSecret(blob.stdout))throw new Error(`Potential credential in historical file: ${path}. No credential value was printed.`);checked++;
  }
}
console.log(JSON.stringify({historyAudit:"passed",textBlobsChecked:checked,objects:seen.size}));
