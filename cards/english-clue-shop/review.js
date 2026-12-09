import {bookRetests} from './bookshelf.js'
import {sceneRetests} from './scene-reviews.js'
import {createReader} from './reader.js'
// Adapted from verified entries in the white-kite textbook. IDs refer to english-u1-u4.json.
// Unit 1 buildings (english-2-2), Unit 2 animals and their homes (english-7, english-8),
// Unit 3 counting (english-12-9, english-13-1), Unit 4 shopping (english-18-1, english-18-4).
// Donation and the singular/plural mix-ups also come from the family's midterm examples.
const questions = 'shop-questions'
const agreement = 'shop-is-are'
const plurals = 'shop-plurals'
const actions = 'shop-can'
const donation = 'shop-donate'

const skillNames = {
  'shop-read-unit-1':'读清是谁、住哪里', 'shop-read-unit-2':'分清哪只动物、住哪里',
  'shop-read-unit-3':'分清问总数、次序还是现在有几个', 'shop-read-list':'读全购物单的每一样', 'shop-read-price':'分清一共有几个和一共多少钱',
  'shop-book-1':'读住处小便签', 'shop-book-2':'给动物当小导游',
  'shop-book-3':'读数量和排队号码', 'shop-book-4':'看懂购物单和价签', 'shop-phonics':'听词中间的声音',
  [questions]:'问个数或价钱',
  [agreement]:'一个用 is，几个用 are',
  [plurals]:'写出好几个东西',
  [actions]:'说清我会做什么',
  [donation]:'说清我想捐什么'
}

export const lessonSkills = [
  questions, questions, agreement, questions, questions, agreement, donation, donation,
  a => /\bis\b/i.test(a.first || '') && !/two hat\./i.test(a.first) ? agreement : plurals,
  actions, agreement, questions
]

const retests = []
const papers = []

// Keep words in mixed positions across problems and stable when a child reopens a draft.
function wordBank(id, words) {
  let seed = 7
  for (const letter of id) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0
  const bank = [...words]
  for (let i = bank.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor(seed / 4294967296 * (i + 1))
    const swap = bank[i]
    bank[i] = bank[j]
    bank[j] = swap
  }
  return bank
}

function assembly(skillId, key, situation, pieces, errors) {
  const id = 'en-' + skillId + '-' + key
  const choices = wordBank(id, [...pieces, ...Object.keys(errors)])
  const answer = pieces.map(word => choices.indexOf(word))
  const hint = '读一遍这句：“' + pieces.join(' ') + '” 再试一次。'
  retests.push({
    id, skillId, mode:'order', prompt:situation, choices, answer, hint,
    note:'自己拼出了整句。',
    feedback(selected) {
      const picked = selected.map(i => choices[i])
      for (const word of picked) if (Object.hasOwn(errors, word)) return errors[word]
      const missing = pieces.find(word => !picked.includes(word))
      if (missing) return '这句还少了 ' + missing + '。' + hint
      return hint
    }
  })
}

// Use paired scenarios so spotting the item itself never tells you which question to ask.
const goods = [
  ['eggs','鸡蛋'], ['pears','梨'], ['carrots','胡萝卜'], ['pencils','铅笔'],
  ['apples','苹果'], ['oranges','橙子'], ['books','书'], ['bottles','瓶子']
]
for (const [noun,zh] of goods) {
  assembly(questions, 'count-' + noun, '你和伙伴在清点' + zh + '。问问我们有几个。',
    ['How many', noun, 'do we have?'], {'How much':'你们在数有几个。问数量，用 How many。','are they?':'你想问“我们有几个”，用 do we have? 收尾。'})
  assembly(questions, 'price-' + noun, '你到收银台，想问这些' + zh + '一共多少钱。',
    ['How much','are','these ' + noun + '?'], {'How many':'你要知道付多少钱。问价钱，用 How much。','is':'these 后面说的是好几个，前面用 are。'})
}

// A location question checks is/are without repeating the shop's price question.
const lostItems = [
  ['pear','个梨','pears'], ['carrot','根胡萝卜','carrots'], ['egg','个鸡蛋','eggs'],
  ['hat','顶帽子','hats'], ['book','本书','books'], ['pencil','支铅笔','pencils']
]
for (const [one,zh,many] of lostItems) {
  assembly(agreement, 'one-' + one, '你在找自己的一' + zh + '。问问朋友它在哪里。',
    ['Where','is','my ' + one + '?'], {are:'你只找一个。说 Where is my …?', 'How many':'你知道有几个，你想问在哪里。用 Where 开头。'})
  assembly(agreement, 'many-' + many, '你在找自己的几' + zh + '。问问朋友它们在哪里。',
    ['Where','are','my ' + many + '?'], {is:'你在找好几个。说 Where are my …?', 'How many':'要问东西在哪里，用 Where 开头。'})
}

