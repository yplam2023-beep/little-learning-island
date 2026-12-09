import {button,esc} from './play.js'

// The first answer can identify a different skill than the corrected answer.
export function lessonReview(sdk) {
  return (task,attempt,{firstMiss,firstHint})=>{
    if (!sdk.scheduleReview) return
    const skill=task.reviewSkill ?? task.skillId
    const skillId=typeof skill==='function' ? skill(attempt) : skill
    if (!skillId) return
    const problem=task.reviewLabel ?? task.title
    if (firstMiss || firstHint) {
      const skills=attempt.reviewSkills ??= []
      if (!skills.includes(skillId)) {
        sdk.scheduleReview({skillId,problem,errorType:firstMiss?'first-miss':'hint'})
        skills.push(skillId)
      }
    }
    if (attempt.done) {
      for (const id of attempt.reviewSkills ?? []) {
        sdk.recordGuided({skillId:id,problem,note:'重新想过后完成了这道练习。'})
      }
    }
  }
}

function answersMatch(question,selected) {
  if (selected.length!==question.answer.length) return false
  return question.mode==='order'
    ? selected.every((item,i)=>item===question.answer[i])
    : question.answer.every(item=>selected.includes(item))
}

function reviewScreen(root,config,question,draft,reader) {
  const {selected,done,miss}=draft
  const ordered=question.mode==='order'
  const passage=question.passage ? '<p class="review-passage">'+esc(question.passage)+'</p>' : ''
  const controls=question.choices.map((word,i)=>
    '<button type="button" data-action="part'+i+'" aria-pressed="'+selected.includes(i)+'"'+
    (done?' disabled':'')+'>'+esc(word)+'</button>').join('')
  const instruction=question.instruction ?? (ordered?'按顺序点选，再点一次可以拿掉。':
    question.answer.length===1?'点选你的答案，想好后再交。':'点选能回答题目的话。再点一次可以拿掉。')
  const answer=selected.map(i=>question.choices[i]).join(ordered?' ':'　')
  const listen=reader ? '<div class="review-audio">'+(reviewPassage(question)?button('🔊 听题目','say-passage'):'')+
    question.choices.map((text,i)=>/[a-z]/i.test(text)?button('🔊 听选项 '+(i+1),'say-choice'+i):'').join('')+
    '<span role="status" data-review-voice>'+esc(reader.supported?reader.status:'本设备不支持朗读')+'</span></div>' : ''
  const work='<div class="review-answer" aria-label="我的回答">'+esc(answer||'我的回答')+'</div>'
  root.innerHTML='<section class="game '+esc(config.art)+'"><div class="gametop">'+button('‹ 回大厅','exit')+
    '<strong>'+esc(config.title)+'</strong></div><article class="gamepaper"><h2>隔天换一道，自己试试</h2>'+
    (question.interaction?question.interaction.view(draft):
      passage+'<p>'+esc(question.prompt)+'</p><p>'+esc(instruction)+'</p><div class="review-choices">'+controls+
      '</div>'+work+listen+(done?'':button('我想好了','check','primary')))+
    '<p class="feedback" role="status">'+esc(draft.message||'')+'</p>'+
    (miss||done?button('继续玩卡带','resume-lessons'):'')+'</article></section>'
}

function reviewPassage(q){
  return [...new Set([q.passage,q.spokenPrompt??(typeof q.spoken==='string'?q.spoken:'')].filter(Boolean))].join(' ')
}

