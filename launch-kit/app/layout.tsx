import {backlog} from './ideas/backlog'
import './globals.css'
import {StudioShell} from './shell'
export const metadata={title:'Creator Launch Kit · Built by Avinash',robots:{index:false,follow:false}}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body><StudioShell ideaCount={backlog.length}>{children}</StudioShell></body></html>
}
