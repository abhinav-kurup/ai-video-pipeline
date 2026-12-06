export const FPS = 30;
export const WIDTH = 1080, HEIGHT = 1920;
export const shots = [
 ['A01', 5, 'Your headphones can make a noisy train quieter by making more noise.'],
 ['A02', 6, 'Imagine sitting beside a roaring engine. You put your headphones on, but that low rumble still gets through.'],
 ['A03', 8, 'Inside the earcup, a tiny microphone listens to the outside noise.'],
 ['A04', 8, 'A processor estimates the sound that will reach your ear, and tells the speaker to produce an opposing pressure wave.'],
 ['A05', 11, 'When the incoming wave pushes the air one way, the new wave pushes it the other. Where they match up, the pressure changes shrink.'],
 ['A06', 7, 'It works especially well on steady, low-frequency sounds. A sudden shout is much harder to predict.'],
 ['A07', 6, 'So that quiet is not just a wall around your ears. It is sound fighting sound, right where you are listening.'],
].map(([id, seconds, narration])=>({id,frames:seconds*FPS,narration}));
export const clamp=(x)=>Math.max(0,Math.min(1,x));
export const ease=(x)=>{x=clamp(x);return x*x*x*(x*(6*x-15)+10)};
export const mix=(a,b,t)=>a+(b-a)*t;
export const lerp3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
export function phase(frame,frames){if(!Number.isInteger(frame)||!Number.isInteger(frames)||frames<2||frame<0||frame>=frames)throw Error('Invalid frame');return frame/(frames-1)}
export function pressure(x,t,cancel){const incident=Math.sin(x*4-t*8);const anti=-incident*clamp(cancel);return {incident,anti,residual:incident+anti}}
export function validateTimings(timings){if(!Array.isArray(timings)||timings.length!==shots.length)throw Error('Expected seven timing entries');return timings.map((entry,i)=>{if(entry.id!==shots[i].id||!Number.isInteger(entry.frames)||entry.frames<FPS||entry.frames>FPS*25)throw Error(`Invalid timing: ${shots[i].id}`);return {...shots[i],frames:entry.frames}})}
