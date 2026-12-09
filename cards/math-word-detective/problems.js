// Each family adapts a checked book goal. The lesson, its retry, the later
// review and the parent's slip use different instances of the same family.
export const families = [
  {key:'freight', name:'看清整单付什么钱', unit:3, sourceRefs:['math-23-1','math-26-1'], focus:'broad', stage:0},
  {key:'digits', name:'把数字卡排成数', unit:1, sourceRefs:['math-8-1','math-8-2','math-8-3'], focus:'broad', stage:0},
  {key:'round', name:'把能填的数字找齐', unit:1, sourceRefs:['math-6-1','math-6-2'], focus:'targeted', stage:0},
  {key:'pens', name:'分够了吗', unit:3, sourceRefs:['math-21-1','math-26-1'], focus:'targeted', stage:1},
  {key:'code', name:'读懂编号', unit:1, sourceRefs:['math-10-1','math-11-1'], focus:'broad', stage:1},
  {key:'angle', name:'找出另一块角', unit:2, sourceRefs:['math-19-1','math-19-2','math-19-3'], focus:'targeted', stage:1},
  {key:'line', name:'看看两条路', unit:2, sourceRefs:['math-13-1','math-13-2'], focus:'broad', stage:1},
  {key:'cinema', name:'电影院的两件事', unit:3, sourceRefs:['math-26-1'], focus:'broad', stage:2},
  {key:'split', name:'同一张方格纸', unit:3, sourceRefs:['math-21-1','math-27-1'], focus:'targeted', stage:2},
  {key:'view', name:'换个地方看一看', unit:4, sourceRefs:['math-28-1','math-29-1','math-30-1'], focus:'broad', stage:2}
]

const scenes = ['窗边','花坛边','走廊里','书架旁','校门边','树荫下','操场边','长椅旁','教室里','阳台上']
const pairs = [['高书','小木屋'],['高花瓶','小蜗牛'],['大字典','小橡皮'],['大布熊','小积木'],['纸盒','玩具车'],['高水瓶','铅笔头'],['大书包','小球'],['高木板','小沙包'],['大画板','小泥人'],['大篮子','小纸船']]
const goods = ['水彩笔','彩纸','粉笔','书签','铅笔','便签','折纸','彩绳','贺卡','画册']
function numbered(prompt,answer,unit,passage,hint,distractors=[]) {
  const guesses=[answer,...distractors,answer+1,answer-1].filter(n=>n>=0)
  return {presentation:'number',passage,prompt,correctNumber:answer,unit,hint,
    choices:[...new Set(guesses)].slice(0,4).map(n=>n+unit),correct:[answer+unit]}
}

