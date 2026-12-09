import {play,checkAgain,button,esc,punctuationGap} from '../../shell/play.js'
import {lessonReview,mountWithReview,withPractice} from '../../shell/language-review.js'
import {reviewConfig} from './review.js'
import {marginTasks} from './editor.js'
import {wordBank} from './wordbank.js'

export const stamps=[['妹妹笑□弯了腰。','得','看看她笑成什么样：腰都弯了。'],['我急□直跺脚。','得','看看急成什么样：脚都跺起来了。'],['我觉□今天会开花。','得','“觉得”是一个完整的词，两个字一起记。'],['美丽□向日葵开了。','的','看，“美丽”说的是后面那朵向日葵。'],['高高□树挡住了风。','的','后面的东西是树，前面说它长得高。'],['勤劳□姑娘来浇水。','的','后面的人是姑娘，前面夸她勤劳。']]
export const bugs=[
 ['怕山虎','爬山虎','墙上的','长出了新叶。','看看“爬”，里面藏着一个“巴”。'],
 ['故娘','姑娘','采花的','戴着草帽。','姑娘的“姑”左边是女字旁。'],
 ['亭亭王立','亭亭玉立','荷花','。','玉字比王字多一点。'],
 ['坚持不解','坚持不懈','小记者','地观察花田。','一直坚持，没有放松，用“懈”。'],
 ['一订','一定','我们','能等到花开。','“一定”的“定”上面是宝盖头。'],
 ['屏幕（bǐng mù）','屏幕（píng mù）','照片登上了','。','屏幕的“屏”念 píng。']]
