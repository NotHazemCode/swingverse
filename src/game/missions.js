// Daily missions + weekly challenges for the fork: a light layer over
// the existing game. Progress is kept in localStorage; missions reset
// each day, challenges each week. Nothing here touches the race, the
// motor or the network.
const KEY='swing-missions-v1'
const WEEK_KEY='swing-challenges-v1'

const MISSIONS=[
  {id:'swings',goal:25,ar:'اتأرجح 25 مرة',en:'Swing 25 times',unit:''},
  {id:'metres',goal:3000,ar:'اتحرك 3000 متر',en:'Travel 3000 m',unit:'m'},
  {id:'peak',goal:80,ar:'اوصل لسرعة 80 كم/س',en:'Reach 80 km/h',unit:'km/h'},
  {id:'climbs',goal:10,ar:'اتسلق 10 مرات',en:'Climb 10 times',unit:''},
  {id:'dives',goal:10,ar:'اعمل غطسة 10 مرات',en:'Dive 10 times',unit:''},
  {id:'finishes',goal:1,ar:'خلّص سباق مرة',en:'Finish a race once',unit:''},
]

// Harder, week-long challenges on the same counters.
const CHALLENGES=[
  {id:'swings',goal:300,ar:'🏆 اتأرجح 300 مرة في الأسبوع',en:'Swing 300 times this week',unit:''},
  {id:'metres',goal:40000,ar:'🏆 اتحرك 40 كم في الأسبوع',en:'Travel 40 km this week',unit:'m'},
  {id:'peak',goal:120,ar:'🏆 اوصل لسرعة 120 كم/س',en:'Reach 120 km/h',unit:'km/h'},
  {id:'climbs',goal:100,ar:'🏆 اتسلق 100 مرة في الأسبوع',en:'Climb 100 times this week',unit:''},
  {id:'dives',goal:100,ar:'🏆 اعمل غطسة 100 مرة في الأسبوع',en:'Dive 100 times this week',unit:''},
  {id:'finishes',goal:5,ar:'🏆 خلّص 5 سباقات في الأسبوع',en:'Finish 5 races this week',unit:''},
  {id:'streak',goal:15,ar:'🏆 15 تأرجحة ورا بعض من غير ما تلمس الأرض',en:'15 swings in a row without touching ground',unit:''},
]

function today(){
  const d=new Date()
  return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
}
function thisWeek(){
  const d=new Date()
  const day=(d.getDay()+6)%7 // Monday = 0
  d.setDate(d.getDate()-day)
  return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
}
function blank(stampKey,stamp){
  return {[stampKey]:stamp,swings:0,metres:0,peak:0,climbs:0,dives:0,finishes:0,streak:0,done:[]}
}
function load(key,stampKey,stamp){
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(saved&&saved[stampKey]===stamp)return {...blank(stampKey,stamp),...saved}
  }catch{/* first visit or storage unavailable */}
  return blank(stampKey,stamp)
}

export function missions(){
  const progress=load(KEY,'day',today())
  const weekly=load(WEEK_KEY,'week',thisWeek())
  let anchor=null,mode=null,diving=false,finished=false,open=false,shownAt=0,streak=0

  const save=()=>{
    try{
      localStorage.setItem(KEY,JSON.stringify(progress))
      localStorage.setItem(WEEK_KEY,JSON.stringify(weekly))
    }catch{/* keep playing */}
  }

  const panel=document.createElement('div')
  panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:6;font:13px/1.5 system-ui,sans-serif;color:#ffedcf'
  const button=document.createElement('button')
  button.type='button'
  button.style.cssText='cursor:pointer;border:1px solid #ffedcf66;border-radius:999px;padding:6px 14px;'+
    'background:#18152fcc;color:#ffedcf;font:inherit'
  const list=document.createElement('div')
  list.style.cssText='display:none;margin-top:8px;padding:10px 14px;border-radius:14px;background:#18152fe6;'+
    'border:1px solid #ffedcf33;min-width:250px;max-height:60vh;overflow:auto'
  panel.append(button,list)
  document.body.append(panel)

  const toast=document.createElement('div')
  toast.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:7;display:none;'+
    'padding:10px 20px;border-radius:999px;background:#2a1e4fe6;color:#ffe9b8;'+
    'font:600 15px/1.4 system-ui,sans-serif;border:1px solid #ffd97a88;pointer-events:none;text-align:center'
  document.body.append(toast)

  function rows(items,state){
    return items.map(m=>{
      const value=Math.min(m.goal,Math.floor(state[m.id]||0))
      const row=document.createElement('div')
      row.textContent=`${state.done.includes(m.id)?'✅':'⬜'} ${m.ar} — ${value}/${m.goal}${m.unit?' '+m.unit:''}`
      row.title=m.en
      return row
    })
  }
  function heading(text){
    const h=document.createElement('div')
    h.style.cssText='font-weight:700;margin:6px 0 2px;color:#ffd97a'
    h.textContent=text
    return h
  }
  function render(){
    const doneCount=MISSIONS.filter(m=>progress.done.includes(m.id)).length
    const weekDone=CHALLENGES.filter(m=>weekly.done.includes(m.id)).length
    button.textContent=`🎯 مهام اليوم ${doneCount}/${MISSIONS.length} · 🏆 تحديات ${weekDone}/${CHALLENGES.length}`
    list.replaceChildren(
      heading('🎯 مهام اليوم · Daily missions'),
      ...rows(MISSIONS,progress),
      heading('🏆 تحديات الأسبوع · Weekly challenges'),
      ...rows(CHALLENGES,weekly),
    )
  }
  button.addEventListener('click',()=>{
    open=!open
    list.style.display=open?'block':'none'
    render()
  })
  render()

  function check(items,state,label){
    for(const m of items){
      if(!state.done.includes(m.id)&&(state[m.id]||0)>=m.goal){
        state.done.push(m.id)
        toast.textContent=`🎉 ${label}: ${m.ar}`
        toast.style.display='block'
        shownAt=performance.now()
        render()
      }
    }
  }

  return {
    // Called beside the play stats, with the motor's accepted action.
    step(action,challenge,isFinished,dt){
      if(shownAt&&performance.now()-shownAt>3500){toast.style.display='none';shownAt=0}
      if(!action)return
      const newSwing=action.mode==='swing'&&action.anchor&&action.anchor!==anchor
      if(newSwing){progress.swings++;weekly.swings++;streak++}
      // Touching ground (walking/standing) breaks the swing streak.
      if(action.mode==='ground'||action.mode==='walk'||action.mode==='idle')streak=0
      weekly.streak=Math.max(weekly.streak,streak)
      if((action.mode==='wall'||action.ascent)&&mode!=='climb'){progress.climbs++;weekly.climbs++}
      mode=action.mode==='wall'||action.ascent?'climb':action.mode
      if(action.dive&&!diving){progress.dives++;weekly.dives++}
      diving=!!action.dive
      anchor=action.anchor
      const speed=action.velocity?.length?.()??0
      progress.metres+=speed*dt
      weekly.metres+=speed*dt
      progress.peak=Math.max(progress.peak,speed*3.6)
      weekly.peak=Math.max(weekly.peak,speed*3.6)
      if(challenge&&isFinished&&!finished){progress.finishes++;weekly.finishes++}
      finished=!!(challenge&&isFinished)
      check(MISSIONS,progress,'مهمة خلصت')
      check(CHALLENGES,weekly,'تحدي خلص 🏆')
      save()
      if(open)render()
    },
  }
}