const collections = [
  ['building','buildings','座楼'], ['pear','pears','个梨'], ['carrot','carrots','根胡萝卜'],
  ['owl','owls','只猫头鹰'], ['nest','nests','个鸟巢'], ['hive','hives','个蜂巢'],
  ['house','houses','栋房子'], ['egg','eggs','个鸡蛋'], ['farm','farms','座农场']
]
for (const [single,many,zh] of collections) {
  for (const [count,digit] of [['two',2],['five',5]]) {
    assembly(plurals, count + '-' + many, '你在画上看到 ' + digit + ' ' + zh + '，要告诉朋友画里有什么。',
      ['There','are',count,many + '.'], {
        [single + '.']:'画里有 ' + digit + ' ' + zh + '。' + single + ' 要写成 ' + many + '，留意最后的 s。', is:'有好几个，用 There are 开头。'
      })
  }
}

const talents = [
  ['count','数鸡蛋','count','the eggs.','counting','activity'],
  ['help','帮助朋友','help','my friends.','helping','activity'],
  ['share','分享书','share','my books.','sharing','activity'],
  ['water','给花浇水','water','the flowers.','watering','activity'],
  ['draw','画一只猫头鹰','draw','an owl.','drawing','activity'],
  ['make','做一个鸟巢','make','a nest.','making','activity'],
  ['buy','买铅笔','buy','pencils.','buying','activity'],
  ['count-stars','数星星','count','the stars.','counting','activity']
]
for (const [id,zh,verb,object,wrongForm,wrongNoun] of talents) {
  assembly(actions,id,'轮到你介绍本领了。告诉伙伴“我会' + zh + '”。',
    ['I','can',verb,object], {
      [wrongForm]:'can 后面直接说“' + verb + '”。把 ' + wrongForm + ' 换成 ' + verb + '。',
      [wrongNoun]:'activity 是“活动”。你会做的动作是 ' + verb + '，把它放到 can 后面。'
    })
}

for (const [noun,zh] of goods) {
  assembly(donation,noun,'你想把' + zh + '捐给别人，告诉收礼物的伙伴。',
    ['I','want to','donate',noun + '.'], {
      'can':'你想说“我想”，用 I want to 开头。',
      'buy':'buy 是买。你想把东西捐出去，用 donate。'
    })
}

function paper(skillId, key, prompt, sample, checklist) {
  papers.push({id:'en-paper-' + key,skillId,prompt,sample,checklist})
}

for (const [noun,zh] of goods) {
  paper(questions,'count-' + noun,'你是店员。顾客来买' + zh + '，问对方想买几个。',
    'How many ' + noun + ' do you want?', [
      '孩子问的是“几个”，能听到或看到 How many。',
      '在 many 后面说 ' + noun + '，写下来时看看末尾的 s。',
      '听整句是否问清对方想要几个。用 would you like 代替 do you want 也可以。'
    ])
  paper(agreement,'price-' + noun,'你想买一盒' + zh + '。问店员“这盒' + zh + '多少钱？”',
    'How much is this box of ' + noun + '?', [
      '孩子问价钱，句首可以说 How much。',
      '问的是这一个盒子的价钱，示范里是 is this box。盒子里有好几个' + zh + '，用 ' + noun + '。',
      '也接受 How much does this box of ' + noun + ' cost? 两种问法都说清了要买哪一盒。'
    ])
}
for (const [single,many,zh] of collections) {
  paper(plurals,many,'当小导游，告诉朋友“这里有三' + zh + '”。',
    'There are three ' + many + ' here.', [
      '说清有三个，可以用 There are three 开头。',
      '三个要把 ' + single + ' 变成 ' + many + '。如果写在纸上，看看词尾 s。',
      '能独立说或写完一句。也接受 We have three ' + many + ' here.'
    ])
}
const showSkills = [
  ['count','数铅笔','count','the pencils.'],
  ['help','帮助妈妈','help','my mum.'],
  ['share','分享苹果','share','my apples.'],
  ['water','给树浇水','water','the trees.'],
  ['draw','画一只老鹰','draw','an eagle.'],
  ['make','做一个盒子','make','a box.'],
  ['buy','买面包','buy','bread.'],
  ['count-cows','数农场里的奶牛','count','the cows.']
]
for (const [key,zh,verb,object] of showSkills) {
  paper(actions,'can-' + key,'朋友问你有什么本领。告诉对方“我会' + zh + '”。',
    'I can ' + verb + ' ' + object, [
      '句首用 I can 说出“我会”。',
      'can 后面直接说动作 ' + verb + '，再说做什么。',
      '听或看她能否自己把整句话说完整。'
    ])
}
paper(donation,'donate-crayons','捐赠小摊开门了。告诉朋友你想捐蜡笔。','I want to donate crayons.',[
  'I want to 表示“我想要做”。','donate 表示“捐”，crayons 末尾有 s。','整句说清了自己想捐什么。'
])

export const reviewConfig = {title:'魔法小店侦探',art:'shop',skillNames,retests:[...retests,...bookRetests,...sceneRetests],papers,createReader}
