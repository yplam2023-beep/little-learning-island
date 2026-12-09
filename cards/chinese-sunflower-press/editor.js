import {button, esc} from '../../shell/play.js'

const symbols = ['，', '。', '？', '！', '：', '“', '”']
const markSet = new Set(symbols)
const formalEnd = new Set(['。', '！', '？'])

function annotated(text) {
  const characters = []
  const marks = []
  for (const character of text) {
    if (markSet.has(character)) marks[characters.length - 1] += character
    else { characters.push(character); marks.push('') }
  }
  return {characters, marks}
}

// Each phrase declares its own acceptable endings. All other character boundaries
// remain freely writable; the drawing surface gives no clues about the answers.
export function marginEditor({id, stage, title, chunks, endings, sourceRefs, focus}) {
  const sentence = chunks.join('')
  const characters = [...sentence]
  const boundaries = new Map()
  let n = 0
  chunks.forEach((chunk, i) => { n += [...chunk].length; boundaries.set(n - 1, endings[i]) })
  const expected = chunks.map((chunk, i) => chunk + endings[i][0]).join('')
  const read = a => characters.map((c, i) => c + (a.marks?.[i] || '')).join('')
  const steps = ['读出谁在做什么。一件事说完，再接着说下一件。', '读到人说的话，想想从哪个字开始，到哪个字说完。再听听末尾是在问、在夸，还是在讲一件事。']
  function acceptable(marks) {
    return characters.every((_, i) => (boundaries.get(i) || ['']).includes(marks?.[i] || ''))
  }
  return {
    id, stage, title, sourceRefs, focus, steps, kind:'margin-editor', skillId:'press-punctuation',
    prompt:sentence, expected, demo:expected, read, response:read, characters, acceptable,
    view(a) {
      const text = characters.map((c, i) =>
        '<button type="button" class="han-cut" aria-label="在'+esc(c)+'后放标点，第'+(i+1)+'个字" aria-pressed="'+
        (a.cursor===i)+'" data-action="after'+i+'">'+esc(c)+'<span>'+esc(a.marks?.[i] || '')+'</span></button>').join('')
      const label = a.cursor == null ? '先点一个字，标点会放在它后面。' : '正放在“'+characters[a.cursor]+'”后面。'
      const listen = globalThis.window?.speechSynthesis && globalThis.window?.SpeechSynthesisUtterance ?
        button('听听我写的句子','listen-diary') : ''
      return '<p>把这段日记轻声读一遍。在哪儿停，就点停下来前的那个字，再挑标点。</p>'+
        '<div class="manuscript han-line">'+text+'</div><p>'+esc(label)+'</p><div class="options">'+
        symbols.map((s,i)=>button(s,'ink'+i)).join('')+button('擦掉这里','erase-ink')+'</div>'+listen+
        (a.done?'':button('我放好了','check','primary'))
    },
    act(k, api) {
      const a=api.a
      if (/^after\d+$/.test(k)) {
        const cursor=Number(k.slice(5))
        if(cursor<characters.length){ a.cursor=cursor; a.message='' }
        return
      }
      if (/^ink[0-6]$/.test(k) || k==='erase-ink') {
        if(a.cursor == null) { a.message='先点正文里的一个字，再放标点。'; return }
        a.marks ??= {}
        const previous = a.marks[a.cursor] || ''
        const mark = symbols[Number(k.slice(3))]
        if(k==='erase-ink') delete a.marks[a.cursor]
        else if((previous==='：' && mark==='“') || (formalEnd.has(previous) && mark==='”')) a.marks[a.cursor]=previous+mark
        else a.marks[a.cursor]=mark
        a.message=''; return
      }
      if(k!=='check') return
      a.lastAnswer=read(a)
      api.first(a.lastAnswer)
      if(acceptable(a.marks)) { api.done('这段话读得通。你来读给小记者听！'); return }
      const inside = characters.findIndex((_,i)=>a.marks?.[i] && !boundaries.has(i))
      if(inside>=0) { api.miss('把“'+characters.slice(Math.max(0,inside-1),inside+3).join('')+'”连起来读。这里停一下，意思还连得上吗？'); return }
      const wrong = characters.findIndex((_,i)=>boundaries.has(i) && !boundaries.get(i).includes(a.marks?.[i]||''))
      const cue = boundaries.get(wrong)
      if (cue.includes('：“') || cue.some(m=>m.endsWith('”'))) api.miss('圈出谁在说话。说话前放冒号和左引号，说完把末尾的标点放在右引号里面。')
      else if (wrong===characters.length-1) api.miss('最后一句讲完了，给它选个收尾的标点。')
      else api.miss('再从“'+characters.slice(Math.max(0,wrong-3),wrong+1).join('')+'”往后读一读。这里是不是说完一件事了？')
    }
  }
}

