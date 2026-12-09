export const stages=['看见就懂','自己做通','玩到精通']
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const button=(label,action,cls='')=>`<button class="${cls}" data-action="${esc(action)}">${esc(label)}</button>`
export function play(root,sdk,card,tasks){
  const initial=()=>({format:2,step:0,attempt:null,cleared:0,run:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)})
  const saved=sdk.loadState()
  const labels=card.labels??stages
  const currentTasks=tasks
  // Keep old checkpoints and their task indices together until the next replay.
  if(card.legacyTasks && (saved.run || saved.step>0 || saved.attempt) && saved.edition!==card.edition)tasks=card.legacyTasks
  let state={...initial(),...saved}
  if(tasks===currentTasks && card.edition)state.edition=card.edition
  let speaking=false
  function stopAudio(){
    if(speaking){globalThis.window?.speechSynthesis?.cancel();speaking=false}
  }
  // V1 could set hint on a required clue or a wrong answer. Keep its evidence without attributing a click.
  if(saved.format!==2 && state.attempt){
    state.attempt={...state.attempt,legacyHint:Boolean(state.attempt.hint),hint:false}
    state.format=2
  }
  if(!Number.isInteger(state.step)||state.step<0||state.step>tasks.length) state=initial()
  function current(){return state.attempt ||= {first:'',hint:false,miss:false,done:false,part:0,selected:[],message:''}}
  function task(){const main=tasks[state.step];return state.following && main?.followup ? main.followup : main}
  function save(proof){return sdk.saveState(state,proof)}
  let submittedAnswer,reportedMiss
  const api={
    get a(){return current()}, first(value){submittedAnswer=value;if(!current().first)current().first=value},
    miss(message){reportedMiss=true;Object.assign(current(),{miss:true,message})},
    done(message){Object.assign(current(),{done:true,message})}
  }
  function record(t,a){
    const independent=!a.miss&&!a.hint&&!a.legacyHint
    const outcome=state.following?(independent?'巩固通过':'还需练'):null
    sdk.recordSession({id:state.run+'-'+state.step+(state.following?'f':''),task:state.following?tasks[state.step].title+' · '+t.title:t.title,
      ...(t.phase?{phase:t.phase,run:state.run,stage:t.stage,firstMiss:a.miss,followup:!!state.following}:{}),
      solo:independent&&!state.following,first:a.first||'完成操作',hint:a.hint||Boolean(a.legacyHint),usedHint:a.legacyHint&&!a.hint?undefined:a.hint,independent:t.stage===2||state.following?independent:null,outcome})
  }
  function draw(){
    const t=task(), a=current()
    if(t?.prepare && t.prepare(a))save()
    let content
    if(!t) content=`<h2>合上屏幕，自己试试</h2><div class="paper">${card.transfer}</div>${sdk.summary?'<details><summary>家长看本轮四步</summary><p>'+esc(sdk.summary())+'</p></details>':''}<p>做完请大人在「家长记录」里记一下。独立完成，就能点亮精通徽章。</p>${button('回到学习岛','exit','primary')}${button(tasks===card.legacyTasks?(card.replayLabel??'玩新版小报社'):'重新玩一轮','replay')}`
    else {
      const feedback=a.message || ''
      const nextLabel=!state.following&&t.followup&&a.miss?'换一道试试':state.step===tasks.length-1?'打开游戏外任务卡':'继续 →'
      const thinking=!t.handlesGuidance && !a.covered && (a.hint||a.miss) ? '<aside class="thinking"><strong>一起想一想</strong><ol>'+t.steps.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol></aside>' : ''
      content=`<div class="stephead"><span>${state.following?'换一道试试 · ':''}第 ${t.stage+1} 阶 · ${labels[t.stage]}</span><span>${state.step+1} / ${tasks.length}</span></div><h2>${esc(t.title)}</h2><div class="scene">${t.view(a)}</div>${thinking}<p class="feedback" role="status">${esc(a.covered?'':feedback)}</p><div class="actions">${a.done?button(nextLabel,'next','primary'):button('看思路','hint')}</div>`
    }
    const practice=card.practiceLabel?`<button type="button" data-practice="open">${esc(card.practiceLabel)}</button>`:''
    root.innerHTML=`<section class="game ${card.art}"><div class="gametop">${button('‹ 回大厅','exit')}<strong>${esc(card.title)}</strong>${button('重玩本关','replay')}</div><nav class="stages">${labels.map((v,i)=>`<span class="${(t?.stage??2)===i?'on':''}">${i+1} · ${v}</span>`).join('')}</nav><article class="gamepaper">${practice}${content}</article></section>`
  }
  function act(e){
    const b=e.target.closest('[data-action]');if(!b||!root.contains(b))return
    const k=b.dataset.action,a=current(),t=task()
    if(t?.phase)a.phase=t.phase
    if(k==='listen-diary'&&t?.read){
      stopAudio()
      try{
        const line=new window.SpeechSynthesisUtterance(t.read(a))
        line.lang='zh-CN';line.rate=0.88
        window.speechSynthesis.speak(line);speaking=true
      }catch{a.message='这台设备暂时读不出声音。你可以自己轻声读一遍。';draw()}
      return
    }
    if(k==='cover'&&a.done&&t?.oral){a.covered=!a.covered;save();draw();return}
    if(['exit','replay','next'].includes(k))stopAudio()
    if(k==='exit'){sdk.exit();return}
    if(k==='replay'){card.onReplay?.(t,a);tasks=currentTasks;state=initial();if(card.edition)state.edition=card.edition;save();draw();return}
    if(!t)return
    let proof
    if(k==='next'&&a.done){
      record(t,a)
      if(!state.following && t.followup && a.miss){
        state.following=true
      }else{
        const stage=tasks[state.step].stage
        state.following=false
        state.step++
        if(tasks[state.step]?.stage!==stage){
          state.cleared=Math.max(state.cleared,stage+1)
          proof={stage,steps:tasks.map((_,i)=>i).filter(i=>tasks[i].stage===stage)}
        }
      }
      state.attempt=null
    } else if(!a.done){
      const hadMiss=a.miss,hadHint=a.hint,hadReread=a.selfCorrectedAfterReread
      submittedAnswer=undefined;reportedMiss=false
      if(k==='hint'){a.hint=true;a.message=t.onHint?.(a)??'先读第一步，做完再看下一步。'}
      else t.act(k,api,root)
      if(sdk.recordWrong){
        const resolved=value=>typeof value==='function'?value(a):value
        const event=!hadReread&&a.selfCorrectedAfterReread?'reread':k==='hint'?'hint':(reportedMiss||(!hadMiss&&a.miss))?'miss':null
        if(event){
          const childAnswer=event==='hint'?'':(t.response?.(a,k)??a.lastAnswer??submittedAnswer??b.textContent??a.first)
          sdk.recordWrong({mode:state.following?'followup':'lesson',event,
            skillId:resolved(t.reviewSkill)??resolved(t.skillId)??t.phase??t.title,
            prompt:resolved(t.question)??resolved(t.prompt)??t.reviewLabel??t.title,
            expected:resolved(t.expected)??t.demo??t.steps?.join(' ')??t.hint??t.title,childAnswer,
            shareAnswer:t.shareAnswer?.(childAnswer,a),hintUsed:a.hint,selfCorrectedAfterReread:event==='reread'})
        }
      }
      if(state.following && a.miss){
        a.done=true
        a.message='一起看一遍：'+(typeof t.demo==='function'?t.demo(a):t.demo)+' 可以继续往前走啦。'
      }
      if(!state.following)card.onAnswer?.(t,a,{firstMiss:!hadMiss&&a.miss,firstHint:!hadHint&&a.hint})
      if(a.done)record(t,a)
    }
    const reward=save(proof);draw()
    if(reward)sdk.stageResult?.(reward)
  }
  function draft(){const t=task();if(t?.capture){t.capture(current(),root);save()}}
  root.addEventListener('input',draft);root.addEventListener('click',act);draw()
  return ()=>{stopAudio();root.removeEventListener('input',draft);root.removeEventListener('click',act)}
}
export function choice({stage,title,prompt,options,answer,hint,success,clue}){
  return {stage,title,prompt,expected:options[answer],hint,options,answer,
    view:a=>`<p>${esc(prompt)}</p>${clue?button((a.lit?'✧ ':'⌕ ')+clue,'clue',a.lit?'lit':''):''}${clue&&!a.lit?'<p>点一下答语，找找客人留下的线索。</p>':`<div class="options">${options.map((v,i)=>button(v,'pick'+i,a.done&&i===answer?'lit':'')).join('')}</div>`}`,
    act(k,api){if(k==='clue'){api.a.lit=true;api.a.message=clue;return}
      if(!k.startsWith('pick')||(clue&&!api.a.lit))return
      const i=Number(k.slice(4)); api.first(options[i])
      if(i===answer)api.done(success||'办好啦！');else api.miss(stage===2?'这一处还可以再看看。':hint)
    }}
}
export function tiles({stage,title,prompt,words,answer,colors=[],hint}){
  return {stage,title,prompt,expected:answer,hint,words,answer,view:(a,showPrompt=true)=>`${showPrompt?'<p>'+esc(prompt)+'</p>':''}<div class="strip">${a.selected.map(i=>esc(words[i])).join(' ')||'点词块，拼到这里'}</div><div class="options">${words.map((w,i)=>a.selected.includes(i)?'':button(w,'word'+i,'tile '+(colors[i]||''))).join('')}</div>${button('退一块','back')}${button('拼好了','check','primary')}`,act(k,api){const a=api.a
    if(k==='back')a.selected.pop()
    if(k.startsWith('word'))a.selected.push(Number(k.slice(4)))
    if(k==='check'){const phrase=a.selected.map(i=>words[i]).join(' ');api.first(phrase||'空盘');if(phrase===answer)api.done(phrase+'  客人收到啦！');else{api.miss(hint)}}
  }}
}

