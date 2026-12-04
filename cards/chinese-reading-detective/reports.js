import {button, esc} from '../../shell/play.js'

export const rereadPrompt='再读一遍题目，看看有没有一件事还没回答。可以回到原文，再把你的话补全。'

export const chapterReports=[
  {id:'reading-rain-notebook',stage:0,title:'校报记者写雨景',skillId:'reading-pair',sourceRefs:['chinese-6-1','chinese-1-1'],focus:'targeted',
    passage:'课间，窗边的树突然摇起来。霎时，密密的雨点把玻璃敲得噼啪响。过了一会儿，屋檐只剩几滴水，慢慢往下落。我推开窗，把雨前雨后的样子记进小本子。',
    prompt:'刚下雨时你听到了什么？后来屋檐边有什么变化？',
    choices:['雨点敲玻璃，噼啪响。','课间同学推开了门。','屋檐只剩几滴水慢慢往下落。','树叶刚长出新芽。'],answer:[0,2],
    hint:'先找写玻璃的一句，再看“过了一会儿”后面屋檐上的水。'},
  {id:'reading-bat-reporter',stage:1,title:'夜里，蝙蝠怎么绕开树？',skillId:'reading-pair',sourceRefs:['chinese-8-1'],focus:'broad',
    passage:'傍晚，我们看见一只蝙蝠在树旁飞来飞去。老师说，它用嘴发出人耳听不见的声音。声音碰到树会返回来，它用耳朵接住这些声音，就能绕开前面的树。',
    prompt:'蝙蝠先怎样发出声音？声音回来后，它又靠什么接住？',
    choices:['用眼睛发出声音。','用耳朵接住返回的声音。','用嘴发出声音。','让树发出声音。'],answer:[2,1],
    hint:'跟着声音走一遍：它从哪里出发，碰到树以后又回到哪里？'},
  {id:'reading-wave-wall',stage:1,title:'听潮声，也看浪头',skillId:'reading-simile',sourceRefs:['chinese-1-1','chinese-1-5'],focus:'targeted',
    passage:'远处先是一条白线，潮声低低的。我们等了一会儿，白浪升起来，像一堵长长的水墙朝岸边推来。耳边顿时轰隆作响，我拉着伙伴的手，朝江面望去。',
    prompt:'“水墙”让你觉得白浪是什么样子？它涌来时，潮声又有什么变化？',
    choices:['岸边真的砌了一堵墙。','声音从低低的变得轰隆响。','白浪又高又宽，一路推过来。','远处的小船慢慢停下。'],answer:[2,1],
    hint:'用眼睛想一想墙有多高、多宽，再读一读潮声起先和后来怎样。'},
  {id:'reading-ivy-watch',stage:2,title:'小记者对照两天的记录',skillId:'reading-pair',sourceRefs:['chinese-14-1','chinese-17-1'],focus:'broad',
    passage:'我在墙边画了两张爬山虎的脚。第一张上，细丝刚触到墙。第二张上，原本直直的细丝已经弯曲，把嫩茎一点一点拉近了墙。我在图下补上日期，下次来时还要接着画。',
    prompt:'对照两张图，细丝变成了什么样？嫩茎的位置又怎样变了？',
    choices:['嫩茎离墙更远了。','细丝由直变弯。','嫩茎逐渐贴近了墙。','叶柄变成了一朵花。'],answer:[1,2],
    hint:'对照两张图，先只看细丝的模样，再看看嫩茎离墙的远近。'},
  {id:'reading-sky-story',stage:2,title:'给神话故事排三幅画',skillId:'reading-story',sourceRefs:['chinese-19-1'],focus:'broad',
    passage:'故事里，起初天和地混在一起，到处黑乎乎的。盘古醒来，劈开天地，头顶着天，脚踩着地。后来他倒下了，身体变成山川万物。小画家想把这个故事画给一年级的弟弟看。',
    prompt:'依着故事，挑出开头、接着发生的事和最后的变化，排给弟弟看。',mode:'order',
    choices:['盘古的身体化成万物。','天地混在一起。','女娲去寻找石头。','盘古劈开并撑住天地。'],answer:[1,3,0],
    hint:'先找盘古醒来前是什么样，再找他做了什么，最后看他倒下后怎样。'}
]

