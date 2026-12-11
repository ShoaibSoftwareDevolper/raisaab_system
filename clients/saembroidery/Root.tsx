import React from 'react';
import {Composition,registerRoot} from 'remotion';
import Video,{TOTAL_SECONDS} from './Composition';
import type {VideoProps} from '../../remotion/Film';
const defaults:VideoProps={scenes:[],captures:[],assets:[],base:'',brand:'SA Embroidery',website:'https://saembroidery.com',portrait:true,music:'',demo:false,sounds:[]};
function Root(){return <Composition id="AgentVideo" component={Video} defaultProps={defaults} fps={30} width={1080} height={1920} durationInFrames={Math.round(TOTAL_SECONDS*30)}/>;}
registerRoot(Root);
