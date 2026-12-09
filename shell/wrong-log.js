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
    // Each cartridge stores events in insertion order. Old exports only have
    // dates, so keep that order within a question instead of guessing times.
    const rows=logs.filter(r=>r.subject===subject).sort((a,b)=>a.when.localeCompare(b.when))
    const groups=[]
    for(const row of rows){
      let group=groups.at(-1)
      if(!group || !['when','cardId','mode','skillId','prompt','expected'].every(k=>group.first[k]===row[k])){
        group={first:row,runs:[]}
        groups.push(group)
      }
      const last=group.runs.at(-1)
      if(last && ['event','childAnswer','shareAnswer','hintUsed','selfCorrectedAfterReread'].every(k=>last.row[k]===row[k])){
        last.count++
      }else{
        group.runs.push({row,count:1})
      }
    }
    if(!groups.length)return []
    return ['【'+subject+'】',...groups.map(({first,runs})=>{
      const trail=runs.map(({row,count})=>{
        let line=events[row.event]
        if(row.event!=='hint'){
          line+=' · 这次作答：'+(shareText(row.shareAnswer??row.childAnswer)||'没有填写')
          line+=row.hintUsed?'（已主动看思路）':'（未主动看思路）'
        }
        return '  '+line+(count>1?' × '+count+' 次':'')
      })
      return [first.when+' · '+modes[first.mode],'题目：'+shareText(first.prompt),
        '作答经过（从先到后）：',...trail,'答案要点：'+shareText(first.expected)].join('\n')
    })]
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
