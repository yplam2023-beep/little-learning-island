import {button, esc} from '../../shell/play.js'
import {textbookBank, phonicsBank, bookRetests} from './bookshelf.js'
import {sceneSkill} from './scene-reviews.js'
import {bookQuestionView} from './mailbox.js'
import {sceneArt} from './scene-art.js'

const row=(ask,choices,...answer)=>({ask,choices,answer})
const scene=(stage,unit,id,focus,title,passage,questions,sourceRefs,steps)=>({
  stage,unit,id,focus,title,passage,questions,sourceRefs:sourceRefs.map(ref=>'english-'+ref),steps
})

// Both questions use the same note. A selection is a draft until the child submits the whole delivery.
export const scenes=[
  scene(0,1,'homes','broad','把两封信送回家',
    'Mia lives in a flat in the city. Ben lives on a farm in the country.',
    [row('Where does Mia live?',['On a farm.','In a flat.','In a tree hole.'],1),
     row('Who lives in the country?',['Mia.','Ben.','Mia and Ben.'],1)],
    ['2-1','2-3','2-5','2-6','3-4'],['先找到信封上的名字 Mia。读一读她住哪儿。','再找 Ben 那句话。留心问的是“谁”还是“哪里”。']),
  scene(1,1,'introduce','targeted','替 Mia 当一回小导游',
    'Mia: I live in a flat. There are two buildings on my street. Ben: I live on a farm.',
    [row('Mia, where do you live?',['I live in a flat.','I live on a farm.','I like owls.'],0),
     row('Mia, what is on your street?',['There is one building.','There are two building.','There are two buildings.'],2)],
    ['2-2','2-3','2-4','4-1'],['第一句要用 Mia 自己的口气，说她住哪儿。','街上有两栋楼。读读 two 后面的词，看看有没有写全。']),
  scene(2,2,'eagle-editor','targeted','给小鹰的照片配音',
    'The eagle is under the tree. The baby eagles are in the nest. Ben puts the same label on both photos.',
    [row("Where's the eagle?",["They're under the tree.","It's under the tree.","It's in the nest."],1),
     row('Where are the baby eagles?',["It's under the tree.","They're under the tree.","They're in the nest."],2)],
    ['7-1','7-4','7-11','8-4','8-5'],['先替一只大鹰挑一句，看看它站在哪里。','再替巢里的几只小鹰配音。开头要能说出“它们”。']),
  scene(0,2,'animal-guide','broad','给两位访客指路',
    'The owls live in tree holes. The honeybees live in a hive. They make honey there.',
    [row('Where do the owls live?',['In a hive.','In tree holes.','In a flat.'],1),
     row('Who makes honey?',['The baby eagles.','The owls.','The honeybees.'],2)],
    ['7-2','7-3','7-6','7-10','7-13','8-1'],['先沿着 owls 那句话找它们的家。','最后一句里的 They 指前一句刚说到的动物。']),
  scene(1,3,'pencil-line','broad','找到队伍里的红铅笔',
    'Six pencils are in a line. The third pencil is red. The first pencil is blue.',
    [row('How many pencils are there?',['Three.','Six.','One.'],1),
     row('Which pencil is red?',['The sixth one.','The first one.','The third one.'],2)],
    ['12-9','12-13','13-1','13-6'],['How many 问全队一共有多少支。','Which 问你要找哪一支。顺着队伍从头数。']),
  scene(1,3,'apples-now','broad','给野餐桌换新标签',
    'We have two apples. Mia brings four more apples. Now we put them together.',
    [row('How many apples does Mia bring?',['Six.','Two.','Four.'],2),
     row('How many apples do we have now?',['Six.','Two.','Four.'],0)],
    ['12-1','12-2','13-2','13-4'],['先只数 Mia 拿来的。','再读 now。两份苹果这时放在一起了。']),
  scene(1,4,'shopping-list','targeted','照着购物单装袋',
    'Shopping list: six apples and a bottle of water. The water is two yuan.',
    [row('What would you like? Pack everything on the list.',['A bag of rice.','Six apples.','A bottle of water.'],1,2),
     row('How much is the water?',['Six yuan.','Two yuan.','One yuan.'],1)],
    ['17-2','17-8','17-17','17-22','18-4','19-1'],['沿着购物单读，and 前后连着要带走的东西。','最后一句说的是水的价钱。']),
  scene(2,4,'count-price','targeted','同一篮苹果，写两张标签',
    'This basket has five apples. The five apples cost twelve yuan in all.',
    [row('The answer is “Five apples.” What is the question?',['How much are the apples?','How many apples are in the basket?','Where are the apples?'],1),
     row('The answer is “Twelve yuan.” What is the question?',['How many apples are in the basket?','Where are the apples?','How much are the apples?'],2)],
    ['12-13','13-4','17-18','18-1'],['第一张标签上是苹果的个数。看清问个数要怎么开头。','第二张标签上是这一篮的总价。两张标签要问不同的事。'])
]

