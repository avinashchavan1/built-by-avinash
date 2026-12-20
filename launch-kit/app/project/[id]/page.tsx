import {PROJECTS} from '../../projects'
import {notFound} from 'next/navigation'
import {Kit} from '../../kit'
export const generateStaticParams=()=>PROJECTS.map(({id})=>({id}))
export default async function ProjectPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const index=PROJECTS.findIndex(p=>p.id===id)
 if(index<0)notFound()
 return <Kit key={id} index={index}/>
}
