import {play,passageEvidence,quantityDiagram,button,esc} from '../../shell/play.js'

import {lessonReview,mountWithReview} from '../../shell/language-review.js'
import {families,questionFor} from './problems.js'
import {reviewConfig} from './review.js'
import {workbench} from './workbench.js'

// The child sorts the evidence first. Both orders of the pair are valid.
function drawRelation(stage,name,story,cards,labels,mode,tips){
  const moves=['加上这笔','从带来的钱里扣掉第一步算的钱','从第一步算出的总数里拿走这部分','这次用不上']
  const moveIndex={plus:0,budget:1,left:2,only:3}[mode]
  const pair=labels.slice(0,2).map(label=>cards.indexOf(label))
  const last=cards.indexOf(labels[2])
  const expected=labels.slice(0,2).join(' 和 ')+'；'+labels[2]+'：'+moves[moveIndex]
  const task={stage,title:name+' · 摆数量图',kind:'relation-sort',cards,pair,last,moveIndex,expected,
    steps:['先把要配成一组的两张卡放在一起。',tips[2]],demo:expected,
    view(a){
      const chosen=(a.group??[]).map(i=>cards[i]).join(' × ')||'点两张卡放进来'
      return '<p>'+esc(story)+'</p><p>自己摆一摆。哪两张卡凑在一起，可以算出第一步？</p><div class="strip">'+esc(chosen)+'</div><div class="options">'+
        cards.map((s,i)=>button(s,'group'+i,(a.group??[]).includes(i)?'lit':'')).join('')+'</div>'+
        '<p>再选一张卡，想想它该怎么用。其他用不着的卡可以留着。</p><div class="options">'+cards.map((s,i)=>button(s,'other'+i,a.other===i?'lit':'')).join('')+'</div>'+
        '<div class="options">'+moves.map((s,i)=>button(s,'move'+i,a.move===i?'lit':'')).join('')+'</div>'+button('我摆好了','check','primary')
    },
    act(k,api){
      const a=api.a
      const pick=/^(group|other|move)(\d+)$/.exec(k)
      if(pick){
        const i=Number(pick[2])
        if(pick[1]==='group'){
          const group=a.group??=[]
          if(group.includes(i))a.group=group.filter(n=>n!==i)
          else if(group.length<2)group.push(i)
          else a.message='想换一张？点已选的卡拿回来。'
        }else a[pick[1]]=i
        return
      }
      if(k!=='check')return
      if(a.group?.length!==2||a.other==null||a.move==null){a.message='先摆两张卡，选好另一张，再说它该怎么用。';return}
      const response=a.group.map(i=>cards[i]).join(' 和 ')+'；'+cards[a.other]+'：'+moves[a.move]
      a.lastAnswer=response
      api.first(response)
      if(!pair.every(i=>a.group.includes(i)))api.miss(tips[0])
      else if(a.other!==last||a.move!==moveIndex)api.miss(tips[2])
      else api.done('这张图能讲通。接着把它写成算式吧！')
    }}
  return task
}

