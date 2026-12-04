import {play,passageEvidence,checkAgain} from '../../shell/play.js'

import {lessonReview,mountWithReview} from '../../shell/language-review.js'
import {reviewConfig} from './review.js'
import {chapterReports,readingReport,rereadPrompt} from './reports.js'

// Green bean and rooftop scenes adapted from the family's exercise, pp. 3–4.
function evidence(stage,title,lines,questions,steps,oral,lead){
 const frames=questions.map(([label,index,tip,rephrase])=>({label,accept:[index],tip,rephrase}))
 return passageEvidence({stage,title,lines,frames,steps,oral,lead})
}
const bean=evidence(0,'那颗绿豆为什么没发芽？',[
 '星期一，我把二十粒绿豆放在湿纱布上。','几天后，别的豆子都冒出了小白芽，只有一颗还是硬邦邦的。',
 '原来，它的外壳太硬，水分进不去。','我把它放进温水里泡了一个晚上。','第二天，我掀开纱布，终于看见了一点白。'
],[['为什么没发芽？',2,'找找水为什么进不去。'],['后来怎么做？',3,'找“我”动手做的那件事。']],['先找豆子没发芽的原因。','再找小朋友做了什么，把两件事分开放。'],'合上原文，讲两句：“这颗绿豆一直没发芽，因为……后来，我……”')
bean.followup=evidence(0,'再看看另一盘豆子',['盘里的纱布干了，小芽耷拉着脑袋。','我把纱布重新打湿。','午后，小芽慢慢挺直了。'],[['小芽为什么垂下来了？',0,'看看纱布。'],['我做了什么？',1,'找我伸手做的事。']],['先找原因。','再找做法。'],'说说小芽怎么了，你又是怎么帮它的。')

const tide=evidence(1,'一条消息，写全眼睛和耳朵的发现',[
 '午后，我们站在堤岸上等潮来。','起初江面很平，大家踮着脚朝远处望。','不一会儿，远处出现一道白线，越来越宽，像一堵白墙朝我们移来。','江上传来轰隆隆的响声，仿佛有一面大鼓越敲越近。','我拉住爸爸的手，一时说不出话来。'
],[['潮来时，你看到了什么？',2,'找白线怎样变宽、移来。'],['你听到了什么？',3,'找写潮声的那句话。']],['先找眼睛能看到的变化。','再用耳朵找一找：哪句话写了声音？'],'把原文盖住，说给家人听：“我先看见……又听见……”')
tide.followup=evidence(1,'雨来到窗前',['放学时天空暗了。','我看见雨点在地上溅起小水花。','我听见雨打在窗台上，嗒嗒直响。'],[['看见了什么？',1,'找雨点的样子。'],['听见了什么？',2,'找写声音的话。']],['先看水花。','再听窗台。'],'说清雨的样子和声音。')

const night=evidence(1,'花灯像什么？拼好三句话',[
 '天刚擦黑，我跟着奶奶来到小桥上看灯。','河上的一盏盏花灯，好像落在水里的星星。','水面一晃，小小的亮点就一闪一闪，从桥下慢慢漂过去。','我舍不得走，还拉着奶奶说：“明晚我们再来看看吧！”'
],[['作者把什么比作什么？',1,'找写着“好像”的句子。','把河上的花灯比作落在水里的星星。'],['这样写，让你看见什么样子？',2,'看看亮点怎么动。','灯光随着水波一闪一闪，就像星星眨眼。'],['哪句话让你觉得她喜欢花灯？',3,'她看完以后想做什么？','她还想再来看，可见她多喜欢这些灯。']],['先把文里的花灯和星星连起来。','再找哪里写了闪光，哪里写了她舍不得走。'],'你会怎么夸这句话？可以说“我好像看见了……”。按自己的想法说。','点一句原文放进一格。拼完后，再用自己的话夸一夸。')
night.followup=evidence(1,'草上的露珠',['露珠像一颗颗小珍珠。','一颗颗圆圆亮亮，挨在叶尖上。','我蹲了好久，真想再多看一会儿。'],[['把露珠比作什么？',0,'找“像”。'],['露珠是什么样？',1,'找形状和亮光。'],['哪里看出喜欢？',2,'找不想离开的话。']],['读“像”前后写了什么。','分别找露珠的样子和人的心情。'],'你最喜欢哪个词？说给家人听。')

