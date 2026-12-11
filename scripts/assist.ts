import {getProject} from '../lib/store';
import {storyboard} from '../lib/providers';
// Optional suggestions only. This never changes or renders a project.
async function main(){if(!process.argv[2])throw new Error('Pass a project ID for optional Groq suggestions.');console.log(JSON.stringify(await storyboard(getProject(process.argv[2])),null,2));}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
