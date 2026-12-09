import {button,esc} from '../../shell/play.js'

const numberText=s=>String(s??'').trim().replace(/[０-９]/g,d=>String(d.charCodeAt(0)-65296))
const pressed=(text,action,active,disabled=false)=>
  '<button type="button" data-action="'+esc(action)+'" aria-pressed="'+Boolean(active)+'"'+(disabled?' disabled':'')+'>'+esc(text)+'</button>'

function diagram(q) {
  if(q.presentation!=='angle')return ''
  // Rays point counterclockwise from the right-hand edge. A full turn ends
  // on the starting ray, so show the circle as well as both boundary rays.
  const origin=[104,96],r=68
  function point(degrees) {
    const t=degrees*Math.PI/180
    return [origin[0]+r*Math.cos(t),origin[1]-r*Math.sin(t)].map(x=>x.toFixed(2)).join(' ')
  }
  const sector=(from,to,color)=>'<path d="M104 96 L'+point(from)+' A68 68 0 '+(to-from>180?'1':'0')+' 0 '+point(to)+' Z" fill="'+color+'" stroke="#473c59" stroke-width="2"/>'
  return '<svg width="190" height="145" viewBox="0 0 208 178" role="img" aria-label="整块角分成橙色和蓝色两块">'+
    sector(0,q.part,'#ffd69f')+sector(q.part,q.whole,'#bcdfe9')+'<circle cx="104" cy="96" r="4" fill="#403447"/></svg>'+
    '<p>橙色一块是 '+q.part+'°，蓝色一块有多大？</p>'
}

function readResponse(q,a) {
  if(q.presentation==='pens')return (a.enough==null?'还没选够不够':a.enough?'够分':'不够分')+'；填写 '+(a.value||'空着')+q.unit
  if(q.presentation==='angle')return '选的整块角 '+(a.whole??'空着')+'°；另一块填 '+(a.value||'空着')+'°'
  if(q.presentation==='digits')return (a.selected||[]).map(i=>q.deck[i]).join('')
  if(q.presentation==='number')return (a.value||'空着')+q.unit
  return (a.selected||[]).map(i=>q.choices[i]).join('；')
}

function compareLandings(q,selected) {
  const missing=q.correct.find(d=>!selected.includes(Number(d)))
  const extra=selected.find(i=>!q.correct.includes(q.choices[i]))
  const lower=q.landing[4]===q.target
  const left=missing??(lower?'4':'5'), right=extra??(lower?5:4)
  return '这次留下的数字和上次一样。分别点 '+left+' 和 '+right+'，看看哪个落到 '+q.target+' 万。落对了就留下，落到别处就拿掉。'
}

function roundHint(q,a) {
  const step=a.roundHintStep=Math.min((a.roundHintStep||0)+1,3)
  if(step===1)return '先看题目要找多少万人。点一个数字，看看试出来的是不是 '+q.target+' 万。'
  if(step===2)return '点 4，再点 5。填 4 约是 '+q.landing[4]+' 万，填 5 约是 '+q.landing[5]+' 万。哪一个留在答案里？'
  return '从 0 开始一个个试。每次看到“约 '+q.target+' 万人”，就点“把这个数留在答案里”。最后一起读读带 ✓ 的数字：'+q.correct.join('、')+'。'
}

function freightGuide(q,a) {
  const {count,price,fee}=q.receipt
  const shown=a.receiptSingle?1:count
  return '<aside class="thinking receipt-guide"><strong>这张小票里，哪笔钱付几次？</strong><div class="options">'+
    pressed('试算：只买 1 包','receipt-one',shown===1)+pressed('照题目买 '+count+' 包','receipt-all',shown===count)+'</div>'+
    '<div class="receipt-tags" aria-label="'+shown+' 张价签">'+('<span>'+price+' 元</span>').repeat(shown)+'</div>'+
    '<p>货款：'+shown+' 包 × '+price+' 元 ＝ '+shown*price+' 元</p><p>整箱运费：送 1 趟 × '+fee+' 元 ＝ '+fee+' 元</p>'+
    '<p>这张小票共 '+shown*price+' ＋ '+fee+' ＝ '+(shown*price+fee)+' 元。</p></aside>'
}

