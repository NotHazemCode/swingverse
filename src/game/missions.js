// Daily missions + weekly challenges + lifetime achievements for the
// fork: a light layer over the existing game. Daily progress resets each
// day, challenges each week, achievements never reset. All three share
// one set of counters; completing anything earns ⭐ points, kept with
// the achievements. Nothing here touches the race, the motor or the
// network: main.js feeds step() the motor's accepted action plus a
// small context ({night, dancing, height, mark}).
const KEY='swing-missions-v1'
const WEEK_KEY='swing-challenges-v1'
const LIFE_KEY='swing-achievements-v1'

// Counters every period tracks. `peak`, `height` and `streak` keep the
// best value seen in the period; the rest accumulate.
const COUNTERS=['swings','metres','peak','climbs','dives','finishes','streak',
  'night','dance','zips','zipTime','wallruns','wallTime','nearmiss','checkpoints','height']

// `fmt:'time'` shows seconds as m:ss; `reward` is ⭐ points on completion.
const MISSIONS=[
  {id:'swings',goal:25,reward:10,ar:'اتأرجح 25 مرة',en:'Swing 25 times',unit:''},
  {id:'metres',goal:3000,reward:10,ar:'اتحرك 3000 متر',en:'Travel 3000 m',unit:'m'},
  {id:'peak',goal:80,reward:15,ar:'اوصل لسرعة 80 كم/س',en:'Reach 80 km/h',unit:'km/h'},
  {id:'climbs',goal:10,reward:10,ar:'اتسلق 10 مرات',en:'Climb 10 times',unit:''},
  {id:'dives',goal:10,reward:10,ar:'اعمل غطسة 10 مرات',en:'Dive 10 times',unit:''},
  {id:'finishes',goal:1,reward:20,ar:'خلّص سباق مرة',en:'Finish a race once',unit:''},
  {id:'night',goal:120,reward:15,fmt:'time',ar:'العب بالليل دقيقتين 🌙',en:'Play at night for 2 minutes',unit:''},
  {id:'dance',goal:30,reward:10,fmt:'time',ar:'ارقص 30 ثانية 💃 (زرار G)',en:'Dance for 30 seconds (G)',unit:''},
  {id:'zips',goal:5,reward:15,ar:'اركب zip-line خمس مرات',en:'Ride a zip-line 5 times',unit:''},
  {id:'wallruns',goal:5,reward:15,ar:'اعمل wall-run خمس مرات',en:'Wall-run 5 times',unit:''},
  {id:'nearmiss',goal:5,reward:20,ar:'عدّي قريب من الأرض بسرعة 5 مرات من غير ما تلمسها',en:'Skim past the ground at speed 5 times without touching',unit:''},
  {id:'checkpoints',goal:20,reward:15,ar:'عدّي 20 نقطة تفتيش في السباقات',en:'Pass 20 race checkpoints',unit:''},
  {id:'height',goal:60,reward:15,ar:'اطلع لارتفاع 60 متر',en:'Reach 60 m up',unit:'m'},
]

// Harder, week-long challenges on the same counters.
const CHALLENGES=[
  {id:'swings',goal:300,reward:50,ar:'🏆 اتأرجح 300 مرة في الأسبوع',en:'Swing 300 times this week',unit:''},
  {id:'metres',goal:40000,reward:50,ar:'🏆 اتحرك 40 كم في الأسبوع',en:'Travel 40 km this week',unit:'m'},
  {id:'peak',goal:120,reward:75,ar:'🏆 اوصل لسرعة 120 كم/س',en:'Reach 120 km/h',unit:'km/h'},
  {id:'climbs',goal:100,reward:50,ar:'🏆 اتسلق 100 مرة في الأسبوع',en:'Climb 100 times this week',unit:''},
  {id:'dives',goal:100,reward:50,ar:'🏆 اعمل غطسة 100 مرة في الأسبوع',en:'Dive 100 times this week',unit:''},
  {id:'finishes',goal:5,reward:100,ar:'🏆 خلّص 5 سباقات في الأسبوع',en:'Finish 5 races this week',unit:''},
  {id:'streak',goal:15,reward:75,ar:'🏆 15 تأرجحة ورا بعض من غير ما تلمس الأرض',en:'15 swings in a row without touching ground',unit:''},
  {id:'night',goal:1800,reward:75,fmt:'time',ar:'🏆 العب بالليل 30 دقيقة في الأسبوع 🌙',en:'Play at night for 30 minutes this week',unit:''},
  {id:'dance',goal:300,reward:50,fmt:'time',ar:'🏆 ارقص 5 دقايق في الأسبوع 💃',en:'Dance for 5 minutes this week',unit:''},
  {id:'zips',goal:50,reward:75,ar:'🏆 اركب zip-line خمسين مرة في الأسبوع',en:'Ride a zip-line 50 times this week',unit:''},
  {id:'wallruns',goal:50,reward:75,ar:'🏆 اعمل wall-run خمسين مرة في الأسبوع',en:'Wall-run 50 times this week',unit:''},
  {id:'nearmiss',goal:40,reward:100,ar:'🏆 40 مرة تعدّي قريب من الأرض بسرعة في الأسبوع',en:'40 near-miss skims this week',unit:''},
  {id:'checkpoints',goal:200,reward:75,ar:'🏆 عدّي 200 نقطة تفتيش في الأسبوع',en:'Pass 200 race checkpoints this week',unit:''},
  {id:'height',goal:120,reward:100,ar:'🏆 اطلع لارتفاع 120 متر',en:'Reach 120 m up',unit:'m'},
]