// A short optional practice keeps its draft alongside the normal lesson checkpoint.
// It uses the same wrong-answer and next-day records without awarding a stage.
export function withPractice(root,sdk,practice,startLessons){
  const questions=practice.questions
  const review=lessonReview(sdk)
  let draft,reader,leaveLesson
  function save(){sdk.saveState({...sdk.loadState(),microPractice:draft})}
  function control(label,key,attrs=''){
    return `<button type="button" data-practice="${key}" ${attrs}>${esc(label)}</button>`
  }
  function speakButton(key,label){
    return reader?control('🔊 '+label,key,reader.supported?'':'disabled'):''
  }
  function draw(){
    const q=questions[draft.index]
    const options=q.choices.map((s,i)=>'<div>'+
      control(s,'pick'+i,'aria-pressed="'+(draft.pick===i)+'" class="'+(draft.pick===i?'lit':'')+'"'+(draft.done?' disabled':''))+
      speakButton('say'+i,'听选项 '+(i+1))+'</div>').join('')
    const audio=reader?'<small role="status" data-practice-voice>'+esc(reader.supported?reader.status:'本设备不支持朗读')+'</small>':''
    const feedback=draft.done?q.explain:draft.hint||draft.miss?q.hint:''
    root.innerHTML='<section class="game '+practice.art+'"><div class="gametop">'+control('‹ 回到刚才那一关','back')+
      '<strong>'+esc(practice.title)+'</strong></div><article class="gamepaper"><p>第 '+(draft.index+1)+' / '+questions.length+' 题</p>'+
      (practice.picture??'')+'<h2>'+esc(q.prompt)+'</h2>'+speakButton('say-line','听回答')+'<div class="voice-options">'+options+'</div>'+
      '<p class="feedback" role="status">'+esc(feedback)+'</p>'+audio+
      (draft.done?control(draft.index===questions.length-1?'练好了，回到原关':'下一句','next'):
        control('我选好了','submit',Number.isInteger(draft.pick)?'class="primary"':'disabled')+control('看思路','hint'))+'</article></section>'
  }
  function open(){
    leaveLesson?.();leaveLesson=null
    const saved=sdk.loadState().microPractice
    const item=questions[saved?.index]
    draft=Number.isInteger(saved?.index)&&item&&item.id===saved.problem?{...saved,open:true}:
      {open:true,index:0,problem:questions[0].id}
    reader=practice.createReader?.(globalThis.window,message=>{
      const status=root.querySelector('[data-practice-voice]')
      if(status)status.textContent=message
    })
    save();draw()
  }
  function close(finished){
    reader?.stop();reader=null
    if(finished)draft=null
    else draft.open=false
    save();leaveLesson=startLessons()
  }
  function click(event){
    const target=event.target.closest('[data-practice]')
    if(!target||!root.contains(target))return
    const key=target.dataset.practice
    if(key==='open'){open();return}
    if(!draft?.open)return
    const q=questions[draft.index]
    if(key==='back'){close(false);return}
    if(key==='next'&&draft.done){
      if(draft.index===questions.length-1){close(true);return}
      reader?.stop()
      const index=draft.index+1
      draft={index,problem:questions[index].id,open:true};save();draw();return
    }
    if(key==='say-line'){reader?.speak(q.spoken);return}
    const listen=/^say(\d+)$/.exec(key)
    if(listen){reader?.speak(q.choices[Number(listen[1])]);return}
    if(draft.done)return
    const pick=/^pick(\d+)$/.exec(key)
    if(pick&&q.choices[Number(pick[1])]){
      draft.pick=Number(pick[1]);save();draw();return
    }
    if(key!=='hint'&&(key!=='submit'||!Number.isInteger(draft.pick)))return
    const firstMiss=!draft.miss,firstHint=!draft.hint
    if(key==='hint')draft.hint=true
    else if(draft.pick===q.answer)draft.done=true
    else draft.miss=true
    if(!draft.done)sdk.recordWrong?.({mode:'lesson',event:key==='hint'?'hint':'miss',skillId:q.skillId,
      prompt:q.prompt,expected:q.choices[q.answer],childAnswer:key==='hint'?'':q.choices[draft.pick],
      hintUsed:!!draft.hint,selfCorrectedAfterReread:false})
    review({skillId:q.skillId,title:q.prompt},draft,{firstMiss:key==='submit'&&draft.miss&&!draft.done&&firstMiss,firstHint:key==='hint'&&firstHint})
    save();draw()
    if(draft.done)reader?.speak(q.choices[q.answer])
  }
  root.addEventListener('click',click)
  if(sdk.loadState().microPractice?.open)open();else leaveLesson=startLessons()
  return ()=>{reader?.stop();leaveLesson?.();root.removeEventListener('click',click)}
}

