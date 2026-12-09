import {play,choice,tiles,button,esc} from '../../shell/play.js'
import {lessonReview,mountWithReview,withPractice} from '../../shell/language-review.js'
import {reviewConfig,lessonSkills} from './review.js'
import {createReader} from './reader.js'
import {textbookTasks} from './scenes.js'
import {openMail,mountMailbox,noteBookView,seenBookIds} from './mailbox.js'
import {sceneArt} from './scene-art.js'
export {createReader} from './reader.js'
function talk(stage,title,prompt,options,answer,hint,spoken,clue=stage===0?spoken:null,completed=options[answer]){
  const task=choice({stage,title,prompt,options,answer,hint,clue,success:'说对啦！客人听懂了。'})
  return {...task,prompt,clue,spoken,completed}
}
function buildLine(stage,title,prompt,spoken,words,answer,steps){
  const puzzle=tiles({stage,title,prompt,words,answer,hint:steps[0]})
  return {...puzzle,spoken,steps,demo:steps.join(' ')+' 读一遍：'+answer,
    view(a){
      const clue=button((a.lit?'✧ ':'⌕ ')+spoken,'clue',a.lit?'lit':'')
      return '<p>'+esc(prompt)+'</p>'+clue+(a.lit?puzzle.view(a,false):'<p>点亮对方说的话，再把词块排好。</p>')
    },
    act(k,api,root){
      if(k==='clue'){api.a.lit=true;return}
      if(api.a.lit)puzzle.act(k,api,root)
    }}
}
export const legacyTasks=[
 talk(0,'听听这支笔多少钱','一支魔法笔。客人刚才问了什么？',['How many pens do you want?','How much is the pen?'],1,'Ten yuan 是十元钱。问一支笔多少钱，用 How much is…。','Ten yuan.'),
 talk(0,'苹果篮里的线索','店员问了什么？',['How many apples do you want?','How much is the apple?'],0,'Five apples 是五个苹果。问想要几个，用 How many…。','Five apples, please.'),
 talk(0,'一把胡萝卜的价钱','给好几根胡萝卜一起贴价签。',['How much is the carrots?','How much are the carrots?'],1,'carrots 是好几根，用 are；只有一根时说 is。','The carrots are six yuan.'),
 talk(1,'帮客人买蜡烛','店员：___　客人：Three candles, please.',['How much is a candle?','How many candles do you want?'],1,'客人举起三根手指，要的是数量。','Three candles, please.'),
 talk(1,'帮客人买帽子','客人：___　店员：It is eight yuan.',['How much is this hat?','How many hats do you want?'],0,'eight yuan 是价钱，this hat 只有一顶。','It is eight yuan.'),
 buildLine(1,'帮客人买彩笔','客人想问这些彩笔的价钱。','They are ten yuan.',['the pens?','is','How much','are'],'How much are the pens?',['ten yuan 是价钱，先放 How much。','pens 是好几支笔，用 are 把它们接上。']),
 talk(1,'帮客人买送礼物','店员：What do you want to donate?　客人：___',['There are two shops.','I can swim.','I want to donate pens.'],2,'donate 是捐出。客人想把笔送给别人。','What do you want to donate?'),
 tiles({stage:1,title:'说说你想捐什么',prompt:'我想捐一些笔。蓝块放“谁”，绿块放“想做什么”，橙块放“什么东西”。',words:['pens.','I','want to donate'],colors:['orange','blue','green'],answer:'I want to donate pens.',hint:'先说 I，再说 want to donate，最后放上捐的东西。'}),
 tiles({stage:1,title:'写一张货架签',prompt:'架子上有两顶帽子。把“有……”拼在最前面。',words:['two hats.','There','are','two hat.','is'],colors:['orange','blue','green','orange','green'],answer:'There are two hats.',hint:'说“有两顶帽子”可以用 There are 开头。'}),
 tiles({stage:1,title:'写下你的本领',prompt:'想告诉客人“我会画星星”。挑出能用的词块。',words:['activity','stars.','I','can draw'],colors:['orange','orange','blue','green'],answer:'I can draw stars.',hint:'can 后面要接一个做得出来的动作，比如 draw（画）。'}),
 buildLine(2,'独立帮客人买铃铛','听店员回答，拼出客人的问话。','They are twelve yuan.',['these bells?','are','How much','is'],'How much are these bells?',['twelve yuan 说的是价钱。','these bells 指好几个铃铛，用 are。']),
 buildLine(2,'独立帮客人买明信片','客人要买明信片，店员问了什么？','Four postcards, please.',['do you want?','How much','postcards','How many'],'How many postcards do you want?',['Four 说的是几张明信片。','用 How many 开头，把 postcards 放在后面，再问对方想要几张。'])
]

