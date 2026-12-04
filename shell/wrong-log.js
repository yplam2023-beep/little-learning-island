// Only learning events enter the share text. Sessions, device state, and backups stay separate.
const modes={lesson:'闯关',book:'课本信箱',followup:'换题巩固',retest:'隔天复测'}
const events={miss:'提交有错',hint:'主动看思路',reread:'重读后补全'}
const subjects=['数学','语文','英语']
const compact=value=>String(value??'').replace(/[\r\n\t]+/g,' ').trim().slice(0,600)
export const logLimit=80
export function wrongEntry(cardId,subject,day,input){
  const event=input.event??(input.selfCorrectedAfterReread?'reread':'miss')
  const result={when:day,cardId,subject,mode:input.mode??'lesson',event,
    skillId:compact(input.skillId),prompt:compact(input.prompt),childAnswer:compact(input.childAnswer),
    expected:compact(input.expected),hintUsed:!!input.hintUsed,selfCorrectedAfterReread:!!input.selfCorrectedAfterReread}
  if(input.shareAnswer!==undefined)result.shareAnswer=compact(input.shareAnswer)
  return result
}
export function validWrongLog(log,cardId,validDay){
  return Array.isArray(log)&&log.length<=logLimit&&log.every(r=>r&&r.cardId===cardId&&subjects.includes(r.subject)&&
    Object.hasOwn(modes,r.mode)&&Object.hasOwn(events,r.event)&&validDay(r.when)&&
    ['skillId','prompt','childAnswer','expected'].every(k=>typeof r[k]==='string'&&r[k].length<=600)&&r.prompt&&r.expected&&
    (r.shareAnswer===undefined||typeof r.shareAnswer==='string'&&r.shareAnswer.length<=600)&&
    typeof r.hintUsed==='boolean'&&typeof r.selfCorrectedAfterReread==='boolean')
}
function shareText(value){
  return compact(value)
    .replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?86[- ]?)?1[3-9](?:[- ]?\d){9}|\b\d{17}[\dXx](?!\d)/gi,'〔已隐去〕')
}
export function wrongDigest(logs){
  const sections=subjects.flatMap(subject=>{
    const rows=logs.filter(r=>r.subject===subject).reverse().sort((a,b)=>b.when.localeCompare(a.when))
    if(!rows.length)return []
    return ['【'+subject+'】',...rows.map(r=>[
      r.when+' · '+modes[r.mode]+' · '+events[r.event],
      '题目：'+shareText(r.prompt),
      '这次作答：'+(shareText(r.shareAnswer??r.childAnswer)||(r.event==='hint'?'这次只点了看思路':'没有填写')),
      '答案要点：'+shareText(r.expected),
      '主动看思路：'+(r.hintUsed?'有':'无')+'　重读提醒后自己补全：'+(r.selfCorrectedAfterReread?'有':'尚未记录')
    ].join('\n'))]
  })
  return sections.length?'学习岛错题本\n\n'+sections.join('\n\n'):'还没有新版记录的错题或看思路记录。'
}
export async function copyDigest(value,clipboard,field,status){
  try{
    if(typeof clipboard?.writeText!=='function')throw Error()
    await clipboard.writeText(value)
    status.textContent='已复制，可直接粘贴给 AI。'
  }catch{
    field.closest('details').open=true
    field.focus();field.select()
    status.textContent='文字已选中，长按选「复制」，再粘贴到圆桌。'
  }
}
