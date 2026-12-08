import { auditCommit, auditPendingCommits, commitIdentityEnvironment } from "./git-attribution.mjs";
import { spawnSync } from "node:child_process";
import { existsSync,readFileSync,writeFileSync,unlinkSync,mkdirSync,lstatSync } from "node:fs";
import { dirname,resolve,join } from "node:path";
import { fileURLToPath } from "node:url";
import { pathAllowed,containsSecret,snapshotHash,dailyWindow,meaningfulMessage } from "./sync-policy.mjs";

const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),args=process.argv.slice(2),config=JSON.parse(readFileSync(join(root,".portfolio-sync.json"),"utf8"));
const env={...commitIdentityEnvironment(config),GIT_TERMINAL_PROMPT:"0",GH_PROMPT_DISABLED:"1",PATH:`${dirname(process.execPath)}:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin`};
function run(command,argv,{allowFailure=false,quiet=false}={}){const result=spawnSync(command,argv,{cwd:root,env,encoding:"utf8",timeout:command==="npm"?300000:45000,maxBuffer:12*1024*1024});if(result.status!==0&&!allowFailure)throw new Error(`${command} ${argv.slice(0,2).join(" ")} failed: ${(result.stderr||result.stdout||result.error?.message||"unknown error").slice(-1200)}`);if(!quiet&&command==="npm")process.stdout.write(result.stdout||"");return result;}
const git=(...argv)=>run("git",argv,{quiet:true}).stdout.trim();
const gitDir=resolve(root,git("rev-parse","--git-dir")),statePath=join(gitDir,"portfolio-sync-status.json"),reviewPath=join(gitDir,"portfolio-sync-reviewed.json"),receiptPath=join(gitDir,"portfolio-sync-verified.json"),developing=join(gitDir,"portfolio-development-in-progress"),paused=join(gitDir,"portfolio-sync-paused"),lock=join(gitDir,"portfolio-sync-running.lock");
const read=(path)=>existsSync(path)?JSON.parse(readFileSync(path,"utf8")):null;
function status(state,message,extra={}){const value={at:new Date().toISOString(),state,message,...extra};writeFileSync(statePath,JSON.stringify(value,null,2)+"\n");console.log(JSON.stringify(value));return value;}
function changes(){const names=new Set([...run("git",["diff","--name-only","--no-renames","-z"]).stdout.split("\0"),...run("git",["diff","--cached","--name-only","--no-renames","-z"]).stdout.split("\0"),...run("git",["ls-files","--others","--exclude-standard","-z"]).stdout.split("\0")].filter(Boolean));return [...names].map(path=>{const target=join(root,path),present=existsSync(target);if(!pathAllowed(path))throw new Error(`Review required for unsupported or sensitive path: ${path}`);if(present){const info=lstatSync(target);if(info.isSymbolicLink()||!info.isFile()||info.size>25*1024*1024)throw new Error(`Review required for unusual file: ${path}`);}const bytes=present?readFileSync(target):Buffer.alloc(0);if(present&&containsSecret(bytes))throw new Error(`Potential credential detected in ${path}; no files staged.`);return {path,status:present?"file":"deleted",bytes};});}
function cleanOperation(){for(const name of ["MERGE_HEAD","CHERRY_PICK_HEAD","REVERT_HEAD","rebase-merge","rebase-apply"])if(existsSync(join(gitDir,name)))throw new Error("An unfinished Git operation needs review; working tree left untouched.");if(git("ls-files","-u"))throw new Error("Merge conflicts need review; working tree left untouched.");}
function identity(){if(git("config","user.email")!==config.authorEmail||git("config","user.name")!==config.authorName)throw new Error("Git author differs from the verified project identity; no commit created.");}
function checks(){
  for(const script of ["lint","typecheck","test","build"])run("npm",["run",script]);run("git",["diff","--check"]);
  // Git's unstaged diff does not inspect brand-new files. Validate those bytes
  // too, before any index mutation (including downloaded third-party licences).
  for(const file of changes())if(file.status!=="deleted"&&!file.bytes.includes(0)){
    const line=file.bytes.toString("utf8").split("\n").findIndex(text=>/[ \t]+\r?$/.test(text));
    if(line>=0)throw new Error(`Trailing whitespace in ${file.path}:${line+1}; no files staged by this review.`);
  }
}
function fingerprint(files){return snapshotHash(git("rev-parse","HEAD"),git("branch","--show-current"),files);}
function pushVerified(){
  auditCommit(root, "HEAD", config);
  if(!config.configured)throw new Error("GitHub setup awaits local CLI authentication and a verified private remote. Local commits are preserved.");
  const branch=git("branch","--show-current");if(branch!==config.branch)throw new Error(`Automatic sync is restricted to ${config.branch}; ${branch} needs session review.`);
  const expected=`https://github.com/${config.repository}.git`,remote=git("remote","get-url",config.remote);if(remote!==expected)throw new Error("Remote URL differs from the verified repository; push cancelled.");
  const profile=JSON.parse(run("gh",["api","user"]).stdout);if(profile.login!==config.repository.split("/")[0])throw new Error("The local GitHub login differs from the intended owner.");
  const repo=JSON.parse(run("gh",["api",`repos/${config.repository}`]).stdout);if(repo.fork||repo.owner.login!==profile.login||!repo.private)throw new Error("Repository ownership, standalone status or private visibility differs from the approved setup.");
  if(repo.has_pages)throw new Error("GitHub Pages is enabled; review deployment before pushing the default branch.");
  const deployments=JSON.parse(run("gh",["api",`repos/${config.repository}/deployments?per_page=1`]).stdout);if(deployments.length)throw new Error("A deployment integration exists; choose a reviewed development branch before automatic pushes.");
  run("git",["fetch",config.remote,config.branch]);
  const remoteHead=git("rev-parse",`${config.remote}/${config.branch}`);if(run("git",["merge-base","--is-ancestor",remoteHead,"HEAD"],{allowFailure:true}).status!==0)throw new Error("Remote contains newer or divergent work; fetch completed, no merge/reset/push performed.");
  const head=git("rev-parse","HEAD");if(head===remoteHead)return status("up-to-date","No push needed.",{commit:head});
  const receipt=read(receiptPath);if(receipt?.commit!==head)throw new Error("The local head lacks a matching successful validation receipt; review it before pushing.");
  const metadata = auditPendingCommits(root, config, remoteHead);
  console.log(JSON.stringify({ attributionVerified: true, commits: metadata }));
  run("git",["push","--porcelain",config.remote,`HEAD:refs/heads/${config.branch}`]);
  const received=git("ls-remote",config.remote,`refs/heads/${config.branch}`).split(/\s+/)[0];if(received!==head)throw new Error("Remote verification did not match the expected commit.");return status("pushed","Verified commit received by GitHub.",{commit:head,repository:repo.html_url,branch});
}
function main(){
  if(args.includes("--status")){console.log(JSON.stringify({config,paused:existsSync(paused),developmentInProgress:existsSync(developing),lastOperation:read(statePath)},null,2));return;}
  if(args.includes("--pause")){writeFileSync(paused,new Date().toISOString());status("paused","Daily sync paused; session pushes remain explicitly available.");return;}
  if(args.includes("--resume")){if(existsSync(paused))unlinkSync(paused);status("resumed","Daily sync resumed.");return;}
  if(args.includes("--begin")){writeFileSync(developing,new Date().toISOString());status("editing","A development session is in progress; daily commits are suspended.");return;}
  if(args.includes("--end")){if(existsSync(developing))unlinkSync(developing);status("idle","Development-session guard cleared.");return;}
  const daily=args.includes("--daily"),window=dailyWindow(new Date(),read(join(gitDir,"portfolio-sync-last-day.json"))?.date);
  if(daily&&!args.includes("--now")&&!window.due)return;
  if(daily&&existsSync(paused)){status("paused","Scheduled check skipped while paused.");return;}
  if(daily&&existsSync(developing)){status("review-required","Development is still marked in progress; no files changed.");return;}
  try{mkdirSync(lock);}catch{throw new Error("Another sync is active or its lock needs review; no files changed.");}
  try{
    cleanOperation();identity();let files=changes(),hash=fingerprint(files),review=read(reviewPath);
    if(args.includes("--review")){
      const message=args[args.indexOf("--message")+1];if(!meaningfulMessage(message))throw new Error("Supply a descriptive conventional commit message with --message.");
      checks();files=changes();hash=fingerprint(files);writeFileSync(reviewPath,JSON.stringify({hash,message,checkedAt:new Date().toISOString(),files:files.map(f=>f.path)},null,2));status("reviewed","Checks passed; exact reviewed snapshot recorded.",{files:files.length});return;
    }
    if(files.length){
      if(review?.hash!==hash)throw new Error("Uncommitted changes need review. Run the session checks with --review --message before automatic commitment. No files staged.");
      if(daily&&git("diff","--cached","--name-only"))throw new Error("Already-staged work needs session review; daily sync left the index untouched.");
      if(daily){for(const script of ["lint","typecheck","test"])run("npm",["run",script]);if(fingerprint(changes())!==hash)throw new Error("Files changed while checks ran; no files staged.");}
      run("git",["add","--",...files.map(f=>f.path)]);run("git",["diff","--cached","--check"]);
      if(fingerprint(changes())!==hash)throw new Error("Files changed during staging. No commit was created; inspect the index before retrying.");
      for(const file of files)if(file.status!=="deleted"){
        const staged=spawnSync("git",["show",`:${file.path}`],{cwd:root,env,maxBuffer:30*1024*1024,timeout:10000});
        if(staged.status!==0)throw new Error(`Staged file could not be audited: ${file.path}`);
        if(containsSecret(staged.stdout))throw new Error(`Staged credential detected in ${file.path}; no commit created.`);
      }
      run("git",["commit","-m",review.message]);
      auditCommit(root, "HEAD", config);
      const commit=git("rev-parse","HEAD");writeFileSync(receiptPath,JSON.stringify({commit,checkedAt:review.checkedAt,message:review.message},null,2));unlinkSync(reviewPath);status("committed","Reviewed development change committed.",{commit});
    }
    if(args.includes("--verify-head")){if(files.length)throw new Error("Commit the reviewed snapshot before verifying head.");checks();writeFileSync(receiptPath,JSON.stringify({commit:git("rev-parse","HEAD"),checkedAt:new Date().toISOString()},null,2));}
    if(changes().length)throw new Error("Working tree changed after validation; push deferred.");
    pushVerified();if(daily)writeFileSync(join(gitDir,"portfolio-sync-last-day.json"),JSON.stringify({date:window.date}));if(existsSync(developing))unlinkSync(developing);
  }finally{try{awaitlessRemove(lock);}catch{}}
}
function awaitlessRemove(path){run("rmdir",[path]);}
try{main();}catch(error){status("blocked",String(error.message||error));process.exitCode=1;}
