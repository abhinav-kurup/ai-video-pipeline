import React,{useMemo,useLayoutEffect} from 'react';
import * as T from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer,Bloom,DepthOfField} from '@react-three/postprocessing';
import {ease,lerp3,phase,pressure} from './timeline.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
function Box({p,s,c,metal=0,rough=.65,emissive,rotation=[0,0,0],map}){return <mesh position={p} rotation={rotation} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} metalness={metal} roughness={rough} map={map} emissive={emissive||'#000000'} emissiveIntensity={emissive?2:0}/></mesh>}
function Ball({p,s,c,metal=0}){return <mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color={c} roughness={.48} metalness={metal}/></mesh>}
function Ring({p,r,t,c,rotation=[0,0,0],metal=.1,scale=[1,1,1]}){return <mesh position={p} rotation={rotation} scale={scale} castShadow receiveShadow><torusGeometry args={[r,t,16,80]}/><meshStandardMaterial color={c} metalness={metal} roughness={.42}/></mesh>}
function Tube({points,r=.025,c='#d3b27a',metal=.4,glow=false}){const geo=useMemo(()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(16,points.length*3),r,8,false),[JSON.stringify(points),r]);return <mesh geometry={geo}><meshStandardMaterial color={c} metalness={metal} roughness={.42} emissive={glow?c:'#000000'} emissiveIntensity={glow?2:0}/></mesh>}
function useCloth(){return useMemo(()=>{const n=128, data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=(y*n+x)*4;let v=175+22*Math.sin(x*Math.PI/2)+19*Math.cos(y*Math.PI/2)+9*Math.sin(x*13+y*17);data.set([v,v,v,255],i)}const tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4);tex.needsUpdate=true;return tex},[])}
function Limb({a,b,r,c}){const [mid,rot,len]=useMemo(()=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);return [av.clone().add(bv).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),d.length()]},[JSON.stringify(a),JSON.stringify(b)]);return <mesh position={mid} quaternion={rot} castShadow><capsuleGeometry args={[r,Math.max(.01,len-2*r),8,16]}/><meshStandardMaterial color={c}/></mesh>}
function Headphones({open=0,inside=false}){const sideRot=[0,Math.PI/2,0];const shift=open*.9;return <group>
 <Tube points={range(31).map(i=>{const a=Math.PI*i/30;return [1.02*Math.cos(a),1.16*Math.sin(a)+.18,0]})} r={.105} c="#20354f" metal={.45}/>
 <Tube points={range(25).map(i=>{const a=.23+(Math.PI-.46)*i/24;return [.91*Math.cos(a),1.04*Math.sin(a)+.18,0]})} r={.085} c="#37475b" metal={0}/>
 {[-1,1].map(sign=><group key={sign} position={[sign*.97,-.12,0]}>
  <Box p={[sign*.08,.44,0]} s={[.13,.4,.19]} c="#a9c5d7" metal={.7}/>
  <Ball p={[0,0,0]} s={[.25,.48,.39]} c="#233b56" metal={.35}/>
  <Ring p={[-sign*.21,0,0]} r={.34} t={.105} c="#18232e" rotation={sideRot} scale={[1,1.16,1]}/>
  {(!inside||sign<0)&&<Ball p={[sign*.15,0,0]} s={[.16,.43,.35]} c="#31526d" metal={.55}/>}
  {sign===1&&inside&&<group position={[.22,0,0]}>
   <group position={[shift,0,0]}><Ring p={[0,0,0]} r={.32} t={.035} c="#b6c4cd" rotation={sideRot}/><Ball p={[.04,0,0]} s={[.07,.31,.31]} c="#41576b" metal={.3}/>{range(32).map(i=><Ball key={i} p={[.09,.28*Math.cos(i*Math.PI/16),.28*Math.sin(i*Math.PI/16)]} s={[.018,.012,.012]} c="#16222d"/>)}</group>
   <group position={[shift*.55,0,0]}><Board/><Box p={[.09,.28,.2]} s={[.1,.075,.075]} c="#d3b27a" metal={.7}/><Ball p={[.15,.28,.2]} s={[.022,.022,.022]} c="#151b23"/></group>
   <group position={[shift*.1,0,0]}><Driver/></group>
  </group>}
  {range(5).map(i=><Ball key={i} p={[sign*.29,.19+i*.035,.19]} s={[.013,.013,.013]} c="#152230"/>)}
 </group>)}
 </group>}