function order({stage,name,lines,labels,slotNames,tips,extra,mode,unit,estimate,firstLabel,lastLabel},modern=false){
  const [count,each,other]=labels.map(label=>Number(label.match(/\d+/)[0]))
  const subtotal=count*each
  const totals={plus:subtotal+other,only:subtotal,budget:other-subtotal,left:subtotal-other}
  const correct=totals[mode]
  const steps=[tips[0],tips[2]]
  const ask=lines.at(-1)
  if(modern){
    lines=lines.slice(0,-1)
    lines.splice(stage%2,0,ask)
    const aside=['小禾也想知道：这些书会在星期几送到？','小敏问同学：公园里有几种花？','小林问：运动会几点开始？'][stage]
    lines.push(aside)
  }
  const story=lines.join('')
  const goal=['你在图书室帮忙结账。','你替老师记这次春游的账。','你负责清点比赛结束时的物品。'][stage]
  const read=passageEvidence({stage,title:name+' · 找问题',lines,
    frames:[{label:'题目要你算什么？',accept:[lines.indexOf(ask)],tip:'找一找哪句话说的是最后要知道的事。'}],
    steps:[modern?'先想想你在帮谁办事。':'先读最后一句，再从头读。','留意它要的是总共、剩下，还是只算其中一份。'],
    lead:(modern?goal:'')+'点下面的框，再把题目真正要问的那句话放进去。',success:'问的事情找到了！'})
  const cards=[labels[2],labels[0],...(extra?[extra]:[]),labels[1]]
  const diagram=modern?drawRelation(stage,name,story,cards,labels,mode,tips):quantityDiagram({stage,title:name+' · 摆数量图',story,cards,
    slots:slotNames.map((label,i)=>({label,answer:cards.indexOf(labels[[1,0,2][i]]),tip:tips[i]})),steps})
  const tokens=[String(other),'−',String(each),'+',String(count),'×',...(extra?[extra.match(/\d+/)[0]]:[])]
  function formula(c,e){
    const product=[String(c),'×',String(e)]
    if(mode==='only')return product
    if(mode==='budget')return [String(other),'−',...product]
    return [...product,mode==='plus'?'+':'−',String(other)]
  }
  const expressions=[formula(count,each),formula(each,count)].map(arr=>arr.join(' '))
  if(mode==='plus')expressions.push(...[[count,each],[each,count]].map(([c,e])=>[other,'+',c,'×',e].join(' ')))
  const initial=mode==='only'?[count,'×',each,'+',other].map(v=>tokens.indexOf(String(v))):[]
  const expression={stage,title:name+' · 拼算式',kind:'expression',tokens,expressions,steps,
    demo:expressions[0]+'。'+tips[2],
    view(a){
      const selected=a.formula??initial
      return '<p>'+esc(story)+'</p><p>'+ (mode==='only'?'纸上还写着运费。现在只问书钱，点算式里用不上的块，把它拿掉。':'点下面的数字和符号，拼出一道算式。点已放的块可以拿掉。')+'</p><div class="strip">'+
        (selected.map((idx,i)=>button(tokens[idx],'drop'+i)).join('')||'在这里拼算式')+'</div><div class="options">'+tokens.map((v,i)=>button(v,'token'+i)).join('')+'</div>'+button('清空重摆','clear')+button('我拼好了','check','primary')
    },
    act(k,api){
      const a=api.a
      a.formula??=[...initial]
      if(/^token\d+$/.test(k)){if(a.formula.length<12)a.formula.push(Number(k.slice(5)));return}
      if(/^drop\d+$/.test(k)){a.formula.splice(Number(k.slice(4)),1);return}
      if(k==='clear'){a.formula=[];return}
      if(k!=='check')return
      const value=a.formula.map(i=>tokens[i]).join(' ')
      api.first(value||'空着')
      if(expressions.includes(value))api.done('算式拼好了。下一步，自己算出答案。')
      else api.miss(tips[2])
    }}
  const fields=mode==='only'?[[lastLabel,correct]]:[[firstLabel,subtotal],[lastLabel,correct]]
  const calc={stage,title:name+' · 算完查一查',kind:'calculation',fields,estimate,
    shareAnswer:(answer,a)=>answer?[estimate.options[a.guess],...(a.values??[]).map((v,i)=>fields[i][0]+' '+(/^\d{1,9}$/.test(v)?v:'〔非数字输入已略〕')+unit)].join(' / '):'',
    steps:['先用整十或整百的数想一想，大约会有多少。',tips[2]],
    demo:expressions[0]+' ＝ '+correct+' '+unit+'。'+estimate.reason,
    capture(a,root){a.values=fields.map((_,i)=>root.querySelector('#amount'+i).value)},
    view(a){
      return '<p>'+esc(story)+'</p><div class="strip">'+esc(expressions[0])+'</div><p>'+esc(estimate.prompt)+'</p><div class="estimate">'+
        estimate.options.map((v,i)=>`<button data-action="guess${i}" aria-pressed="${a.guess===i}">${esc(v)}</button>`).join('')+'</div>'+
        fields.map(([label],i)=>`<label class="num">${esc(label)}（${unit}）<input id="amount${i}" inputmode="numeric" maxlength="9" value="${esc(a.values?.[i]||'')}"></label>`).join('')+
        button('算好了，核对一下','check','primary')
    },
    act(k,api,root){
      const a=api.a
      if(/^guess\d+$/.test(k)){a.guess=Number(k.slice(5));return}
      if(k!=='check')return
      calc.capture(a,root)
      if(a.guess==null||a.values.some(v=>!v.trim())){a.message='先选一个大约的数，再填好空格。';return}
      api.first([estimate.options[a.guess],...a.values.map((v,i)=>fields[i][0]+' '+v+unit)].join(' / '))
      const wrong=fields.findIndex(([,expected],i)=>!/^\d+$/.test(a.values[i].trim())||Number(a.values[i])!==expected)
      if(a.guess!==estimate.answer)api.miss(estimate.reason)
      else if(wrong>=0)api.miss('再算一遍“'+fields[wrong][0]+'”。'+(wrong===0?'把每份的钱或张数乘上份数。':tips[2]))
      else api.done('核对好了！'+lastLabel+'是 '+correct+' '+unit+'。')
    }}
  const described=[
    [goal+' 要算什么？',ask],
    ['先摆出要放在一起的两张卡，再安排另一张。',modern?diagram.expected:diagram.demo],
    ['拼出算式。',expressions.join(' 或 ')],
    [estimate.prompt,estimate.options[estimate.answer]+'；'+fields.map(([label,n])=>label+' '+n+unit).join('，')]
  ]
  const sourceRefs=['math-23-1','math-26-1']
  return [read,diagram,expression,calc].map((task,i)=>({...task,prompt:story+' '+described[i][0],expected:described[i][1],
    skillId:({plus:'word-freight',only:'word-books-only',budget:'word-budget',left:'word-stock'})[mode],sourceRefs,phase:['读题','摆图','列式','计算'][i]}))
}

