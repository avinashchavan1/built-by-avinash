import {redirect} from 'next/navigation';import {PROJECTS} from './projects';export default function Home(){redirect('/project/'+PROJECTS[0].id)}