// Lifetime achievements: same counters, never reset.
const ACHIEVEMENTS=[
  {id:'swings',goal:1000,reward:100,ar:'🎖️ اتأرجح 1000 مرة',en:'Swing 1000 times',unit:''},
  {id:'swings',goal:5000,reward:300,ar:'🎖️ اتأرجح 5000 مرة',en:'Swing 5000 times',unit:''},
  {id:'metres',goal:100000,reward:150,ar:'🎖️ اتحرك 100 كم',en:'Travel 100 km',unit:'m'},
  {id:'metres',goal:500000,reward:400,ar:'🎖️ اتحرك 500 كم',en:'Travel 500 km',unit:'m'},
  {id:'peak',goal:150,reward:200,ar:'🎖️ اوصل لسرعة 150 كم/س',en:'Reach 150 km/h',unit:'km/h'},
  {id:'height',goal:150,reward:200,ar:'🎖️ اطلع لارتفاع 150 متر',en:'Reach 150 m up',unit:'m'},
  {id:'height',goal:220,reward:400,ar:'🎖️ اطلع لارتفاع 220 متر',en:'Reach 220 m up',unit:'m'},
  {id:'finishes',goal:25,reward:250,ar:'🎖️ خلّص 25 سباق',en:'Finish 25 races',unit:''},
  {id:'streak',goal:30,reward:250,ar:'🎖️ 30 تأرجحة ورا بعض من غير ما تلمس الأرض',en:'30 swings in a row without touching ground',unit:''},
  {id:'climbs',goal:500,reward:150,ar:'🎖️ اتسلق 500 مرة',en:'Climb 500 times',unit:''},
  {id:'dives',goal:500,reward:150,ar:'🎖️ اعمل غطسة 500 مرة',en:'Dive 500 times',unit:''},
  {id:'night',goal:3600,reward:200,fmt:'time',ar:'🎖️ العب بالليل ساعة كاملة 🌙',en:'Play at night for a full hour',unit:''},
  {id:'dance',goal:600,reward:150,fmt:'time',ar:'🎖️ ارقص 10 دقايق 💃',en:'Dance for 10 minutes',unit:''},
  {id:'zips',goal:100,reward:200,ar:'🎖️ اركب zip-line مية مرة',en:'Ride a zip-line 100 times',unit:''},
  {id:'wallruns',goal:100,reward:200,ar:'🎖️ اعمل wall-run مية مرة',en:'Wall-run 100 times',unit:''},
  {id:'nearmiss',goal:100,reward:250,ar:'🎖️ 100 مرة تعدّي قريب من الأرض بسرعة',en:'100 near-miss skims',unit:''},
  {id:'checkpoints',goal:500,reward:250,ar:'🎖️ عدّي 500 نقطة تفتيش',en:'Pass 500 race checkpoints',unit:''},
]
// Achievements can share a counter at several goals, so `done` keys
// them by counter+goal; daily/weekly ids are unique per list already.
const keyOf=m=>`${m.id}:${m.goal}`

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
  const state={done:[]}
  if(stampKey)state[stampKey]=stamp
  for(const id of COUNTERS)state[id]=0
  return state
}
function load(key,stampKey,stamp){
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    // Merging over blank() means saves from before a counter existed
    // simply start that counter at 0; done missions stay done.
    if(saved&&(!stampKey||saved[stampKey]===stamp))return {...blank(stampKey,stamp),...saved}
  }catch{/* first visit or storage unavailable */}
  return blank(stampKey,stamp)
}
const show=(m,value)=>{
  const v=Math.min(m.goal,Math.floor(value||0))
  if(m.fmt==='time')return `${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}/${Math.floor(m.goal/60)}:${String(m.goal%60).padStart(2,'0')}`
  return `${v}/${m.goal}${m.unit?' '+m.unit:''}`
}