export function mountWithReview(root,sdk,config,startLessons) {
  if (!sdk.reviewSummary) return startLessons(sdk)
  let cleanup=()=>{}
  function lessons() {
    cleanup=startLessons({...sdk,saveState(state,proof){
      const snapshot={...state}
      const current=sdk.loadState().languageReviewDraft
      if (current) snapshot.languageReviewDraft=current
      else delete snapshot.languageReviewDraft
      return sdk.saveState(snapshot,proof)
    }})
  }
  function open() {
    const summary=sdk.reviewSummary()
    let draft=sdk.loadState().languageReviewDraft
    let question=config.retests.find(q=>q.id===draft?.problem)
    const active=summary.active.retest
    const due=summary.pending.filter(p=>p.dueDate<=summary.today)
      .sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
    const resume=question && draft.date===summary.today && Array.isArray(draft.selected) &&
      draft.selected.every(i=>Number.isInteger(i) && i>=0 && i<question.choices.length) && (draft.done||draft.miss||
      (active===question.id && due.some(p=>p.skillId===question.skillId)))
    if (!resume) {
      if (active) sdk.finishProblem('retest',active)
      question=null
      for (const item of due) {
        const fresh=config.retests.filter(q=>!q.retired && q.skillId===item.skillId && !summary.seen.includes(q.id))
        if (fresh.length) { question=fresh[Math.floor(Math.random()*fresh.length)]; break }
      }
      if (!question || sdk.reserveProblem('retest',question.id)!==question.id) {
        if (draft) {
          const state=sdk.loadState()
          delete state.languageReviewDraft
          sdk.saveState(state)
        }
        lessons()
        return
      }
      draft={date:summary.today,problem:question.id,selected:[],done:false,miss:false}
    }
    let readingAloud=false
    function save(){sdk.saveState({...sdk.loadState(),languageReviewDraft:draft})}
    const reader=config.createReader?.(globalThis.window,message=>{
      const status=root.querySelector('[data-review-voice]')
      if(status)status.textContent=message
    })
    function draw(){reviewScreen(root,config,question,draft,reader)}
    function click(e) {
      const target=e.target.closest('[data-action]')
      if (!target || !root.contains(target)) return
      const action=target.dataset.action
      if (action==='exit') {sdk.exit();return}
      const latest=sdk.loadState().languageReviewDraft
      const review=sdk.reviewSummary()
      if (review.today!==draft.date || latest?.problem!==draft.problem ||
          latest.miss!==draft.miss || latest.done!==draft.done ||
          (!draft.miss && !draft.done && review.active.retest!==question.id)) {
        cleanup();open();return
      }
      if (action==='resume-lessons' && (draft.done||draft.miss)) {
        const state=sdk.loadState()
        delete state.languageReviewDraft
        sdk.saveState(state);cleanup();lessons();return
      }
      if(action==='listen-diary'&&question.interaction?.read){
        try{
          const line=new window.SpeechSynthesisUtterance(question.interaction.read(draft))
          line.lang='zh-CN';line.rate=.88
          window.speechSynthesis.cancel();window.speechSynthesis.speak(line);readingAloud=true
        }catch{draft.message='这台设备暂时读不出声音，可以自己轻声读一遍。';draw()}
        return
      }
      if(action.startsWith('say-')&&reader){
        const index=/^say-choice(\d+)$/.exec(action)
        const text=action==='say-passage'?reviewPassage(question):index?question.choices[Number(index[1])]:''
        if(text)reader.speak(text)
        return
      }
      if (draft.done) return
      const pick=/^part(\d+)$/.exec(action)
      if(question.interaction?.act(action,draft)){save();draw();return}
      if (!question.interaction && pick && Number(pick[1])<question.choices.length) {
        const index=Number(pick[1])
        if (draft.selected.includes(index)) draft.selected=draft.selected.filter(i=>i!==index)
        else if (question.answer.length===1) draft.selected=[index]
        else draft.selected.push(index)
        if (!draft.miss) draft.message=''
      } else if (action==='check') {
        if (!question.interaction && !draft.selected.length) {
          draft.message='先试着选一选，准备好再交。'
        } else {
          const right=question.interaction?question.interaction.accepts(draft):answersMatch(question,draft.selected)
          const neutralReread=!right && !draft.miss && !!question.partialReread?.(draft.selected)
          const repaired=right && draft.awaitingReread===true
          const feedback=right?'':neutralReread?(question.rereadPrompt??'再读一遍题目，看看答全了吗？'):(question.feedback?.(draft.selected)||question.hint)
          const evidenceNote=question.note ?? '自己选对了新题的答案。'
          if (!draft.miss && !sdk.recordReviewAttempt({skillId:question.skillId,problem:question.id,
              independent:right,errorType:'first-miss',note:right?evidenceNote:feedback})) {
            cleanup();open();return
          }
          if(!right || repaired)sdk.recordWrong?.({mode:'retest',event:repaired?'reread':'miss',
            skillId:question.skillId,prompt:[question.passage,question.prompt].filter(Boolean).join(' '),
            childAnswer:question.interaction?.answerText(draft)??draft.selected.map(i=>question.choices[i]).join(' / '),
            expected:question.expected??question.answer.map(i=>question.choices[i]).join(' / '),
            hintUsed:false,selfCorrectedAfterReread:repaired})
          draft.awaitingReread=neutralReread
          if (right && draft.miss) sdk.recordGuided({skillId:question.skillId,problem:question.id,note:repaired?'收到重读提醒，下次提交时自己补全了回答。':'看过这道新题的提醒，再试时做对了。'})
          draft.done=right
          if (!right) draft.miss=true
          draft.message=right?(draft.miss?'这次弄明白啦！':'这道新题，你自己完成啦！'):feedback
        }
      } else return
      save();draw()
      if (pick) root.querySelector('[data-action="'+action+'"]')?.focus?.({preventScroll:true})
    }
    save();draw()
    root.addEventListener('click',click)
    cleanup=()=>{if(reader?.status)reader.stop();if(readingAloud)globalThis.window?.speechSynthesis?.cancel();root.removeEventListener('click',click)}
  }
  open()
  return ()=>cleanup()
}