export const fieldNotes = [
  {id:'press-ivy-rain',stage:1,title:'给爬山虎的雨后日记断句',chunks:['雨停了','爬山虎的叶子上挂着水珠','一只蜗牛慢慢爬过叶柄'],endings:[['，','。'],['。','，'],['。','！']],sourceRefs:['chinese-14-6','chinese-17-3'],focus:'targeted'},
  {id:'press-flower-dew',stage:1,title:'另一篇小记者的日记',chunks:['我看见花开了','花瓣上还有水珠'],endings:[['，','。','！'],['。','！']],sourceRefs:['chinese-17-3'],focus:'targeted'},
  {id:'press-ivy-talk',stage:2,title:'把姐姐的话放进引号里',chunks:['姐姐问','你看见爬山虎的脚了吗'],endings:[['：“'],['？”']],sourceRefs:['chinese-14-1','chinese-17-3'],focus:'targeted'},
  {id:'press-tide-talk',stage:2,title:'让人一眼看出谁在说话',chunks:['小记者说','快看','白浪像一堵水墙'],endings:[['：“'],['，','！','。'],['！”','。”']],sourceRefs:['chinese-1-5','chinese-17-3'],focus:'broad'}
]

export const marginTasks=fieldNotes.map(marginEditor)
marginTasks[0].followup=marginTasks[1]
marginTasks[2].followup=marginTasks[3]

export function fromPrinted(text) { return annotated(text).marks }

const reviewDiary=[
  ['rain','雨后观察',['雨停了','水洼中映出了蓝天'],[['，','。','！'],['。','！']],['chinese-6-1']],
  ['ivy','嫩叶日记',['嫩叶渐渐长大','墙上只剩下很小的空隙'],[['，','。'],['。','！']],['chinese-14-6']],
  ['reporter','堤岸采访',['妹妹问','你听到潮声了吗'],[['：“'],['？”']],['chinese-1-1']],
  ['bird','精卫的故事',['同学问','精卫衔着什么飞来'],[['：“'],['？”']],['chinese-20-1']],
  ['wow','江边的发现',['伙伴说','看','白浪涌过来了'],[['：“'],['，','！','。'],['！”','。”']],['chinese-1-1']],
  ['look','日记最后一句',['我又去看爬山虎','细丝已经贴在墙上了','它的脚真有趣啊'],[['，','。'],['，','。','！'],['！','。']],['chinese-14-1']]
]
export const marginRetests=reviewDiary.map(([id,title,chunks,endings,refs])=>{
  const task=marginEditor({id:'press-locate-'+id,stage:2,title,chunks,endings,
    sourceRefs:[...refs,'chinese-17-3'],focus:'targeted'})
  return {
    id:task.id,skillId:task.skillId,prompt:task.prompt,expected:task.expected,
    sourceRefs:task.sourceRefs,focus:task.focus,choices:task.characters.map((c,i)=>(i+1)+'·'+c),
    answer:fromPrinted(task.expected).flatMap((mark,i)=>mark?[i]:[]),
    hint:'从头读，想一想在哪里说完一件事。引号里的话说完，先点句末的标点，再合上引号。',
    note:'自己在连续的文字里找到了停顿，把标点放在了合适的位置。',
    interaction:{
      view:draft=>task.view(draft),read:task.read,answerText:task.read,
      accepts:draft=>task.acceptable(draft.marks),
      act(k,draft){
        if(!/^(after\d+|ink[0-6]|erase-ink)$/.test(k))return false
        task.act(k,{a:draft})
        draft.selected=Object.keys(draft.marks||{}).map(Number)
        return true
      }
    }
  }
})