const price=(stage,noun,many)=>buildLine(stage,'换件东西问问价','帮客人问价钱。','Eight yuan.',[noun+'?',many?'is':'are','How much',many?'are':'is'],'How much '+(many?'are ':'is ')+noun+'?',['yuan 是钱，先选 How much。',many?'说好几件东西，用 are，再说它们叫什么。':'这里只有一件，用 is，再接上要买的东西。'])
const count=(stage,noun)=>buildLine(stage,'再装一只购物篮','店员要问客人想买几个。','Two '+noun+', please.',['do you want?',noun,'How much','How many'],'How many '+noun+' do you want?',['Two 说的是数量，先找 How many。','接上要买的东西，再问 do you want?。'])
const donation=stage=>buildLine(stage,'再送一份礼物','告诉店员你想捐书。','What do you want to donate?',['books.','want to donate','I','can draw'],'I want to donate books.',['先放 I，说清是谁。','再放 want to donate，最后说捐的是 books。'])
const extra=[price(0,'the bag',false),count(0,'pears'),price(0,'the beans',true),count(1,'cups'),price(1,'this scarf',false),price(1,'the rulers',true),donation(1),donation(1),
 buildLine(1,'换一张货架签','告诉客人架上有三支笔。','What is on the shelf?',['are','three pens.','There','is'],'There are three pens.',['先放 There 开头。','有三支笔，用 are，再接 three pens。']),
 buildLine(1,'换一个本领','告诉客人你会画画。','What can you do?',['pictures.','I','can paint','activity'],'I can paint pictures.',['先说 I。','can 后面放能做的事，画画是 paint pictures。']),
 price(2,'these shells',true),count(2,'stickers')]
legacyTasks.forEach((task,i)=>{
 task.steps??=[task.spoken?'先听对方说了什么，再想自己要接哪一句。':'先说一遍你想告诉客人的话。',task.hint]
 task.skillId=lessonSkills[i]
 task.followup=extra[i]
})

