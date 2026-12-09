// White-kite edition, Units 1–4. Each row keeps the key of the checked textbook entry.
const vocabulary = [
  [
    ["english-2-1","city","城市"],
    ["english-2-2","building","建筑物、楼房"],
    ["english-2-3","flat","公寓"],
    ["english-2-4","street","大街、街道"],
    ["english-2-5","country","乡村"],
    ["english-2-6","farm","农场"],
    ["english-2-7","house","房屋、房子"],
    ["english-2-8","people","人、人们"],
    ["english-2-9","live","住、居住"],
    ["english-2-10","many","许多"],
    ["english-2-11","place","地方"],
    ["english-2-12","quiet","安静的"],
    ["english-2-13","all kinds of","各种各样的"],
    ["english-2-14","a lot of","许多"]
  ],
  [
    ["english-7-1","eagle","老鹰"],
    ["english-7-2","owl","猫头鹰"],
    ["english-7-3","honeybee","蜜蜂"],
    ["english-7-4","nest","巢穴"],
    ["english-7-5","their","他们的、她们的、它们的"],
    ["english-7-6","tree hole","树洞"],
    ["english-7-7","safe","安全的"],
    ["english-7-8","there","那里、在那里"],
    ["english-7-9","snake","蛇"],
    ["english-7-10","hive","蜂巢"],
    ["english-7-11","under","在……下面、少于"],
    ["english-7-12","at night","晚上"],
    ["english-7-13","make honey","酿蜜"]
  ],
  [
    ["english-12-1","plus","加、加号"],
    ["english-12-2","equal","等于"],
    ["english-12-3","answer","答案、回答"],
    ["english-12-4","minus","减、减号"],
    ["english-12-5","odd numbers","奇数"],
    ["english-12-6","even numbers","偶数"],
    ["english-12-7","use","使用"],
    ["english-12-8","help","帮助"],
    ["english-12-9","count","按顺序数数"],
    ["english-12-10","thing","东西、事情"],
    ["english-12-11","say","说"],
    ["english-12-12","every day","每天"],
    ["english-12-13","how many","多少（问数量）"]
  ],
  [
    ["english-17-1","supermarket","超市"],
    ["english-17-2","a bag of rice","一袋米"],
    ["english-17-3","a box of eggs","一盒鸡蛋"],
    ["english-17-4","a bottle of juice","一瓶果汁"],
    ["english-17-5","buy","购买"],
    ["english-17-6","sell","出售"],
    ["english-17-7","need","需要"],
    ["english-17-8","shopping list","购物单"],
    ["english-17-9","each","每个"],
    ["english-17-10","team","队、组"],
    ["english-17-11","faster","更快的"],
    ["english-17-12","candy","糖果、巧克力"],
    ["english-17-13","bread","面包"],
    ["english-17-14","win","获胜"],
    ["english-17-15","still","还、仍然"],
    ["english-17-16","share","分享"],
    ["english-17-17","water","水、给……浇水"],
    ["english-17-18","how much","多少钱、多少"],
    ["english-17-19","a bar of chocolate","一块巧克力"],
    ["english-17-20","Here they are.","它们在这里。"],
    ["english-17-21","All right.","好的。"],
    ["english-17-22","What would you like?","你想要什么？"]
  ]
]

function seedFor(key) {
  let number = 11
  for (const letter of key) number = (Math.imul(number, 31) + letter.charCodeAt(0)) >>> 0
  return number
}

