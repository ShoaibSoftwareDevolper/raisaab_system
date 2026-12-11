import React from 'react';
import {Composition,registerRoot} from 'remotion';
import Video,{TOTAL_SECONDS} from './Composition';
import type {VideoProps} from '../../remotion/Film';
const defaults:VideoProps={scenes:[],captures:[],assets:[],base:'',brand:'',website:'',portrait:true,music:'',demo:false,sounds:[]};
// The ad runs on its own authored timeline (see TOTAL_SECONDS in Composition.tsx).
function Root(){return <Composition id="AgentVideo" component={Video} defaultProps={defaults} fps={30} width={1080} height={1920} durationInFrames={Math.round(TOTAL_SECONDS*30)} calculateMetadata={({props})=>({durationInFrames:Math.round(TOTAL_SECONDS*30),width:props.portrait?1080:1920,height:props.portrait?1920:1080})}/>;}
registerRoot(Root);
