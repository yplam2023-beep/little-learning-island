import {marginRetests} from './editor.js'
import {wordBank,bankReview} from './wordbank.js'
// New mini-scenes use the spelling and diary goals in textbook items
// chinese-1-6, chinese-8-5, chinese-13-7, chinese-14-6, chinese-17-3/4 and chinese-22-3.
const stampRows = [
  ['妹妹跑□鞋带都散了。', '得', '“鞋带都散了”接着讲她跑成了什么样。'],
  ['蜗牛背着圆圆□壳。', '的', '“圆圆”说的是后面的壳。'],
  ['小弟弟觉□这棵树像一把伞。', '得', '把“觉得”两个字连起来读。'],
  ['清清□溪水绕过菜园。', '的', '“清清”写的是后面的溪水。'],
  ['等到花开，我们高兴□跳了起来。', '得', '“跳了起来”写出了高兴的样子。'],
  ['风吹来，晒干□毛巾轻轻晃动。', '的', '后面接着的是一样东西，叫毛巾。']
]
const spellingRows = [
  ['小记者在山□拍下了日出。', '峰', '蜂', '拍日出的地方是山峰，“峰”有山字旁。'],
  ['奶奶把晾衣□系在两根竹竿上。', '绳', '蝇', '晾衣要用绳子，“绳”左边有绞丝旁。'],
  ['故事里，女娲点火□五色石。', '炼', '练', '石头要放在火里炼，所以左边是火。'],
  ['下过雨，□山虎的叶子亮闪闪的。', '爬', '趴', '植物叫“爬山虎”，“爬”右边有个“巴”。'],
  ['堤岸上的小□娘正指着远处的帆。', '姑', '故', '写人的“姑娘”，两个字都是女字旁。'],
  ['河水涨起来，小朋友站在河□上看。', '堤', '提', '河边挡水的是河堤，左边是土。']
]
const punctuationRows = [
  ['把眼前的事平静地说成一句话。', '我扶直花枝□蝴蝶又落在花瓣上□', '，。', '前后两件事连在一句里，中间用逗号，平静地说完用句号。'],
  ['先把话问完，再夸夸游过去的小鱼，读出惊喜的声音。', '你看到水里的鱼了吗□它游得真快啊□', '？！', '“了吗”在问。最后的“真快啊”是惊喜的赞叹。'],
  ['先问外婆，再平静地写下她的动作。', '外婆，我可以摘一朵吗□外婆笑着点了点头□', '？。', '先把提问说完，用问号。后面一句把外婆的动作说完了。'],
  ['把这句话连起来说，让人听出赞叹的语气。', '抬头一看□这朵云真像一头大象啊□', '，！', '“抬头一看”后还要接着说看到什么，结尾的“啊”可以读出惊喜。'],
  ['先平静地说出看到的事，再问一个问题。', '小荷叶展开了□上面的小水珠会掉下去吗□', '。？', '先写一件已经看见的事，接下来问的是还想知道的事。'],
  ['把前后两部分连成一句，说出你想问的话。', '抬头看看天空□你觉得会下大雨吗□', '，？', '“抬头看看天空”后面还有话，结尾的“吗”是向人提问。']
]
const detailRows = [
  ['花坛边的蚂蚁驮着面包屑。给没来的人讲，谁驮着什么？', '一只蚂蚁驮着面包屑。', '它驮着东西。', '把“蚂蚁”和“面包屑”说出来，没来的人也听得懂。'],
  ['爷爷拿着木勺给小苗浇水。谁在给什么浇水？', '爷爷在给小苗浇水。', '他正在浇水。', '把“爷爷”和“小苗”都说出来。'],
  ['姐姐用纸盒给小鸟做窝。谁在给谁做窝？', '姐姐在给小鸟做窝。', '她正在做窝。', '读一读“姐姐”和“小鸟”，两件事都说清楚。'],
  ['弟弟替小狗擦干了爪子。谁给谁擦爪子？', '弟弟给小狗擦爪子。', '他给它擦爪子。', '把“弟弟”和“小狗”说出来。']
]
const dictations = [
  ['春雨过后，姑娘发现嫩绿的爬山虎又长高了。', '姑娘、爬山虎', '嫩绿的爬山虎'],
  ['姑娘听见稻穗沙沙响，高兴得直拍手。', '姑娘、稻穗', '高兴得直拍手'],
  ['屏幕上出现了山峰，弟弟看得入了迷。', '屏幕、山峰', '看得入了迷'],
  ['清早，姑娘在长长的河堤上看见一只白鹭。', '姑娘、河堤', '长长的河堤'],
  ['山峰旁飘来一片薄雾，姑娘看得出了神。', '山峰、姑娘', '看得出了神'],
  ['雨停了，妹妹轻轻摸了摸爬山虎嫩绿的叶柄。', '爬山虎、叶柄', '嫩绿的叶柄'],
  ['姑娘指着屏幕，笑得连手里的笔都掉了。', '姑娘、屏幕', '笑得连手里的笔都掉了'],
  ['午后，姑娘坐在河堤上画远处挺拔的山峰。', '河堤、山峰', '挺拔的山峰']
]

