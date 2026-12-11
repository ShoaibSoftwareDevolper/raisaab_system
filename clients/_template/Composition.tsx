import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {VideoProps} from '../../remotion/Film';

// New client video. Client files: public/assets/clients/<client>/ (staticFile('assets/clients/<client>/...')).
export const TOTAL_SECONDS=10;
export default function Video(_props:VideoProps){return <AbsoluteFill style={{background:'#000'}}/>;}
