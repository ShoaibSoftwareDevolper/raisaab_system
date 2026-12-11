import {registerRoot} from 'remotion';
import spec from './reel.json';
import edl from './edl.json';
import {reelRoot} from '../../../remotion/reel/Reel';
import type {ReelSpec} from '../../../remotion/reel/spec';
registerRoot(reelRoot(spec as unknown as ReelSpec,edl));
