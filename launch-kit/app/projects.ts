export type Master={file:string,role:string,spec:string,path:string}
export type Project={
 draft?:boolean,id:string,number:string,title:string,tagline:string,hero:string,cover:string,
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
 masters:[{file:'trailer.mp4',role:'Solar Drift · original projection',spec:'1144 × 480 · 18 s · 4.7 MiB',path:'projects/aurelle/solar/trailer.mp4'},{file:'Aurelle-Reel.mp4',role:'Private cut · original trailer',spec:'720 × 1280 · 22 s · 15.7 MiB',path:'outputs/Aurelle-Reel.mp4'}],
 ideas:['F9 vs A1 with the same film frame','Show how the projector colours the walls','From a flat seat map to a seated view']},
 {id:'motera',number:'002',title:'Motera Stadium',tagline:'From the Ahmedabad skyline to your seat at the boundary.',
 hero:'/motera.jpg',cover:'/motera-cover.jpg',emoji:'🏏',keyword:'MOTERA',live:'https://builtbyavinash-motera.vercel.app',doc:'https://docs.google.com/document/d/1vU6AsfnXkYFbGgTiAF6cDsZLX-kKWtKZQJ5EWDM9GeA/edit',
 dialogue:['Everyone wants a stadium ticket.','I want to know if I can see the pitch. 🏏'],
 caption:'Which stand would you pick for the last over? 🏏\n\nI built a browser tour of Motera. Fly over the roof, choose a section and check the view from your seat.\n\nComment MOTERA for the site and build guide.\n\n#BuiltByAvinash #ThreeJS #Cricket',
 dm:'Thanks for commenting MOTERA! Try the stadium tour on desktop and compare two stands. The build guide is below.',
 replies:['Check your inbox 🏏','Your stadium tour is in Message Requests!','See you at the boundary. Check your DMs!','The tour and guide are in your inbox.'],
 opening:'Ready to pick a stand? Tap below for the Motera walkthrough and build guide.',
 masters:[{file:'motera-reel.mp4',role:'Stadium walkthrough',spec:'1080 × 1920 · 24 fps',path:'outputs/motera-reel.mp4'}],ideas:['Compare the upper tier with the boundary','Follow the ball from a spectator’s seat']},
 {id:'vande',number:'003',title:'Vande Bharat Sleeper',tagline:'Travel from Bangalore to Mumbai aboard a Vande Bharat Sleeper concept.',
 hero:'/vande.jpg',cover:'/vande-cover.jpg',emoji:'🚆',keyword:'VANDE',live:'https://builtbyavinash-vande.vercel.app',doc:'https://docs.google.com/document/d/1tkFKdtfVTpZS0J3fjTRm2i5l9CCwc5qltrJBbn6WCRU/edit',
 dialogue:['Upper berth or side lower?','Walk through the coach before you decide.'],
 caption:`I built an overnight train ride you can scroll through. 🚆

Walk from KSR Bengaluru to Platform 5 and board the Vande Bharat Sleeper. Compare the 3 Tier and 2 Tier bays, watch dusk settle over the fields, then visit the driving cab after arrival in Mumbai.

Which berth would you choose? Comment VANDE for the interactive concept and build guide.

#VandeBharat #Bengaluru #Mumbai #ThreeJS #BuiltByAvinash`,
 dm:'Thanks for commenting VANDE! Here’s the interactive train concept and my guide to building it. Try the side berth at dusk.',
 opening:'Want to step aboard and see how the journey was built?',
 replies:['The train tour is in your inbox 🚆','Check your DMs for the build guide.','Sent both links. Which berth did you pick?','Look in Message Requests for the walkthrough.'],
 masters:[{file:'vande-reel.mp4',role:'Bangalore to Mumbai',spec:'1080 × 1920 · 24 fps',path:'outputs/vande-reel.mp4'},{file:'journey.mp4',role:'Optional local journey',spec:'3840 × 2160 · 120 fps · HEVC',path:'projects/vande/public/ride/journey.mp4'}],
 ideas:['Compare a side lower berth with the upper bunk','Watch the view outside change from station to farmland','Reverse the boarding shot through the sliding door']},
  {
    "id": "flight",
    "number": "004",
    "title": "Avinash Airlines First Class",
    "tagline": "From the Bengaluru lounge to London Heathrow, through the window of suite 1A.",
    "hero": "/flight.jpg",
    "cover": "/flight-cover.jpg",
    "emoji": "🔥",
    "keyword": "FLIGHT",
    "live": "https://builtbyavinash-flight.vercel.app",
    "doc": "https://docs.google.com/document/d/1tyZeXK9Nxxe8AxaTFz72rgfM_PkA047anTeGa5UWOq8/edit",
    "dialogue": [
      "A : You can’t fly first class by scrolling.",
      "B : Take seat 1A."
    ],
    "caption": "What if your boarding pass to London was a scroll away? ✈️\n\nStart in the Bengaluru lounge. Scan your pass at Gate 01, cross the glass bridge and settle into 1A. Stay up for a drink at the sky bar or sleep through the night. Either way, wake up in time to spot the London Eye.\n\nWhich part would you replay? Comment 🔥 for the flight experience and step-by-step build guide.\n\n#FirstClass #Bengaluru #London #Aviation #WindowSeat #WebDesign #BuiltByAvinash",
    "dm": "Thanks for commenting 🔥 Here’s your boarding pass for Avinash Airlines and the complete build guide. Give the 3D lounge a few seconds to load, then scroll from Bengaluru to Heathrow.",
    "opening": "Want to fly from Bengaluru to London and see how the journey was built?",
    "replies": [
      "Sent both links ✈️",
      "Check your DMs for the flight and the guide.",
      "Your boarding pass is in your inbox. Which view did you like best?",
      "Look in Message Requests for both links."
    ],
    "masters": [
      {
        "file": "A.mp4",
        "role": "Lounge, departures and gate scan",
        "spec": "2880 × 1800 HEVC, 120 fps, local only",
        "path": "projects/flight/public/flight120/A.mp4"
      },
      {
        "file": "B.mp4",
        "role": "Jet bridge, suite 1A and pushback",
        "spec": "2880 × 1800 HEVC, 120 fps, local only",
        "path": "projects/flight/public/flight120/B.mp4"
      },
      {
        "file": "C.mp4",
        "role": "Takeoff, onboard service and London arrival",
        "spec": "2880 × 1800 HEVC, 120 fps, local only",
        "path": "projects/flight/public/flight120/C.mp4"
      },
      {
        "file": "seekA.mp4",
        "role": "Seek frames for Lounge, departures and gate scan",
        "spec": "2880 × 1800 HEVC, every fourth pose, local only",
        "path": "projects/flight/public/flight120/seekA.mp4"
      },
      {
        "file": "seekB.mp4",
        "role": "Seek frames for Jet bridge, suite 1A and pushback",
        "spec": "2880 × 1800 HEVC, every fourth pose, local only",
        "path": "projects/flight/public/flight120/seekB.mp4"
      },
      {
        "file": "seekC.mp4",
        "role": "Seek frames for Takeoff, onboard service and London arrival",
        "spec": "2880 × 1800 HEVC, every fourth pose, local only",
        "path": "projects/flight/public/flight120/seekC.mp4"
      }
    ],
    "ideas": [
      "Reverse the boarding pass scan at Gate 01",
      "Show how dinner service folds away before the walk to the sky bar",
      "Match the London Eye to its reflection in the Thames"
    ]
  },
 {id:'ram-mandir',number:'006',title:'Ram Mandir',tagline:'Explore Ram Mandir in 39 seconds, from the 32 steps to the dusk orbit. Rendered live in 4K at 16:9.',
 hero:'/ram-mandir.jpg',cover:'/ram-mandir-cover.jpg',emoji:'🪔',keyword:'AYODHYA',live:'https://builtbyavinash-ram-mandir.vercel.app/',doc:'https://docs.google.com/document/d/1khYFzSuufh_RXEblLB7NQlhXThoRbML42KT2aEdTNl4/edit',
 dialogue:['Can we stay here for a moment?','Press Space. Take your time for darshan.'],
 caption:`39 seconds from the first glimpse of Ram Mandir to Ayodhya at dusk. 🪔

I built an interactive 3D visit with 18 stops. Climb the 32 steps, look up at the lotus ceiling and stay for Sandhya Aarti.

Your browser renders each frame live in 4K at 16:9. Press Space or tap the faint pause icon to spend longer at any stop.

Comment AYODHYA for the walkthrough and the step-by-step build guide.

#RamMandir #Ayodhya #ThreeJS #BuiltByAvinash`,
 dm:'Here’s the 39-second Ram Mandir visit and my build guide. The loader shows MB and an estimated wait. Tap Begin journey, then press Space or tap the faint icon to pause for darshan. The guide explains how I built the 4K views and timed all 18 stops.',
 replies:['Sent the 39-second visit and guide. Pause at the lotus ceiling!','Check your DMs for the walkthrough and guide. 🪔','Both links are in your inbox. Try the dusk view too.','Sent the guide and tour. Check Message Requests if you don’t see them.'],
 opening:'Want to explore Ram Mandir in 39 seconds and see how I built the 4K walkthrough?',
 masters:[{file:'01-temple.png',role:'Opening view · landscape',spec:'PNG',path:'projects/ram-mandir/frames/web/01-temple.png'},{file:'11-darshan.png',role:'Darshan · portrait',spec:'PNG',path:'projects/ram-mandir/frames/mobile/11-darshan.png'}],
 ideas:['Pause with Space at the lotus ceiling and resume into the shrine','Show the MB counter and ETA before the first 4K view','Cut from the opening to the dusk orbit at 33.5 seconds']}
]
export const profile='https://instagram.com/builtbyavinash'
