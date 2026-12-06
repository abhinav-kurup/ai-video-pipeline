// Production-only renderer. Never falls back to the archived benchmark renderer.
import {existsSync,readFileSync,mkdirSync,renameSync,writeFileSync,readdirSync,statSync,unlinkSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateTimings,FPS,WIDTH,HEIGHT} from '../src/timeline.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const out=resolve(root,'../outputs/production');mkdirSync(out,{recursive:true});
const audio=join(root,'public/audio/mix.wav'),timings=join(root,'public/audio/timings.json');
const fail=msg=>{throw Error(msg)};
function run(cmd,args,opts={}){const p=spawnSync(cmd,args,{stdio:opts.capture?'pipe':'inherit',encoding:'utf8',maxBuffer:16*1024*1024,...opts});if(p.error||p.status!==0)fail(`${cmd} failed: ${p.error?.message||p.stderr||p.status}`);return p.stdout;}
function hash(p){return createHash('sha256').update(readFileSync(p)).digest('hex')}
function atomic(p,obj){writeFileSync(p+'.tmp',JSON.stringify(obj,null,2)+'\n');renameSync(p+'.tmp',p)}
function probe(p){return JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_streams','-show_format','-of','json',p],{capture:true}))}
function verifyVideo(p,frames){const v=probe(p).streams.find(s=>s.codec_type==='video');if(!v||v.width!==WIDTH||v.height!==HEIGHT||v.r_frame_rate!=='30/1'||Number(v.nb_read_frames)!==frames)fail(`Media validation failed: ${p}`);}
const cliPackage=join(root,'node_modules','@remotion','cli','package.json');
if(!existsSync(cliPackage)||!existsSync(join(root,'package-lock.json')))fail('Run npm install (first time) or npm ci (after lockfile exists) before rendering. No alternative renderer will be used.');
const cliMeta=JSON.parse(readFileSync(cliPackage,'utf8'));const bin=typeof cliMeta.bin==='string'?cliMeta.bin:cliMeta.bin?.remotion;
if(!bin)fail('Remotion CLI package has no remotion executable');const cli=resolve(dirname(cliPackage),bin);if(!existsSync(cli))fail('Remotion CLI entry missing');
if(!existsSync(audio)||!existsSync(timings))fail('Final narration/mix and verified shot timings are required: public/audio/mix.wav and timings.json. Refusing silent or draft export.');
const plan=validateTimings(JSON.parse(readFileSync(timings,'utf8')));const total=plan.reduce((n,s)=>n+s.frames,0);const stream=probe(audio).streams.find(s=>s.codec_type==='audio');if(!stream||Math.abs(Number(stream.duration)-total/FPS)>1/FPS)fail('Audio length must match shot timeline within one frame.');
const srcFiles=readdirSync(join(root,'src')).sort().map(f=>join(root,'src',f));const signature=createHash('sha256').update([...srcFiles,join(root,'package-lock.json'),timings,audio].map(hash).join('\n')).digest('hex');
const manifestPath=join(out,'render-manifest.json');const old=existsSync(manifestPath)?JSON.parse(readFileSync(manifestPath,'utf8')):{};const state=old.signature===signature?old:{signature,shots:{}};
const gl=process.env.REMOTION_GL||'angle';if(!['angle','egl','swiftshader','vulkan','angle-egl'].includes(gl))fail('Invalid REMOTION_GL');
for(const s of plan){const dest=join(out,`${s.id}.mp4`);const previous=state.shots[s.id];if(previous&&existsSync(dest)&&previous.sha256===hash(dest)){verifyVideo(dest,s.frames);console.log(`Reusing verified ${s.id}`);continue;}
 const staging=join(out,`${s.id}.partial.mp4`);if(existsSync(staging))unlinkSync(staging);const props=join(out,`${s.id}.props.json`);atomic(props,{shot:s.id,frames:s.frames});
 run(process.execPath,[cli,'render','src/index.jsx',`ANC-${s.id}`,staging,`--props=${props}`,'--codec=h264','--crf=16',`--gl=${gl}`,'--concurrency=1','--overwrite']);verifyVideo(staging,s.frames);renameSync(staging,dest);state.shots[s.id]={frames:s.frames,sha256:hash(dest),status:'technical-check-passed; creative-review-required'};atomic(manifestPath,state);
}
const concat=join(out,'concat.txt');writeFileSync(concat,plan.map(s=>`file '${s.id}.mp4'`).join('\n')+'\n');const candidate=join(out,'anc-candidate.mp4'),staging=join(out,'anc-candidate.partial.mp4');run('ffmpeg',['-y','-f','concat','-safe','0','-i',concat,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',staging]);verifyVideo(staging,total);const final=probe(staging);if(!final.streams.some(s=>s.codec_type==='audio'))fail('Missing audio track');renameSync(staging,candidate);state.candidate={sha256:hash(candidate),frames:total,creativeApproved:false};atomic(manifestPath,state);console.log(`Candidate: ${candidate}. Not approved until full audiovisual review.`);
