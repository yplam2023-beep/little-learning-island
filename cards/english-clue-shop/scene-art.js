// The picture stays on the counter while the child answers both questions.
function apples(count,price){
  const positions=count===5?[[102,46],[130,40],[158,46],[114,64],[145,64]]:[[110,51],[151,51],[131,66]]
  const fruit=positions.map(([x,y])=>
    `<g data-fruit="apple" transform="translate(${x} ${y})"><path d="M0-9C-15-18-21-3-14 10Q-8 21 0 17Q10 21 15 8C21-6 13-17 0-9Z" fill="#df5240" stroke="#8b3028" stroke-width="1.7"/><path d="M1-9L4-18" stroke="#674530" stroke-width="3"/><path d="M3-14Q13-24 19-18Q12-11 3-14" fill="#527443"/><path d="M-10-5Q-14-1-12 3" fill="none" stroke="#ffd0a8" stroke-width="3" stroke-linecap="round"/></g>`).join('')
  return `<svg viewBox="0 0 300 128" role="img" aria-label="一篮 ${count} 个苹果，整篮 ${price} 元"><rect width="300" height="128" rx="16" fill="#fcf0db"/><path d="M76 85Q92 8 130 12T187 85" fill="none" stroke="#aa7645" stroke-width="6"/>${fruit}<path d="M70 78Q132 88 193 78L179 108Q132 121 84 108Z" fill="#dcab6b" stroke="#97683c" stroke-width="2"/><path d="M86 92Q132 104 181 92M91 102Q136 114 178 102M98 85L104 110M121 88L122 114M146 87L145 114M169 85L163 111" fill="none" stroke="#b4834e" stroke-width="2.4"/><g transform="rotate(-5 215 75)"><rect x="193" y="57" width="65" height="36" rx="5" fill="#fffaf0" stroke="#865a3e" stroke-width="2"/><text x="225" y="82" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="21" fill="#663d2d">¥${price}</text></g></svg>`
}
function pencils(count){
  const colors=['#427da7','#e7b655','#d75d57','#6f9a79','#a28eb3','#e0b84c']
  const figures=colors.slice(0,count).map((color,i)=>
    `<g data-pencil="${i+1}" transform="translate(${150+(i-(count-1)/2)*34} 10)"><rect x="-6" y="23" width="12" height="70" rx="2" fill="${color}" stroke="#674e3b"/><path d="M-6 23L0 5L6 23Z" fill="#e2bf91" stroke="#674e3b"/><path d="M-2 11L0 5L2 11Z" fill="#4b4240"/><rect x="-6" y="86" width="12" height="7" fill="#c5cad0"/><path d="M-6 93H6V98Q0 103-6 98Z" fill="#e8a8a3"/><path d="M-2 28V83" stroke="#fff" opacity=".45"/></g>`).join('')
  return `<svg viewBox="0 0 300 128" role="img" aria-label="${count} 支铅笔，从左数第一支蓝色，第三支红色"><rect width="300" height="128" rx="16" fill="#ecf2e7"/>${figures}</svg>`
}
export function sceneArt(id){
  const art={
    'count-price':()=>apples(5,12),'count-price-again':()=>apples(3,6),'fruit-practice':()=>apples(3,9),
    'pencil-line':()=>pencils(6),'pencil-line-again':()=>pencils(3)
  }[id]
  return art?'<div class="counter-picture">'+art()+'</div>':''
}
