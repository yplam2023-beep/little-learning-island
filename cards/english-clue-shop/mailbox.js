import {button,esc} from '../../shell/play.js'
import {lessonReview} from '../../shell/language-review.js'
import {textbookBank} from './bookshelf.js'

const names=['人们住哪里','动物的家','生活中的数字','去购物']
const pools=names.map((_,index)=>textbookBank.filter(q=>q.unit===index+1))
const byId=new Map(textbookBank.map(q=>[q.id,q]))

export function seenBookIds(mail){
  return new Set(Object.values(mail?.units??{}).flatMap(box=>Array.isArray(box?.seen)?box.seen:[]))
}

export function noteBookView(mail,id){
  const question=byId.get(id)
  if(!question)return mail
  const unit=question.unit,box=mail?.units?.[unit]
  const seen=Array.isArray(box?.seen)?box.seen:[]
  if(seen.includes(id))return mail
  return {...mail,units:{...mail?.units,[unit]:{...box,seen:[...seen,id]}}}
}

export const openMail='<button type="button" data-mail="open">✉ 课本信箱 · 抽一道</button>'

// This is also used for the lesson's rotating book card; the same cues precede a submission.
export function bookQuestionView(q,a,listen){
  const ask=q.spoken||q.passage
  return '<small>Unit '+q.unit+'</small>'+(q.passage?'<div class="review-passage">'+esc(q.passage)+'</div>':'')+
    '<p>'+esc(q.prompt)+'</p>'+(ask?listen(ask):'')+'<div class="voice-options">'+
    q.choices.map((word,i)=>'<div>'+button(word,'answer'+i,a.picked===i?'lit':'')+
      (/\p{Script=Han}/u.test(word)?'':listen(word))+'</div>').join('')+'</div>'+
    (a.done?'':button('我选好了','check','primary'))
}

export function mountMailbox(root,sdk,{listen,status,reader}){
  const data=sdk.loadState().englishMailbox
  const mail={unit:data?.unit,units:{}}
  for(const [index,pool] of pools.entries()){
    const unit=index+1,old=data?.units?.[unit]
    const seen=Array.isArray(old?.seen)?pool.filter(q=>old.seen.includes(q.id)).map(q=>q.id):[]
    const active=pool.find(q=>q.id===old?.active && seen.includes(q.id))
    const attempt=active && old.attempt && typeof old.attempt==='object'?{...old.attempt}:{}
    mail.units[unit]={seen,active:active?.id??null,attempt}
  }
  if(!Number.isInteger(mail.unit)||!mail.units[mail.unit])mail.unit=null
  const save=()=>sdk.saveState({...sdk.loadState(),englishMailbox:mail})
  const markReview=lessonReview(sdk)

  function deal(unit,reset=false){
    const box=mail.units[unit]
    if(reset)box.seen=[]
    const unseen=pools[unit-1].filter(q=>!box.seen.includes(q.id))
    const next=unseen[Math.floor(Math.random()*unseen.length)]
    box.active=next?.id??null
    box.attempt={}
    if(next)box.seen.push(next.id)
  }
  function draw(){
    const unit=mail.unit,box=mail.units[unit]
    const question=box && pools[unit-1].find(q=>q.id===box.active)
    const tabs=names.map((name,i)=>button('Unit '+(i+1)+' · '+name,'mail-unit'+(i+1),unit===i+1?'lit':'')).join('')
    let page='<p>想去哪一站？选一个单元，拆开第一封信。</p>'
    if(question){
      const a=box.attempt
      page='<p>本轮已看 '+box.seen.length+' / '+pools[unit-1].length+' 封</p>'+bookQuestionView(question,a,listen)+status()+
        (a.hint?'<p class="thinking">'+esc(question.hint)+'</p>':'')+
        '<p class="feedback" role="status">'+esc(a.message)+'</p><div class="actions">'+
        (a.done?'':button('看思路','hint'))+button(a.done?'再抽一封':'换一道','mail-next')+'</div>'
    }else if(box){
      page='<p>这个单元的 '+pools[unit-1].length+' 封信都看过啦！</p>'+button('再开一轮','mail-restart','primary')
    }
    root.innerHTML='<section class="game shop"><div class="gametop"><button type="button" data-mail="back">‹ 回到刚才那一关</button>'+
      '<strong>课本信箱</strong><button type="button" data-mail="exit">回大厅</button></div>'+
      '<article class="gamepaper"><h2>选一个单元拆信</h2><div class="options">'+tabs+'</div>'+page+'</article></section>'
  }
  function click(event){
    const key=event.target.closest('[data-action]')
    if(!key||!root.contains(key))return
    const action=key.dataset.action
    const unit=/^mail-unit([1-4])$/.exec(action)
    if(unit){
      reader.stop()
      mail.unit=Number(unit[1])
      const box=mail.units[mail.unit]
      if(!box.active && box.seen.length<pools[mail.unit-1].length)deal(mail.unit)
    }else if(mail.unit){
      const box=mail.units[mail.unit],q=pools[mail.unit-1].find(item=>item.id===box.active)
      const a=box.attempt
      if(action==='mail-next' && q){reader.stop();deal(mail.unit)}
      else if(action==='mail-restart' && !q){reader.stop();deal(mail.unit,true)}
      else if(q && !a.done){
        const chosen=/^answer(\d+)$/.exec(action)
        if(chosen && q.choices[Number(chosen[1])]){a.picked=Number(chosen[1]);a.message=''}
        else if(action==='hint'||action==='check'){
          if(action==='check'&&a.picked==null){a.message='先选一张卡片，再交给小店。';save();draw();return}
          const firstHint=action==='hint'&&!a.hint
          const miss=action==='check'&&a.picked!==q.answer[0]
          const firstMiss=miss&&!a.miss
          const answer=q.choices[a.picked]??'',expected=q.choices[q.answer[0]]
          if(action==='hint'){a.hint=true}
          else if(miss){a.miss=true;a.message=q.hint}
          else {a.done=true;a.message='这封信送到啦！';reader.speak(/\p{Script=Han}/u.test(expected)?q.spoken:expected)}
          const prompt=[q.passage,q.prompt].filter(Boolean).join(' ')
          if(miss || firstHint)sdk.recordWrong?.({mode:'book',event:miss?'miss':'hint',
            skillId:q.skillId,prompt,childAnswer:miss?answer:'',expected,hintUsed:!!a.hint,selfCorrectedAfterReread:false})
          markReview({skillId:q.skillId,title:'课本信箱 · Unit '+q.unit+' · '+prompt},a,{firstHint,firstMiss})
        }else return
      }else return
    }else return
    save();draw()
  }
  draw();root.addEventListener('click',click)
  return ()=>root.removeEventListener('click',click)
}