const newReadingChecks=[
  {id:'reading-rain-listen-again',title:'雨脚远了',skillId:'reading-pair',sourceRefs:['chinese-6-1'],focus:'broad',
    passage:'起先，密密的雨点敲得铁皮棚顶咚咚响。过了一会儿，棚外的雨丝细了，路上的小水花也消失了。我和妹妹收起雨伞，一起走回家。',
    prompt:'起先棚顶发出什么声音？后来路上的小水花怎样了？',
    choices:['雨点把棚顶敲得咚咚响。','水花变得更高。','水花消失了。','妹妹敲起了小鼓。'],answer:[0,2],
    hint:'先读棚顶的一句，再看看“小水花”后面写了什么。'},
  {id:'reading-wave-look-again',title:'远处的白浪',skillId:'reading-simile',sourceRefs:['chinese-1-5'],focus:'targeted',
    passage:'站在堤岸上，小记者看见一排白浪升起来，好像一堵白色的墙。墙越来越近，向两边伸展，几乎把眼前的江面遮住。',
    prompt:'小记者把白浪比作什么？你眼前出现了怎样的浪头？',
    choices:['比作白色的墙。','比作一面小镜子。','浪头低得贴在江底。','浪头升得很高，展开很宽。'],answer:[0,3],
    hint:'先找“好像”后面的东西，再想象高高的墙向两边伸展的样子。'},
  {id:'reading-myth-nuwa',title:'女娲的故事',skillId:'reading-story',sourceRefs:['chinese-22-1'],focus:'broad',mode:'order',
    passage:'故事里，天塌了，地裂开了，洪水涌来，人们遇到了危险。女娲寻找五色石，炼石补天，又想办法堵住洪水。天地恢复平静，人们重新过上安稳的日子。',
    prompt:'挑出故事开头、女娲的办法和最后的结果，按发生的顺序排起来。',
    choices:['女娲炼石补天、堵住洪水。','人们重又安稳生活。','天塌地裂，人们遇险。','盘古把天地劈开。'],answer:[2,0,1],hint:'先看人们遇到什么麻烦，再找女娲的行动，最后看看人们的生活。'},
  {id:'reading-myth-bird',title:'精卫的故事',skillId:'reading-story',sourceRefs:['chinese-20-1'],focus:'broad',mode:'order',
    passage:'故事里，女娃在东海游玩，溺水后没能回来。她化作一只叫精卫的小鸟。此后，精卫常从西山衔来树枝和石子，把它们投进东海。',
    prompt:'按故事排好三幅画。别把原文没说的事当成结尾。',
    choices:['大海已经被填平。','小鸟常衔树枝和石子投海。','女娃溺水未归。','女娃化成精卫。'],answer:[2,3,1],hint:'沿着“女娃—精卫—精卫做的事”读一遍。故事写到小鸟投石就停了。'},
  {id:'reading-myth-fire',title:'人间的火种',skillId:'reading-story',sourceRefs:['chinese-21-1'],focus:'broad',mode:'order',
    passage:'故事里，人们过着没有火的日子。普罗米修斯取得火种，送到人间。人们终于能用火烧熟食物，普罗米修斯却因为帮助人们受了惩罚。',
    prompt:'挑出原文讲的三件事，按先后说一遍。',
    choices:['人间得到火，人们能烧熟食物。','人们还没有火。','他把火种带到人间。','人们点火烧掉了房子。'],answer:[1,2,0],hint:'故事开头人们缺什么？接着他怎样帮忙？最后人们能做什么？'}
]

export function isPartial(row,selected) {
  return selected.length>0 && selected.length<row.answer.length &&
    selected.every((choice,i)=>row.mode==='order'?choice===row.answer[i]:row.answer.includes(choice))
}

export function rereadCheck(row) {
  return {...row,partialReread:selected=>isPartial(row,selected),rereadPrompt,
    feedback:()=>row.hint}
}
export const reportRetests=newReadingChecks.map(rereadCheck)

export function readingReport(row) {
  const ordered=row.mode==='order'
  const response=a=>a.selected.map(i=>row.choices[i]).join(' / ')||'还没有放答案'
  const steps=['再读一遍题目，看一看它要你说哪些事。',row.hint]
  const expected=row.answer.map(i=>row.choices[i]).join(' / ')
  return {...row,kind:'reading-report',question:()=>row.passage+' '+row.prompt,response,expected,steps,demo:expected,handlesGuidance:true,
    view(a) {
      const look = (a.hint||a.rereadHelp) && !a.done?'<p class="thinking">'+esc(row.hint)+'</p>':''
      const picks=row.choices.map((v,i)=>button(v,'part'+i,a.selected.includes(i)?'lit':'')).join('')
      return '<div class="paper">'+esc(row.passage)+'</div><p>'+esc(row.prompt)+'</p><div class="strip">'+
        esc(a.selected.length?response(a):'我的回答')+'</div><div class="options">'+picks+'</div>'+
        (a.done?'':button('我想好了','check','primary'))+look
    },
    act(k,api) {
      const a=api.a
      if(/^part\d+$/.test(k)) {
        const i=Number(k.slice(4))
        if(i<row.choices.length){a.selected=a.selected.includes(i)?a.selected.filter(v=>v!==i):[...a.selected,i];a.message=''}
        return
      }
      if(k!=='check')return
      if(!a.selected.length){a.message='先读题目，再点选你想说的话。';return}
      a.lastAnswer=response(a);api.first(a.lastAnswer)
      const right=a.selected.length===row.answer.length && a.selected.every((i,j)=>ordered?row.answer[j]===i:row.answer.includes(i))
      if(right) {
        if(a.rereadPending&&!a.hint&&!a.rereadHelp)a.selfCorrectedAfterReread=true
        api.done('把你挑的话连起来，用自己的话讲一遍。')
      } else if(!a.miss&&!a.hint&&isPartial(row,a.selected)){
        a.rereadPending=true;api.miss(rereadPrompt)
      } else {a.rereadHelp=true;api.miss(row.hint)}
    }}
}