export function missions(){
  let progress=load(KEY,'day',today())
  let weekly=load(WEEK_KEY,'week',thisWeek())
  const life=load(LIFE_KEY,null,null)
  if(!Number.isFinite(life.points))life.points=0
  const periods=()=>[progress,weekly,life]
  let anchor=null,mode=null,move=null,diving=false,finished=false,open=false
  let streak=0,skim=false,lastMark=0,saveIn=0,rollIn=0,renderIn=0
  const toasts=[]
  let toastUntil=0

  const save=()=>{
    try{
      localStorage.setItem(KEY,JSON.stringify(progress))
      localStorage.setItem(WEEK_KEY,JSON.stringify(weekly))
      localStorage.setItem(LIFE_KEY,JSON.stringify(life))
    }catch{/* keep playing */}
  }
  // Progress ticks every physics step; writing storage that often is
  // wasteful, so saves batch to once a second (and on the way out).
  addEventListener('beforeunload',save)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})

  const panel=document.createElement('div')
  panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:6;font:13px/1.5 system-ui,sans-serif;color:#ffedcf'
  const button=document.createElement('button')
  button.type='button'
  button.style.cssText='cursor:pointer;border:1px solid #ffedcf66;border-radius:999px;padding:6px 14px;'+
    'background:#18152fcc;color:#ffedcf;font:inherit'
  const list=document.createElement('div')
  list.style.cssText='display:none;margin-top:8px;padding:10px 14px;border-radius:14px;background:#18152fe6;'+
    'border:1px solid #ffedcf33;width:min(300px,86vw);max-height:68vh;overflow:auto'
  panel.append(button,list)
  document.body.append(panel)

  const toast=document.createElement('div')
  toast.style.cssText='position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:7;display:none;'+
    'padding:10px 20px;border-radius:999px;background:#2a1e4fe6;color:#ffe9b8;'+
    'font:600 15px/1.4 system-ui,sans-serif;border:1px solid #ffd97a88;pointer-events:none;text-align:center'
  document.body.append(toast)

  function rows(items,state){
    return items.map(m=>{
      const done=state.done.includes(keyOf(m))||state.done.includes(m.id)
      const row=document.createElement('div')
      row.style.cssText=`margin:5px 0${done?';opacity:.55':''}`
      const head=document.createElement('div')
      head.style.cssText='display:flex;justify-content:space-between;gap:8px'
      const label=document.createElement('span')
      label.textContent=`${done?'✅':'⬜'} ${m.ar}`
      const meta=document.createElement('span')
      meta.style.cssText='white-space:nowrap;color:#ffd97a'
      meta.textContent=`${show(m,state[m.id])} · ⭐${m.reward}`
      head.append(label,meta)
      const track=document.createElement('div')
      track.style.cssText='height:6px;margin-top:2px;border-radius:999px;background:#ffedcf26;overflow:hidden'
      const fill=document.createElement('div')
      const pct=Math.max(0,Math.min(100,(state[m.id]||0)/m.goal*100))
      fill.style.cssText=`height:100%;width:${pct}%;border-radius:999px;background:${done?'#8fe388':'#ffd97a'}`
      track.append(fill)
      row.append(head,track)
      row.title=m.en
      return row
    })
  }
  function heading(text){
    const h=document.createElement('div')
    h.style.cssText='font-weight:700;margin:10px 0 2px;color:#ffd97a'
    h.textContent=text
    return h
  }
  const doneIn=(items,state)=>items.filter(m=>state.done.includes(keyOf(m))||state.done.includes(m.id)).length
  function render(){
    button.textContent=`🎯 مهام اليوم ${doneIn(MISSIONS,progress)}/${MISSIONS.length}`+
      ` · 🏆 ${doneIn(CHALLENGES,weekly)}/${CHALLENGES.length} · ⭐ ${life.points}`
    list.replaceChildren(
      heading(`⭐ نقاطك: ${life.points}`),
      heading('🎯 مهام اليوم · Daily missions'),
      ...rows(MISSIONS,progress),
      heading('🏆 تحديات الأسبوع · Weekly challenges'),
      ...rows(CHALLENGES,weekly),
      heading('🎖️ إنجازات · Achievements'),
      ...rows(ACHIEVEMENTS,life),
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
      const k=keyOf(m)
      if(!state.done.includes(k)&&!state.done.includes(m.id)&&(state[m.id]||0)>=m.goal){
        state.done.push(k)
        life.points+=m.reward
        toasts.push(`🎉 ${label}: ${m.ar} · +⭐${m.reward}`)
        save()
        render()
      }
    }
  }
  const bump=(id,n=1)=>{for(const s of periods())s[id]=(s[id]||0)+n}
  const best=(id,value)=>{for(const s of periods())s[id]=Math.max(s[id]||0,value)}

  return {
    // Called beside the play stats, with the motor's accepted action.
    // ctx (all optional): night/dancing flags, height in metres, and
    // the race's checkpoint count (race.mark) for collectibles.
    step(action,challenge,isFinished,dt,ctx={}){
      const now=performance.now()
      if(toastUntil&&now>toastUntil){toast.style.display='none';toastUntil=0}
      if(!toastUntil&&toasts.length){
        toast.textContent=toasts.shift()
        toast.style.display='block'
        toastUntil=now+3500
      }
      if(!action||!(dt>0))return
      // A page left open past midnight / Monday rolls over in place.
      rollIn+=dt
      if(rollIn>5){
        rollIn=0
        if(progress.day!==today()){progress=load(KEY,'day',today());render()}
        if(weekly.week!==thisWeek()){weekly=load(WEEK_KEY,'week',thisWeek());render()}
      }
      const newSwing=action.mode==='swing'&&action.anchor&&action.anchor!==anchor
      if(newSwing){bump('swings');streak++}
      // Touching ground (walking/standing) breaks the swing streak.
      if(action.mode==='ground'||action.mode==='walk'||action.mode==='idle')streak=0
      best('streak',streak)
      if((action.mode==='wall'||action.ascent)&&mode!=='climb')bump('climbs')
      mode=action.mode==='wall'||action.ascent?'climb':action.mode
      if(action.dive&&!diving)bump('dives')
      diving=!!action.dive
      anchor=action.anchor
      // Finer moves ride on action.move: zip-lines and wall-runs.
      if(action.move==='zip'&&move!=='zip')bump('zips')
      if(action.move==='zip')bump('zipTime',dt)
      if(action.move==='wallrun'&&move!=='wallrun')bump('wallruns')
      if(action.move==='wallrun')bump('wallTime',dt)
      move=action.move
      const speed=action.velocity?.length?.()??0
      bump('metres',speed*dt)
      best('peak',speed*3.6)
      if(ctx.night)bump('night',dt)
      if(ctx.dancing)bump('dance',dt)
      if(Number.isFinite(ctx.height))best('height',ctx.height)
      // Collectibles are the race's checkpoints (spheres/rings): count
      // each one passed, however many runs it takes. mark resets with
      // a new run, so only rises count.
      if(Number.isFinite(ctx.mark)){
        if(ctx.mark>lastMark&&ctx.mark-lastMark<50)bump('checkpoints',ctx.mark-lastMark)
        lastMark=ctx.mark
      }
      // Near-miss: the game has no such event, so a skim is derived —
      // airborne and fast with touchdown (seconds to ground contact,
      // from the motor) under 0.35s, then clear of it again without
      // landing. Catching a swing line clears touchdown to Infinity,
      // which counts as getting away.
      const grounded=action.mode==='ground'||action.mode==='land'||action.mode==='walk'||action.mode==='idle'
      if(!grounded&&speed>=22&&action.touchdown<0.35)skim=true
      else if(skim&&grounded)skim=false
      else if(skim&&action.touchdown>0.9){bump('nearmiss');skim=false}
      if(challenge&&isFinished&&!finished)bump('finishes')
      finished=!!(challenge&&isFinished)
      check(MISSIONS,progress,'مهمة خلصت')
      check(CHALLENGES,weekly,'تحدي خلص 🏆')
      check(ACHIEVEMENTS,life,'إنجاز جديد 🎖️')
      saveIn+=dt
      if(saveIn>1){saveIn=0;save()}
      // The open panel refreshes a few times a second, not every tick.
      renderIn+=dt
      if(open&&renderIn>0.25){renderIn=0;render()}
    },
  }
}
