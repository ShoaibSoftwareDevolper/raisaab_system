import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {Film,type VideoProps} from './Film';
const frames=(scene:VideoProps['scenes'][number])=>Math.ceil(scene.duration*30);
const defaults:VideoProps={scenes:[],captures:[],assets:[],base:'',brand:'Frameflow',website:'',portrait:false,music:'',demo:false};
function Root(){return <Composition id="WebsiteFilm" component={Film} defaultProps={defaults} durationInFrames={300} fps={30} width={1920} height={1080} calculateMetadata={({props})=>({durationInFrames:Math.max(1,props.scenes.reduce((sum,s)=>sum+frames(s),0)),width:props.portrait?1080:1920,height:props.portrait?1920:1080})}/>;}
registerRoot(Root);
