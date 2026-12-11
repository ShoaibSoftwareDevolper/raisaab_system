import {saveSettings,readSettings} from '../lib/store';
// Read credentials from stdin without writing them to source or logs.
if(process.stdin.isTTY)process.stdin.setRawMode(true);
process.stdout.write('Ready for server configuration. Input is hidden.\n');
let input='';process.stdin.setEncoding('utf8');process.stdin.on('data',chunk=>{input+=chunk;if(input.includes('\n')){try{const data=JSON.parse(input.trim());const old=readSettings();saveSettings({groqKey:data.groqKey||old.groqKey,elevenKey:data.elevenKey||old.elevenKey,model:data.model||old.model});process.stdout.write('Server keys configured.\n');process.exit(0);}catch{process.stderr.write('Configuration input was invalid.\n');process.exit(1);}}});
