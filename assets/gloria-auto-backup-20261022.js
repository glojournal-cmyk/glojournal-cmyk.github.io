// Opt-in per-device automatic encrypted backups. No secrets ship in static code.
// Browser-stored credentials are readable to scripts on this origin: protect the origin.
import {encryptProgress,decryptProgress,uploadEncrypted,verifyUploadedBackup,readBackEncrypted} from './cloud-backup-client-20261022.js?v=20261206-protection';
import {captureFullProgress,protectCheckpoint,verifyCheckpoint,startLocalProtection} from './permanent-progress-protection-20261206.js?runtime=3d252bedc0210001';
const DB='gloria-cloud-backup-device-v1', STORE='settings';
const INTERVAL=24*60*60*1000, RETRY=30*60*1000;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function readSettledProgress(){
 // Give the app's debounced state persistence time to finish before capturing a cloud snapshot.
 await wait(1200);
 const first=await captureFullProgress();
 await wait(500);
 const second=await captureFullProgress();
 if(first.raw!==second.raw||JSON.stringify(first.linkedStorage)!==JSON.stringify(second.linkedStorage)||JSON.stringify(first.journals)!==JSON.stringify(second.journals))throw Error('Progress changed while preparing cloud backup; retry later');
 const local=await protectCheckpoint(second);
 if(local.status!=="secured-local")throw Error('Possible progress rollback: '+local.issues.join('; '));
 await verifyCheckpoint(second);
 return second;
}
async function encryptVerifiedProgress(progress,passphrase){
 const envelope=await encryptProgress(progress,passphrase);
 // Prove local decryptability before upload without touching live progress.
 const restored=await decryptProgress(envelope,passphrase);
 if(JSON.stringify(restored)!==JSON.stringify(progress))throw Error('Encrypted backup could not be restored; no upload attempted');
 return envelope;
}
function openDb(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
async function setting(key,value,write=false){
 const db=await openDb();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,write?'readwrite':'readonly');
  const op=write?tx.objectStore(STORE).put(value,key):tx.objectStore(STORE).get(key);
  op.onsuccess=()=>resolve(write?true:op.result??null);op.onerror=()=>reject(op.error);
 });}finally{db.close();}
}
export async function enrollAutoBackup(token,passphrase){
 if(!/^[A-Za-z0-9_-]{40,100}$/.test(token))throw Error('Invalid backup token');
 if(typeof passphrase!=='string'||passphrase.length<16)throw Error('Passphrase too short');
 const source=await readSettledProgress();
 // Verify upload before remembering credentials; no silent false success.
 const envelope=await encryptVerifiedProgress(source,passphrase);
 const receipt=await uploadEncrypted(envelope,token);
 await verifyUploadedBackup(receipt,token,passphrase,source);
 await setting('device',{token,passphrase,lastSuccess:Date.now(),digest:receipt.digest,protectionVersion:2},true);
 await setting('lastError',null,true);
 return receipt;
}
export async function disableAutoBackup(){await setting('device',null,true);return true;}
export async function backupStatus(){
 const config=await setting('device');
 return {enabled:!!(config?.token&&config?.passphrase),lastSuccess:config?.lastSuccess||null,nextDue:config?.lastSuccess?config.lastSuccess+INTERVAL:null,fullVerified:config?.protectionVersion===2,lastError:(await setting('lastError'))||null};
}
export async function readEnrolledCloudCheckpoint(){
 const config=await setting("device");
 if(!config?.token||!config?.passphrase)throw Error("Private cloud backup is not enabled on this browser");
 const {envelope}=await readBackEncrypted(config.token);
 return decryptProgress(envelope,config.passphrase);
}
let running=null;
export async function runAutoBackup(now=Date.now()){
 if(running)return running;
 running=(async()=>{
  const config=await setting('device');
  if(!config?.token||!config?.passphrase)return {status:'not-enrolled'};
  const lastAttempt=Number(await setting('lastAttempt'))||0;
  if(now-lastAttempt<RETRY||(config.protectionVersion===2&&now-Number(config.lastSuccess||0)<INTERVAL))return {status:'not-due'};
  await setting('lastAttempt',now,true);
  const progress=await readSettledProgress();
  const envelope=await encryptVerifiedProgress(progress,config.passphrase);
  const receipt=await uploadEncrypted(envelope,config.token);
  await verifyUploadedBackup(receipt,config.token,config.passphrase,progress);
  // If enrollment disabled during upload, never silently re-enable it.
  const current=await setting('device');
  if(current?.token===config.token&&current?.passphrase===config.passphrase){
   await setting('device',{...current,lastSuccess:Date.now(),digest:receipt.digest,protectionVersion:2},true);
   await setting('lastError',null,true);
  }
  return {status:'uploaded',uploadedAt:receipt.uploadedAt};
 })().catch(async error=>{try{await setting('lastError',{at:Date.now(),message:String(error?.message||error).slice(0,240)},true)}catch{}return {status:'retry-later',reason:String(error?.message||error)};}).finally(()=>{running=null;});
 return running;
}
export function startAutomaticBackup(){
 startLocalProtection();
 if(window.__luxFullCloudProtectionStarted)return;
 window.__luxFullCloudProtectionStarted=true;
 // A truthful status indicator, not a simulated "all secured" badge.
 const render=async()=>{
  let panel=document.getElementById("lux-protection-status");
  // Status belongs to Scholar, never the Home or Pet scene layout.
  if(!/^\/scholar\/?$/.test(location.pathname)){panel?.remove();return;}
  if(!panel){
   panel=document.createElement("aside");panel.id="lux-protection-status";panel.setAttribute("role","status");
   panel.style.cssText="font:12px system-ui;color:#294638;background:#f6f5ed;padding:8px 12px;margin:8px auto;max-width:680px;border:1px solid #ccc;border-radius:10px";
   document.body.append(panel);
  }
  const local=window.__luxPermanentProtectionStatus,cloud=window.__luxCloudProtectionStatus;
  let s;try{s=await backupStatus()}catch{s={enabled:false}}
  const text=local?.status==="secured-local"?"Local progress secured: "+new Date(local.savedAt).toLocaleString():local?.status==="rollback-blocked"?"Possible progress loss — previous safe backup retained":local?.status==="not-secured"?"Local backup not verified":"Checking local progress…";
  const cloudText=!s.enabled?"Private cloud backup not enabled":cloud?.status==="retry-later"?"Cloud backup failed — retry pending":s.fullVerified&&s.lastSuccess&&s.nextDue&&Date.now()<s.nextDue?"Last verified full cloud backup: "+new Date(s.lastSuccess).toLocaleString():"Daily cloud backup due";
  panel.replaceChildren(document.createTextNode(text+" · "+cloudText+" "));
  const link=document.createElement("a");link.href="/cloud-backup.html";link.textContent="Backup settings";panel.append(link,document.createTextNode(" · "));
  const recovery=document.createElement("a");recovery.href="/progress-recovery.html";recovery.textContent="Recover protected progress";panel.append(recovery);
 };
 window.addEventListener("lux:protection-status",()=>void render());
 window.addEventListener("pageshow",()=>void render());
 window.addEventListener("popstate",()=>void render());
 void render();
 // Never block the app, never overwrite the progress store.
 const trigger=()=>{if(!document.hidden)void runAutoBackup().then(status=>{window.__luxCloudProtectionStatus=status;window.dispatchEvent(new Event('lux:protection-status'))});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',trigger,{once:true});else trigger();
 document.addEventListener('visibilitychange',trigger);
 window.addEventListener('online',trigger);
 // Open iPad Safari pages only: no scheduled OS background execution.
 const timer=setInterval(trigger,60*60*1000);
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',trigger);window.removeEventListener('online',trigger);};
}