// A short transfer check carries its worked example so one miss can end the retry.
export function checkAgain(stage,title,prompt,options,answer,steps){
  return {...choice({stage,title,prompt,options,answer,hint:steps[0]}),steps,demo:steps.join(' ')+' 所以选“'+options[answer]+'”。'}
}

const marks=['','，','。','！']
export function punctuationGap({stage,title,chunks,allowed,reasons,steps}){
  const read=a=>chunks.map((chunk,i)=>chunk+(a.marks?.[i]||'')).join('')
  return {kind:'punctuation-gap',stage,title,prompt:chunks.join(''),steps,allowed,read,demo:read({marks:allowed.map(options=>options[0])}),
    view(a){
      const diary=chunks.map((chunk,i)=>esc(chunk)+
        `<button class="gap" aria-label="在${esc(chunk)}后放标点" data-action="gap${i}">${esc(a.marks?.[i]||'□')}</button>`).join('')
      const listen=globalThis.window?.speechSynthesis&&globalThis.window?.SpeechSynthesisUtterance?button('听听我写的句子','listen-diary'):''
      return '<p>点方框换标点：空格 → ， → 。 → ！ → 空格。读顺了再交。</p><div class="manuscript">'+diary+'</div>'+listen+(a.done?'':button('我放好了','check','primary'))
    },
    act(k,api){
      const a=api.a
      if(/^gap\d+$/.test(k)){
        const i=Number(k.slice(3));if(i>=chunks.length)return
        a.marks??=Array(chunks.length).fill('')
        a.marks[i]=marks[(marks.indexOf(a.marks[i])+1)%marks.length]
        a.message='';return
      }
      if(k!=='check')return
      api.first(read(a))
      const misses=allowed.flatMap((options,i)=>options.includes(a.marks?.[i]||'')?[]:['“'+chunks[i]+'”后面：'+reasons[i]])
      if(misses.length)api.miss(misses.join('　'))
      else api.done('读起来顺多了！再轻声读一遍。')
    }}
}

