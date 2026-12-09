import {reviewConfig as wordProblems} from '../cards/math-word-detective/review.js'
import {pickProblem, problemRows, skillNames, errorNames} from '../cards/math-vertical-rocket/problems.js'
import {reviewConfig as english} from '../cards/english-clue-shop/review.js'
import {reviewConfig as spelling} from '../cards/chinese-sunflower-press/review.js'
import {reviewConfig as reading} from '../cards/chinese-reading-detective/review.js'

const math = {
  writtenRows: true,
  paperTitle: '2 分钟纸笔抽查',
  instruction: '先请她在纸上独立算。写完问：“第二行算的是几盒？最后一个数字对准哪一位？”如果改过一行，再请她把两行加一遍。',
  startLabel: '出一道纸笔题',
  skillNames, errorNames,
  pickPaper: seen => pickProblem(seen, {paper:true}),
  getPaper(id) {
    if (typeof id !== 'string' || !/^[1-9]\d{2}×[1-9]\d$/.test(id)) return null
    const rows = problemRows(id)
    if (!rows) return null
    return {id, prompt:id, rows, skillId:rows.top%10===0?'vertical-zero':'vertical-product'}
  },
  problemLabel: id => id
}

function languageReview(config, display) {
  const papers = new Map(config.papers.map(item => [item.id, item]))
  const labels = new Map([...config.retests, ...config.papers].map(item => [item.id, item.prompt]))
  return {
    ...display,
    skillNames: config.skillNames,
    errorNames: {hint:'点过看思路','first-miss':'第一次提交时出了错'},
    hasFresh(skillId,seen,active) {
      return config.retests.some(q=>q.skillId===skillId && (q.id===active || (!q.retired&&!seen.includes(q.id))))
    },
    pickPaper(seen) {
      const unused = config.papers.filter(item => !seen.includes(item.id))
      return unused[Math.floor(Math.random()*unused.length)]?.id
    },
    getPaper: id => papers.get(id),
    problemLabel: id => labels.get(id) ?? id
  }
}

export const reviewCards = new Map([
  ['math-vertical-rocket', math],
  ['math-word-detective', languageReview(wordProblems, {
    paperTitle:'2 分钟应用题抽查', instruction:'让她自己读题，写下答案，再看看题目问的事都答全了吗。',
    startLabel:'出一道应用题'
  })],
  ['english-clue-shop', languageReview(english, {
    paperTitle:'2 分钟英语情景抽查', instruction:'读一读中文场景，请她自己写一句或说一句，再打开示范对照。',
    startLabel:'出一道情景题', spokenOption:true, audio:true
  })],
  ['chinese-sunflower-press', languageReview(spelling, {
    paperTitle:'2 分钟短句听写', instruction:'把屏幕朝向自己，先读整句，再让她写。写完一起看字和标点。',
    startLabel:'出一道听写题'
  })],
  ['chinese-reading-detective', languageReview(reading, {
    paperTitle:'2 分钟阅读抽查', instruction:'让她看着短文，用自己的话回答。答完再一起打开核对单。',
    startLabel:'出一道阅读题', reading:true
  })]
])
