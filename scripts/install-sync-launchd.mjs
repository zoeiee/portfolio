import { mkdirSync,readFileSync,writeFileSync,existsSync,copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname,resolve,join } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),".."),label="com.aditijha.portfolio-sync",domain=`gui/${process.getuid()}`,directory=join(homedir(),"Library/LaunchAgents"),logs=join(homedir(),"Library/Logs/PortfolioSync"),path=join(directory,`${label}.plist`);
const nodeBinary=existsSync("/opt/homebrew/bin/node")?"/opt/homebrew/bin/node":existsSync("/usr/local/bin/node")?"/usr/local/bin/node":process.execPath;
const escape=value=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const plist=`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>${label}</string>
<key>ProgramArguments</key><array><string>${escape(nodeBinary)}</string><string>${escape(join(root,"scripts/git-sync.mjs"))}</string><string>--daily</string></array>
<key>WorkingDirectory</key><string>${escape(root)}</string>
<key>StartCalendarInterval</key><dict><key>Hour</key><integer>21</integer><key>Minute</key><integer>0</integer></dict>
<key>StartInterval</key><integer>300</integer>
<key>RunAtLoad</key><true/>
<key>ProcessType</key><string>Background</string>
<key>EnvironmentVariables</key><dict><key>PATH</key><string>${escape(dirname(nodeBinary))}:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string><key>TZ</key><string>Asia/Kolkata</string></dict>
<key>StandardOutPath</key><string>${escape(join(logs,"stdout.log"))}</string>
<key>StandardErrorPath</key><string>${escape(join(logs,"stderr.log"))}</string>
</dict></plist>\n`;
const command=(argv,allowFailure=false)=>{const result=spawnSync("launchctl",argv,{encoding:"utf8"});if(result.status!==0&&!allowFailure)throw new Error(result.stderr||"launchctl failed");return result;};
if(process.argv.includes("--print")){console.log(plist);}else if(process.argv.includes("--status")){process.stdout.write(command(["print",`${domain}/${label}`]).stdout);}else if(process.argv.includes("--unload")){command(["bootout",`${domain}/${label}`]);console.log("Daily job unloaded. The recoverable plist and logs remain on disk.");}else if(process.argv.includes("--install")){
  if(process.platform!=="darwin")throw new Error("This scheduler is specifically for macOS.");
  mkdirSync(directory,{recursive:true});mkdirSync(logs,{recursive:true,mode:0o700});
  if(existsSync(path)){const existing=readFileSync(path,"utf8");if(!existing.includes(escape(join(root,"scripts/git-sync.mjs"))))throw new Error("This job label already points somewhere else; it was not changed.");copyFileSync(path,join(logs,"previous.plist"));command(["bootout",`${domain}/${label}`],true);}
  writeFileSync(path,plist,{mode:0o600});const lint=spawnSync("plutil",["-lint",path],{encoding:"utf8"});if(lint.status!==0)throw new Error(lint.stdout||lint.stderr);
  command(["bootstrap",domain,path]);const loaded=command(["print",`${domain}/${label}`]);process.stdout.write(loaded.stdout);console.log(`Installed: ${path}\nLogs: ${logs}`);
}else{console.log("Use --print, --install, --status or --unload.");}
