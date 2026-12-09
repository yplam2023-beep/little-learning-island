// Examples follow the integer multiplication lessons in book pages 41–48.
// Keep the printed question as its ID, even when the shorter factor goes below.
export const skillNames = {
  'vertical-product':'乘两位数',
  'vertical-zero':'整十数乘两位数',
  'product-estimate':'把数往大估'
}
export const errorNames = {
  'tens-place':'第二行写成了几个一',
  'ones-product':'个位这一行的张数',
  'tens-product':'十位这一行的张数',
  addition:'把两行合在一起',
  estimate:'估一估有多少',
  hint:'主动看了思路'
}
const thirtyBoxLesson='174×32', thirtyBoxPaper='126×34'
export const variantProblems = [
  thirtyBoxLesson,thirtyBoxPaper,
  '124×13','132×14','215×16','243×12','318×15','146×23','213×24','162×32',
  '38×240','46×150','36×240','160×27','230×34','310×26','52×170','190×43'
]
export function problemRows(problem) {
  if (typeof problem!=='string' || !/^[1-9]\d{1,2}×[1-9]\d{1,2}$/.test(problem)) return null
  const factors=problem.split('×').map(Number)
  const top=Math.max(...factors), bottom=Math.min(...factors)
  if (top<100 || bottom>99) return null
  const onesBags=bottom%10, tensBags=bottom-onesBags
  return {top,bottom,onesBags,tensBags,ones:top*onesBags,tens:top*tensBags,total:top*bottom}
}
const fixedExamples=['536×15','49×360','288×35','243×12','38×240','124×23','412×18','24×130','245×18','250×18','300×35','310×14']
function identity(problem) {
  const r=problemRows(problem)
  return r ? r.top+'×'+r.bottom : String(problem)
}
export function pickProblem(seen=[], {paper=false,practice=false,skillId='vertical-product'}={}) {
  // Previous editions printed these two checks on the family transfer guide.
  // They can be revisited in a lesson, never presented as unseen paper/retest evidence.
  const reserved=practice ? fixedExamples.filter(s=>s!=='243×12' && s!=='38×240') : fixedExamples
  const excluded=new Set([...reserved,...seen].map(identity))
  function valid(problem) {
    const r=problemRows(problem)
    if (!r || excluded.has(identity(problem))) return false
    if (paper) return /^[1-9]\d\d×[1-9]\d$/.test(problem)
    if (problem===thirtyBoxPaper)return false
    return skillId==='vertical-zero' ? r.top%10===0 : r.top%10!==0
  }
  if(paper&&valid(thirtyBoxPaper))return thirtyBoxPaper
  if(practice&&skillId==='vertical-product'&&valid(thirtyBoxLesson))return thirtyBoxLesson
  const candidates=variantProblems.filter(valid)
  if (candidates.length) return candidates[Math.floor(Math.random()*candidates.length)]
  // Expand within the same textbook format when a family has seen the curated set.
  // A random starting position followed by a full scan never guesses an exhausted ID.
  const size=900*80, start=Math.floor(Math.random()*size)
  for(let i=0;i<size;i++){
    const n=(start+i)%size, top=100+Math.floor(n/80), bottom=12+n%80
    if(bottom%10===0) continue
    const problem=top+'×'+bottom
    if(valid(problem)) return problem
  }
  return null
}
