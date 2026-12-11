import {spawn} from 'node:child_process';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
const probe=net.createServer();probe.once('error',()=>{console.log('Frameflow may already be running: http://127.0.0.1:3400');process.exit(0);});probe.listen(3400,'127.0.0.1',()=>probe.close(start));
function start(){const production=fs.existsSync('.next/BUILD_ID');const children=[spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),production?'start':'dev','--hostname','127.0.0.1','--port','3400'],{stdio:'inherit'}),spawn(process.execPath,['--import','tsx','worker/index.ts'],{stdio:'inherit'})];let closing=false;const close=()=>{if(closing)return;closing=true;children.forEach(c=>c.kill('SIGTERM'));};process.on('SIGINT',close);process.on('SIGTERM',close);children.forEach(c=>c.on('exit',code=>{if(!closing){close();process.exitCode=code||0;}}));console.log('\nFrameflow Studio · http://127.0.0.1:3400\n');}
