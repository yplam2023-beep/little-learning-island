import {button,esc} from '../../shell/play.js'
import {errorNames,pickProblem,problemRows} from './problems.js'

const fieldValues=root=>[0,1,2].map(i=>root.querySelector('#v'+i).value.trim().replace(/[０-９]/g,d=>String(d.charCodeAt(0)-65296)))
const standard='vertical-product', estimate='product-estimate'
function upper(r){return [Math.ceil(r.top/100)*100,Math.ceil(r.bottom/10)*10]}
function fieldsFor(problem,skillId) {
  const r=problemRows(problem)
  if(skillId===estimate){
    const [boxes,count]=upper(r)
    return {labels:['每盒往大估到整百','盒数往大估到整十','这样最多有多少张'],answers:[boxes,count,boxes*count]}
  }
  return {labels:['第一行 · 乘个位','第二行 · 乘十位','两行合起来'],answers:[r.ones,r.tens,r.total]}
}
function firstWrongRow(problem,values,skillId) {
  const {answers}=fieldsFor(problem,skillId)
  return values.findIndex((s,i)=>!/^\d+$/.test(s)||Number(s)!==answers[i])
}
export function diagnose(problem,values,skillId=standard) {
  const r=problemRows(problem)
  const index=firstWrongRow(problem,values,skillId)
  if(index<0)return ''
  if(skillId===estimate)return 'estimate'
  if(index===0)return 'ones-product'
  if(index===1)return Number(values[1])===r.tens/10?'tens-place':'tens-product'
  return 'addition'
}
function littleSteps(problem,error) {
  const r=problemRows(problem)
  if(error==='estimate'){
    const [upperTop,upperBottom]=upper(r)
    return {title:'两个数都往大了看',lines:[r.top+' 张 → '+upperTop+' 张',r.bottom+' 盒 → '+upperBottom+' 盒',upperTop+' × '+upperBottom+' ＝ '+upperTop*upperBottom+' 张']}
  }
  if(error==='ones-product'){
    const parts=[Math.floor(r.top/100)*100,Math.floor(r.top/10)%10*10,r.top%10].filter(Boolean)
    return {title:'先看个位这几盒',lines:[r.onesBags+' 盒，每盒 '+r.top+' 张。每盒拆成 '+parts.join(' ＋ ')+' 张。',parts.map(n=>n+' × '+r.onesBags+' ＝ '+n*r.onesBags).join('，'),'合起来一共 '+r.ones+' 张。']}
  }
  if(error==='addition')return {title:'两行都算好了，合在一起',lines:[r.ones+' 张 ＋ '+r.tens+' 张', '把个位和个位相加，再加十位。合计 '+r.total+' 张。']}
  if(error==='tens-product'||error==='tens-place')return {
    title:error==='tens-place'?'第二行还要算到几十盒':'只看十位这几盒',
    lines:[r.bottom+' 盒分成 '+r.onesBags+' 盒和 '+r.tensBags+' 盒。',r.onesBags+' 盒 → '+r.ones+' 张',r.tensBags/10+' 盒 → '+r.tens/10+' 张','盒数变成十倍：'+r.tensBags+' 盒 → '+r.tens+' 张。纸上写 '+r.tens/10+' 时末位对准十位；这里请填完整张数 '+r.tens+'。改过一行，记得用新数再加一遍。']
  }
  return {title:'把两位数拆开',lines:[r.bottom+' 盒，可以分成 '+r.onesBags+' 盒和 '+r.tensBags+' 盒。','先写每一份有多少张，再把两份合起来。']}
}
function groupPicture(r,error) {
  if(error==='estimate')return ''
  if(error==='addition')return '<div class="sum-parts"><b>'+r.ones+' 张</b> ＋ <b>'+r.tens+' 张</b></div>'
  const singles='<span class="bag-one">1盒</span>'.repeat(r.onesBags)
  const bundles='<span class="bag-ten">10盒</span>'.repeat(r.tensBags/10)
  return '<div class="vertical-groups" aria-hidden="true"><div><small>散开的 '+r.onesBags+' 盒</small><div class="bag-set">'+singles+'</div></div>'+
    (error==='ones-product'?'':'<div><small>扎成捆的 '+r.tensBags+' 盒</small><div class="bag-set">'+bundles+'</div></div>')+'</div>'
}
function form(a,skillId) {
  const r=problemRows(a.problem),{labels}=fieldsFor(a.problem,skillId)
  const reversed=!a.problem.startsWith(String(r.top)+'×')
  let intro=skillId===estimate?'每盒 '+r.top+' 张，有 '+r.bottom+' 盒。先把每盒张数往大估到整百，再把盒数往大估到整十。':
    (reversed?'把这两个数换个位置，竖式写成 '+r.top+' × '+r.bottom+'。':'')+'每盒 '+r.top+' 张，共有 '+r.bottom+' 盒。把两行各有多少张写完整，再写总数。'
  const rows=labels.map((s,i)=>{
    const marked=a.repairRow===i&&!a.done
    return '<label class="num vertical-row row-'+i+(marked?' repair-row':'')+'"><span>'+s+(marked?' <strong>改这一格</strong>':'')+'</span>'+
      '<input id="v'+i+'" inputmode="numeric" autocomplete="off" maxlength="7" value="'+esc(a.values?.[i]??'')+'"'+
      (marked?' aria-invalid="true"':'')+(a.done?' readonly':'')+'></label>'
  }).join('')
  let demo=''
  if(a.errorType||a.hint){
    const steps=littleSteps(a.problem,a.errorType)
    demo='<aside class="thinking vertical-demo"><strong>'+esc(steps.title)+'</strong>'+groupPicture(r,a.errorType)+'<div class="vertical-pile">'+steps.lines.map(s=>'<p>'+esc(s)+'</p>').join('')+'</div></aside>'
  }
  return '<div class="vertical-free"><h3>'+esc(a.problem)+'</h3><p>'+esc(intro)+'</p><div class="vertical-fields">'+rows+'</div>'+demo+
    (a.done?'':button('我算好了','check','primary'))+'</div>'
}
function readAnswer(a,root,skillId) {
  const values=fieldValues(root)
  a.values=values
  if(values.some(s=>s==='')){a.message='还差一格。都写好以后，再交给小机器人。';return null}
  const error=diagnose(a.problem,values,skillId)
  const previous=a.lastAnswer
  a.lastAnswer=values.join(' / ')
  a.first ||= a.lastAnswer
  delete a.repairRow
  if(error){
    a.firstError ||= error
    a.errorType=error
    const sameTotal=error==='addition'&&previous?.split(' / ')[2]===values[2]
    if(previous===a.lastAnswer||sameTotal){
      a.repairRow=firstWrongRow(a.problem,values,skillId)
      a.message=error==='addition'?'前两行已经算对了。只改最后一格，用这两行的新数再加一次。':
        '看看标着“改这一格”的地方。下面的小图讲的就是这一步。'
    }else a.message='看看下面的小图，再写一次。'
    a.miss=true
  }else{
    a.message='写好啦！这一单贴纸算清了。'
    a.done=true
    a.errorType=''
  }
  return !error
}
function shareRows(answer) {
  return String(answer).split(' / ').map(s=>/^\d{1,7}$/.test(s)?s:'〔非数字输入已略〕').join(' / ')
}
function rowAnswer(problem,skillId) {
  if(!problemRows(problem))return ''
  const {labels,answers}=fieldsFor(problem,skillId)
  return labels.map((label,i)=>label+' '+answers[i]).join('；')
}
function chooseProblem(sdk,mode,skillId) {
  const summary=sdk.reviewSummary(),active=summary.active[mode]
  if(active && problemRows(active))return active
  const problem=pickProblem(summary.seen,{skillId,practice:mode==='practice'})
  return problem?sdk.reserveProblem(mode,problem,{replace:!!active}):null
}
export function freeTask(sdk,stage,skillId,fixedProblem){
  return {stage,skillId,
    question:a=>problemRows(a.problem)?a.problem+'，'+fieldsFor(a.problem,skillId).labels.join('、')+'分别是多少？':'竖式练习',
    expected:a=>rowAnswer(a.problem,skillId),response:a=>a.lastAnswer||'',shareAnswer:answer=>answer?shareRows(answer):'',
    title:stage===0?'开店啦，自己算一单':'再接一单新生意',handlesGuidance:true,
    prepare(a){
      if(problemRows(a.problem))return false
      a.problem=fixedProblem??chooseProblem(sdk,'practice',skillId)
      return !!a.problem
    },
    view:a=>a.problem?form(a,skillId):'<p>这一类新单都算过啦。</p>'+button('去下一关','pool-end'),
    capture:(a,root)=>{if(a.problem)a.values=fieldValues(root)},
    act(action,api,root){
      if(action==='pool-end'&&!api.a.problem){api.a.hint=true;api.done('这一类订单都练过啦。');return}
      if(action==='check'&&api.a.problem){
        const right=readAnswer(api.a,root,skillId)
        if(right===false)api.miss(api.a.message)
      }
    }}
}

