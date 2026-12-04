// Original paper-doll art. The four columns share the same drawing coordinates.
export const categories={hair:'发饰',outfit:'羽织',pet:'伙伴和挂饰',bg:'庭院背景'}
const names={
 hair:['黑色素发带','紫丁香花簪','桃色云朵缎带','樱花双结'],
 outfit:['深蓝见习队服','青竹窗格羽织','晚霞花瓣羽织','金杏小扇羽织'],
 pet:['无伙伴','栗色小山雀','紫藤花穗挂饰','桃花小木匣'],
 bg:['晴朗庭院','月牙海湾','紫藤小院','流星灯夜']
}
export const items=Object.entries(names).flatMap(([type,labels])=>labels.map((name,i)=>({id:type+i,type,name,base:i===0})))
export const defaults=Object.fromEntries(Object.keys(names).map(type=>[type,type+'0']))
export const prizeItems=items.filter(item=>!item.base)
export const subjects={'math-vertical-rocket':'数学','english-clue-shop':'英语','chinese-sunflower-press':'语文'}
const sharedOwners=new Map([['chinese-reading-detective','chinese-sunflower-press'],['math-word-detective','math-vertical-rocket']])
export const rewardOwner=id=>sharedOwners.get(id)??id
export const slots=Object.keys(subjects).flatMap(id=>[0,1,2].map(n=>id+':stage:'+n).concat(id+':mastered'))
export const newCloset=()=>({claimedSlots:{},pending:[],wear:{...defaults}})
export function owned(w){return [...Object.values(defaults),...Object.values(w.claimedSlots)]}
export function choices(w,slot){
 if(!w.pending.includes(slot))return []
 const rack=[1,2,3].flatMap(n=>Object.keys(categories).map(type=>items.find(i=>i.id===type+n)))
 const start=slots.indexOf(slot)*5%rack.length
 return [...rack.slice(start),...rack.slice(0,start)].filter(item=>!owned(w).includes(item.id)).slice(0,3)
}
export function validCloset(w){
 if(!w||!w.claimedSlots||typeof w.claimedSlots!=='object'||Array.isArray(w.claimedSlots)||!Array.isArray(w.pending)||!w.wear)return false
 const keys=[...Object.keys(w.claimedSlots),...w.pending], ids=Object.values(w.claimedSlots)
 return keys.every(k=>slots.includes(k))&&new Set(keys).size===keys.length&&new Set(ids).size===ids.length&&
 ids.every(id=>prizeItems.some(i=>i.id===id))&&Object.keys(names).every(type=>items.some(i=>i.type===type&&i.id===w.wear[type]&&owned(w).includes(i.id)))
}
// All outfit images share one pose. Item coordinates use the same 240-square stage.
const artRoot='./shell/portraits/'
const hairBoxes=[[0,0,0,0],[83,32,26,35],[78,34,32,34],[137,32,29,37]]
const companionBoxes=[[0,0,0,0],[135,68,42,36],[150,117,26,49],[169,170,55,56]]
function imageLayer(type,index,file,box){
  const [x,y,width,height]=box
  return `<image data-layer="${type}" data-item="${type}${index}" href="${artRoot}${file}-${index}.webp" x="${x}" y="${y}" width="${width}" height="${height}"/>`
}
export function portrait(wear=defaults,focus=''){
  const equipped=Object.keys(categories).map(type=>items.find(i=>i.type===type&&i.id===wear[type])??items.find(i=>i.id===defaults[type]))
  const [hair,outfit,pet,bg]=equipped.map(item=>Number(item.id.slice(-1)))
  const frame=[0,0,240,240]
  const hairLayer=hair ? imageLayer('hair',hair,'hair',hairBoxes[hair]) :
    '<g data-layer="hair" data-item="hair0"><path d="M91 44 Q116 6 147 40 Q120 13 94 47Z" fill="#252232" stroke="#58505e" stroke-width="1.3"/></g>'
  const view=focus==='hair'?'62 6 115 115':focus==='pet'&&pet===1?'112 46 100 100':
    focus==='pet'&&pet>=2?'102 110 138 130':'0 0 240 240'
  return `<svg class="doll" viewBox="${view}" role="img" aria-label="${equipped.map(i=>i.name).join('、')}" xmlns="http://www.w3.org/2000/svg">${imageLayer('bg',bg,'garden',frame)}${imageLayer('outfit',outfit,'haori',frame)}${hairLayer}${pet?imageLayer('pet',pet,'pet',companionBoxes[pet]):'<g data-layer="pet" data-item="pet0"/>'}</svg>`
}
