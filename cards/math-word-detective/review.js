import {families,questionFor} from './problems.js'

const skillNames={
  ...Object.fromEntries(families.map(f=>['word-'+f.key,f.name])),
  'word-books-only':'只算物品本身的钱','word-budget':'从带来的钱里找回多少','word-stock':'从原有物品里拿走一部分'
}
const supplyScenes=['蜡笔','水彩笔','便签','信封','贴纸','卡纸','贺卡','书签']
const customers=['图书室','美术组','合唱队','体育组','班级','手工组','小卖部','书法组']
function transfer(key,v){
  const n=12+v,each=8+v%7,sub=n*each,extra=13+v*2
  const who=customers[v%customers.length],goods=supplyScenes[v%supplyScenes.length]
  const id='word-'+key+'-'+v,skillId='word-'+key
  let passage,prompt,result,options,hint,unit
  if(key==='books-only'){
    unit='元'
    passage=who+'买了 '+n+' 包'+goods+'，每包 '+each+' 元。送来要付 '+extra+' 元运费。'
    prompt='收据把物品和送货分开写。物品这一栏填多少元？'
    result=sub
    options=[sub+extra,sub,n*(each+extra),extra]
    hint='先想收据要写哪一栏。把每包的钱算上所有包数，送这批东西的钱单独写在另一栏。'
  }else if(key==='budget'){
    unit='元'
    const carried=sub+extra
    passage=who+'带着 '+carried+' 元，买 '+n+' 包'+goods+'，每包 '+each+' 元。收银台在 2 楼。'
    prompt='买完以后，钱包里还有多少钱？'
    result=carried-sub
    options=[sub,carried+sub,result,carried-each]
    hint='先算所有物品花了多少，再从带来的钱里减去花掉的钱。'
  }else{
    unit='张'
    const sent=sub-extra
    passage=who+'收到 '+n+' 包入场券，每包 '+each+' 张，已经发给同学 '+sent+' 张。'
    prompt='现在手上还留着多少张入场券？'
    result=sub-sent
    options=[sent,result,sub,sub+sent]
    hint='先算刚收到的全部张数，再减去已经发走的张数。'
  }
  const answers=[...new Set(options)].map(n=>n+unit)
  const choices=answers.slice(v%answers.length).concat(answers.slice(0,v%answers.length))
  return {id,skillId,key,passage,prompt,unit,correctNumber:result,choices,correct:[result+unit],
    expected:result+unit,hint,presentation:'number',focus:key==='books-only'?'targeted':'broad',
    sourceRefs:['math-23-1','math-26-1'],bookUnit:3}
}
// These bridge the three existing transaction patterns to the same
// calculation with fresh numbers. They add no extra screens to a stage.
const transferCounts=[['books-only',8,4],['budget',6,3],['stock',6,3]]

function later(q) {
  const partialReread=selected=>selected.length===1 && (
    q.key==='pens' && q.choices[selected[0]]===q.total+q.unit ||
    q.key==='cinema' && q.correct.includes(q.choices[selected[0]]))
  return {...q,prompt:q.readOnce?'下面哪些五位数读起来只说一次“零”？把符合的都选上。':q.prompt,
    mode:'set',answer:q.correct.map(value=>q.choices.indexOf(value)),
    partialReread,rereadPrompt:q.key==='pens'?'你刚选的 '+q.total+q.unit+' 代表什么？再读一遍问题，看看要交哪个数。':'再读一遍老师的问话，看看答全了吗？',
    feedback(selected) {
      if(q.key==='pens' && selected.some(i=>q.choices[i]===q.total+q.unit))return '这个数说的是盒里已有多少。再读一读，题目要你回答什么？'
      if(q.key==='cinema' && selected.length===1)return '回到老师的问话，再读一遍。还有一件事需要回答吗？'
      return q.hint
    }}
}
function paper(q) {
  const checklist=q.checklist??[q.hint,'核对答案：'+q.expected+'。']
  const prompt=q.prompt+(q.key==='split'?' '+q.choices.join('　'):'')
  return {...q,prompt:q.passage+' '+prompt,passage:'',
    checklist:q.key==='pens'?[q.boxes+' × '+q.each+' ＝ '+q.total+'（'+q.unit+'），现有份数和 '+q.need+' 人比。',q.expected+'是还需添的数量。']:checklist}
}
export const reviewConfig={
  art:'word-math',title:'拆题画图小侦探',skillNames,
  retests:[...families.flatMap(f=>[2,3,4,5,6].map(v=>later(questionFor(f,v)))),
    ...transferCounts.flatMap(([key,count])=>Array.from({length:count},(_,i)=>later(transfer(key,i))))],
  papers:[...families.flatMap(f=>[7,8,9].map(v=>paper(questionFor(f,v)))),
    ...transferCounts.flatMap(([key,start,count])=>Array.from({length:count},(_,i)=>paper(transfer(key,start+i))))]
}