function Board(){return <group><Box p={[0,0,0]} s={[.055,.57,.48]} c="#195746" metal={.15}/><Box p={[.05,0,0]} s={[.065,.17,.18]} c="#152b3e" metal={.35}/>{range(12).map(i=><group key={i}><Box p={[.055,-.23+i*.039,.12]} s={[.027,.015,.16]} c="#cf9a47" metal={.65}/><Box p={[.055,-.23+i*.039,-.12]} s={[.027,.015,.16]} c="#cf9a47" metal={.65}/></group>)}{range(10).map(i=><Box key={i} p={[.06,-.2+.09*(i%5),i<5?-.19:.19]} s={[.06,.039,.05]} c={i%3===0?'#c8b790':'#263746'} metal={.35}/>)}</group>}
function Driver({osc=0}){return <group><Ring p={[0,0,0]} r={.26} t={.045} c="#a4abb8" rotation={[0,Math.PI/2,0]} metal={.8}/><Ball p={[-.025+osc,0,0]} s={[.048,.24,.24]} c="#53788a" metal={.5}/><Ring p={[.035,0,0]} r={.16} t={.025} c="#cf8a48" rotation={[0,Math.PI/2,0]} metal={.7}/><Ball p={[.055,0,0]} s={[.045,.09,.09]} c="#1c2634"/></group>}
function Passenger({u,shot}){const wear=shot==='A01'?ease((u-.18)/.7):1;const relaxed=shot==='A07'||shot==='A06';const blink=Math.abs((u*4.7)%1-.5)<.055?.12:1;const vibration=.009*Math.sin(u*60);const cloth=useCloth();return <group position={[0,vibration,0]}>
 <group position={[0,1.3,0]}><Ball p={[0,0,0]} s={[.45,.56,.26]} c="#d99a65"/><Box p={[0,-.22,0]} s={[.65,.32,.39]} c="#d99a65" map={cloth}/><Ball p={[0,.34,0]} s={[.12,.19,.12]} c="#b67555"/></group>
 <group position={[0,2.02,0]} rotation={[.02*Math.sin(u*3),-.12+.08*wear,0]}>
  <Ball p={[0,0,0]} s={[.39,.45,.32]} c="#dca77e"/><Ball p={[0,.2,-.06]} s={[.40,.30,.33]} c="#263345"/>
  {range(8).map(i=><Ball key={i} p={[-.27+i*.077,.29-.035*Math.sin(i),.13]} s={[.11,.13,.13]} c="#263345"/>)}
  {[-1,1].map(s=><group key={s}><Ball p={[s*.145,.035,.291]} s={[.058,.068*blink,.022]} c="#f7e6d7"/><Ball p={[s*.143+.012,.035,.311]} s={[.022,.039*blink,.013]} c="#263345"/><Ball p={[s*.37,-.02,0]} s={[.07,.11,.065]} c="#c98b64"/></group>)}
  <Ball p={[0,-.06,.325]} s={[.046,.055,.043]} c="#d79770"/><Tube points={[[-.105,-.17,.272],[0,relaxed?-.20:-.17,.31],[.105,-.17,.272]]} c="#743f40" r={.012}/>
  <group position={[0,.025+(.86*(1-wear)),.02+.12*(1-wear)]} scale={.41}><Headphones/></group>
 </group>
 {[-1,1].map(s=>{const shoulder=[s*.36,1.55,0],elbow=[s*(.6-.05*wear),1.13+.25*(1-wear),.2],hand=[s*(.42+.1*(1-wear)),1.2+(.9*(1-wear)),.23];return <group key={s}><Limb a={shoulder} b={elbow} r={.12} c="#d99a65"/><Limb a={elbow} b={hand} r={.075} c="#dca77e"/><Ball p={hand} s={[.085,.095,.07]} c="#dca77e"/><Limb a={[s*.18,1.02,0]} b={[s*.23,.7,.56]} r={.16} c="#344c68"/><Limb a={[s*.23,.7,.56]} b={[s*.23,.14,.61]} r={.125} c="#344c68"/><Ball p={[s*.23,.1,.75]} s={[.14,.09,.24]} c="#263345"/></group>})}
 </group>}
