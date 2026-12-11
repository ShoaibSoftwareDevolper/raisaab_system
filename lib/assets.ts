import fs from 'node:fs';
import path from 'node:path';
export const ASSET_ROOT=path.resolve(process.cwd(),'public/assets');
export function assetPath(relative:string){const root=fs.realpathSync(ASSET_ROOT);const target=fs.realpathSync(path.resolve(root,relative));if(!target.startsWith(root+path.sep)||!fs.statSync(target).isFile())throw new Error('Asset must be a file inside public/assets.');return target;}
