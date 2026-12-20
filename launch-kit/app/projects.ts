export type Master={file:string,role:string,spec:string,path:string}
export type Project={
 id:string,number:string,title:string,tagline:string,hero:string,cover:string,
 emoji:string,keyword:string,live:string,doc:string,preview?:string,dialogue:[string,string],
 caption:string,dm:string,replies:[string,string,string,string],opening:string,
 masters:Master[],ideas:string[]
}
export const PROJECTS:Project[]=[
 {id:'aurelle',number:'001',title:'Aurelle Cinema',tagline:'Walk through a Bengaluru cinema and try all 180 recliners before booking.',
 hero:'/aurelle.webp',cover:'/aurelle-cover.jpg',emoji:'🍿',keyword:'CINEMA',live:'https://builtbyavinash-aurelle.vercel.app',doc:'https://docs.google.com/document/d/1NVq7evoUCKDBg2lHVix59KLyKFWVWZ3fzZ8-DuPKlx0/edit',
 preview:process.env.NEXT_PUBLIC_STATIC_KIT==='1'?undefined:'https://aurelle-by-avinash.caringhornbill128.chatgpt.site',
 dialogue:['Why are we still guessing from a seat map?','When we could sit there first. 👀'],
 caption:`What if BookMyShow let you try your seat before booking it? 🍿

I built a 3D cinema you can walk through in your browser. Scroll past the popcorn counter, through the double doors and over 180 recliners.

Pick two seats. Compare the views side by side. Dim the lights and take home a souvenir ticket.

Which seat are you picking for opening night?

Comment CINEMA and I’ll DM you the site and my step-by-step build guide.

#BuiltByAvinash #ThreeJS #CreativeCoding #WebDesign`,
 dm:'Hey! 🍿 Thanks for commenting CINEMA. Here’s Aurelle and my complete build guide. Try comparing a front corner seat with the middle of row F. Headphones on, lights down!',
 replies:['Check your DMs for Aurelle 🍿','Look in Message Requests if you missed it 🎬','Which row would you pick? Check your inbox!','Your cinema walkthrough and guide are in the chat ✨'],
 opening:'Want to try the cinema and see how I built it? Tap below for both links. 🍿',
 masters:[{file:'trailer.mp4',role:'Solar Drift · original projection',spec:'1144 × 480 · 18 s · 4.7 MiB',path:'projects/aurelle/solar/trailer.mp4'},{file:'Aurelle-Reel.mp4',role:'Private cut · original trailer',spec:'720 × 1280 · 22 s · 15.7 MiB',path:'../outputs/Aurelle-Reel.mp4'}],
 ideas:['F9 vs A1 with the same film frame','Show how the projector colours the walls','From a flat seat map to a seated view']},
 {id:'motera',number:'002',title:'Motera Stadium',tagline:'From the Ahmedabad skyline to your seat at the boundary.',
 hero:'/motera.jpg',cover:'/motera-cover.jpg',emoji:'🏏',keyword:'MOTERA',live:'',doc:'',
 dialogue:['Everyone wants a stadium ticket.','I want to know if I can see the pitch. 🏏'],
 caption:'Which stand would you pick for the last over? 🏏\n\nI built a browser tour of Motera. Fly over the roof, choose a section and check the view from your seat.\n\nComment MOTERA for the site and build guide.\n\n#BuiltByAvinash #ThreeJS #Cricket',
 dm:'Thanks for commenting MOTERA! Try the stadium tour on desktop and compare two stands. The build guide is below.',
 replies:['Check your inbox 🏏','Your stadium tour is in Message Requests!','See you at the boundary. Check your DMs!','The tour and guide are in your inbox.'],
 opening:'Ready to pick a stand? Tap below for the Motera walkthrough and build guide.',
 masters:[],ideas:['Compare the upper tier with the boundary','Follow the ball from a spectator’s seat']}
]
export const profile='https://instagram.com/builtbyavinash'