function seal([sentence,answer,why],stage=0){
  const [left,right]=sentence.split('□')
  return {stage,skillId:'press-de',prompt:sentence,expected:answer,response:a=>a.printed,reviewLabel:sentence,title:'给句子盖个章',steps:['先把前后两半连起来读。',why],demo:sentence.replace('□',answer)+' '+why,
    view(a){return '<p>拿一枚印章，再点空格，把字盖进稿子。</p><div class="options">'+
      ['的','得'].map((v,i)=>button(['白勺的','双人得'][i],'seal'+i,a.seal===v?'lit':'')).join('')+
      '</div><div class="manuscript">'+left+button(a.done&&!a.miss?answer:a.printed||'□','stamp')+right+'</div>'},
    act(k,api){const a=api.a
      if(k==='seal0'||k==='seal1'){a.seal=k==='seal0'?'的':'得';return}
      if(k!=='stamp')return
      if(!a.seal){a.message='先拿起一枚印章。';return}
      a.printed=a.seal;api.first(a.seal)
      if(a.seal===answer)api.done(why);else api.miss('再把后半句读一读，换枚印章试试。')
    }}
}
function hunt([wrong,right,before,after,hint]){
  const sound=wrong.includes('（')
  const index=[...wrong].findIndex((v,i)=>v!==right[i])
  const bad=sound?'bǐng':wrong[index],good=sound?'píng':right[index]
  const start=wrong.indexOf(bad)
  const left=before+wrong.slice(0,start),end=wrong.slice(start+bad.length)+after
  const surrounding=[...left,...end]
  return {stage:1,skillId:'press-spelling',prompt:before+wrong+after,expected:right,response:a=>a.lastAnswer,reviewLabel:before+wrong+after,title:'捉住稿子里的小虫',steps:['顺着句子读，找一找读音或模样不对的地方。',hint],demo:before+right+after+' '+hint,
    view(a){return '<p>点原稿里的字虫，把它装进瓶子，再给稿子补上字。</p><div class="manuscript">'+
      [left,button(a.part?(a.fixed?good:'□'):bad,'find'),end].map((chunk,i)=>i===1?chunk:[...chunk].map((ch,j)=>button(ch,'clean'+(i===0?j:[...left].length+j))).join('')).join('')+
      '</div><p class="jar">捉虫瓶 · '+(a.part?bad:'空着')+'</p>'+
      (a.part?[bad,good].sort().map(v=>button(v,v===good?'fix':'bad')).join(''):'')},
    act(k,api){
      if(k==='find'){api.a.lastAnswer='圈出 '+bad;api.first('捉到 '+bad);api.a.part=1;api.a.message='字虫进瓶了，给空位挑一张字。'}
      else if(k==='fix'&&api.a.part){api.a.lastAnswer='改成 '+good;api.a.fixed=true;api.done('改对了：'+right)}
      else if(/^clean\d+$/.test(k)||k==='bad'){
        api.a.lastAnswer=k==='bad'?'改成 '+bad:'圈出 '+surrounding[Number(k.slice(5))]
        api.first(api.a.lastAnswer);api.miss(hint)
      }
    }}
}
export const article=[['清早，','故娘','来到花田。','姑娘'],['她看见','美丽得','向日葵开了。','美丽的'],['她','笑的','弯了腰。','笑得'],['她想，明天','一订','还来。','一定']]
const review={stage:2,
 prompt:'请修订稿件：'+article.map(([left,bad,right])=>left+bad+right).join(''),
 expected:article.map(r=>r[3]).join(' / '),
 response:a=>article.map((row,i)=>a.edits?.[i]??row[1]).join(' / '),
 shareAnswer(raw){
   return String(raw).split(' / ').map((part,i)=>[article[i]?.[1],article[i]?.[3],'小姑娘','笑地','美丽地','一订','故娘','姑娘','一定','笑得','美丽的'].includes(part)?part:'〔自填词已隐去〕').join(' / ')
 },
 reviewSkill(a){
   const firstUnfixed=article.findIndex((row,i)=>(a.edits?.[i]??row[1])!==row[3])
   return firstUnfixed===1||firstUnfixed===2?'press-de':'press-spelling'
 },
 title:'自己改好今天的小报',capture:(a,root)=>{a.draft=root.querySelector('#correction')?.value},view:a=>`<p>四句话里各有一处要改。点原文，用键盘换上你想写的字词，整篇读过再印出来。</p><div class="manuscript">${article.map(([left,bad,right],i)=>`<div>${button(left,'left'+i)}${button(a.edits?.[i]??bad,'edit'+i)}${button(right,'right'+i)}</div>`).join('')}</div>${Number.isInteger(a.edit)?`<label>换成 <input id="correction" maxlength="12" value="${esc(a.draft??a.edits?.[a.edit]??'')}"></label>${button('换好这处','apply')}`:''}${button('印出小报','print','primary')}`,act(k,api,root){const a=api.a
 if(k.startsWith('edit')){a.edit=Number(k.slice(4));delete a.draft;a.message=''}
 else if(k==='apply'){const word=root.querySelector('#correction').value.trim();if(word){(a.edits||={})[a.edit]=word;delete a.edit;delete a.draft}}
 else if(k==='print'){const copy=article.map((r,i)=>a.edits?.[i]??r[1]);api.first(copy.join(' / '));if(copy.every((w,i)=>w===article[i][3]))api.done('四句话改对了，小报出版！');else api.miss('先把小报留在桌上，再从头读一遍。')}
 else {a.message='这段文字可以留着。'}
}}
const mark={stage:1,skillId:'press-detail',title:'拿起①②标号笔',hint:'“看到什么”和“听到什么”各要写一个答案。',view:a=>`<p>“走到花田，看到什么？听到什么？” 点出要回答的每一问，再合上笔帽。</p>${['走到花田，','看到什么？','听到什么？'].map((s,i)=>button((a.selected.includes(i)?['①','②'][a.selected.indexOf(i)]:'')+s,'mark'+i)).join('')}${button('合上笔帽','check','primary')}`,act(k,api){const a=api.a
 if(k.startsWith('mark')){const i=Number(k.slice(4));if(a.selected.includes(i))a.selected=a.selected.filter(x=>x!==i);else if(a.selected.length<2)a.selected.push(i)}
 if(k==='check'){api.first(a.selected.map(i=>['地点','看到','听到'][i]).join('、')||'未标');if([1,2].every(i=>a.selected.includes(i)))api.done('两问都圈到了：一问眼睛看到的，一问耳朵听到的。');else{api.miss(mark.hint);}}
}}
const moreStamps=[['弟弟笑□直拍手。','得','“直拍手”写出了他笑成什么样。'],['姐姐急□满头大汗。','得','“满头大汗”写出了她有多急。'],['你觉□这朵花好看吗？','得','“觉得”两个字一起记。'],['金黄□花瓣舒展开了。','的','金黄说的是后面的花瓣。'],['弯弯□小路通向山顶。','的','弯弯说的是后面的小路。'],['热心□邻居来帮忙。','的','热心夸的是后面的邻居。']]
const leads=['窗边的','撑伞的','池里的新荷','画家','大家','天气图登上了']
const tails=['爬上了棚架。','递来了雨衣。','。','地练笔。','能找到归路。','。']
mark.steps=['第一遍读地点和事情。','第二遍圈问你要回答的地方：眼睛看的、耳朵听的，各算一问。']
mark.followup=checkAgain(1,'帮另一位记者标号','“谁来送信？信里写了什么？”要记下哪两件事？',['送信的人和信的内容','只记送信的人'],0,['先圈“谁”。','再圈“写了什么”。'])
review.steps=['一句一句读，先查写人和东西的字。','再看“美丽”说的是什么，“笑”到了什么样。最后查“一定”。']
review.followup=checkAgain(2,'再改一句话','原稿写“小故娘跑的直喘气”。哪张写法可以印出来？',['小姑娘跑的直喘气。','小姑娘跑得直喘气。'],1,['先把“故娘”改成“姑娘”。','“直喘气”写跑成什么样，所以用“得”。'])
export const legacyTasks=[...stamps.map((row,i)=>({...seal(row),followup:seal(moreStamps[i])})),
 ...bugs.map((row,i)=>({...hunt(row),followup:hunt([row[0],row[1],leads[i],tails[i],row[4]])})),mark,review]
