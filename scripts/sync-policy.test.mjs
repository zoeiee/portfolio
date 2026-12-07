import test from "node:test";
import assert from "node:assert/strict";
import { pathAllowed,containsSecret,snapshotHash,dailyWindow,meaningfulMessage } from "./sync-policy.mjs";

test("sync excludes credentials, archives, QA captures and generated artifacts",()=>{
  for(const path of [".env",".env.local","node_modules/pkg/index.js",".next/cache/data.json","backups/site.tar.gz","qa/screenshot.jpg","secrets.pem","local.key","debug.log","../outside.ts","/outside.ts","unknown.bin"])assert.equal(pathAllowed(path),false,path);
  for(const path of ["components/notebook/MyWorks.tsx","data/projects.ts","AGENTS.md",".gitignore",".portfolio-sync.json","public/fonts/notebook/Caveat-OFL.txt","public/images/painting.webp"])assert.equal(pathAllowed(path),true,path);
});
test("credential scanning detects private keys and tokens without printing their values",()=>{
  for(const secret of [["-----BEGIN","PRIVATE KEY-----"].join(" "),"gh"+"p_"+"a".repeat(36),"AK"+"IA"+"A".repeat(16),"password = '"+"a".repeat(25)+"'"])assert.equal(containsSecret(Buffer.from(secret)),true);
  assert.equal(containsSecret(Buffer.from("const label = 'My Works';")),false);
  assert.equal(containsSecret(Buffer.from([0,1,2,3])),false);
});
test("review fingerprints detect changed content, deletions, head or branch while ignoring path order",()=>{
  const files=[{path:"b.ts",status:"file",bytes:Buffer.from("b")},{path:"a.ts",status:"file",bytes:Buffer.from("a")}],hash=snapshotHash("head","main",files);
  assert.equal(hash,snapshotHash("head","main",[...files].reverse()));assert.notEqual(hash,snapshotHash("other","main",files));assert.notEqual(hash,snapshotHash("head","other",files));assert.notEqual(hash,snapshotHash("head","main",[{...files[0],bytes:Buffer.from("edited")},files[1]]));assert.notEqual(hash,snapshotHash("head","main",[{...files[0],status:"deleted",bytes:Buffer.alloc(0)},files[1]]));
});
test("daily due time uses Asia/Kolkata, catches up after sleep and runs once per completed date",()=>{
  assert.equal(dailyWindow(new Date("2026-12-07T15:29:00Z"),null).due,false);assert.deepEqual(dailyWindow(new Date("2026-12-07T15:30:00Z"),null),{date:"2026-12-07",due:true});assert.equal(dailyWindow(new Date("2026-12-07T17:00:00Z"),"2026-12-07").due,false);assert.equal(dailyWindow(new Date("2026-12-08T16:00:00Z"),"2026-12-07").due,true);
});
test("sync requires a descriptive commit message and rejects multiline injection",()=>{
  assert.equal(meaningfulMessage("feat: implement graph-paper notebook"),true);assert.equal(meaningfulMessage("chore: enable verified GitHub development sync"),true);assert.equal(meaningfulMessage("update"),false);assert.equal(meaningfulMessage("feat: ok\nextra"),false);
});