export function passageEvidence({stage,title,lines,frames,steps,oral,success='三格都拼好了！',lead='先点一个问题，再点上面能回答它的话。想换就再点一句。'}){
  const demo=frames.map(f=>f.label+' '+lines[f.accept[0]]).join('　')
  return {kind:'passage-evidence',stage,title,prompt:lines.join('')+' '+frames.map(f=>f.label).join(' / '),steps,oral,frames,lines,demo,
    view(a){
      if(a.covered)return '<div class="paper">'+esc(oral)+'</div>'+button('再看看原文','cover')
      const source=lines.map((line,i)=>button(line,'line'+i,a.answers?.includes(i)?'lit':'')).join('')
      const boxes=frames.map((f,i)=>{
        const selected=a.answers?.[i]
        const value=(a.done&&f.accept.includes(selected)&&f.rephrase)||lines[selected]||'点这里，再去原文找'
        return '<div>'+button((i+1)+' · '+f.label+'　'+value,'frame'+i,a.frame===i?'lit':'')+
          (a.answers?.[i]!=null&&!a.done?button('清空第 '+(i+1)+' 格','clear'+i):'')+'</div>'
      }).join('')
      return '<div class="passage">'+source+'</div><p>'+esc(lead)+'</p><div class="frames">'+boxes+'</div>'+
        (a.done?(oral?button('收起原文，自己说','cover','primary'):''):button('我找齐了','check','primary'))
    },
    act(k,api){
      const a=api.a
      if(/^frame\d+$/.test(k)){a.frame=Number(k.slice(5));a.message='';return}
      if(/^clear\d+$/.test(k)){if(a.answers)a.answers[Number(k.slice(5))]=null;return}
      if(/^line\d+$/.test(k)){
        if(a.frame==null){a.message='先点下面一个问题，再来选这句话。';return}
        a.answers??=Array(frames.length).fill(null)
        a.answers[a.frame]=Number(k.slice(4));a.message='';return
      }
      if(k!=='check')return
      api.first(frames.map((f,i)=>f.label+' '+(lines[a.answers?.[i]]||'没填')).join(' / '))
      const i=frames.findIndex((f,i)=>!f.accept.includes(a.answers?.[i]))
      if(i===-1)api.done(oral?'找齐啦！可以把原文盖住，用自己的话讲给家人听。':success)
      else api.miss('再看第 '+(i+1)+' 格：“'+frames[i].label+'” '+frames[i].tip)
    }}
}