const skillFor=s=>sceneSkill(s.unit,s.id==='shopping-list')
const labels=(q,selected)=>selected.map(i=>q.choices[i]).join(' + ')
const correctText=s=>s.questions.map(q=>labels(q,q.answer)).join(' / ')
const submitted=(s,a)=>s.questions.map((q,i)=>q.ask+' → '+(labels(q,a.parts?.[i]??[])||'没选')).join(' / ')
const section=(text,listen)=>'<p>'+esc(text)+' '+listen(text)+'</p>'

function pairedTask(s){
  const rereadLabel=s.id==='shopping-list'?'再读一遍购物单':'再读一遍便签'
  return {...s,kind:'english-pair',skillId:skillFor(s),handlesGuidance:true,
    prompt:s.passage+' '+s.questions.map(q=>q.ask).join(' '),expected:correctText(s),demo:correctText(s),
    solvedLine:()=>s.questions.flatMap(q=>q.answer.map(i=>q.choices[i])).join(' '),
    response:a=>submitted(s,a),
    voiceView(a,listen){
      const printed=s.questions.map((q,part)=>{
        const picks=a.parts?.[part]??[]
        return '<fieldset class="paper"><legend>'+esc(q.ask)+'</legend>'+listen(q.ask)+
          (q.answer.length>1?'<small> 可以选几样。</small>':'')+
          '<div class="voice-options">'+q.choices.map((option,index)=>
            '<div><button data-action="pair'+part+'-'+index+'" aria-pressed="'+picks.includes(index)+'" class="'+
            (picks.includes(index)?'lit':'')+'">'+esc(option)+'</button> '+listen(option)+'</div>').join('')+'</div></fieldset>'
      }).join('')
      const note='<div class="review-passage">'+section(s.passage,listen)+'</div>'
      const cue=a.waitingToReread&&!a.done?button(rereadLabel,'reread'):''
      const help=a.hint||a.needsClue?'<aside class="thinking"><strong>一起读</strong><ol>'+
        s.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></aside>':''
      return sceneArt(s.artId??s.id)+note+printed+cue+help+(a.done?'':button('我选好了','check','primary'))
    },
    act(k,api){
      const a=api.a
      if(k==='reread'&&a.waitingToReread){a.didReread=true;a.message='读完了？可以换选，再交一次。';return}
      const pick=/^pair([01])-(\d+)$/.exec(k)
      if(pick){
        const part=Number(pick[1]),index=Number(pick[2]),question=s.questions[part]
        if(!question.choices[index])return
        const groups=a.parts??=[[],[]]
        const before=groups[part]
        groups[part]=before.includes(index)?before.filter(i=>i!==index):question.answer.length===1?[index]:[...before,index]
        return
      }
      if(k!=='check')return
      const picked=a.parts??[[],[]]
      if(!picked.some(list=>list.length)){a.message='先看看小便签，选出你想到的回答。';return}
      a.lastAnswer=submitted(s,a)
      api.first(a.lastAnswer)
      const noWrong=s.questions.every((q,i)=>picked[i].every(index=>q.answer.includes(index)))
      if(noWrong&&s.questions.every((q,i)=>picked[i].length===q.answer.length)){
        if(a.didReread&&!a.needsClue&&!a.hint)a.selfCorrectedAfterReread=true
        api.done('两处都读懂了！把自己的话说给伙伴听。')
      }else if(noWrong&&!a.hint&&!a.needsClue){
        a.waitingToReread=true
        api.miss('再从头读一遍，看看刚才有没有落下什么。')
      }else{
        a.needsClue=true;a.waitingToReread=false
        api.miss('看看小便签，找和问题说的是同一件事的那一句。')
      }
    }}
}