function books(small=false,only=false,modern=false){
  const [count,price,fee]=small?[12,15,8]:[245,18,86]
  return order({stage:0,name:only?'现在只算书钱':'图书室买书',
    lines:[`学校图书室买了 ${count} 套故事书，每套 ${price} 元。`,`送来这批书，整单还要付 ${fee} 元运费。`,only?'书本身要多少钱？':'买书和送书一共要付多少钱？'],
    labels:[count+' 套',price+' 元一套',fee+' 元运费'],slotNames:['每套书多少钱','买几套书',only?'这次不用算':'这笔只付一次'],
    tips:['每套的钱配上套数，就得到全部书钱。','“套”告诉你买了多少套。',only?'这次只问书本身，送书的钱留在旁边。':'一整批书只送一次。先算书钱，再加一次运费。'],
    mode:only?'only':'plus',unit:'元',firstLabel:'全部书钱',lastLabel:only?'只买书的钱':'连运费一共付的钱',
    estimate:{prompt:'先估一估，书钱更接近哪一个数？',options:small?['约 200 元','约 2000 元']:['约 45000 元','约 4500 元'],answer:small?0:1,reason:small?'12 套乘 15 元，还不到 20 套乘 20 元。':'245 套接近 250 套，250 × 18 是 4500 元。'}},modern)
}
function outing(small=false,modern=false){
  const [people,price,money]=small?[20,12,300]:[48,15,800]
  return order({stage:1,name:'春游买票',
    lines:[`有 ${people} 名同学去公园，每人一张票，每张 ${price} 元。`,`老师带了 ${money} 元。大家早上 9 点出发。`,'买完票，老师还剩多少钱？'],
    labels:[people+' 人',price+' 元一张票',money+' 元带去的钱'],extra:'9 点出发',slotNames:['每张票多少钱','要买几张票','从多少钱里扣'],
    tips:['每个同学买一张票。','数人数就知道要买几张票，出发时间用不上。','先算买票花多少，再用带去的钱减掉票钱。'],
    mode:'budget',unit:'元',firstLabel:'买票花了',lastLabel:'买完还剩',
    estimate:{prompt:'先估一估，买票要花多少钱？',options:small?['约 200 元','约 2000 元']:['约 750 元','约 75 元'],answer:0,reason:small?'20 张，每张约 10 元，一共约 200 元。':'把 48 人看成 50 人，50 × 15 是 750 元。'}},modern)
}
function gifts(small=false,modern=false){
  const [packs,each,sent]=small?[14,30,300]:[35,288,9600]
  return order({stage:2,name:'给运动会分贴纸',
    lines:[`学校收到了 ${packs} 包贴纸，每包 ${each} 张。`,`已经分给运动员 ${sent} 张。`,'现在还剩多少张贴纸？'],
    labels:[packs+' 包',each+' 张一包',sent+' 张已分出去'],slotNames:['每包多少张','一共有几包','已经送出多少张'],
    tips:['每包张数乘包数，得到原来的总张数。','“包”说的是份数。','从原来的总张数里减去已经分出去的张数。'],
    mode:'left',unit:'张',firstLabel:'原来一共有',lastLabel:'分完还剩',
    estimate:{prompt:'动笔前先估一估，原来的贴纸有多少？',options:small?['约 4000 张','约 400 张']:['约 1000 张','约 10000 张'],answer:1,reason:small?'15 包有 450 张，14 包比 450 张少一些。':'每包接近 300 张，35 包约有 10500 张。'}},modern)
}
function withPractice(main,practice){
  return main.map((t,i)=>({...t,followup:practice[i]}))
}
export const legacyTasks=[...withPractice(books(),books(true)),...withPractice(books(false,true),books(true,true)).slice(2),
  ...withPractice(outing(),outing(true)),...withPractice(gifts(),gifts(true))]
const bookRun=[...withPractice(books(false,false,true),books(true,false,true)),
  ...withPractice(books(false,true,true),books(true,true,true)).slice(2)]
const fieldWork=families.map(f=>({...workbench(questionFor(f,0)),followup:workbench(questionFor(f,1))}))
export const tasks=[...bookRun,...fieldWork.filter(t=>t.stage===0),
  ...withPractice(outing(false,true),outing(true,true)),...fieldWork.filter(t=>t.stage===1),
  ...withPractice(gifts(false,true),gifts(true,true)),...fieldWork.filter(t=>t.stage===2)]
export function mount(root,sdk){
  const card={art:'word-math',title:'拆题画图小侦探',edition:28,legacyTasks,replayLabel:'换一轮新题',
    transfer:'请大人在「家长记录」出一道新题。你自己读一遍，写下答案；写完回来看看题目问的事都答到了吗？',
    onAnswer:lessonReview(sdk)}
  return mountWithReview(root,sdk,reviewConfig,lessonSdk=>play(root,lessonSdk,card,tasks))
}
