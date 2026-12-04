// Original copy-editing scenes use words attested in the cited textbook entries.
export const wordBank = [
  ['顿时','吨时','雷声一响，操场上','安静下来。','写“立刻”的意思用“顿”。','chinese-1-7','broad'],
  ['逐渐','逐惭','薄雾散去，江面的船','清楚了。','“渐”左边是三点水。','chinese-1-7','broad'],
  ['河堤','河提','潮水拍打着','。','堤岸用土筑起来，“堤”是提土旁。','chinese-1-6','broad'],
  ['绳子','蝇子','小记者拿了一根','来量树干。','能打结的“绳”用绞丝旁。','chinese-8-5','broad'],
  ['苍蝇','苍绳','一只','停在窗沿上。','会飞的小虫子，“蝇”有虫字旁。','chinese-8-5','broad'],
  ['屏幕（píng mù）','屏幕（bǐng mù）','请看教室的','。','看画面的“屏幕”读 píng；“屏住呼吸”才读 bǐng。','chinese-8-4','targeted'],
  ['空隙','空细','阳光穿过叶子的','，照在墙上。','两片叶子之间留着空隙。','chinese-14-6','broad'],
  ['叶柄','叶炳','一只蜗牛爬上了','。','写植物的“柄”用木字旁。','chinese-14-6','broad'],
  ['爬山虎','趴山虎','墙上的','伸出了新脚。','“爬”的左边是爪，右边是巴。','chinese-14-5','targeted'],
  ['精疲力竭','精疲力揭','故事里，盘古撑住天地，最后','。','力气用尽了写“竭”，左边是“立”。','chinese-19-5','broad'],
  ['敬佩','敬配','读完故事，我很','普罗米修斯。','敬重一个人，写“敬佩”。','chinese-21-6','broad'],
  ['四肢','四枝','故事里的天地变了，盘古的','也变成了大地的一部分。','身体的“四肢”用月字旁。','chinese-19-4','broad']
].map(([good,bad,before,after,tip,source,focus],i)=>({
  id:'press-v28-word-'+(i+1), unit:1+Math.floor(i/3), good,bad,before,after,tip,sourceRefs:[source],focus
}))

const anotherSentence=[
  '下课铃一响，操场上＿＿热闹起来。','随着太阳升高，薄雾＿＿散了。','小记者沿着＿＿往前走。',
  '爸爸用＿＿绑紧了纸箱。','我挥挥手，把桌边的＿＿赶走了。','同学们看着＿＿上的地图。',
  '小草从石块的＿＿里探出头来。','雨珠沿着细细的＿＿往下落。','小记者给墙上的＿＿画了一幅画。',
  '撑天很久以后，盘古＿＿，终于倒下了。','故事里，他为人类取来火种，我很＿＿他。','画里的盘古伸展＿＿，头顶着天，脚踏着地。'
]
export function bankReview(row,index) {
  const choices=index%2?[row.bad,row.good]:[row.good,row.bad]
  return {
    id:row.id+'-again',skillId:'press-spelling',passage:anotherSentence[index],
    prompt:'编辑来交稿了。空处印上哪个词，整句话就通顺了？',
    choices,answer:[index%2],hint:row.tip,sourceRefs:row.sourceRefs,focus:row.focus
  }
}
