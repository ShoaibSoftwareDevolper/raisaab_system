import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Frameflow — Website to video',description:'Turn your website into a story worth watching.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
