import {wrongEntry,validWrongLog,logLimit,wrongDigest} from './wrong-log.js'
import {newCloset,validCloset,rewardOwner,slots,items,owned,choices} from './wardrobe.js'
export const observations = ['待观察','仍需提醒','独立完成']
const key = 'learning-island-v1'
const fresh = () => ({version:1,cards:{},wardrobe:newCloset()})
const emptyReview = () => ({pending:[],history:[],seen:[],active:{}})
const blank = () => ({state:{},sessions:[],observation:'待观察',review:emptyReview(),wrongLog:[]})
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x)
const safeId = id => /^[a-z0-9][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype,id)
const reviewModes = ['practice','retest','paper']
export const paperResults = ['独立写对','提醒后写对','仍需再练']
const text = value => typeof value === 'string' && value.trim().length > 0
const validDay = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date

function localDay(clock) {
  const d=clock()
  if (validDay(d)) return d
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function afterDays(day,days) {
  // Calendar days, including weekends and local daylight-saving changes.
  const date=new Date(day+'T12:00:00Z')
  date.setUTCDate(date.getUTCDate()+days)
  return date.toISOString().slice(0,10)
}
function validReview(r) {
  if (!object(r) || !Array.isArray(r.pending) || !Array.isArray(r.history) ||
      !Array.isArray(r.seen) || !object(r.active)) return false
  const seen=new Set(r.seen)
  const active=Object.entries(r.active)
  if (!r.seen.every(text) || seen.size!==r.seen.length ||
      !active.every(([mode,problem])=>reviewModes.includes(mode) && seen.has(problem)) ||
      new Set(Object.values(r.active)).size!==active.length) return false
  const skills=new Set()
  for (const p of r.pending) {
    if (!object(p) || !text(p.skillId) || skills.has(p.skillId) || !validDay(p.dueDate) ||
        !Number.isSafeInteger(p.consecutiveIndependent) || p.consecutiveIndependent<0 ||
        !text(p.lastErrorType)) return false
    skills.add(p.skillId)
  }
  return r.history.every(h=>object(h) && validDay(h.date) && text(h.problem) &&
    seen.has(h.problem) && text(h.skillId) && typeof h.note==='string' && (
      (h.kind==='paperCheck' && paperResults.includes(h.result)) ||
      (h.kind==='sameDayGuided' && h.result==='提醒后写对') ||
      (h.kind==='nextDayIndependent' && h.result==='独立写对')
    ))
}
export function decode(raw) {
  const data = JSON.parse(raw)
  if (!object(data) || data.version !== 1 || !object(data.cards)) throw Error('存档格式或版本不合适')
  for (const [id,card] of Object.entries(data.cards)) {
    if (!safeId(id) || !object(card) || !object(card.state) || !Array.isArray(card.sessions) ||
        !card.sessions.every(s => object(s) && ['when','task','first'].every(k => typeof s[k]==='string') &&
        typeof s.hint==='boolean' && [true,false,null].includes(s.independent)) ||
        !observations.includes(card.observation)) throw Error('卡带记录不完整')
    if (card.review===undefined) card.review=emptyReview()
    if(card.wrongLog===undefined)card.wrongLog=[]
    if(!validWrongLog(card.wrongLog,id,validDay))throw Error('错题明细格式不完整')
    if (!validReview(card.review)) throw Error('复测或纸笔记录不完整')
  }
  if(data.wardrobe===undefined){
    data.wardrobe=newCloset()
    for(const [id,card] of Object.entries(data.cards))if(card.observation==='独立完成')offer(data.wardrobe,rewardOwner(id)+':mastered')
  }
  if(object(data.wardrobe?.wear) && !Object.hasOwn(data.wardrobe.wear,'charm'))data.wardrobe.wear.charm='charm0'
  if(!validCloset(data.wardrobe))throw Error('衣橱记录不完整')
  return data
}
function offer(w,slot){
  if(!slots.includes(slot)||Object.hasOwn(w.claimedSlots,slot)||w.pending.includes(slot))return false
  w.pending.push(slot)
  return true
}
export function createStore(storage,{now=()=>new Date()}={}) {
  function read() {const raw=storage.getItem(key); return raw===null ? fresh() : decode(raw)}
  function write(data){
    const json=JSON.stringify(data);decode(json);storage.setItem(key,json)
  }
  function update(id,change) {
    if (!safeId(id)) throw Error('卡带名字无效')
    const data=read(), card=data.cards[id] ||= blank()
    const result=change(card,data.wardrobe);write(data);return result
  }
  return {
    card:id=>read().cards[id] || blank(),
    recordWrong:(id,subject,input)=>update(id,c=>{
      const row=wrongEntry(id,subject,localDay(now),input)
      c.wrongLog=[...c.wrongLog.slice(1-logLimit),row]
    }),
    wrongDigest:()=>wrongDigest(Object.values(read().cards).flatMap(c=>c.wrongLog)),
    reviewSummary(id) {
      const review=read().cards[id]?.review ?? emptyReview()
      return {...review,today:localDay(now)}
    },
    reserveProblem:(id,mode,problem,{replace=false}={})=>update(id,c=>{
      const r=c.review
      if (!reviewModes.includes(mode)) throw Error('练习方式无效')
      if (r.active[mode] && !replace) return r.active[mode]
      if (!text(problem) || r.seen.includes(problem)) return null
      r.seen.push(problem)
      r.active[mode]=problem
      return problem
    }),
    finishProblem:(id,mode,problem)=>update(id,c=>{
      if (!reviewModes.includes(mode) || c.review.active[mode]!==problem) return false
      delete c.review.active[mode]
      return true
    }),
    scheduleReview:(id,{skillId,errorType,problem})=>update(id,c=>{
      const r=c.review
      if (problem && !r.seen.includes(problem)) r.seen.push(problem)
      let item=r.pending.find(p=>p.skillId===skillId)
      if (!item) {
        item={skillId}
        r.pending.push(item)
      }
      Object.assign(item,{
        dueDate:afterDays(localDay(now),1),
        consecutiveIndependent:0,
        lastErrorType:errorType || 'hint'
      })
    }),
    recordGuided:(id,{skillId,problem,note=''})=>update(id,c=>{
      const r=c.review,date=localDay(now)
      if (r.history.some(h=>h.kind==='sameDayGuided' && h.date===date && h.problem===problem && h.skillId===skillId)) return false
      if (!r.seen.includes(problem)) r.seen.push(problem)
      r.history.push({kind:'sameDayGuided',skillId,date,problem,result:'提醒后写对',note})
      return true
    }),
    recordReviewAttempt:(id,{skillId,problem,independent,errorType,note=''})=>update(id,c=>{
      const r=c.review,date=localDay(now),item=r.pending.find(p=>p.skillId===skillId)
      if (typeof independent!=='boolean' || !item || date<item.dueDate || r.active.retest!==problem) return false
      delete r.active.retest
      if (independent) {
        item.consecutiveIndependent++
        r.history.push({kind:'nextDayIndependent',skillId,date,problem,result:'独立写对',note})
      } else {
        item.consecutiveIndependent=0
        item.lastErrorType=errorType || 'retry'
      }
      item.dueDate=afterDays(date,item.consecutiveIndependent>=2 ? 7 : 1)
      return true
    }),
    recordPaperCheck:(id,{problem,result,note='',skillId='vertical-multiplication'})=>update(id,c=>{
      const r=c.review
      if (r.active.paper!==problem || !paperResults.includes(result)) return false
      r.history.push({kind:'paperCheck',skillId,date:localDay(now),problem,result,note})
      delete r.active.paper
      return true
    }),
    save:(id,state,proof)=>update(id,(c,w)=>{
      c.state=state
      if(!proof)return
      const slot=rewardOwner(id)+':stage:'+proof.stage
      if(!slots.includes(slot)||w.claimedSlots[slot]||w.pending.includes(slot))return
      const clean=proof.steps.length>0 && proof.steps.every(step=>{
        const prefix=state.run+'-'+step
        return c.sessions.some(s=>s.id===prefix && s.solo===true) && !c.sessions.some(s=>s.id===prefix+'f')
      })
      if(!clean)return 'practice'
      if(offer(w,slot))return slot
    }),
    record:(id,s)=>update(id,c=>{
      if(!s.id || !c.sessions.some(previous=>previous.id===s.id)) c.sessions.push({...s,when:new Date().toISOString()})
    }),
    observe:(id,value)=>update(id,(c,w)=>{
      c.observation=value
      if(value==='独立完成')offer(w,rewardOwner(id)+':mastered')
    }),
    closet:()=>read().wardrobe,
    claim(slot,itemId){
      const data=read(),w=data.wardrobe
      if(!choices(w,slot).some(i=>i.id===itemId))return false
      w.claimedSlots[slot]=itemId
      w.pending=w.pending.filter(s=>s!==slot)
      write(data);return true
    },
    equip(itemId){
      const data=read(),w=data.wardrobe,item=items.find(i=>i.id===itemId)
      if(!item||!owned(w).includes(itemId))return false
      w.wear[item.type]=itemId;write(data);return true
    },
    export:()=>JSON.stringify(read(),null,2),
    import:raw=>{const data=decode(raw);storage.setItem(key,JSON.stringify(data))}
  }
}

export function familyStores(storage){
  const child=createStore(storage)
  let preview=null
  return {
    get current(){return preview??child},
    get preview(){return preview!==null},
    toggle(){
      if(preview){preview=null;return}
      let raw=null
      preview=createStore({getItem:()=>raw,setItem:(_,value)=>{raw=value}})
    },
    clear(ask){
      if(preview || !ask('清空本机所有卡带进度、诊断记录、家长观察和已收集的装扮？可先取消，点「导出备份」。') ||
        !ask('再次确认：删除全部学习记录？'))return false
      storage.removeItem(key)
      return true
    }
  }
}

// Keep the parent view scoped to this run. Transfer attempts have their own detailed records.
export function phaseSummary({state,sessions}){
  const rows=sessions.filter(s=>s.phase && s.run===state.run && !s.followup)
  const a=state.following?null:state.attempt
  return ['读题','摆图','列式','计算'].map(phase=>{
    const finished=rows.filter(s=>s.phase===phase)
    const pending=a?.phase===phase&&!a.done?a:null
    const misses=finished.filter(s=>s.firstMiss).length+Number(!!pending?.miss)
    const hints=finished.filter(s=>s.usedHint).length+Number(!!pending?.hint)
    const notes=[]
    if(misses)notes.push(misses+' 次任务首次提交有错')
    if(hints)notes.push(hints+' 次任务看过思路')
    if(!notes.length)notes.push(finished.length?'已独立完成 '+finished.length+' 次':pending?'正在做':'待观察')
    return phase+'：'+notes.join('，')
  }).join('　｜　')
}