function chooseWord(id, skillId, prompt, good, other, hint, index) {
  const answer = index % 2
  return {id, skillId, prompt, choices: answer ? [other, good] : [good, other], answer: [answer], hint}
}

const punctuation = punctuationRows.map(([direction, sentence, marks, hint], i) => {
  const choices = i % 2 ? ['！', '，', '？', '。'] : ['。', '！', '？', '，']
  return {
    id: 'press-mark-' + (i + 1), skillId: 'press-punctuation',retired:true,
    prompt: direction + '\n' + sentence,
    instruction: '从左往右点选标点。再点一次可以拿掉。',
    note: '自己按句意给新句子放好了标点。',
    choices, answer: [...marks].map(mark => choices.indexOf(mark)), mode: 'order', hint
  }
})

const newDictations=[
  ['一阵大风吹来，远处的薄雾逐渐散开了。','薄雾、逐渐','远处的薄雾','chinese-1-7','broad'],
  ['一只苍蝇落下，停在晾衣服的绳子上休息。','苍蝇、绳子','晾衣服的绳子','chinese-8-6','broad'],
  ['阳光透过空隙，照亮了爬山虎细细的叶柄。','空隙、叶柄','细细的叶柄','chinese-14-6','broad'],
  ['读完取火的故事，我敬佩他那颗坚定的心。','敬佩、坚定','取火的故事','chinese-21-6','broad'],
  ['姑娘抬头看屏幕，高兴得一下子站了起来。','姑娘、屏幕','高兴得一下子站了起来','chinese-8-4','targeted'],
  ['她觉得姑娘一定会来，急得直往窗外张望。','姑娘、一定','急得直往窗外张望','chinese-17-4','targeted']
].map(([sample,words,phrase,source,focus],i)=>({
  id:'press-paper-v28-'+(i+1),skillId:'press-spelling',prompt:sample,sample,
  checklist:['圈出两个词一起看：'+words+'。','把“'+phrase+'”轻声读一遍，看看“的”或“得”。','听两件事之间在哪里停，再看看句末。'],
  sourceRefs:[source,'chinese-17-2','chinese-17-3'],focus
}))

const freshClips=[
  ['小记者看着新印的报纸，笑□合不拢嘴。','得','的','合不拢嘴，写出了笑成什么样。','chinese-17-2','press-de'],
  ['小记者觉□新排的版面比昨天清楚。','得','的','把“觉得”当成一个完整的词读出来。','chinese-17-4','press-de'],
  ['稿子写“这位姑娘记完了一天的观察”。“姑娘”里的第一个字怎样写？','姑','故','两边都有女字旁：姑娘。','chinese-17-4','press-spelling'],
  ['日记里说“我明天一□再来看花”。该填哪个字？','定','订','说肯定要来，用“一定”。','chinese-17-4','press-spelling'],
  ['水边的荷花亭亭□立，小记者想给它拍张照。','玉','王','玉比王多一点，成语是“亭亭玉立”。','chinese-17-4','press-spelling'],
  ['小记者坚持不□地每天写一页日记。','懈','解','没有松懈，是坚持不懈。','chinese-17-4','press-spelling']
].map(([prompt,good,other,hint,source,skill],i)=>({
  ...chooseWord('press-v28-clip-'+(i+1),skill,prompt,good,other,hint,i),sourceRefs:[source],focus:'targeted'
}))

const skillNames = {
  'press-de': '的和得', 'press-spelling': '写对词里的字',
  'press-punctuation': '把一句话点清楚', 'press-detail': '把人和事说清楚'
}
export const reviewConfig = {
  title: '向日葵小报社', art: 'press', skillNames,
  retests: [
    ...stampRows.map(([prompt, answer, hint], i) =>
      chooseWord('press-de-' + (i + 1), 'press-de', prompt, answer, answer === '得' ? '的' : '得', hint, i)),
    ...spellingRows.map(([prompt, good, other, hint], i) =>
      chooseWord('press-word-' + (i + 1), 'press-spelling', prompt, good, other, hint, i)),
    ...punctuation,...marginRetests,
    ...wordBank.map(bankReview),...freshClips,
    ...detailRows.map(([prompt, good, other, hint], i) =>
      chooseWord('press-detail-' + (i + 1), 'press-detail', prompt, good, other, hint, i))
  ],
  papers: [...newDictations,...dictations.map(([sample, words, phrase], i) => ({
    id: 'press-paper-' + (i + 1), skillId: 'press-spelling',
    prompt: sample,
    sample,
    checklist: [
      '看看这两个词有没有多一笔或少一笔：' + words + '。',
      '一起看“' + phrase + '”，核对里面的“的”或“得”。',
      '句中停顿处有逗号，整句话末尾有句号。'
    ]
  }))]
}