const ask=checkAgain(2,'当小考官：问出课文没直接告诉你的事','窗台上的豆苗总朝窗外歪着头。小禾在盆边贴了一张小贴纸，每天早晨都把花盆转半圈。过了一星期，我再来看，小苗长得直直的。我也想试试这个办法。要弄清楚转花盆和小苗长直有什么关系，我该问哪一句？',['盆转了多少圈？','为什么每天把盆转半圈，小苗就能长得直？','小苗有什么变化？'],1,['先找你已经知道的事：盆转了，小苗长直了。','把这两件事连起来，追问它们有什么关系。'])
ask.followup=checkAgain(2,'再问一位小考官','小林给两盆一样的苗浇同样多的水，却只有窗边那盆长得壮。哪个问题能帮你接着查原因？',['为什么同样浇水，窗边的苗却长得更壮？','小林浇水了吗？'],0,['这两盆的水一样多。','找还有哪里不同，问它会不会影响生长。'])

const roof=evidence(2,'屋顶花园怎么喝到水？',[
 '暑假里，我上楼顶帮邻居照看小花园。','刚上楼，我发现好几棵菜苗低着头。','太阳晒了一整天，浅浅的土很快就干了。','邻居给每排菜苗铺上细水管，让水一点点滴进土里。','过了几天，我又去看，小菜苗已经舒展开了叶子。'
],[['泥土为什么容易变干？',2,'找写阳光和泥土的句子。'],['邻居怎样给菜苗浇水？',3,'找邻居铺了什么、怎样送水。']],['先从文中挑出原因。','再挑出人的做法，两格都读一遍再交。'],'不看原文，告诉家人：泥土为什么干？邻居想了什么办法？')
roof.followup=evidence(2,'小鸟的水碗',['午后，阳台上的水碗空了。','碗放在太阳底下，水很快晒干了。','妹妹把水碗移到树荫下，又添了清水。'],[['水为什么少了？',1,'看水碗原来在哪里。'],['妹妹怎么帮忙？',2,'找妹妹做的事。']],['先说原因。','再说妹妹的办法。'],'把这件事连起来说给家人听。')
bean.skillId='reading-pair'
tide.skillId='reading-pair'
night.skillId='reading-simile'
ask.skillId='reading-inquiry'
roof.skillId='reading-pair'
export const legacyTasks=[bean,tide,night,ask,roof]
function guidedEvidence(task){
  const expected=task.frames.map(f=>task.lines[f.accept[0]]).join(' / ')
  const response=a=>task.frames.map((f,i)=>f.label+' '+(task.lines[a.answers?.[i]]??'没填')).join(' / ')
  return {...task,handlesGuidance:true,prompt:task.lines.join('')+' '+task.frames.map(f=>f.label).join(' '),expected,response,
    view(a){
      const extra=(a.hint||a.rereadHelp)&&!a.done?'<aside class="thinking">'+task.steps.join(' ')+'</aside>':''
      return task.view(a)+extra
    },
    act(k,api,root){
      const a=api.a
      if(k==='check'){
        const selected=task.frames.map((f,i)=>a.answers?.[i])
        const filled=selected.filter(i=>i!=null)
        const partial=filled.length>0 && filled.length<task.frames.length && selected.every((j,i)=>j==null||task.frames[i].accept.includes(j))
        if(!a.hint&&!a.miss&&partial){
          a.rereadPending=true;a.lastAnswer=response(a);api.first(a.lastAnswer);api.miss(rereadPrompt);return
        }
        if(!selected.every((j,i)=>task.frames[i].accept.includes(j)))a.rereadHelp=true
      }
      task.act(k,api,root)
      if(k==='check'&&a.done&&a.rereadPending&&!a.hint&&!a.rereadHelp)a.selfCorrectedAfterReread=true
    }}
}
const reports=chapterReports.map(readingReport)
export const tasks=[guidedEvidence(bean),reports[0],guidedEvidence(tide),reports[1],night,reports[2],ask,reports[3],reports[4],guidedEvidence(roof)]
export function mount(root,sdk) {
  const card={
    labels:['懂了','会了','厉害'],art:'detective',title:'阅读小侦探',edition:28,legacyTasks,replayLabel:'开一轮新故事',
    transfer:'请家人选一段新短文，再提个问题。你可以回看原文，用自己的话把题目问到的事都讲清楚。家人听一听：你有没有漏掉什么？',
    onAnswer:lessonReview(sdk)
  }
  return mountWithReview(root,sdk,reviewConfig,lessonSdk=>play(root,lessonSdk,card,tasks))
}
