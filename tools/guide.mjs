export function guideIssues(text){
 const errors=[]
 const blocks=text.split(/^## (START|END) PROMPT[ \t]*\r?$/gm)
 if(blocks.length!==5||blocks[1]!=='START'||blocks[3]!=='END'||blocks[2].trim().length<600)
  errors.push('Include exactly one complete master prompt between START PROMPT and END PROMPT')
 if(!/\b(?:from scratch|empty (?:folder|directory)|blank (?:folder|project))\b/i.test(blocks[2]||''))
  errors.push('Start the prompt from scratch')
 if(/\{\{[^}]+\}\}/.test(text))errors.push('Replace all starter placeholders')
 if(/github\.com|gitlab\.com|bitbucket\.org|\bgit\s+clone|\brepo(?:sitory)?\b|\/Users\/|\/home\/|[a-z]:\\Users\\|file:\/\/|localhost|127\.0\.0\.1/i.test(text))errors.push('Remove source and local machine references')
 return errors
}