function diary(stage,title,chunks,allowed,reasons){
 return {...punctuationGap({stage,title,chunks,allowed,reasons,steps:['先轻声读，想想谁在做什么。','逗号把前后的话接起来；一件事讲完，可以用句号。想大声赞叹，也可以用叹号。']}),skillId:'press-punctuation'}
}
const rain=diary(1,'给雨天的日记加标点',['又过了几天','下了一场大雨','我急得直跺脚'],[['，'],['。','，'],['。','！']],['时间说完，后面还要讲发生了什么。','雨下起来了，可以停下来，再说你的反应。','日记写完了，给它一个结尾。'])
rain.followup=diary(1,'换一篇小日记',['第二天早上','窗外的雨停了','我赶忙跑去看花'],[['，'],['。','，'],['。','！']],['后面还要说早上发生了什么。','写完天气，再说你做的事。','最后一句说完啦。'])
const flower=diary(2,'帮向日葵日记收个尾',['雨停以后','我跑到院子里','向日葵还站得直直的','它可真勇敢啊'],[['，'],['，','。'],['。','，','！'],['！','。']],['“以后”说的是时间，往下接着读。','接下来要写你看到的花。','花的样子说完了，再夸夸它。','读读最后的“啊”，想一想你夸花时的声音。'])
flower.followup=diary(2,'给小苗写日记',['春雨过后','小苗挺直了腰','它长得真快啊'],[['，'],['。','，','！'],['！','。']],['时间后面还要说发生了什么。','先写小苗的样子，再说你的感受。','在结尾点上句号或叹号。'])
const complete=checkAgain(1,'让没来的人也听懂','给照片补一句：“打动我的是＿＿。它比米粒还小，却把米粒拖上了台阶。”空格里写清楚是谁。',['它','那只背米粒的小蚂蚁','这样的精神'],1,['照片里是谁？先把“小蚂蚁”说出来。','再告诉同学：它把什么拖到了哪里？'])
complete.skillId='press-detail'
complete.followup=checkAgain(1,'给第二张照片配句话','一株小草从石缝里长了出来。哪句话让别人能想象出照片的样子？',['石缝里的小草顶开碎石，露出了两片新叶。','它的精神打动了我。'],0,['先写明是石缝里的小草。','再写你亲眼看到的动作和样子。'])
export const v24Tasks=[legacyTasks[0],legacyTasks[3],legacyTasks[2],legacyTasks[6],legacyTasks[7],rain,complete,review,flower]
function chapterWord(unit, getCycle) {
  const rows=wordBank.filter(row=>row.unit===unit)
  const variants=rows.map(row=>({...hunt([row.bad,row.good,row.before,row.after,row.tip]),...row}))
  const variant=a=>variants[a.variant??0]
  const [prompt,bad,good,tip,source]=[
    ['水边低垂的稻＿＿像金色的小铃铛。','慧','穗','稻穗长在稻子上，“穗”有禾字旁。','chinese-3-4'],
    ['秋游时，我戴了一顶新草＿＿。','冒','帽','戴在头上的“帽”有巾字旁。','chinese-9-5'],
    ['我爬上山＿＿，远远地望见了家。','蜂','峰','说的是山顶，用山字旁。','chinese-13-7'],
    ['女娲用火＿＿五色石。','练','炼','石头放进火里炼，用火字旁。','chinese-22-3']
  ][unit-1]
  const followup=checkAgain(1,'再校一次稿',prompt,[bad,good],1,['先读整句，再看字的模样。',tip])
  followup.sourceRefs=[source];followup.focus='broad';followup.skillId='press-spelling'
  return {
    kind:'chapter-word',unit,stage:1,skillId:'press-spelling',title:'校对第'+unit+'单元的来稿',
    steps:['轻声读完稿子，找一个写错的字。','再想想这个词在句子里是什么意思。'],
    prepare(a){if(Number.isInteger(a.variant)&&a.variant>=0&&a.variant<variants.length)return false;a.variant=getCycle()%variants.length;return true},
    question:a=>variant(a).prompt,expected:a=>variant(a).expected,response:a=>a.lastAnswer,
    view:a=>variant(a).view(a),act:(k,api)=>variant(api.a).act(k,api),
    followup,variants
  }
}
function makeTasks(getCycle){
  const words=[1,2,3,4].map(unit=>chapterWord(unit,getCycle))
  return [...v24Tasks.slice(0,3),...words,marginTasks[0],complete,review,marginTasks[2]]
}
export const tasks=makeTasks(()=>0)
export const dePractice={
  title:'照片里的笑脸',art:'press',
  questions:[
    {id:'press-photo-smile',prompt:'给照片配句话。“照片上是她灿烂□笑脸。”哪句话可以印？',
      choices:['照片上是她灿烂得笑脸。','照片上是她灿烂的笑脸。'],answer:1,
      hint:'照片里拍到了什么？是笑脸。再看“灿烂”说的是谁的样子。',
      explain:'“灿烂的笑脸”写的是一张什么样的笑脸，用“的”。'},
    {id:'press-photo-laugh',prompt:'再写她看到照片时的动作。“她笑□弯了腰。”哪句话可以印？',
      choices:['她笑得弯了腰。','她笑的弯了腰。'],answer:0,
      hint:'她笑成了什么样？“弯了腰”接在“笑”后面，写出了她的动作。',
      explain:'“她的笑脸”说的是笑脸。“笑得弯了腰”说的是她笑成了什么样。'},
    {id:'press-photo-run',prompt:'小姑娘一路跑回家。补好“跑□直喘气”，给照片写最后一句。',
      choices:['小姑娘跑的直喘气。','小姑娘跑得直喘气。'],answer:1,
      hint:'一起读“跑”和“直喘气”。后半句告诉你，她跑成了什么样？',
      explain:'“直喘气”说的是她跑完的样子，所以写“跑得直喘气”。'}
  ].map(q=>({...q,skillId:'press-de',sourceRefs:['chinese-17-2']}))
}
export function mount(root,sdk) {
  const saved=sdk.loadState()
  let cycle=Number.isSafeInteger(saved.pressCycle)&&saved.pressCycle>=0?saved.pressCycle:0
  let run=saved.run
  const course=makeTasks(()=>cycle)
  const card={
    labels:['懂了','会了','厉害'],art:'press',legacyTasks:saved.edition===24?v24Tasks:legacyTasks,edition:28,title:'向日葵小报社',
    transfer:'请大人读：“风吹过花田，向日葵轻轻摇头。小姑娘笑得眯起了眼。”你在纸上写下这两句，加上标点，再读给大人听。',
    onAnswer:lessonReview(sdk),practiceLabel:'练三句 · 的和得'
  }
  return mountWithReview(root,sdk,reviewConfig,lessonSdk=>withPractice(root,lessonSdk,dePractice,()=>play(root,{...lessonSdk,saveState(state,proof){
    if(run && run!==state.run)cycle++
    run=state.run
    return lessonSdk.saveState({...state,pressCycle:cycle},proof)
  }},card,course)))
}