export function quantityDiagram({stage,title,story,cards,slots,steps}){
  const demo=slots.map(slot=>slot.label+'：'+cards[slot.answer]).join('；')
  return {stage,title,prompt:story,kind:'quantity-diagram',slots,cards,steps,demo,
    view(a){
      const active=a.slot??0
      const boxes=slots.map((slot,i)=>{
        const content=cards[a.placed?.[i]]??'点一张卡放进来'
        return `<div class="quantity-slot"><button data-action="slot${i}" aria-pressed="${active===i}"><small>${esc(slot.label)}</small><strong>${esc(content)}</strong></button>${a.placed?.[i]!=null&&!a.done?button('移出','remove'+i):''}</div>`
      })
      return `<p>${esc(story)}</p><p>点一个格子，再点下面的卡。摆好后再交。</p><div class="quantity-map">${boxes[0]}<span aria-hidden="true">×</span>${boxes[1]}</div>${boxes[2]??''}<div class="options">${cards.map((v,i)=>button(v,'card'+i)).join('')}</div>${button('我想好了','check','primary')}`
    },
    act(k,api){
      const a=api.a
      if(/^slot\d+$/.test(k)){a.slot=Number(k.slice(4));return}
      if(/^remove\d+$/.test(k)){if(a.placed)a.placed[Number(k.slice(6))]=null;return}
      if(/^card\d+$/.test(k)){
        const index=Number(k.slice(4)),active=a.slot??0
        a.placed??=Array(slots.length).fill(null)
        const old=a.placed.indexOf(index)
        if(old>=0)a.placed[old]=null
        a.placed[active]=index
        const next=a.placed.indexOf(null)
        if(next>=0)a.slot=next
        a.message='';return
      }
      if(k!=='check')return
      api.first(slots.map((slot,i)=>slot.label+'：'+(cards[a.placed?.[i]]??'空着')).join(' / '))
      const wrong=slots.findIndex((slot,i)=>slot.answer!==a.placed?.[i])
      if(wrong>=0){
        const card=cards[a.placed?.[wrong]]
        const reason=cards.includes(card)&&!slots.some(s=>cards[s.answer]===card)?'这张卡不用来算答案。':''
        api.miss('“'+slots[wrong].label+'”这一格'+(card?'放了“'+card+'”。':'还空着。')+reason+slots[wrong].tip)
      }
      else api.done('摆好了！先读一读相乘的两个格子，再看看另外那张卡。')
    }}
}
