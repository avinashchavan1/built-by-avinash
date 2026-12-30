// Run before any scene reads the URL or initial camera position. A new
// direct link is intentional. Reloading that same tab starts a fresh walk.
export function startJourney(){
 const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined
 history.scrollRestoration='manual'
 if(navigation?.type==='reload'&&location.hash){
  history.replaceState(history.state,'',location.pathname+location.search)
 }
 window.scrollTo({left:0,top:0,behavior:'instant'})
 return navigation?.type==='reload'
}
export const reloaded=startJourney()