function shelfTask(stage,title,bank,phonics=false){
  function item(a){return bank.find(q=>q.id===a.bookKey)??bank[0]}
  return {stage,title,kind:'english-shelf',focus:'broad',sourceRefs:[...new Set(bank.flatMap(q=>q.sourceRefs))],
    skillId:a=>item(a).skillId,question:a=>[item(a).passage,item(a).prompt].filter(Boolean).join(' '),
    expected:a=>item(a).choices[item(a).answer[0]],response:a=>a.lastAnswer,
    solvedLine:a=>{const q=item(a),answer=q.choices[q.answer[0]];return /\p{Script=Han}/u.test(answer)?q.spoken:answer},
    steps:[phonics?'把每个词慢慢读一遍，听中间的声音。':'先读小便签，想想这句话说的是什么。','读完再挑最合适的那一张。'],
    prepare(a,seen=new Set()){if(a.bookKey&&bank.some(q=>q.id===a.bookKey))return false
      const unseen=bank.filter(q=>!seen.has(q.id)),pool=unseen.length?unseen:bank
      a.bookKey=pool[Math.floor(Math.random()*pool.length)].id;return true},
    demo:a=>item(a).hint,
    voiceView(a,listen){return bookQuestionView(item(a),a,listen)},
    act(k,api){
      const a=api.a,q=item(a),match=/^answer(\d+)$/.exec(k)
      if(match && q.choices[Number(match[1])]){a.picked=Number(match[1]);return}
      if(k!=='check')return
      if(a.picked==null){a.message='先选一张卡片，再交给小店。';return}
      a.lastAnswer=q.choices[a.picked];api.first(a.lastAnswer)
      if(a.picked===q.answer[0])api.done('书上的这张便签，你读懂啦！')
      else api.miss(q.hint)
    }}
}

// Immediate practice keeps both questions together; the next-day reading cards use other scenes.
const followups={
  homes:['替名片找主人','Ben lives in the city. Kate lives in a house in the country.',
    row('Who lives in the city?',['Kate.','Mia.','Ben.'],2),
    row('Where does Kate live?',['In a house in the country.','In a flat in the city.','In a tree hole.'],0)],
  introduce:['再当一回小导游','Ben: I live in a house. There are four buildings on my street.',
    row('Ben, where do you live?',['I live on a farm.','I live in a house.','I live in a flat.'],1),
    row('Ben, what is on your street?',['There are four buildings.','There is one building.','There are four building.'],0)],
  'eagle-editor':['给另一张照片配音','Two baby eagles are under the tree. An eagle is in the nest.',
    row('Where are the baby eagles?',["They're in the nest.","It's under the tree.","They're under the tree."],2),
    row("Where's the eagle?",["It's in the nest.","They're in the nest.","It's under the tree."],0)],
  'animal-guide':['看看谁去酿蜜了','One owl is in a tree hole. Three honeybees are in the hive.',
    row('Who is in a tree hole?',['The owl.','The honeybees.','The eagles.'],0),
    row('Where are the honeybees?',['In a nest.','In a hive.','In a tree hole.'],1)],
  'pencil-line':['给蓝铅笔排队','Three pencils are in a line. The first pencil is blue. The third one is red.',
    row('Which pencil is blue?',['The third.','The first.','The second.'],1),
    row('How many pencils are there?',['Three.','One.','Six.'],0)],
  'apples-now':['再数一次野餐的苹果','I have five apples. Kate brings two more.',
    row('How many apples does Kate bring?',['Seven.','Five.','Two.'],2),
    row('How many apples do we have now?',['Two.','Seven.','Five.'],1)],
  'shopping-list':['帮第二位客人装袋','Shopping list: four apples and a bag of rice. The rice is ten yuan.',
    row('What do we need?',['Four apples.','A bottle of water.','A bag of rice.'],0,2),
    row('How much is the rice?',['Four yuan.','Ten yuan.','Two yuan.'],1)],
  'count-price':['给另一篮苹果写标签','This basket has three apples. The three apples cost six yuan in all.',
    row('The answer is “Six yuan.” What is the question?',['Where is the basket?','How much are the apples?','How many apples are there?'],1),
    row('The answer is “Three apples.” What is the question?',['How many apples are there?','How much are the apples?','Where is the basket?'],0)]
}
export const textbookTasks = scenes.map(s=>{
  const t=pairedTask(s)
  const [title,passage,...questions]=followups[s.id]
  t.followup=pairedTask({...s,artId:s.id+'-again',title,passage,questions})
  return t
})
// Ten new lesson slots: six book-wide and four for specific midterm difficulties.
const phonics=shelfTask(0,'读一读，听词中间的声音',phonicsBank,true)
phonics.followup=shelfTask(0,'换个词来听听',bookRetests.filter(q=>q.skillId==='shop-phonics'),true)
const bookshelf=shelfTask(2,'打开四个单元的课本信箱',textbookBank)
bookshelf.followup=shelfTask(2,'再送一张课本便签',bookRetests)
textbookTasks.push(phonics,bookshelf)
