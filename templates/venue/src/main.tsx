import '../../../shared/start'
import {createRoot} from 'react-dom/client'
import {App} from './core/App'
import project from '../project.json'
import './ui/style.css'

document.title=project.title
createRoot(document.getElementById('root')!).render(<App title={project.title}/>)
