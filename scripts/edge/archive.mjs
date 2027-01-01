// The only writer for the backup branch. It receives no Cloudflare secrets.
// Never check out code from the backup, or add any part of the application.
import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {backup} from '../../src/content-delivery.js';

const dir=resolve(process.argv[2]);
const branch='atlas-content',ref='refs/heads/'+branch;
const origin='https://github.com/phifin/fly-english-playground.git';
const files=[],samples=new Map();
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
for(const path of readdirSync(dir,{recursive:true})){
 const file=join(dir,path),stat=lstatSync(file);
 if(stat.isDirectory()){
  assert.match(path,/^(library|volumes(?:\/[a-f0-9]{2})?)$/);
  continue;
 }
 assert.ok(stat.isFile()&&stat.size>0&&stat.size<=25*1024*1024);
 const match=/^(?:library\/([a-f0-9]{64})\.(json|mp3)|volumes\/([a-f0-9]{2})\/(\3[a-f0-9]{62})\.(bin|mp3))$/.exec(path);
 assert.ok(match,'Unexpected backup path '+path);
 const sha=match[1]??match[4];
 assert.equal(hash(readFileSync(file)),sha,path);
 files.push(path);
 samples.set(match[2]??match[5],{path,sha});
}
assert.equal(samples.size,3);
assert.ok(files.length<18000);
console.log('Validated',files.length,'public, digest-addressed objects');
if(process.argv.includes('--check'))process.exit(0);
assert.equal(process.env.GITHUB_REPOSITORY,'phifin/fly-english-playground');
assert.equal(process.env.GITHUB_REF,'refs/heads/main');
assert.ok(process.env.GITHUB_TOKEN);
const auth=Buffer.from('x-access-token:'+process.env.GITHUB_TOKEN).toString('base64');
const env={...process.env,GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'http.https://github.com/.extraheader',GIT_CONFIG_VALUE_0:'AUTHORIZATION: basic '+auth,GIT_TERMINAL_PROMPT:'0'};
const git=(...args)=>execFileSync('git',args,{cwd:dir,env,encoding:'utf8'}).trim();
git('init','-q','-b',branch);
git('config','user.name','Atlas release');
git('config','user.email','41898282+github-actions[bot]@users.noreply.github.com');
const head=ref=>git('ls-remote',origin,ref).split('\t')[0];
assert.equal(head('refs/heads/main'),process.env.GITHUB_SHA);
const parent=head(ref);
if(parent){
 git('fetch','--depth=1',origin,ref);
 assert.equal(git('rev-parse','FETCH_HEAD'),parent);
 git('reset','--mixed','-q','FETCH_HEAD');
}
git('add','--all','--','library','volumes');
assert.equal(git('ls-files').split('\n').length,files.length);
if(!parent||git('write-tree')!==git('rev-parse','HEAD^{tree}')){
 git('commit','-qm','Publish verified public library for '+process.env.GITHUB_SHA);
 git('push',origin,'HEAD:'+ref);
}
assert.equal(head(ref),git('rev-parse','HEAD'));
for(const {path,sha} of samples.values()){
 for(let attempt=0;;attempt++){
  try{
   const response=await fetch(backup+'/'+path,{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(12000)});
   assert.equal(response.status,200);
   assert.equal(response.headers.get('access-control-allow-origin'),'*');
   assert.equal(hash(Buffer.from(await response.arrayBuffer())),sha);
   break;
  }catch(error){
   if(attempt>=5)throw error;
   await wait(5000*(attempt+1));
  }
 }
}
console.log('Backup tree and cross-origin samples verified',head(ref));
