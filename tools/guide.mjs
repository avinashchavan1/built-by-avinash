export function guideIssues(text,{guideVersion=1}={}){
 const errors=[]
 const blocks=text.split(/^## (START|END) PROMPT[ \t]*\r?$/gm)
 if(blocks.length!==5||blocks[1]!=='START'||blocks[3]!=='END'||blocks[2].trim().length<600)
  errors.push('Include exactly one complete master prompt between START PROMPT and END PROMPT')
 if(!/\b(?:from scratch|empty (?:folder|directory)|blank (?:folder|project))\b/i.test(blocks[2]||''))
  errors.push('Start the prompt from scratch')
 if(/\{\{[^}]+\}\}/.test(text))errors.push('Replace all starter placeholders')
 if(/github\.com|gitlab\.com|bitbucket\.org|\bgit\s+clone|\brepo(?:sitory)?\b|\/Users\/|\/home\/|[a-z]:\\Users\\|file:\/\/|localhost|127\.0\.0\.1/i.test(text))errors.push('Remove source and local machine references')
 if(guideVersion>=2 && blocks.length===5){
  const sections=blocks[2].split(/^## /m).slice(1)
  const seen=new Set()
  for(let i=1;i<=14;i++){
   const number=String(i).padStart(2,'0')
   const section=sections[i-1]||''
   const [title,...lines]=section.split('\n')
   const body=lines.join(' ').replace(/\s+/g,' ').trim()
   if(!title.startsWith(number+' '))errors.push('Include numbered section '+number+' in order inside the master prompt')
   if(body.length<200 || seen.has(body))errors.push('Write distinct implementation details for section '+number+' (at least 200 characters)')
   seen.add(body)
  }
  if(!/^## .+$/m.test(blocks[4]) || blocks[4].replace(/^## .*$/gm,'').trim().length<100)
   errors.push('Include project-specific troubleshooting prompts after END PROMPT')
 }
 return errors
}