function mixed(values, key) {
  const result = [...values]
  let seed = seedFor(key)
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const j = Math.floor(seed / 4294967296 * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function question(ref,unit,prompt,passage,correct,others,spoken) {
  const choices = mixed([correct,...others],ref)
  return {
    id:'book-'+ref, unit, sourceRefs:[ref], focus:'broad', skillId:'shop-book-'+unit,
    prompt, passage, choices, answer:[choices.indexOf(correct)], spoken,
    hint:'回到课文里的这句话再读一次。这里可以答“'+correct+'”。'
  }
}

// Each speech button reads an English stimulus. The Chinese meanings are already on screen.
const words = vocabulary.flatMap((group,index)=>group.map(([id,word,meaning])=>{
  const distractors = mixed(group.filter(row=>row[2]!==meaning),id)
    .filter((row,i,rows)=>rows.findIndex(other=>other[2]===row[2])===i).slice(0,2)
  const unit=index+1
  const main=question(id,unit,'听听或读读英文标签。把它贴在哪个意思旁边？',word,meaning,distractors.map(r=>r[2]),word)
  // Reverse the direction on later days. The English answers are no longer given in the prompt.
  const retest=question(id,unit,'要给“'+meaning+'”配一张英文标签。选哪张？','',word,distractors.map(r=>r[1]))
  return {...main,reviewQuestion:retest}
}))

// Parallel examples written for the game. Page and edition live at each source key.
const stories = [
  ['1-1',1,'读题，选它想了解的事。','Where do people live?','人们住在哪里？','有多少人？','人们买什么？'],
  ['3-1',1,'朋友问宁宁住哪儿。选宁宁的回答。','Ningning lives in Shenzhen. Where do you live, Ningning?','I live in Shenzhen.','I have six pencils.','I live on a farm in the country.'],
  ['3-2',1,'替 Kate 介绍她住的地方。','Kate lives on a farm in the country. Where do you live, Kate?','I live on a farm in the country.','I live in a flat in the city.','I like owls.'],
  ['3-4',1,'哪个问题能接上这句回答？','I live in the country.','Where do you live?','How many people are there?','What would you like?'],
  ['4-1',1,'按两张便签介绍：住公寓，家旁有两栋楼。哪句都说到了？','My home: a flat. Near my home: two buildings.','I live in a flat. There are two buildings near my home.','I live on a farm. There are two buildings near my home.','I live in a flat. There is one building near my home.'],
  ['5-1',1,'两只老鼠最后各自回家。哪只更喜欢乡下？','The country mouse likes a safe, quiet home. The city mouse likes the city.','The country mouse.','The city mouse.','Both mice like the city best.'],
  ['6-1',2,'读题，选它想了解的事。','Where do animals live?','动物住在哪里？','动物有几只？','动物吃什么？'],
  ['8-1',2,'哪句能接上小导游的介绍？','These owls live in tree holes. Where do they live?','They live in tree holes.','They live in hives.','They live on a farm.'],
  ['8-2',2,'小导游想问鸟巢在哪里。哪句问得合适？','Their nests are in the trees.','Where are their nests?','How many nests do we have?','Where is my flat?'],
  ['8-4',2,'用一句话说出小鹰在哪里。','The baby eagles are in the nest. Where are they?',"They're in the nest.","It's under the tree.","They're under the tree."],
  ['8-5',2,'说说树下的那一只。','The eagle is under the tree. The baby eagles are in the nest.',"It's under the tree.","They're in the nest.","It's in the nest."],
  ['9-1',2,'两张便签要写成两句话：喜欢猫头鹰，它们住树洞。','Owls. Tree holes.','I like owls. They live in tree holes.','I like owls. They live in hives.','I like honeybees. They live in tree holes.'],
  ['10-1',2,'熊猫淘淘长大后的家在哪里？读完再选。','Taotao the panda grows up. Now he lives in the wild.','In the wild.','In a flat.','In a tree hole.'],
  ['8-6',2,'小导游说猫头鹰吃老鼠。它说的是几只？','Owls eat mice.','mice 说的是多只老鼠','mice 说的是一只老鼠','mice 说的是一只猫头鹰'],
  ['11-1',3,'读题，选它想了解的事。','How do we use numbers?','我们怎样用数字？','我们的房子在哪里？','我们喜欢哪种动物？'],
  ['13-1',3,'看看笔盒上的便签，帮大家回答。','Eleven pencils. How many pencils do we have?','We have eleven pencils.','We have seven pencils.','The first pencil is red.'],
  ['13-2',3,'读清 now，再回答。','I had two apples. Now I have four. How many apples do I have now?','You have four apples.','You have two apples.','You have six apples.'],
  ['13-4',3,'看看篮筐里的数目。该怎样问，才能得到下面的回答？','We have ten apples.','How many apples do we have?','How much are the apples?','Where are the apples?'],
  ['13-5',3,'伙伴说他们有十个苹果。读便签，帮忙改正。','They have two apples.','They don\'t have ten apples. They have two.','They don\'t have two apples. They have ten.','They have twelve apples.'],
  ['14-1',3,'明明的聚会上坐了几个人？选该问的话。',"Mingming's party.",'How many people are there at the party?','Where is the party?','How much is the bread?'],
  ['15-1',3,'读两句，选两个人各在哪里用到了数字。','Mia looks at the time. Ben looks at the price of an apple.','看时间和看价格','看地点和看时间','介绍住处和找鸟巢'],
  ['13-6',3,'挑出同时说清“总共有几支”和“红笔排第几”的话。','Six pencils are in a line. The third pencil is red.','Six pencils. The third one is red.','Three pencils. The sixth one is red.','Six pencils. The first one is red.'],
  ['16-1',4,'选这张购物小报想聊的事。','What do we buy?','我们买什么？','我们住在哪里？','我们有几个人？'],
  ['18-1',4,'看清这一盒的价签，再替店员回答。','The eggs are fifteen yuan. How much are the eggs?', "They're fifteen yuan.","They're five yuan.","It's one egg."],
  ['18-2',4,'陈磊想买一块巧克力。哪句话能告诉店员？','What would you like, Chen Lei?', "I'd like a bar of chocolate.","I'd like a bag of rice.","I'd like a box of eggs."],
  ['18-4',4,'选一句话问出水的价钱。','A bottle of water is two yuan.','How much is a bottle of water?','How many bottles do we have?','Where is the water?'],
  ['18-5',4,'这里卖的鸡蛋换了价签。读准新价格。','The eggs are sixteen yuan. How much are the eggs?', "They're sixteen yuan.","They're six yuan.","It's two yuan."],
  ['19-1',4,'哪位客人说全了清单上的两样东西？','Shopping list: six apples and a bottle of water.', "I'd like six apples and a bottle of water.","I'd like six apples and a bag of rice.","I'd like six eggs and a bottle of water."],
  ['20-1',4,'读这个小故事，选奶牛能怎样帮这一家人。','The family sells milk to buy food. They buy their cow back.','奶牛产的奶可以卖钱买食物','奶牛可以帮忙数鸡蛋','奶牛可以找到便宜的米']
].map(([id,unit,prompt,passage,correct,a,b])=>question('english-'+id,unit,prompt,passage,correct,[a,b],passage))

const sounds = [
  [1,'3-3','Kate','a','safe','five','no'],
  [2,'8-3','five','i','like','we','safe'],
  [3,'13-3','we','e','tree','five','no'],
  [4,'18-3','no','o','home','safe','tree']
]
export const phonicsBank = sounds.map(([unit,id,anchor,letter,correct,a,b])=>{
  const q=question('english-'+id,unit,'读一读 '+anchor+'。哪个词中间的声音和 '+anchor+' 里的 '+letter+' 一样？',anchor,correct,[a,b],anchor)
  return {...q,skillId:'shop-phonics',hint:'分别读 '+anchor+'、'+correct+'，听听中间拉长的那个声音。'}
})
export const textbookBank = [...words,...stories,...phonicsBank]

// Each short reading has a second, differently worded scene for the next day.
const nextReadings=[
  ['1-1','你想认识新邻居，问哪句话？','Hello! I live in this street.','Where do you live?','How many pencils do you have?','What would you like?'],
  ['3-1','谁住在深圳？','Ben lives in Shenzhen. Mia lives in the country.','Ben.','Mia.','Both Ben and Mia.'],
  ['3-2','替住在农场的朋友回答。','My name is Ben. My home is on a farm. Where do you live, Ben?','I live on a farm.','I live in a city flat.','I live in a tree hole.'],
  ['3-4','读读朋友的问话，找到能接上的回答。','Where do you live, Mia?','I live in a house in the country.','I have six apples.','I like honeybees.'],
  ['4-1','小导游要介绍住处和附近有什么。哪张名片写全了？','My home: a house. My street: three buildings.','I live in a house. There are three buildings on my street.','I live in a flat. There are three buildings on my street.','I live in a house. There is one building on my street.'],
  ['5-1','两只老鼠的便签混在一起了。谁喜欢城市？','One mouse says, “My farm is quiet.” The other says, “I like my home in the city.”','The second mouse.','The first mouse.','Both mice like the farm best.'],
  ['6-1','小导游要问动物住在哪里。哪句该印在封面上？','An animal guidebook','Where do animals live?','What do we buy?','How many animals are there?'],
  ['8-1','哪张牌应该挂在树洞旁边？','Two owls live in this tree hole.','The owls live here.','The honeybees live here.','The baby eagles live here.'],
  ['8-2','选和照片配好的问句。','Two nests are in this tree. Ben wants to find them.','Where are the nests?','How much are the nests?','Where is the flat?'],
  ['8-4','今天小鹰从巢里出来了。它们在哪里？','The nest is in the tree. The baby eagles are under the tree today.',"They're under the tree.","They're in the nest.","It's in a hive."],
  ['8-5','照片里只有一只鹰。选配音。','An eagle is in a tree. A nest is under the tree.',"It's in the tree.","They're in the tree.","It's under the tree."],
  ['9-1','小导游换了最喜欢的动物。选能讲全的介绍。','My favourite animals: honeybees. Their home: a hive.','I like honeybees. They live in a hive.','I like owls. They live in a hive.','I like honeybees. They live in tree holes.'],
  ['10-1','淘淘住上了新家。哪句话讲的是现在？','When Taotao grows up, he goes to live in the wild.','He lives in the wild now.','He lives in a city flat now.','He lives in a hive now.'],
  ['8-6','小导游想写“猫头鹰发现了两只老鼠”。选卡片。','An owl finds two little animals. They are mice.','two mice','two mouse','one mouse'],
  ['11-1','哪张便签上真的用到了数字？','How do you use numbers at school?','I count the pencils.','I draw an owl.','I live in a flat.'],
  ['13-1','回答朋友的问题。','Six pencils are on the desk. How many pencils do we have?','We have six pencils.','We have four pencils.','The sixth pencil is red.'],
  ['13-2','妈妈拿走两个。你现在手里有几个？','I have six apples. I give two to Mum.','I have four apples now.','I have six apples now.','I have eight apples now.'],
  ['13-4','要得到这个回答，要问哪句？','We have three pencils.','How many pencils do we have?','How much are the pencils?','Where are the pencils?'],
  ['13-5','帮 Ben 纠正 Mia 的猜测。','Mia: You have five eggs. Ben looks in the box and finds only three.','We do not have five eggs. We have three.','We do not have three eggs. We have five.','We have eight eggs.'],
  ['14-1','伙伴数了来参加聚会的孩子。她在回答什么？','There are nine children at the party.','How many children are at the party?','Where is the party?','What would the children like?'],
  ['15-1','读读 Ben 的一天。哪件事用到了数字？','Ben draws a flower. Then he looks at the time before going home.','回家前看时间','画花瓣的颜色','说自己住哪儿'],
  ['13-6','铅笔的颜色变了。哪句说清总数和蓝笔的位置？','Five pencils are in a line. The third one is blue.','Five pencils. The third one is blue.','Three pencils. The fifth one is blue.','Five pencils. The first one is blue.'],
  ['16-1','购物单上要回答哪个问题？','A shopping list for the supermarket','What do we buy?','Where do animals live?','How many people are in the city?'],
  ['18-1','这盒鸡蛋有六个，标价十二元。店员问的是钱。','Six eggs in a box. The box costs twelve yuan. How much are the eggs?',"They're twelve yuan.","They're six yuan.",'Six eggs.'],
  ['18-2','Ben 要一袋米。读完问题，替他开口。','What would you like, Ben?',"I'd like a bag of rice.","I'd like a bottle of juice.","It's six yuan."],
  ['18-4','在新价签上找答案。','A bottle of water is three yuan. A bottle of juice is five yuan. How much is the water?',"It's three yuan.","It's five yuan.","They're eight yuan."],
  ['18-5','两个价签摆在一起。给鸡蛋挑一句回答。','The eggs are nine yuan. The apples are six yuan. How much are the eggs?',"They're nine yuan.","They're six yuan.","It's one egg."],
  ['19-1','替采购员说全清单里的东西。','My list: a box of eggs and a bottle of juice.',"I'd like a box of eggs and a bottle of juice.","I'd like eggs and rice.","I'd like a bottle of water and a bag of rice."],
  ['20-1','一家人要把奶牛买回来。哪句话说明了原因？','The family needs money for food. They can sell milk from their cow.','They can sell milk to buy food.','The cow can count their money.','They can live in a hive.']
]
const readingRetests=new Map(nextReadings.map(([id,prompt,passage,correct,a,b])=>['english-'+id,{prompt,passage,correct,others:[a,b]}]))
export const bookRetests = textbookBank.map(q=>{
  let next=q.reviewQuestion
  if(!next){
    const ref=q.sourceRefs[0]
    if(q.skillId==='shop-phonics'){
      const correct=q.choices[q.answer[0]]
      const otherAnchors=phonicsBank.filter(other=>other!==q).map(other=>other.passage)
      next=question(ref,q.unit,'读 '+correct+'。哪个词中间的声音和它一样？',correct,q.passage,otherAnchors.slice(0,2),correct)
      next.hint=q.hint
    }else{
      const {prompt,passage,correct,others}=readingRetests.get(ref)
      next=question(ref,q.unit,prompt,passage,correct,others,passage)
    }
  }
  return {...next,id:'review-'+q.id,mode:'pick',skillId:q.skillId,note:'读懂了课本里的新问题。'}
})
