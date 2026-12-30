import {backlog} from './backlog'
import Vault from './vault'
import {Collection} from '../collection'

export default function Page(){
 return <>
  <h1 className="text-3xl font-semibold mb-2">Idea Vault</h1>
  <Vault ideas={backlog}/>
  <details className="mt-8">
   <summary className="cursor-pointer text-zinc-300 py-3">More ideas from released projects</summary>
   <Collection title="Project ideas"/>
  </details>
 </>
}
