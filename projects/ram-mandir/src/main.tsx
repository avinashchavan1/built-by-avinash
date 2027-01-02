import '../../../shared/start'
import {createRoot} from 'react-dom/client'
import {App} from './core/App'
import project from '../project.json'
import './ui/style.css'

document.title=project.title
const message=document.querySelector('#arrival p')
if(message)message.textContent='Preparing the temple…'
if(import.meta.env.DEV){
 document.getElementById('arrival')?.classList.add('ready')
 document.querySelector('#arrival output')?.remove()
}
// Let the browser paint the loading screen before building the scene.
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 createRoot(document.getElementById('root')!).render(<App title={project.title}/>)
}))