function Train({u,shot}){const cloth=useCloth();return <group>
 <Box p={[0,-.13,0]} s={[7,.24,15]} c="#385264"/><Box p={[0,3.7,0]} s={[7,.25,15]} c="#d9c1a6"/>
 <Box p={[-2.2,.38,0]} s={[1.0,.28,1.05]} c="#1e5267" map={cloth}/><Box p={[0,.72,-.42]} s={[1.45,1.3,.24]} c="#22566e" map={cloth}/><Box p={[0,.61,.06]} s={[1.45,.22,1.03]} c="#2a6c82" map={cloth}/>
 {range(5).map(i=><group key={i} position={[0,0,-2.4-i*2.45]}><Box p={[1.6,.72,0]} s={[1.2,1.45,.23]} c="#23576d" map={cloth}/><Box p={[1.6,.61,.52]} s={[1.2,.25,.96]} c="#347b88" map={cloth}/><Box p={[-1.6,.72,0]} s={[1.2,1.45,.23]} c="#23576d" map={cloth}/><Box p={[-1.6,.61,.52]} s={[1.2,.25,.96]} c="#347b88" map={cloth}/></group>)}
 {range(7).map(i=><group key={i} position={[-3.05,0,5-i*2.2]}><Box p={[0,.7,0]} s={[.18,1.4,2.2]} c="#bc8c69"/><Box p={[0,3.35,0]} s={[.18,.56,2.2]} c="#bc8c69"/><Box p={[0,2.13,-1.01]} s={[.22,1.62,.22]} c="#e0c8a3"/><Box p={[0,1.39,0]} s={[.36,.09,2.17]} c="#f2d6af"/><Box p={[0,2.96,0]} s={[.32,.1,2.17]} c="#d6bd9a"/></group>)}
 {range(11).map(i=><group key={i} position={[-5.5,0,((i*3.4+u*18)%37)-23]}><Box p={[0,.7,0]} s={[.7,1.6,1.4]} c="#5a8792"/><Box p={[0,2.1,0]} s={[.8,1.1,1.6]} c="#799fa1"/><Box p={[0,2.9,0]} s={[1,.18,1.9]} c="#caaa83"/></group>)}
 {range(5).map(i=><group key={i} position={[0,3.45,4-i*3]}><Box p={[0,0,0]} s={[1.2,.07,.5]} c="#fff0ce" emissive="#e3ba7d"/><Tube points={[[-2.3,-.15,0],[-2.3,-.35,0],[-2.3,-.5,.15]]} c="#b3c5ca" r={.028}/></group>)}
 <Passenger u={u} shot={shot}/>
 {shot==='A06'&&<group position={[1.9,0,-1.8]} rotation={[0,-.25,0]}><Ball p={[0,2.15,0]} s={[.32,.39,.31]} c="#a76d4c"/><Ball p={[0,1.36,0]} s={[.46,.6,.3]} c="#996448"/><Ball p={[0,2.08,.29]} s={[.09,.05+.12*ease((u-.5)/.15),.022]} c="#613b35"/></group>}
 </group>}
function Macro({u,shot}){const reveal=ease(u*1.8);return <group rotation={[0,-.15+.25*u,0]}>
 <Headphones open={shot==='A03'?reveal:1} inside/>
 {shot==='A04'&&<group position={[1.7,-.12,0]}>{range(12).map(i=>{const k=(u*2+i/12)%1;return <Ball key={i} p={[.02,-.24+.48*k,.16*Math.sin(k*Math.PI)]} s={[.015,.015,.015]} c="#f0be65"/>})}</group>}
 {shot==='A05'&&<group position={[1.3,-.12,0]}><Driver osc={.013*Math.sin(u*90)}/>{range(18).map(i=>{const x=-.9+i*.05;const q=pressure(x,u*4,ease((u-.25)/.4));return <group key={i}>{range(9).map(j=><Ball key={j} p={[x+q.residual*.035,(j-4)*.045,.07*Math.sin(j)]} s={[.012,.012,.012]} c="#8ce7ef"/>)}</group>})}</group>}
 </group>}
const paths={A01:[[3.3,2.55,5.8],[2.6,2.35,4.7],[0,1.55,0],40],A02:[[2.6,2.35,4.7],[1.4,2.2,2.9],[0,2.04,0],38],A03:[[3.7,2,4.2],[3.3,.8,2.1],[.9,.18,0],38],A04:[[3.3,.8,2.1],[3.25,.35,1.15],[1.55,-.1,0],34],A05:[[3.15,.38,1.2],[2.75,.2,1.5],[1.18,-.12,0],35],A06:[[2.9,2.5,4.7],[2.3,2.25,4.1],[.3,1.7,-.1],42],A07:[[2.3,2.25,4.1],[1.7,2.15,3.1],[0,2,0],38]};
function Scene({shot,frames}){const f=useCurrentFrame(),u=phase(f,frames),macro=['A03','A04','A05'].includes(shot);const {camera}=useThree();const [a,b,target,fov]=paths[shot];const pos=lerp3(a,b,.08*u+.92*ease(u));useLayoutEffect(()=>{camera.position.set(...pos);camera.lookAt(...target);camera.fov=fov;camera.updateProjectionMatrix()},[camera,...pos,...target,fov]);return <>
 <color attach="background" args={[macro?'#162839':'#a6c1ce']}/><fog attach="fog" args={[macro?'#162839':'#a6c1ce',macro?9:8,macro?25:35]}/><hemisphereLight args={['#d7eaff','#3c405d',1.5]}/><directionalLight position={[-3,5,4]} color="#ffd0a1" intensity={3.1} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7}/><directionalLight position={[3,2,-4]} color="#78bce7" intensity={2.2}/><pointLight position={[1,2,3]} color="#eed6bd" intensity={10}/>
 {macro?<Macro u={u} shot={shot}/>:<Train u={u} shot={shot}/>}
 <EffectComposer multisampling={4}><DepthOfField target={target} focusDistance={0} focalLength={macro ? .07 : .06} bokehScale={macro?2:2.5}/><Bloom luminanceThreshold={1.1} intensity={.35} mipmapBlur/></EffectComposer>
 </>}
export function EpisodeShot({shot,frames}){const {width,height}=useVideoConfig();return <AbsoluteFill><ThreeCanvas width={width} height={height} shadows camera={{fov:40,near:.05,far:80}} gl={{antialias:true,powerPreference:'high-performance',toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.05}}><Scene shot={shot} frames={frames}/></ThreeCanvas></AbsoluteFill>}