// A due review uses its own working copy so opening it cannot advance or reset a stage.
export function dueReview(root,sdk,startLessons){
  const summary=sdk.reviewSummary()
  const state=sdk.loadState()
  const pending=summary.pending.filter(p=>p.dueDate<=summary.today).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))[0]
  let a=state.retestDraft
  const sameDraft=a?.date===summary.today && problemRows(a.problem)
  if(!(sameDraft && (a.done||a.miss||summary.active.retest===a.problem))){
    if(!pending)return null
    if(a?.date!==summary.today && summary.active.retest)sdk.finishProblem('retest',summary.active.retest)
    const problem=chooseProblem(sdk,'retest',pending.skillId)
    if(!problem)return null
    a={date:summary.today,skillId:pending.skillId,problem,values:[]}
  }
  let disposed=false,lessonsCleanup
  function save(){sdk.saveState({...sdk.loadState(),retestDraft:a})}
  function draw(){
    root.innerHTML='<section class="game rocket"><div class="gametop">'+button('‹ 回大厅','exit')+'<strong>机器人的贴纸铺</strong></div><article class="gamepaper"><h2 class="review-heading">隔天自己算</h2>'+form(a,a.skillId)+'<p class="feedback" role="status">'+esc(a.message||'')+'</p>'+(a.done?button('继续逛贴纸铺','resume-lessons','primary'):a.miss?button('今天先去逛贴纸铺','resume-lessons'):'')+'</article></section>'
  }
  function remove(){root.removeEventListener('input',draft);root.removeEventListener('click',click)}
  function refreshIfStale(){
    const current=sdk.reviewSummary()
    const latest=sdk.loadState().retestDraft
    // Another open tab may have submitted, or the iPad may have slept overnight.
    // Never use a previously displayed problem as the next calendar day's new test.
    if(current.today===a.date && latest?.problem===a.problem &&
        (a.done||a.miss||current.active.retest===a.problem) &&
        Boolean(a.done)===Boolean(latest.done) && Boolean(a.miss)===Boolean(latest.miss))return false
    remove()
    lessonsCleanup=dueReview(root,sdk,startLessons)??startLessons()
    return true
  }
  function draft(){if(!a.done&&!refreshIfStale()){a.values=fieldValues(root);save()}}
  function click(e){
    const b=e.target.closest('[data-action]');if(!b||!root.contains(b))return
    if(b.dataset.action==='exit'){sdk.exit();return}
    if(refreshIfStale())return
    if(b.dataset.action==='resume-lessons'&&(a.done||a.miss)){
      const latest=sdk.loadState();delete latest.retestDraft;sdk.saveState(latest);remove()
      lessonsCleanup=startLessons();return
    }
    if(b.dataset.action!=='check'||a.done)return
    const hadMiss=!!a.miss,passed=readAnswer(a,root,a.skillId)
    if(passed===false)sdk.recordWrong?.({mode:'retest',skillId:a.skillId,
      prompt:a.problem+'，'+fieldsFor(a.problem,a.skillId).labels.join('、')+'分别是多少？',
      childAnswer:a.lastAnswer,shareAnswer:shareRows(a.lastAnswer),expected:rowAnswer(a.problem,a.skillId),hintUsed:false,selfCorrectedAfterReread:false})
    if(passed!==null && !hadMiss){
      sdk.recordReviewAttempt({skillId:a.skillId,problem:a.problem,independent:passed,errorType:a.firstError||'',note:passed?'第一次提交，三格都正确。':errorNames[a.firstError]})
    }
    if(passed && hadMiss)sdk.recordGuided({skillId:a.skillId,problem:a.problem,note:'复测时看过演示。'+errorNames[a.firstError]})
    save();draw()
  }
  save();draw();root.addEventListener('click',click);root.addEventListener('input',draft)
  return ()=>{if(disposed)return;disposed=true;remove();lessonsCleanup?.()}
}
