import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {EpisodeShot} from './scene.jsx';
import {FPS,WIDTH,HEIGHT,shots} from './timeline.mjs';
function Root(){return <>{shots.map(s=><Composition key={s.id} id={'ANC-'+s.id} component={EpisodeShot} fps={FPS} width={WIDTH} height={HEIGHT} durationInFrames={s.frames} defaultProps={{shot:s.id,frames:s.frames}} calculateMetadata={({props})=>({durationInFrames:props.frames})}/>)}</>}
registerRoot(Root);