const builders = {
  freight(v) {
    const count=8+v, price=12+v, fee=5+v, subtotal=count*price
    let passage='买了 '+count+' 包'+goods[v]+'，每包 '+price+' 元。整单送上门收 '+fee+' 元。'
    if(v===1)passage='两组同学合买彩纸。一组买 6 包，另一组买 3 包，每包 13 元。两组的彩纸装在同一个箱子里，寄这个箱子收 6 元。'
    if(v===2)passage='老师订 10 包粉笔，每包装 4 支，每包卖 14 元。快递员把整箱粉笔送来，一趟收 7 元。'
    const hint='每包 '+price+' 元，一共要付 '+count+' 个 '+price+' 元。整箱只送一趟，'+fee+' 元运费只付一次。'
    return {...numbered('小票上的总价一共是多少？',subtotal+fee,'元',passage,hint,[subtotal,(price+fee)*count]),
      receipt:{count,price,fee}}
  },
  digits(v) {
    const d=[6,4,8,3,5,7,9,2,1,6][v], greatest=v%2===0
    const deck=[d,0,d,0,d].map(String)
    const number=order=>order.replaceAll('x',String(d))
    const readOnce=[0,1,3,6,8].includes(v)
    const once=['x00xx','x0xx0','xx00x','xx0x0'].map(number)
    const answer=number(greatest?'xxx00':'x00xx')
    return {presentation:'digits',deck,readOnce,passage:'桌上有五张数字卡：'+deck.join('、')+'。',
      prompt:readOnce?'五张都用上，摆一个五位数。读出来只说一次“零”，合适的摆法都可以。':'五张都用上，排出'+(greatest?'最大':'最小')+'的五位数。',
      choices:['xxx00','x0x0x','xx00x','x00xx','xx0x0','x0xx0'].map(number),correct:readOnce?once:[answer],
      hint:readOnce?'从左往右读一遍。中间挨在一起的零只读一次，末尾的零不用读。':
        greatest?'从最左边看，谁大谁先站。':'开头不能是 0。放下第一张以后，再让小数字先站。'}
  },
  round(v) {
    const prefix=[87,64,72,35,53,26,48,92,37,65][v], roundsDown=v%2===0, tail=v%3===0?'900':v%3===1?'080':'450'
    const target=prefix+(roundsDown?0:1)
    const choices=Array.from({length:10},(_,i)=>String(i))
    const landing=choices.map(i=>Math.round(Number(String(prefix)+i+tail)/10000))
    return {presentation:'round',numberMask:prefix+'□'+tail,target,landing,
      passage:'故事馆接待了 '+prefix+'□'+tail+' 人。四舍五入到万位，约有 '+target+' 万人。',
      prompt:'方框里能放哪些数字？合适的都留下。',choices,correct:choices.filter((_,i)=>landing[i]===target),
      hint:'方框里的数在千位。试试 0 和 5，看看从哪个数字开始变成下一个万。'}
  },
  pens(v) {
    const boxes=[3,4,6,5,7,4,5,6,7,8][v], each=8+v%4, total=boxes*each
    const need=v%3===1?total-3:total+4+v, item=goods[v], unit=['支','张','支','张','支','张','张','根','张','本'][v]
    const passage=v===0?'画画课要给 28 个小朋友每人一支画笔。桌上有 3 盒画笔，每盒 8 支。窗边还有 2 个空笔筒。':
      '这次有 '+need+' 个小朋友，每人要一'+unit+item+'。桌上有 '+boxes+' 盒，每盒 '+each+unit+'。另有 '+(v+2)+' 个空笔筒。'
    return {...numbered('桌上的够分吗？还要添多少'+unit+'？够分就填 0。',Math.max(0,need-total),unit,passage,
      '看一看要分给多少人，再和盒里的总数比。',[total,need,need+total]),
      presentation:'pens',total,need,boxes,each, probeChoices:['要分给的小朋友人数','盒里现在一共有的数量','还要添的数量'],probeAnswer:1}
  },
  code(v) {
    const grade=[4,5,3,6,2,4,3,5,2,6][v], turn=[3,7,14,8,12,21,9,4,16,5][v]
    const answer=grade*100+turn
    return numbered('该把哪个号码写在她的号码牌上？',answer,'',
      '运动会用三位数发号码牌。第一位写年级，后两位写出场顺序。小禾是 '+grade+' 年级第 '+turn+' 位出场。',
      '先看百位上的年级。后面要留两格，顺序只有一位就先写 0。',[turn*100+grade,grade*10+turn])
  },
  angle(v) {
    const [whole,part]=[[90,50],[180,140],[360,270],[180,115],[90,35],[360,250],[180,125],[90,25],[360,305],[180,80]][v]
    const label={90:'直角',180:'平角',360:'周角'}[whole]
    const q=numbered('另一块角是多少度？',whole-part,'°','在一个'+label+'里，两块角恰好拼满。一块是 '+part+'°。',
      '先找两块拼在一起有多少度，再拿掉已经知道的那一块。',[whole,part,whole+part])
    return {...q,presentation:'angle',whole,part}
  },
  line(v) {
    const direct=20+v*2, across=direct-4, up=7+v
    return numbered('从甲点到乙点，走最短的那条路能少走多少米？',across+up-direct,'米',
      scenes[v]+'有两条路。直直的一条从甲到乙长 '+direct+' 米。另一条先走 '+across+' 米，再拐弯走 '+up+' 米到乙。',
      '分别算两条路有多长，再比长短。',[direct,across+up])
  },
  cinema(v) {
    const rows=v===0?21:8+v, cols=v===0?26:11+v, seats=rows*cols
    const people=v===0?485:seats+(v%2?4:-3), price=v===0?19:6+v
    const bill=people*price,budget=v===0?10000:bill+(v%3? -9:11)
    const factSeats=seats+' 个座位，'+(seats>=people?'坐得下。':'坐不下。')
    const factMoney='票钱要 '+bill+' 元，带的钱'+(budget>=bill?'够。':'不够。')
    const q={passage:people+' 人去看电影，座位有 '+rows+' 排，每排 '+cols+' 个。每张票 '+price+' 元，带了 '+budget+' 元。电影长 '+(85+v)+' 分钟。',
      prompt:'请给老师回话：座位坐得下吗，带的钱够买票吗？',
      choices:[factSeats,'看电影要 '+(85+v)+' 分钟。','有 '+(rows+cols)+' 个座位。',factMoney],
      correct:[factSeats,factMoney],hint:'看看老师要知道哪两件事。把座位和人数比，再把票钱和带的钱比。'}
    return {...q,presentation:'multi',checklist:[cols+' × '+rows+' ＝ '+seats+'（个）。'+factSeats,people+' × '+price+' ＝ '+bill+'（元）。'+factMoney]}
  },
  split(v) {
    const a=[45,34,52,26,47,35,64,32,46,24][v],b=[36,25,34,42,31,23,24,46,27,53][v]
    const t=b-b%10,o=b%10,n=a-a%10,u=a%10
    const methods=[a+' × '+t+' ＋ '+a+' × '+o, n+' × '+b+' ＋ '+u+' × '+b,
      a+' × '+(b-1)+' ＋ '+a,(a-1)+' × '+b+' ＋ '+b]
    const correct=methods.slice(0, v===0?4:2+v%3)
    return {presentation:'multi',passage:'一张方格纸有 '+a+' 行，每行 '+b+' 格。小禾想把纸分两块来数。',
      prompt:'下面哪些方法算出来和 '+a+' × '+b+' 一样多？把能用的方法都挑出来。',
      choices:[correct[0],a+' × '+t+' ＋ '+o,...correct.slice(1),n+' × '+b+' ＋ '+u],
      correct,hint:'可以横着切，也可以竖着切。每一块都要算全。'}
  },
  view(v) {
    const [tall,small]=pairs[v]
    const yes=v%2===0
    const text='桌上摆着'+tall+'和'+small+'。'+(yes?'从小禾的位置看，'+tall+'正好把'+small+'整个挡住。':'小禾往旁边走了两步，现在能看见'+small+'了。')
    const correct=yes?'走到桌子侧面，绕开前面的东西再看。':'她换了位置，前面的东西挡不住它了。'
    return {presentation:'multi',passage:text,prompt:yes?'物品都留在原地，小禾怎样能看见后面那件？':'物品都留在原地。小禾为什么能看见它了？',
      choices:[correct,'站在原地，闭上眼再睁开。','桌上的物品自己换了位置。'],correct:[correct],
      hint:'把眼睛和小物品连成一条线，看看中间有什么。'}
  }
}

export function questionFor(family,v) {
  const q=builders[family.key](v)
  // Rotate alternatives without changing the meaning of a response or
  // revealing a correct answer in one fixed place across retests.
  const ordered=q.presentation==='round'?q.choices:
    q.choices.slice((v+1)%q.choices.length).concat(q.choices.slice(0,(v+1)%q.choices.length))
  return {...family,...q,bookUnit:family.unit,choices:ordered,expected:q.readOnce?'以下任选一个：'+q.correct.join('、'):q.correct.join('；'),
    skillId:'word-'+family.key,id:'word-'+family.key+'-'+v}
}
