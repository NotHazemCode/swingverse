// Daily missions for the fork: a light layer over the existing game.
// Progress is kept in localStorage and resets each day. Nothing here
// touches the race, the motor or the network.
const KEY='swing-missions-v1'

const MISSIONS=[
  {id:'swings',goal:25,ar:'اتأرجح 25 مرة',en:'Swing 25 times',unit:''},
  {id:'metres',goal:3000,ar:'اتحرك 3000 متر',en:'Travel 3000 m',unit:'m'},
  {id:'peak',goal:80,ar:'اوصل لسرعة 80 كم/س',en:'Reach 80 km/h',unit:'km/h'},
  {id:'climbs',goal:10,ar:'اتسلق 10 مرات',en:'Climb 10 times',unit:''},
  {id:'dives',goal:10,ar:'اعمل غطسة 10 مرات',en:'Dive 10 times',unit:''},
  {id:'finishes',goal:1,ar:'خلّص سباق مرة',en:'Finish a race once',unit:''},
]

function today(){
  const d=new Date()
  return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
}

function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY))
    if(saved&&saved.day===today())return saved
  }catch{/* first visit or storage unavailable */}
  return {day:today(),swings:0,metres:0,peak:0,climbs:0,dives:0,finishes:0,done:[]}
}

export function missions(){
  const progress=load()
  let anchor=null,mode=null,diving=false,finished=false,open=false,shownAt=0

  const save=()=>{
    try{localStorage.setItem(KEY,JSON.stringify(progress))}catch{/* keep playing */}
  }

  const panel=document.createElement('div')
  panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:6;font:13px/1.5 system-ui,sans-serif;color:#ffedcf'
  const button=document.createElement('button')
  button.type='button'
  button.style.cssText='cursor:pointer;border:1px solid #ffedcf66;border-radius:999px;padding:6px 14px;'+
    'background:#18152fcc;color:#ffedcf;font:inherit'
  const list=document.createElement('div')
  list.style.cssText='display:none;margin-top:8px;padding:10px 14px;border-radius:14px;background:#18152fe6;'+
    'border:1px solid #ffedcf33;min-width:230px'
  panel.append(button,list)
  document.body.append(panel)

  const toast=document.createElement('div')
  toast.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:7;display:none;'+
    'padding:10px 20px;border-radius:999px;background:#2a1e4fe6;color:#ffe9b8;'+
    'font:600 15px/1.4 system-ui,sans-serif;border:1px solid #ffd97a88;pointer-events:none;text-align:center'
  document.body.append(toast)

  function render(){
    const doneCount=MISSIONS.filter(m=>progress.done.includes(m.id)).length
    button.textContent=`🎯 مهام اليوم ${doneCount}/${MISSIONS.length} · Missions`
    list.replaceChildren(...MISSIONS.map(m=>{
      const value=Math.min(m.goal,Math.floor(progress[m.id]||0))
      const row=document.createElement('div')
      row.textContent=`${progress.done.includes(m.id)?'✅':'⬜'} ${m.ar} — ${value}/${m.goal}${m.unit?' '+m.unit:''}`
      row.title=m.en
      return row
    }))
  }
  button.addEventListener('click',()=>{
    open=!open
    list.style.display=open?'block':'none'
    render()
  })
  render()

  function check(){
    for(const m of MISSIONS){
      if(!progress.done.includes(m.id)&&(progress[m.id]||0)>=m.goal){
        progress.done.push(m.id)
        toast.textContent=`🎉 مهمة خلصت: ${m.ar} · Mission complete!`
        toast.style.display='block'
        shownAt=performance.now()
        render()
      }
    }
    save()
  }

  return {
    // Called beside the play stats, with the motor's accepted action.
    step(action,challenge,isFinished,dt){
      if(shownAt&&performance.now()-shownAt>3500){toast.style.display='none';shownAt=0}
      if(!action)return
      if(action.mode==='swing'&&action.anchor&&action.anchor!==anchor)progress.swings++
      if((action.mode==='wall'||action.ascent)&&mode!=='climb')progress.climbs++
      mode=action.mode==='wall'||action.ascent?'climb':action.mode
      if(action.dive&&!diving)progress.dives++
      diving=!!action.dive
      anchor=action.anchor
      const speed=action.velocity?.length?.()??0
      progress.metres+=speed*dt
      progress.peak=Math.max(progress.peak,speed*3.6)
      if(challenge&&isFinished&&!finished)progress.finishes++
      finished=!!(challenge&&isFinished)
      check()
      if(open)render()
    },
  }
}
