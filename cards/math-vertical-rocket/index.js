import {dueReview,freeTask} from './free.js'
import {errorNames} from './problems.js'
import {play,choice,button,esc,checkAgain} from '../../shell/play.js'
export const products=[[536,15,8040],[49,360,17640],[288,35,10080],[243,12,2916],[38,240,9120]]
const places=['万','千','百','十','个']
function row(label,n){
  const digits=String(n).padStart(5,' ').split('')
  return '<div class="digits"><small>'+label+'</small>'+digits.map(v=>'<b>'+v+'</b>').join('')+'</div>'
}
function dock({stage,title,instruction,strip,add,answer}){
  const hint=strip+' 个十：最右边的 '+(strip%10)+' 要写在十位下面，个位写 0。'
  return {stage,title,hint,prompt:instruction,expected:'最后一位放在十位，一共 '+answer+' 张。',view:a=>{
    const value=strip*(a.pos===1?10:1)
    return `<p>${instruction}</p><div class="board ${a.done?'unwrapped':''}"><div class="digits"><small>数位</small>${places.map(p=>'<b>'+p+'</b>').join('')}</div>${add?row('5盒',add):''}${row(add?'10盒':'总数',value)}${add?row('一共',add+value):''}</div><div class="options">${button('对齐到「个位」（变成 '+strip+'）','ones')}${button('对齐到「十位」（变成 '+(strip*10)+'）','tens')}</div>${a.done?`<div class="sheet"><small>看看在纸上怎么写</small><pre>${add?'   536\n×   15\n──────\n  2680\n  536 \n──────\n  8040':'    49\n×  360\n──────\n  294 \n 147  \n──────\n 17640'}</pre></div>`:''}`
  },act(k,api){if(!['ones','tens'].includes(k))return
    api.a.pos=k==='tens'?1:0;api.first(k==='ones'?'最后一位放在个位':'最后一位放在十位')
    if(api.a.pos===1)api.done('看，最右边的 '+(strip%10)+' 写在十位下面，表示 '+((strip%10)*10)+'。一共有 '+answer+' 张！');else{api.miss(hint)}
  }}
}
const radar={
 stage:1,title:'粗心机器人算得对不对？',prompt:'每盒 536 张，15 盒。机器人算出 30540 张，对吗？',expected:'多算也只有 600 × 20 ＝ 12000 张，30540 太多了。',
 view(a){
   const pieces=a.morePieces?600:536, boxes=a.moreBoxes?20:15
   return `<p>买了 15 盒贴纸，每盒 536 张。小机器人说：“一共 30540 张！”咱们往大了估一估：每盒不到 600 张，盒数不到 20 盒。点下面两个按钮，看看多算了有多少张。</p>
   <div class="radar">每盒 ${pieces} 张 × ${boxes} 盒 ＝ <b>${pieces*boxes}</b><br>机器人算的是 30540 张</div>
   ${button(a.morePieces?'调回 536 张':'每盒往大估成 600 张','pieces')}
   ${button(a.moreBoxes?'调回 15 盒':'盒数往大估成 20 盒','boxes')}
   ${a.morePieces&&a.moreBoxes?'<p>就算多算成 600 × 20，最多也只有 12000 张，比 30540 小太多啦！</p>'+button('差不多是对的','allow')+button('肯定算错了，帮它重算！','block','primary'):''}`
 },
 act(k,api){const a=api.a
   if(k==='pieces')a.morePieces=!a.morePieces
   if(k==='boxes')a.moreBoxes=!a.moreBoxes
   if(a.morePieces&&a.moreBoxes&&['allow','block'].includes(k)){
     api.first(k==='allow'?'差不多是对的':'帮它重算')
     if(k==='block')api.done('你发现啦！多算也只有 12000 张，机器人把数算大了。')
     else api.miss('比一比：12000 和 30540，哪个大？')
   }
 }
}
export const tasks=[
 dock({stage:0,title:'十盒贴纸有多少张？',instruction:'每盒有 536 张贴纸。把 15 盒分成 5 盒和 10 盒。5 盒有 2680 张。10 盒有 536 个十：把 536 最后面的 6 对齐到十位，536 就变成 5360。点一下，看看两份加起来有多少张。',strip:536,add:2680,answer:8040}),
 radar,
 choice({stage:1,title:'帮机器人把两份贴纸加起来',prompt:'5 盒有 2680 张，10 盒有 5360 张。15 盒一共有多少张？',options:['8040','30540','3216'],answer:0,hint:'先加 2600 和 5300，再把剩下的 80 和 60 添上。'}),
 dock({stage:1,title:'把一捆捆贴纸换算成张数',instruction:'每盒 360 张，每 10 张扎一捆，一盒就是 36 捆。49 盒有 49 × 36 ＝ 1764 捆。要算有多少张，1764 最后的 4 要放在哪一格？',strip:1764,add:0,answer:17640}),
 {...freeTask(null,2,'vertical-product','288×35'),title:'自己算一算班里的贴纸'}
]
const training=[
 [['把 15 盒分成 5 盒和 10 盒。','每盒最后的 6 张，十盒合起来就是 60 张，把最后一个数字写在十位下面。'], '每盒 324 张，十盒合起来有多少张？',['324','3240'],1,['十盒里有 324 个十。','把 4 放到十位，个位写 0。']],
 [['把每盒和盒数都调大，装的东西只会更多。','把多算出来的数和机器人说的数比一比。机器人说的数如果还大，就算错了。'],'每盒 412 张，共 18 盒。就算每盒有 500 张，还多买到 20 盒，也才有 10000 张。机器人说有 16000 张，对吗？',['算大了','算对了'],0,['500 × 20 是 10000。','实际装得更少，达不到 16000。']],
 [['先把整百的 2600 和 5300 合起来。','再把 80 和 60 加回去。'],'4 盒有 1240 张，10 盒有 3100 张。14 盒有多少？',['3410','4340'],1,['把 1200 加到 3100 上是 4300。','还剩 40 张也要加上。']],
 [['把 360 张扎成 36 捆，每捆十张。','算出多少捆，再把捆数换成张数。'],'每盒 130 张，共 24 盒。24 × 13 是 312，一共有多少张？',['3120','312'],0,['130 是 13 个十。','312 个十是 3120 个。']],
 [['把 35 盒分成 5 盒和 30 盒。','先算 3 盒再变成 30 盒，最后把两份贴纸加起来。'],'每盒 124 张，共 23 盒。3 盒和 20 盒分别是多少？',['372 和 248','372 和 2480'],1,['124 × 3 是 372。','两盒是 248，二十盒就是 2480。']]
]
tasks.forEach((task,i)=>{
 const [steps,prompt,options,answer,guide]=training[i]
 task.steps=steps
 task.followup=checkAgain(task.stage,'换一盒贴纸试试',prompt,options,answer,guide)
})
const lessonCard={art:'rocket',title:'机器人的贴纸铺',transfer:'拿张草稿纸，独立列竖式算 <b>243 × 12</b> 和 <b>38 × 240</b>。写完再请大人看两行数字放在哪里。'}
const lessonSkills=[
  ['vertical-product','536×15','tens-place'],['product-estimate','536×15','estimate'],
  ['vertical-product','536×15','addition'],['vertical-zero','49×360','tens-place'],
  ['vertical-product','288×35','']
]
export function mount(root,sdk){
  if(!sdk.reviewSummary)return play(root,sdk,lessonCard,tasks)
  const opening=freeTask(sdk,0,'vertical-product')
  const final=freeTask(sdk,2,'vertical-zero')
  const course=[opening,...tasks,final]
  function onAnswer(t,a,{firstMiss,firstHint}){
    const known=lessonSkills[tasks.indexOf(t)]
    const skillId=t.skillId??known?.[0],problem=a.problem??known?.[1]
    if(!skillId||!problem)return
    if(firstMiss || (firstHint&&!a.miss)){
      a.reviewError=firstMiss?(a.firstError||known?.[2]||'ones-product'):'hint'
      sdk.scheduleReview({skillId,problem,errorType:a.reviewError})
    }
    if(a.done){
      if(a.miss||a.hint)sdk.recordGuided({skillId,problem,note:errorNames[a.firstError||a.reviewError]||'看过这一步的演示后完成。'})
      if(t.skillId)sdk.finishProblem('practice',problem)
    }
  }
  const card={...lessonCard,transfer:'这一轮完成啦！每周挑一两次，请家人在「家长记录」打开一张新的纸笔抽查卡。',
    edition:'vertical-review-1',legacyTasks:tasks,replayLabel:'开一轮新店',onAnswer,
    onReplay(t,a){if(t?.skillId&&a.problem)sdk.finishProblem('practice',a.problem)}}
  // Stage saves may come from a second open tab. Only the review screen owns its draft.
  const lessonSdk={...sdk,saveState(state,proof){
    const latest=sdk.loadState().retestDraft
    const snapshot={...state}
    if(latest)snapshot.retestDraft=latest
    else delete snapshot.retestDraft
    return sdk.saveState(snapshot,proof)
  }}
  const startLessons=()=>play(root,lessonSdk,card,course)
  return dueReview(root,sdk,startLessons)??startLessons()
}
