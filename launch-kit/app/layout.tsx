import './globals.css'
import {StudioShell} from './shell'
export const metadata={title:'Creator Launch Kit · Built by Avinash',robots:{index:false,follow:false}}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><body><StudioShell>{children}</StudioShell></body></html>
}