function render(q,a) {
  const prompt='<p>'+esc(q.passage)+'</p><p><strong>'+esc(q.prompt)+'</strong></p>'
  const selected=a.selected||[]
  if(q.presentation==='round'){
    const hasDigit=a.probeDigit!=null
    const tried=a.triedDigits??[]
    const digits=q.choices.map((d,i)=>{
      const kept=selected.includes(i), seen=tried.includes(i)||a.probeDigit===i
      const state=kept?'kept':seen?'tried':'untried'
      return '<button type="button" data-action="try'+i+'" data-digit-state="'+state+'" aria-pressed="'+(a.probeDigit===i)+'"><b>'+d+'</b><small>'+
        (kept?'✓ 已留下':seen?'已试过':'未试')+'</small></button>'
    })
    return prompt+'<p>先点数字试一试，再决定要不要把它留在答案里。</p><div class="round-digits">'+digits.join('')+'</div>'+
      (hasDigit?'<div class="strip">'+q.numberMask.replace('□',q.choices[a.probeDigit])+' 人 → 约 '+q.landing[a.probeDigit]+' 万人</div>'+
        button(selected.includes(a.probeDigit)?'从答案拿掉':'把这个数留在答案里','keep'):'')+
      '<p>我留下的数字：'+(selected.map(i=>q.choices[i]).join('、')||'还没放')+'</p>'+button('我找齐了','check','primary')
  }
  if(q.presentation==='digits'){
    return prompt+'<div class="strip">'+(readResponse(q,a)||'从左到右，把五张卡排在这里')+'</div><div class="options">'+
      q.deck.map((d,i)=>pressed(d,'part'+i,selected.includes(i),selected.includes(i))).join('')+'</div>'+
      button('拿回最后一张','back')+button('重新摆','clear')+button('我摆好了','check','primary')
  }
  if(['number','pens','angle'].includes(q.presentation)){
    const choices=q.presentation==='pens'?'<div class="options">'+pressed('够分','yes',a.enough===true)+pressed('不够分','no',a.enough===false)+'</div>':
      q.presentation==='angle'?diagram(q)+'<p>两块合起来是多少度？</p><div class="options">'+[90,180,360].map(i=>pressed(i+'°','whole'+i,a.whole===i)).join('')+'</div>':''
    if(a.probePending&&!a.done){
      return prompt+'<div class="paper"><strong>'+q.total+' 代表什么？</strong><p>回头读一遍，看看你刚算的是哪件事。</p>'+
        q.probeChoices.map((s,i)=>button(s,'meaning'+i)).join('')+'</div>'
    }
    const label=q.presentation==='pens'?'要添的数量':q.presentation==='angle'?'另一块角':'我的答案'
    const guide=q.receipt&&(a.miss||a.hint)?freightGuide(q,a):''
    return prompt+choices+guide+'<label class="num">'+label+'（'+esc(q.unit||'号码')+'）<input inputmode="numeric" maxlength="9" autocomplete="off" id="word-number" value="'+esc(a.value??'')+'"></label>'+
      button('我想好了','check','primary')
  }
  return prompt+'<div class="options">'+q.choices.map((s,i)=>pressed(s,'part'+i,selected.includes(i))).join('')+'</div>'+button('我选好了','check','primary')
}
export function workbench(q) {
  const stage=q.stage
  const main={...q,kind:'math-workbench',title:q.name,phase:['cinema','view','line','pens'].includes(q.key)?'读题':'计算',
    reviewLabel:q.id,expected:q.presentation==='pens'?(q.total>=q.need?'够分，':'不够分，')+q.expected:q.expected,
    question:()=>q.passage+' '+q.prompt,steps:[q.hint,'看看自己写的答案，能回答题目最后想知道的事吗？'],
    demo:q.hint+' 答案是 '+q.expected+'。',handlesGuidance:['pens','round'].includes(q.presentation)||!!q.receipt,
    onHint:q.presentation==='round'?a=>roundHint(q,a):undefined,
    response:a=>a.lastAnswer||readResponse(q,a),
    shareAnswer:(answer,a)=>a.value&&!/^\d{1,9}$/.test(a.value)?String(answer).replaceAll(a.value,'〔非数字输入已略〕'):answer,
    view(a){return render(q,a)+(q.presentation==='pens'&&a.hint?'<p class="thinking">'+esc(q.hint)+'</p>':'')},
    capture(a,root) {
      if(['number','angle','pens'].includes(q.presentation)&&!a.probePending) {
        const field=root.querySelector('#word-number')
        if(field)a.value=numberText(field.value)
      }
    },
    act(k,api,root){
      const a=api.a
      if(q.receipt&&(k==='receipt-one'||k==='receipt-all')){
        a.receiptSingle=k==='receipt-one'
        return
      }
      if(a.probePending && /^meaning[0-2]$/.test(k)){
        const i=Number(k.slice(7))
        a.probePending=false
        a.meaningRight=i===q.probeAnswer
        a.probeAnswered=true
        a.lastAnswer='先填 '+q.total+q.unit+'；追问“'+q.total+' 代表什么？”回答“'+q.probeChoices[i]+'”'
        if(a.meaningRight){
          a.message='你知道这个数是什么了。再读问题，看看还要回答什么。'
          // This answer to the follow-up is correct. Keep it with the next
          // submitted result instead of creating another wrong-answer event.
          a.probeResponse=a.lastAnswer
        }else{
          a.givenExplanation=true
          api.miss('每盒 '+q.each+q.unit+'，'+q.boxes+' 盒一共 '+q.total+q.unit+'。把这个数与 '+q.need+' 人比一比。')
        }
        return
      }
      const part=/^part(\d+)$/.exec(k)
      if(part){
        const i=Number(part[1]), selected=a.selected??=[]
        if(q.presentation==='digits'){if(i<q.deck.length&&!selected.includes(i))selected.push(i)}
        else if(q.presentation==='multi'&&i<q.choices.length){
          if(selected.includes(i))a.selected=selected.filter(j=>j!==i)
          else selected.push(i)
        }
        return
      }
      if(k==='back'){a.selected?.pop();return}
      if(k==='clear'){a.selected=[];return}
      const digit=/^try([0-9])$/.exec(k)
      if(digit){
        const tried=a.triedDigits??=[]
        if(a.probeDigit!=null&&!tried.includes(a.probeDigit))tried.push(a.probeDigit)
        a.probeDigit=Number(digit[1])
        if(!tried.includes(a.probeDigit))tried.push(a.probeDigit)
        return
      }
      if(k==='keep'&&a.probeDigit!=null){
        const i=a.probeDigit,l=a.selected??=[]
        a.selected=l.includes(i)?l.filter(j=>j!==i):[...l,i].sort((x,y)=>x-y);return
      }
      if(k==='yes'||k==='no'){main.capture(a,root);a.enough=k==='yes';return}
      if(/^whole(90|180|360)$/.test(k)){main.capture(a,root);a.whole=Number(k.slice(5));return}
      if(k!=='check'||a.probePending)return
      main.capture(a,root)
      if(['number','pens','angle'].includes(q.presentation)&&(!a.value || (q.presentation==='pens'&&a.enough==null) || (q.presentation==='angle'&&a.whole==null))){
        a.message='再看一眼，把你想交的答案填好。';return
      }
      const result=readResponse(q,a)
      const repeated=a.miss&&a.lastAnswer===result
      a.lastAnswer=a.probeResponse?a.probeResponse+'；现在回答：'+result:result
      api.first(result||'空着')
      let right
      if(q.presentation==='digits')right=q.correct.includes(result)
      else if(['number','pens','angle'].includes(q.presentation)){
        right=/^\d+$/.test(a.value)&&Number(a.value)===q.correctNumber &&
          (q.presentation!=='pens'||a.enough===(q.total>=q.need)) && (q.presentation!=='angle'||a.whole===q.whole)
      }else{
        const choices=(a.selected??[]).map(i=>q.choices[i])
        right=choices.length===q.correct.length && q.correct.every(s=>choices.includes(s))
      }
      if(right){
        if(a.probeAnswered&&a.meaningRight&&!a.hint&&!a.givenExplanation)a.selfCorrectedAfterReread=true
        api.done(q.readOnce?'你摆的 '+result+' 读起来只说一次“零”。':'对上啦！'+q.expected+'。')
      }else if(q.presentation==='pens'&&Number(a.value)===q.total&&!a.probeAnswered){
        a.probePending=true
        api.miss('再读一遍，想想这个数说的是哪件事。')
      }else if(q.presentation==='round'&&repeated){
        api.miss(compareLandings(q,a.selected??[]))
      }else{
        if(q.presentation==='pens')a.givenExplanation=true
        if(q.receipt)a.receiptSingle=Number(a.value)===q.receipt.price+q.receipt.fee
        api.miss(q.presentation==='angle'&&a.whole!==q.whole?'看看蓝色和橙色拼在一起，是一个直角、半圈还是一整圈？':q.hint)
      }
    }}
  return main
}