export const tasks=[...legacyTasks,...textbookTasks].sort((a,b)=>a.stage-b.stage)
const basketQuestions=['How many apples are in the basket?','How much are all the apples?']
export const fruitPractice={
  title:'一篮苹果，两句问话',art:'shop',picture:sceneArt('fruit-practice'),createReader,
  questions:[
    {id:'shop-basket-count',prompt:'店员回答：“Three apples.” 你刚才问了什么？',spoken:'Three apples.',answer:0,
      hint:'店员数了篮里的苹果，说有三个。哪句话在问几个苹果？',
      explain:'How many apples 问有几个苹果。篮子里有三个。'},
    {id:'shop-basket-price',prompt:'还是同一篮苹果。这回店员回答：“Nine yuan.” 你刚才问了什么？',spoken:'Nine yuan.',answer:1,
      hint:'店员指着整篮的价签。yuan 是元，哪句话在问一共多少钱？',
      explain:'How much 问价钱。三个苹果一起卖九元。'}
  ].map(q=>({...q,choices:basketQuestions,skillId:'shop-questions',sourceRefs:['english-13-4','english-18-1']}))
}
function startShop(root,sdk,legacy=false){
  const reader=createReader(globalThis.window,message=>{
    const status=root.querySelector('[data-speech-status]')
    if(status)status.textContent=message
  })
  function listen(text,label='听一句'){
    return `<button type="button" class="listen" data-say="${esc(text)}" aria-label="${label}：${esc(text)}" ${reader.supported?'':'disabled'}>🔊 ${label}</button>`
  }
  function status(){
    return `<small class="speech-status" data-speech-status role="status">${esc(reader.supported?reader.status:'本设备不支持朗读')}</small>`
  }
  function voicedTask(t){
    return {...t,prepare:t.prepare?a=>t.prepare(a,seenBookIds(sdk.loadState().englishMailbox)):undefined,
      followup:t.followup?voicedTask(t.followup):undefined,view(a){
      if(t.voiceView)return openMail+t.voiceView(a,listen)+status()
      if(t.words){
        const complete=a.selected.map(i=>t.words[i]).join(' ')===t.answer
        return openMail+t.view(a)+(t.spoken?listen(t.spoken):'')+(complete||a.done?listen(t.answer,'听整句'):'')+status()
      }
      const {spoken,completed}=t
      let html='<p>'+esc(t.prompt)+'</p>'
      if(t.clue)html+=button((a.lit?'✧ ':'⌕ ')+t.clue,'clue',a.lit?'lit':'')
      html+=listen(spoken)
      if(t.clue&&!a.lit)html+='<p>点一下答语，找找客人留下的线索。</p>'
      else{
        html+='<div class="voice-options">'+t.options.map((option,i)=>{
          const audio=/[?.!]$/.test(option)?listen(option):''
          return '<div>'+button(option,'pick'+i,a.done&&i===t.answer?'lit':'')+audio+'</div>'
        }).join('')+'</div>'
        if(a.done && !t.options.includes(completed))html+='<p>'+esc(completed)+' '+listen(completed)+'</p>'
      }
      return openMail+html+status()
    },act(action,api,container){
      const wasDone=api.a.done
      t.act(action,api,container)
      if(!wasDone && api.a.done)reader.speak(t.solvedLine?.(api.a)??t.completed??t.answer)
    }}
  }
  let leaveScreen=()=>{}
  function onClick(event){
    const target=event.target.closest('button')
    if(!target||!root.contains(target))return
    const mail=target.dataset.mail
    if(mail==='open'||mail==='back'){
      reader.stop();leaveScreen()
      leaveScreen=mail==='open'?mountMailbox(root,sdk,{listen,status,reader}):startLessons()
      return
    }
    if(mail==='exit'){sdk.exit();return}
    if(target.dataset.say)reader.speak(target.dataset.say)
    else if(['next','replay'].includes(target.dataset.action))reader.stop()
  }
  root.addEventListener('click',onClick)
  const transfer='用 <b>I live in…</b> 说你住在哪里，再用 <b>I can…</b> 说你会做什么。听完示范，换成自己的话。'+
    ['I live in Shenzhen.','I can draw stars.'].map(line=>'<p>'+line+' '+listen(line,'听示范')+'</p>').join('')+status()+openMail
  const oldCourse=legacyTasks.map(voicedTask)
  const card={art:'shop',title:'魔法小店侦探',transfer,onAnswer:lessonReview(sdk),practiceLabel:'练两句 · 几个和多少钱'}
  if(!legacy)Object.assign(card,{edition:'shop-textbook-u1-u4',legacyTasks:oldCourse,replayLabel:'打开四个单元的新故事'})
  const lessons=legacy?oldCourse:tasks.map(voicedTask)
  function startLessons(){
    return play(root,{...sdk,saveState(state,proof){
      // Replaying the teaching path resets its answers but preserves the optional mailbox.
      const mail=noteBookView(sdk.loadState().englishMailbox,state.attempt?.bookKey)
      return sdk.saveState(mail?{...state,englishMailbox:mail}:state,proof)
    }},card,lessons)
  }
  leaveScreen=startLessons()
  return ()=>{reader.stop();root.removeEventListener('click',onClick);leaveScreen()}
}

export function mount(root,sdk){
  return mountWithReview(root,sdk,reviewConfig,lessonSdk=>withPractice(root,lessonSdk,fruitPractice,()=>startShop(root,lessonSdk)))
}

export function mountLegacyCourse(root,sdk){
  return mountWithReview(root,sdk,reviewConfig,lessonSdk=>withPractice(root,lessonSdk,fruitPractice,()=>startShop(root,lessonSdk,true)))
}
