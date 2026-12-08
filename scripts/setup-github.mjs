import { auditCommit, commitIdentityEnvironment } from "./git-attribution.mjs";
import { spawnSync } from "node:child_process";
import { readFileSync,writeFileSync } from "node:fs";
import { resolve,dirname,join } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),file=join(root,".portfolio-sync.json"),config=JSON.parse(readFileSync(file,"utf8"));
const env={...commitIdentityEnvironment(config),GIT_TERMINAL_PROMPT:"0",GH_PROMPT_DISABLED:"1"};
function run(command,args,allowFailure=false){const result=spawnSync(command,args,{cwd:root,env,encoding:"utf8",timeout:command==="node"?300000:90000,maxBuffer:12*1024*1024});if(result.status!==0&&!allowFailure)throw new Error((result.stderr||result.stdout||result.error?.message||"Command failed").slice(-1800));return result;}
const git=(...args)=>run("git",args).stdout.trim();
try{
  const profile=JSON.parse(run("gh",["api","user"]).stdout),owner=config.repository.split("/")[0];
  if(profile.login!==owner)throw new Error(`Authenticate GitHub CLI as ${owner} before setup.`);
  const emails=JSON.parse(run("gh",["api","user/emails"]).stdout);if(!emails.some(e=>e.email===config.authorEmail&&e.verified))throw new Error("The project email is not verified on the authenticated GitHub account.");
  if(git("status","--porcelain"))throw new Error("Commit the reviewed project changes before remote setup; uncommitted work was left untouched.");
  run(process.execPath,["scripts/audit-history.mjs"]);for(const check of ["lint","typecheck","test","build"])run("npm",["run",check]);
  if(git("status","--porcelain"))throw new Error("Validation changed generated files; review and commit those changes before the initial push.");
  const existing=run("gh",["api",`repos/${config.repository}`],true);let created=false;
  if(existing.status!==0){if(!existing.stderr.includes("404"))throw new Error("Repository lookup failed; no new repository was created.");run("gh",["repo","create",config.repository,"--private","--description","Aditi Jha — an interactive portfolio beneath a Himalayan sky."]);created=true;}
  const repo=JSON.parse(run("gh",["api",`repos/${config.repository}`]).stdout);
  if(!repo.private||repo.fork||repo.owner.login!==owner||repo.has_pages)throw new Error("Expected a private, standalone repository owned by the authenticated account, without Pages deployment.");
  if(!created&&repo.size>0)throw new Error("The destination already contains work. Inspect remote history before importing this project.");
  const remote=`https://github.com/${config.repository}.git`,origin=run("git",["remote","get-url",config.remote],true);
  if(origin.status===0&&origin.stdout.trim()!==remote)throw new Error("An unrelated remote already exists; it was not overwritten.");
  const ghPath=run("which",["gh"]).stdout.trim();if(!/^\/[A-Za-z0-9_./-]+$/.test(ghPath))throw new Error("Review the GitHub CLI path before configuring its Git helper.");
  run("git",["config","--local","credential.https://github.com.helper",""]);run("git",["config","--local","--add","credential.https://github.com.helper",`!${ghPath} auth git-credential`]);
  if(origin.status!==0)run("git",["remote","add",config.remote,remote]);
  run("git",["config","--local","user.name",config.authorName]);run("git",["config","--local","user.email",config.authorEmail]);
  run("git",["config","--local","user.useConfigOnly","true"]);
  const previous=git("branch","--show-current");
  if(previous!==config.branch){const hasBranch=run("git",["show-ref","--verify",`refs/heads/${config.branch}`],true).status===0;if(hasBranch){run("git",["merge-base","--is-ancestor",config.branch,"HEAD"]);run("git",["switch",config.branch]);run("git",["merge","--ff-only",previous]);}else run("git",["switch","-c",config.branch]);}
  // New, private repository only. No remote history is reset or force-pushed.
  console.log(JSON.stringify({ attributionVerified: true, commit: auditCommit(root, "HEAD", config) }));
  run("git",["push","--set-upstream",config.remote,config.branch]);
  if(previous!==config.branch)run("git",["push",config.remote,previous]);run("git",["push",config.remote,"--tags"]);
  if(created)run("gh",["repo","edit",config.repository,"--default-branch",config.branch]);
  config.configured=true;config.identitySource=`Verified GitHub CLI account ${profile.login}`;writeFileSync(file,JSON.stringify(config,null,2)+"\n");
  run(process.execPath,["scripts/git-sync.mjs","--review","--message","chore: enable verified GitHub development sync"]);const pushed=run(process.execPath,["scripts/git-sync.mjs","--session"]);process.stdout.write(pushed.stdout);
  const head=git("rev-parse","HEAD"),commit=JSON.parse(run("gh",["api",`repos/${config.repository}/commits/${head}`]).stdout);
  if(commit.author?.login!==profile.login)throw new Error("Push completed, but GitHub attribution needs review.");
  console.log(JSON.stringify({repository:repo.html_url,private:repo.private,branch:config.branch,commit:head,author:commit.author.login,email:commit.commit.author.email,pushed:true},null,2));
}catch(error){console.error(`GitHub setup incomplete: ${error.message}`);process.exitCode=1;}
