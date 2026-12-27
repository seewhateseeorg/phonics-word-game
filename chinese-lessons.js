'use strict';
const partNames = {
  氵:'三点水', 可:'可', 口:'口字', 木:'木字', 日:'日字', 青:'青字',
  月:'月字', 讠:'言字旁', 忄:'竖心旁', 艹:'草字头', 田:'田字', 禾:'禾字', 囗:'大方框', 小:'小字', 大:'大字', 亻:'单人旁', 门:'门字框', 人:'人字'
};
const character = (word, pinyin, parts, distractors, clue, tip, detail, pictures, layout = 'side') => ({
  context:'点选或拖动部件，把它们放到正确的位置。',
  prompt:clue, hint:tip, answer:word, label:word + ' · ' + pinyin, parts,
  choices:distractors, detail, speech:word + '。' + detail, pictures, layout, listen:clue
});
const spokenDialogue = line => line.replace(/^([^：]+)：/, '$1说，');
const dialogue = (scene, line, replies, hint, detail, picture) => ({
  openDialogue:true, context:scene + ' · 你想怎么回答？', scene, prompt:line,
  choices:replies.map(([text]) => text), pictureChoices:Object.fromEntries(replies),
  hint, detail, listen:spokenDialogue(line), pictures:picture ? [[picture, scene]] : []
});
const idiom = (phrase, line, answer, distractors, hint, detail, pictures, pictureChoices, listen) => ({
  context:'看图补成语', prompt:line, answer, choices:distractors, hint, label:phrase,
  detail, speech:phrase + '。' + detail, pictures, pictureChoices, listen
});
const pictureWord = (word, pinyin, picture, name, outline, choices, detail) => ({
  context:'看图认字 · 听一听，点一个字', prompt:'图里是什么？', pictures:[[picture, name]],
  listen:'看这张图，找一找它是哪个字。' + name + '。', hint:detail,
  answer:word, choices, label:word + ' · ' + pinyin, shape:outline,
  detail, speech:word + '。' + detail
});
const poem = (title, line, answer, distractors, hint, verses, detail) => ({
  context:title, prompt:line, answer, choices:distractors, hint,
  label:title, detail:verses + '\n\n' + detail, speech:verses
});
const wordIcons = {购物:'🛒', 钓鱼:'🎣', 看书:'📚', 收玩具:'🧸', 看海:'🌊', 买苹果:'🍎', 玩沙子:'🏖️', 搭积木:'🧱', 做手工:'🎨', 踢球:'⚽'};
const fillWord = (scene, picture, before, answer, after, choices, hint, leadIn, guide) => {
  const phrase = before + (guide ? guide.verb + guide.given : '') + answer + after;
  return {
    context:scene, prompt:'把答案放进句子。', sentence:[before, after], answer, choices, hint, guide,
    pictures:[[picture, scene]], pictureChoices:wordIcons, listen:leadIn,
    label:phrase, detail:(guide ? '放进去的字是“' : '放进去的词是“') + answer + '”。', speech:phrase
  };
};

const storySources = {
  画蛇添足:[['中央纪委国家监委网站 · 《战国策·齐策二》故事', 'https://m.ccdi.gov.cn/content/8c/e6/28911.html']],
  画龙点睛:[
    ['湖州市档案馆 · 张僧繇画龙不点睛', 'https://daj.huzhou.gov.cn/dawh/rwls/dgp/20081119/i3926554.html'],
    ['故宫博物院 · 张僧繇', 'https://www.dpm.org.cn/lemmas/241556.html'],
    ['台湾教育部辞典 · 张僧繇读音', 'https://dict.revised.moe.edu.tw/dictView.jsp?ID=117030&la=0&powerMode=0']
  ],
  井底之蛙:[['中华人民共和国国防部网站 · 《庄子·秋水》故事', 'https://www.mod.gov.cn/gfbw/jmsd/4818550.html']],
  守株待兔:[['中央纪委国家监委网站 · “株”的字义和典故', 'https://m.ccdi.gov.cn/content/b0/09/23145.html']]
};
const stories = {
  画蛇添足:[
    ['🖌️ 🐍 🧃','大家来比赛画蛇。谁先画好，谁就能喝这杯果汁！'],
    ['🐍 🖌️ 🦶','有个人先画好了。他说：“还有时间，我再给蛇画几只脚吧！”'],
    ['🖌️ 🐍','另一位也画好啦！哪一张画的是蛇？点给我看。']
  ],
  画龙点睛:[
    ['🎨 🐉','从前，有一位叫张僧繇的画家。他在墙上画了龙，留着眼睛还没画。'],
    ['🖌️ 👁️','大家请他把眼睛画上。张僧繇拿起画笔，轻轻一点。'],
    ['🐉 ☁️','传说，龙一下子飞进了云里！在最要紧的地方加上一笔，让整幅画活起来，这就叫“画龙点睛”。']
  ],
  井底之蛙:[
    ['🕳️ 🐸','一只青蛙住在井里。它抬起头，只看见圆圆的一小片天。'],
    ['🐸 🐢 🌊','有一天，一只海龟告诉青蛙：“井外还有很大很大的海！”青蛙听了，惊讶极了。'],
    ['🐸 🌎','只看到很小的一块，就以为自己什么都知道，可以用“井底之蛙”来形容。']
  ],
  一心一意:[
    ['✂️ 🎨','小朋友想做一张生日卡。他拿出彩纸，画了一朵花。'],
    ['💌 🌸','旁边很热闹，他还是专心把花贴好，做完了卡片。'],
    ['🎁 ❤️','像这样专心做一件事，就叫“一心一意”。']
  ],
  四面八方:[
    ['🏫 🔔','操场上要开始玩游戏了，老师拍了拍手。'],
    ['⬅️ 🏃 ➡️','有的孩子从教室走来，有的从大树后跑来，还有的从球场过来。'],
    ['👧 🏀 👦','大家从好多方向聚到一起，这些方向就可以说是“四面八方”。']
  ],
  守株待兔:[
    ['🌾 🐇 🪵','有个种田的人，看见一只兔子跑得太快，撞上了树桩。'],
    ['🪵 👀','他想：“说不定还会有兔子撞过来！”于是坐在树桩旁边等。'],
    ['🌾 🪵','他等了很久，也没有等到兔子。只等着碰运气，这就叫“守株待兔”。']
  ]
};
// Each retelling pairs three pictorial scenes with a missing-character question.
const newIdiomStories = [
  ["刻舟求剑", "剑", ["船", "刀"], "在船上画记号，是想找哪件掉进水里的东西？", "比喻情况已经改变，还照旧办法做事。", [["🚣 🗡️", "有人坐船过河，剑不小心掉进水里。"], ["🚣 ✏️", "他在船边刻了一个记号，说待会儿就从这里找。"], ["🚣 🌊", "船到了岸边，剑还在原来落水的地方。他照着记号下水，哪里找得到呢？"]]],
  ["掩耳盗铃", "铃", ["钟", "鼓"], "他捂住耳朵，想拿走什么会响的东西？", "比喻自己装作不知道，却以为别人也不知道。", [["🔔 👀", "有人想偷偷拿走一只铃。"], ["🙉 🔔", "他捂住自己的耳朵，心想这样就没有声音了。"], ["🔔 👂", "铃一碰就响。他自己听不见，别人却还是听得见。"]]],
  ["亡羊补牢", "牢", ["门", "桥"], "羊跑丢了，主人需要补好羊圈。", "比喻出了问题及时补救，能防止再犯。", [["🐑 🕳️", "羊圈破了个洞，一只羊跑丢了。"], ["🐑 😟", "开始时，主人想：羊都丢了，还修什么呢？"], ["🔨 🐑", "后来他补好羊圈，剩下的羊就能安全待在里面了。"]]],
  ["狐假虎威", "虎", ["狼", "熊"], "狐狸借了哪种动物的威风？", "比喻借别人的势力吓唬人。", [["🐯 🦊", "老虎抓住了狐狸。狐狸说：“你跟我走，看看大家怕不怕我。”"], ["🦊 🐯", "狐狸走在前面，老虎跟在后面。"], ["🐇 💨", "小动物看见老虎，纷纷逃走。狐狸却让老虎以为大家怕的是它。"]]],
  ["盲人摸象", "象", ["马", "牛"], "有人摸到大耳朵，有人摸到长鼻子。他们摸的是谁？", "比喻只了解事物的一部分，就对整体下结论。", [["🐘 🤲", "几个人想靠触摸认识大象。"], ["🐘 👂", "有人摸到耳朵，说像扇子；有人摸到腿，说像柱子。"], ["🐘 🧩", "把大家摸到的地方合起来，才能知道大象的大致模样。"]]],
  ["拔苗助长", "苗", ["花", "果"], "种田的人想让什么快快长高？", "比喻做事太着急，反而破坏了正常的成长过程。", [["🌱 👨‍🌾", "有个人盼着田里的小苗快点长高。"], ["🤏 🌱", "他把每一棵苗都往上拔了一点。"], ["🥀 💧", "小苗的根离开了土，很快就枯了。长大有自己的时间。"]]],
  ["自相矛盾", "盾", ["伞", "墙"], "故事里的商人同时卖矛和什么？", "比喻前后说法互相冲突，不能同时成立。", [["🛡️ 📣", "有人卖盾，说什么矛都刺不穿它。"], ["🗡️ 📣", "他又夸自己的矛，说什么盾都能刺穿。"], ["🗡️ 🛡️ ❓", "有人问：“用你的矛刺你的盾，会怎样？”商人答不上来。"]]],
  ["叶公好龙", "龙", ["蛇", "鱼"], "叶公喜欢的是画和雕刻里的什么？", "比喻口头说喜欢，真的遇到时却不喜欢。", [["🏠 🐉", "叶公家里摆满了龙的图案。"], ["🐉 🪟", "传说一条真龙听说了，想去看看叶公。"], ["😱 🏃", "龙探头进来，叶公吓得跑开了。"]]],
  ["对牛弹琴", "琴", ["鼓", "铃"], "弹琴的人拿了哪种乐器？", "比喻说话或表演时没有考虑对象。", [["🐂 🌿", "一头牛正在吃草，有人在旁边弹起了琴。"], ["🎵 🐂", "曲子很优美，牛却继续低头吃草。"], ["🌿 🐂", "牛听不懂这支曲子。讲一件事时，要想想对方能不能听懂。"]]],
  ["雪中送炭", "炭", ["糖", "米"], "大雪天里，送什么能让人取暖？", "比喻在别人最需要时给他帮助。", [["❄️ 🏠", "雪下得很大，一户人家没有东西烧火取暖。"], ["🧺 🔥", "有人送来了木炭，可以烧火。"], ["🤝 🔥", "屋子暖和起来了。最需要的时候收到帮助，就像雪中送炭。"]]],
  ["凿壁偷光", "光", ["书", "灯"], "墙上凿了小孔，透进来的是什么？", "用来形容条件艰苦时仍努力读书。", [["📚 🌙", "匡衡想在夜里读书，可家里点不起灯。"], ["🧱 🕯️", "他发现隔壁有灯，就在墙上凿了一个小孔。"], ["🕯️ 📖", "邻家的灯光从小孔照进来，他借着这点光读书。"]]],
  ["杯弓蛇影", "影", ["皮", "洞"], "杯里的小蛇其实是弓投下的什么？", "比喻因误会而疑神疑鬼。", [["🥤 🐍", "客人喝水时，好像看见杯里有条小蛇。"], ["🏹 🥤", "后来他才发现，墙上挂着一把弓。"], ["🏹 💡", "光照在弓上，弯弯的影子落进杯里。知道原因后，他就不怕了。"]]],
  ["滥竽充数", "数", ["声", "位"], "不会吹竽的人混进乐队，是为了凑什么？", "比喻没有真本领，却混在有本领的人中充数。", [["🎶 👥", "乐队里很多人一起吹竽，有个人不会吹，也混了进去。"], ["🎶 🤫", "大家一起吹时，他只做出吹奏的样子。"], ["🎶 👤", "后来要求一个一个吹，他怕露馅，只好离开。"]]],
  ["闻鸡起舞", "舞", ["剑", "床"], "成语里的“舞”指挥舞宝剑练习。", "形容有志向的人抓紧时间勤学苦练。", [["🌙 🛏️", "祖逖和朋友刘琨夜里正在睡觉。"], ["🐓 🌅", "他们听见鸡叫，就起身练剑。"], ["⚔️ 🌅", "别人还在睡，他们已经开始练习。这就叫闻鸡起舞。"]]]
];
for (const [phrase, , , , , scenes] of newIdiomStories) stories[phrase] = scenes;
const pinyinWord = (word, pinyin, phrase, choices, picture) => ({
  context:'听读音，选汉字。', prompt:pinyin, answer:word, choices,
  listen:word + '。' + phrase + '。', hint:phrase + '。', label:word + ' · ' + pinyin,
  detail:picture + ' ' + phrase, speech:word + '。' + phrase + '。'
});
const blendPinyin = (word, pinyin, initial, final, choices, tone, picture, phrase) => ({
  pinyinBlend:true, context:'把声母和韵母放进两个空格。', prompt:tone, parts:[initial,final], choices,
  layout:'side', pictures:[[picture, phrase]], answer:word, label:pinyin + ' · ' + word,
  listen:word + '。' + phrase + '。', hint:'先听开头，再听后面的音。',
  detail:initial + ' ＋ ' + final + '，加上' + tone + '，读 ' + pinyin + '。',
  speech:word + '。' + phrase + '。'
});
const lessons = [
  {title:'偏旁认字', icon:'拼', items:[
    character('河','hé',['氵','可'],['口','木'],'看图，蓝色的水沿着两岸之间弯弯地往前流。这是一条小河。听一听，小河的河。','把三点水放在靠前的空格，再放“可”。','左边的三点水跟水有关。右边是可。合起来是河，小河的河。',[['river','一条蓝色小河弯弯地流过两片绿草地，两岸都能看见']]),
    character('晴','qíng',['日','青'],['月','氵'],'太阳出来啦，今天是晴天。听一听，晴。','把“日”放在左边，“青”放在右边。','晴天有太阳，所以“晴”有日字旁。',[['☀️','晴天']]),
    character('请','qǐng',['讠','青'],['日','忄'],'想借彩笔，可以说：请借我一支彩笔。听一听，请。','先放言字旁，再放“青”。','言字旁让人想到说话。开口借东西，可以说“请”。',[['💬','说话'],['🖍️','彩笔']]),
    character('明','míng',['日','月'],['木','口'],'太阳和月亮都能带来光。听一听，明亮的明。','先放“日”，再放“月”。','日和月并排在一起，组成明。',[['☀️','太阳'],['🌙','月亮']]),
    character('林','lín',['木','木'],['日','口'],'好多树长在一起，那是树林。听一听，林。','两个空格里都放“木”。','两个木并排，像树挨着树，组成林。',[['🌳','一棵树'],['🌳','另一棵树']]),
    character('苗','miáo',['艹','田'],['口','禾'],'田里长出了小绿芽。听一听，幼苗的苗。','把草字头放进上面的空格，把“田”放进下面。','草字头在田字上方，合起来是幼苗的苗。',[['🌱','小苗'],['🌾','田地']],'stack'),
    character('回','huí',['囗','口'],['日','田'],'玩了一天，我们回家啦！听一听，回。','把像围墙的大方框放在外面，把小“口”放进中间。','外面是大方框，里面是小口。大框围住小口，组成回。',[['🏠','回家']],'surround'),
    character('尖','jiān',['小','大'],['日','木'],'看铅笔尖，最顶上一点小小的，下面越来越宽。这是尖尖的尖。','小在上，大在下。','小在上，大在下，拼出尖。铅笔写字的一端尖尖的。',[['✏️','尖尖的铅笔']],'stack'),
    character('休','xiū',['亻','木'],['日','口'],'走累了，一个人靠在树边歇一歇。听一听，休息的休。','把单人旁和木字并排放，单人旁靠在木的左边。','单人旁像一个人，木像一棵树。人靠在树边休息，记作休。',[['🧍','一个人'],['🌳','一棵树']]),
    character('问','wèn',['门','口'],['日','木'],'来到门口，开口问一声：有人在吗？听一听，请问的问。','把门字框放外面，小口放进门里。','门字框围住小口，记作问。想知道一件事，就可以开口问。',[['🚪','门'],['💬','开口说话']],'gate'),
    character('从','cóng',['人','人'],['木','口'],'小朋友跟着老师，从教室走到操场。听一听，从。','前后两个人，把两个“人”并排放进空格。','看，一个人跟着另一个人。两个“人”并排，可以帮你记住“从”。',[['🚶','跟在后面的小朋友'],['🚶','走在前面的老师']])
  ]},
  {title:'日常对话', icon:'说', items:[
    dialogue('早上见到老师','老师：小朋友，早上好！',[['老师，早上好！','👋'],['早上好！我今天带了新书。','📚'],['老师好！今天我们玩什么？','🧸']],'可以问好，也可以接着说一件事。','先打个招呼，再说说自己想说的话。','👋'),
    dialogue('借彩笔','同桌：你需要什么？',[['请问，我可以借一下红色彩笔吗？','🖍️'],['我想用蓝色，可以借给我吗？','🔵'],['谢谢，我已经找到彩笔了。','🙏']],'想一想，你想借一支笔，还是已经找到了？','说清楚你要哪一种颜色，对方就知道怎么帮你。','🖍️'),
    dialogue('点心时间','妈妈：你想来一块苹果吗？',[['好呀，谢谢妈妈！','🍎'],['不用了，谢谢。','👋'],['我想先喝点水，等会儿再吃。','💧']],'可以答应、婉拒，或说说你现在想做什么。','想吃和不想吃，都可以礼貌地说出来。','🍎'),
    dialogue('听不清楚','朋友：我们待会儿在……见。',[['我没听清，你可以再说一遍吗？','👂'],['我们在哪儿见？','📍'],['你可以说慢一点吗？','🐢']],'想一想，你没听清的是哪一部分？','请对方再说一次，或者直接问见面的地方。','👂'),
    dialogue('一起玩','小朋友：你想和我一起搭积木吗？',[['想呀！我们先搭一座桥吧。','🌉'],['好呀，我们搭一个停车场吧！','🚗'],['我想先画完这张画，等一下再来。','🎨']],'可以一起玩，也可以说等一下。','告诉朋友你想搭什么，或者什么时候有空。','🧱'),
    dialogue('不小心碰到了别人','同桌：哎呀，你碰到我的手了。',[['对不起，你还好吗？','🤝'],['对不起，我帮你看看手吧。','✋'],['对不起，我刚才没看见，会小心一点。','👀']],'先道歉，再想想可以怎样关心对方。','可以问对方疼不疼、主动帮忙，或者说接下来会小心。','🤝'),
    dialogue('🏠 家里 · 收玩具','爸爸：玩完积木以后，我们把它们放哪儿？',[['放回盒子里吧，我来收。','📦'],['放回玩具架上吧。','🧸'],['我有点忘了。你可以指给我看吗？','👀']],'想一想，这些玩具有自己的位置。','知道位置就说出来，忘了可以请家人指给你看。','🧸'),
    dialogue('🏫 学校 · 借书','老师：你想借哪一本书？',[['我想借这本海洋动物书。','🐠'],['我想借那本恐龙故事书。','🦕'],['我还没选好，可以再看看吗？','📚']],'看一看你喜欢的书，也可以再挑一会儿。','可以直接说你喜欢哪一本，也可以请老师多给你一点时间。','📚'),
    dialogue('🛒 购物 · 买苹果','店员：你好，你想买什么？',[['我想买两个苹果，谢谢。','🍎'],['请给我三根香蕉。','🍌'],['我先看看，谢谢。','👀']],'想买东西时，可以说出名字和数量。','如果还没想好，也可以先看看。','🍎'),
    dialogue('🏖️ 周末 · 看海','妈妈：站在这里，你看见什么了？',[['我看见海浪和一艘小船。','⛵'],['我看见海鸥在天上飞。','🐦'],['我看见沙滩上有好多脚印。','👣']],'看看水面、天空和脚边。','站在同一个地方，每个人注意到的东西也可以不一样。','🌊'),
    dialogue('🎣 周末 · 钓鱼','家人：你想先做什么？',[['我想先看看你怎么用鱼竿。','🎣'],['我想先找一个地方坐好。','🪑'],['我想先看看水里的小鱼。','🐟']],'想一想，到了湖边，你会先做哪件事？','你可以请家人做示范，也可以先看看周围。','🎣'),
    dialogue('✂️ 周末 · 做手工','朋友：你的纸船需要什么颜色？',[['我想用蓝色的纸。','🔵'],['我想折一只黄色的船。','🟡'],['我们可以用红色和白色吗？','🔴']],'想想你喜欢哪种颜色，或者想不想搭配两种。','同一只纸船可以有很多种颜色。','🎨'),
    dialogue('🧱 周末 · 搭积木','朋友：我们要怎么让这座塔站稳？',[['我们先在下面放两块大的积木。','🧱'],['先把歪掉的积木摆正吧。','↔️'],['我们试试把塔搭低一点。','⬇️']],'看看塔的底部和上面有没有歪。','加宽底部、摆正积木、把塔搭低，都可以试。','🧱'),
    dialogue('🏖️ 周末 · 玩沙子','朋友：我可以用一下你的小铲子吗？',[['可以，等我把这桶沙装满就给你。','🪣'],['可以呀，给你，我们一起挖。','🤝'],['我还在用这把，那边还有一把。','🏖️']],'想一想，你已经用完了，还是还需要它？','可以现在分享、约好轮流，或者给朋友指另一把铲子。','🏖️')
  ]},
  {title:'成语练习', icon:'语', items:[
    idiom('画龙点睛','画龙点＿','睛',['晴','清'],'给龙点上的是眼睛。','比喻在关键处加上精彩的一笔。例句：结尾这句话给故事画龙点睛。', [['🖌️','画笔'],['🐉','龙'],['👁️','眼睛']], {睛:'👁️', 晴:'☀️', 清:'💧'}, '画龙点……画完龙，还要点上什么？'),
    idiom('画蛇添足','画蛇添＿','足',['头','尾'],'蛇没有脚。','比喻做了多余的事，反而把事情弄糟。', [['🖌️','画笔'],['🐍','蛇'],['🦶','脚']], {足:'🦶', 头:'🙂', 尾:'🐈'}, '画蛇添……有人给画好的蛇，又画上了什么？'),
    idiom('井底之蛙','井底之＿','蛙',['鱼','鸟'],'它会跳，也会呱呱叫。','用井底青蛙看到的一小片天，比喻见识有限。', [['🕳️','井口'],['🐸','青蛙']], {蛙:'🐸', 鱼:'🐟', 鸟:'🐦'}, '井底之……井底住着哪只小动物？'),
    idiom('一心一意','一心一＿','意',['声','步'],'最后一个字也出现在“意思”里。','形容很专心。例句：她一心一意地做手工。', [['❤️','一颗心'],['🎨','专心画画']], {}, '一心一……小朋友专心画画，把整颗心都放在这件事上。'),
    idiom('四面八方','四面八＿','方',['风','路'],'东、南、西、北都是方向。','指各个方向。例句：小朋友从四面八方跑过来。', [['⬆️','上'],['⬇️','下'],['⬅️','左'],['➡️','右']], {方:'🧭', 风:'💨', 路:'🛣️'}, '四面八……小朋友从不同的方向跑过来。'),
    idiom('守株待兔','守株待＿','兔',['鹿','羊'],'它的耳朵长，尾巴短。','比喻只等着碰运气。故事里的人守着树桩等兔子再撞上来。', [['🪵','树桩'],['🐇','兔子']], {兔:'🐇', 鹿:'🦌', 羊:'🐑'}, '守株待……树桩旁的人，在等哪只小动物？'),
    ...newIdiomStories.map(([phrase, answer, choices, hint, detail, scenes]) =>
      idiom(phrase, phrase.replace(answer, '＿'), answer, choices, hint, detail,
        [[scenes[0][0], scenes[0][1]]], {}, hint))
  ]},
  {title:'古诗接句', icon:'诗', items:[
    poem('《静夜思》· 唐 · 李白','举头望明月','低头思故乡',['疑是地上霜','春眠不觉晓'],'从抬头看月亮，到低头想家。','床前明月光，疑是地上霜。\n举头望明月，低头思故乡。','月光让诗人想起了故乡。'),
    poem('《春晓》· 唐 · 孟浩然','春眠不觉晓','处处闻啼鸟',['花落知多少','低头思故乡'],'醒来听到了四处的鸟叫。','春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。','诗人听见鸟叫，想起夜里刮风下雨。'),
    poem('《咏鹅》· 唐 · 骆宾王','白毛浮绿水','红掌拨清波',['曲项向天歌','白日依山尽'],'鹅的红脚掌拨动水面。','鹅，鹅，鹅，曲项向天歌。\n白毛浮绿水，红掌拨清波。','试试找出诗里的三种颜色。'),
    poem('《登鹳雀楼》· 唐 · 王之涣','欲穷千里目','更上一层楼',['黄河入海流','红掌拨清波'],'想看得更远，就要站得更高。','白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。','“穷”在这里是“尽”的意思，诗人想尽量看得更远。'),
    poem('《悯农》· 唐 · 李绅','谁知盘中餐','粒粒皆辛苦',['黄河入海流','汗滴禾下土'],'每一粒粮食，都来得很辛苦。','锄禾日当午，汗滴禾下土。\n谁知盘中餐，粒粒皆辛苦。','诗人从田里劳作写到盘里的粮食。'),
    poem('《寻隐者不遇》· 唐 · 贾岛','只在此山中','云深不知处',['低头思故乡','言师采药去'],'山被云雾笼罩，看不清人在何处。','松下问童子，言师采药去。\n只在此山中，云深不知处。','诗人问起隐者，童子说师父进山采药了。')
  ]},
  {title:'看图认字', icon:'认', items:[
    pictureWord('日','rì','☀️','太阳','☉',['月','山'],'把太阳画成一个圆圈，中间加一点。看看“日”字中间的一横。'),
    pictureWord('月','yuè','🌙','月牙','☾',['日','木'],'一弯月牙像一个弯弯的钩。我们现在用“月”字来写月亮。'),
    pictureWord('木','mù','🌳','一棵树','🌱',['山','日'],'树干竖着，树枝向两边伸开。“木”字中间的一竖像树干。'),
    pictureWord('山','shān','⛰️','山峰','⋀⋂⋀',['木','口'],'看一座高山峰，两边还有小山峰。“山”字也是中间高、两边低。'),
    pictureWord('口','kǒu','👄','嘴巴','◯',['日','山'],'嘴巴张开有一个轮廓。“口”字也有一圈闭合的线。'),
    pictureWord('水','shuǐ','🌊','流水','≈',['木','月'],'看水流怎么弯弯曲曲地往前走。“水”字里的笔画向不同方向伸开。'),
    pictureWord('人','rén','🚶','一个人','⋀',['山','木'],'张开两条腿站一站。“人”字也有两笔，向两边伸开。'),
    pictureWord('田','tián','🌾','一块田','⊞',['口','日'],'田地分成一小块一小块。看看“田”里面的横线和竖线。'),
    {
      flagGame:true, context:'看图认字', prompt:'把小旗插在中间。', listen:'你能把小旗插在中间吗？',
      pictures:[['🚩','等着插上的小旗']], answer:'中间', label:'中 · zhōng',
      choices:['左边','右边'], hint:'找找两边各有一个旗座的地方。',
      detail:'小旗在中间。看，“中”的一竖也穿过方框的中间。',
      speech:'中。小旗在中间，中间的中。',
      video:'https://tv.cctv.com/2022/04/03/VIDE7qRtbkEOj7Q0M7FwKNDS220403.shtml'
    }
  ]},
  {title:'词语归位', icon:'词', items:[
    fillWord('🛒 出门购物','🛒','我们一起','购物','吧！',['钓鱼','看书'],'我们去商店买东西，这就叫购物。','家里的牛奶喝完了，苹果也只剩一个。'),
    fillWord('🏠 家里收玩具','🧸','我们一起','收玩具','吧！',['看海','买苹果'],'把积木和小车放回盒子里。','刚才我们玩了积木和小汽车，地上有点乱。'),
    fillWord('🏫 学校图书角','📚','我们一起','看书','吧！',['钓鱼','玩沙子'],'这里有好多有图画的书。','离上课还有几分钟，图书角有一本我们都喜欢的图画书。'),
    fillWord('🏖️ 海边看风景','🌊','我们一起','看海','吧！',['做手工','收玩具'],'去看看海浪和海上的船。','我们到海边啦！站在这里就能看见海浪。'),
    fillWord('🎣 周末用鱼竿','🎣','我们一起','钓鱼','吧！',['购物','搭积木'],'看一看鱼竿，想想我们要做什么。','鱼竿和鱼饵都准备好了，爸爸在湖边等我们。'),
    fillWord('✂️ 彩纸和画笔','🎨','我们一起','做手工','吧！',['看海','踢球'],'用彩纸做一只纸船。','桌上有彩纸和胶水，我们可以做一张生日卡。'),
    fillWord('🧱 周末造一座桥','🧱','我们一起','木','吧！',['日','田'],'“积木”的最后一个字，是树木的木。','小汽车过不了这条蓝纸河。盒子里有积木，我们可以给它搭一座桥。',{verb:'搭',given:'积'}),
    fillWord('🏖️ 小桶和小铲子','🏖️','我们一起','玩沙子','吧！',['看书','做手工'],'用小铲子把沙装进小桶。','我们带了小桶和铲子，想在沙滩上做一座城堡。')
  ]},
  {title:'拼音认字', icon:'音', items:[
    pinyinWord('日','rì','日出的日',['月','目'],'☀️'),
    pinyinWord('月','yuè','月亮的月',['日','木'],'🌙'),
    pinyinWord('山','shān','高山的山',['田','口'],'⛰️'),
    pinyinWord('水','shuǐ','喝水的水',['木','人'],'💧'),
    pinyinWord('木','mù','木头的木',['水','大'],'🪵'),
    pinyinWord('口','kǒu','张口的口',['日','田'],'👄'),
    pinyinWord('人','rén','大人的人',['大','木'],'🚶'),
    pinyinWord('田','tián','田地的田',['口','日'],'🌾')
  ] },
  {title:'拼读拖拽', icon:'拼', items:[
    blendPinyin('妈','mā','m','a',['b','o'],'一声','👩','妈妈的妈'),
    blendPinyin('八','bā','b','a',['p','e'],'一声','8️⃣','数字八'),
    blendPinyin('兔','tù','t','u',['d','i'],'四声','🐇','小兔的兔'),
    blendPinyin('路','lù','l','u',['n','a'],'四声','🛣️','走路的路'),
    blendPinyin('花','huā','h','ua',['g','ou'],'一声','🌸','小花的花'),
    blendPinyin('书','shū','sh','u',['s','a'],'一声','📚','看书的书'),
    blendPinyin('你','nǐ','n','i',['l','u'],'三声','👋','你好的你'),
    blendPinyin('狗','gǒu','g','ou',['k','ao'],'三声','🐶','小狗的狗')
  ]}
];
const sceneVocabulary = {
  1:[
    ['school','老师 早上好 小朋友'],
    ['school','同桌 彩笔 铅笔'],
    ['food','苹果 饼干 牛奶'],
    ['feelings','再说一遍 请问 帮忙'],
    ['toys','搭积木 搭桥 积木'],
    ['feelings','对不起 没关系 轮流'],
    ['toys','收玩具 玩具盒 放回'],
    ['books','借书 图画书 封面'],
    ['shopping','买苹果 店员 装袋'],
    ['sea','看海 海浪 小船'],
    ['fishing','钓鱼 鱼竿 鱼线'],
    ['craft','做手工 彩纸 纸船'],
    ['toys','搭积木 高塔 积木'],
    ['sea','玩沙子 小铲子 小桶']
  ],
  5:[
    ['shopping','购物 买东西 超市'],
    ['toys','收玩具 整理 玩具盒'],
    ['books','看书 图书角 图画书'],
    ['sea','看海 海浪 海边'],
    ['fishing','钓鱼 鱼竿 鱼饵'],
    ['craft','做手工 彩纸 胶水'],
    ['toys','搭积木 积木 小汽车'],
    ['sea','玩沙子 小桶 小铲子']
  ]
};
const olderArea = document.body.dataset.area === 'older';
const vocabularyMode = 8;
const poemBuildMode = 9;
const wordDataReady = typeof vocabularyTopics !== 'undefined' && typeof vocabularySentences !== 'undefined';
const wordTopics = wordDataReady ? vocabularyTopics : [];
// Append new family questions after the existing exercises to keep saved stars on the same questions.
const addedFamilyAnswers = new Set(typeof addedFamilyWords === 'undefined' ? [] : addedFamilyWords.map(([word]) => word));
const isAddedFamilyQuestion = question => question.topicId === 'family' && addedFamilyAnswers.has(question.answer);
const vocabularyExercises = wordTopics.flatMap(topic => {
  const examples = vocabularySentences[topic.id].split('|');
  return topic.words.map((word, index) => {
    const sentence = examples[index];
    const parts = sentence.split(word);
    const distractors = [(index + 5) % topic.words.length, (index + 11) % topic.words.length].map(i => topic.words[i]);
    const task = {
      context:topic.title, prompt:'听一听，选一个词。', pictures:[[topic.icon, topic.title]],
      answer:word, choices:distractors, label:word, topicId:topic.id, detail:sentence,
      listen:word + '。', hint:'找一找，“' + word + '”。', speech:word + '。' + sentence, autoCheck:true
    };
    if (olderArea) {
      task.prompt = '把词放进句子。';
      task.sentence = parts;
      task.label = sentence;
      task.detail = '放进去的词是“' + word + '”。';
      task.listen = '想一想，这句话说的是' + topic.title + '。';
      task.speech = sentence;
    }
    return task;
  });
}).sort((a, b) => Number(isAddedFamilyQuestion(a)) - Number(isAddedFamilyQuestion(b)));
const vocabularyDisplayOrder = wordTopics.flatMap(topic => {
  const words = typeof orderedVocabularyWords === 'function' ? orderedVocabularyWords(topic) : topic.words;
  return words.map(word => vocabularyExercises.findIndex(question => question.answer === word));
});
const poemLines = [
  [['鹅','é','','e'],['鹅','é','','e'],['鹅','é','','e']],
  [['曲','qū','q','ü'],['项','xiàng','x','iang'],['向','xiàng','x','iang'],['天','tiān','t','ian'],['歌','gē','g','e']],
  [['白','bái','b','ai'],['毛','máo','m','ao'],['浮','fú','f','u'],['绿','lǜ','l','ü'],['水','shuǐ','sh','ui']],
  [['红','hóng','h','ong'],['掌','zhǎng','zh','ang'],['拨','bō','b','o'],['清','qīng','q','ing'],['波','bō','b','o']]
];
const poemExercises = poemLines.flat().map(([word,pinyin,initial,final]) => {
  const tone = /[āēīōūǖ]/.test(pinyin) ? '一声'
    : /[áéíóúǘ]/.test(pinyin) ? '二声' : /[ǎěǐǒǔǚ]/.test(pinyin) ? '三声' : '四声';
  const otherFinal = final === 'a' ? 'e' : 'a';
  if (!initial) return {
    pinyinBlend:true, context:'这个音节直接用韵母。', prompt:tone, parts:[final], choices:[otherFinal,'o'],
    layout:'solo', answer:word, label:pinyin + ' · ' + word, listen:word + '。', speech:word + '。',
    hint:'这个字没有声母，听听剩下的音。', detail:'韵母 e 加上二声，读 é。'
  };
  const choices = [initial === 'm' ? 'n' : 'm', otherFinal];
  const task = blendPinyin(word,pinyin,initial,final,choices,tone,'🪶','《咏鹅》');
  task.listen = word === '曲' ? '弯曲的曲。' : word + '。';
  task.speech = task.listen;
  if (pinyin === 'qū') task.detail = 'q ＋ ü，加上一声，写作 qū。ü 的两点省掉。';
  if (pinyin === 'shuǐ') task.detail = 'sh ＋ ui，加上三声，写作 shuǐ。';
  return task;
});
lessons.push({title:'词库游戏', icon:'词', items:vocabularyExercises}, {title:'拼古诗', icon:'拼', items:poemExercises});
const modeOrder = olderArea ? [1,2,3] : [4,6,0];
if (vocabularyExercises.length) modeOrder.push(vocabularyMode);
const units = ['个字','段对话','个成语','首古诗','个字','个句子','个字','个音节','个词','个字'];
const itemCount = index => lessons[index].items.length + units[index];
// Keep the original item indexes for progress saved before the examples were reordered.
const characterOrder = [4,3,7,8,10,9,6,0,1,2,5];

const el = id => document.getElementById(id);
const storageKey = 'chinese-growth-v1';
const keys = lessons.flatMap((lesson, mode) => lesson.items.map((_, index) => mode + ':' + index));
const completed = new Set();
const positions = lessons.map(() => 0);
positions[vocabularyMode] = vocabularyDisplayOrder[0] ?? 0;
let mode = modeOrder[0];
const practiceParams = new URLSearchParams(window.location.search);
let activeVocabularyTopic = wordTopics[0]?.id;
if (vocabularyExercises.length && practiceParams.get('practice') === 'vocabulary') {
  mode = vocabularyMode;
  const selected = vocabularyExercises.findIndex(q => q.answer === practiceParams.get('word'));
  if (selected >= 0) {
    positions[mode] = selected;
    activeVocabularyTopic = vocabularyExercises[selected].topicId;
  }
}
if (olderArea && ['dialogue', 'word-placement'].includes(practiceParams.get('practice'))) {
  mode = practiceParams.get('practice') === 'word-placement' ? 5 : 1;
  const index = Number(practiceParams.get('question'));
  if (Number.isInteger(index) && index >= 0 && index < lessons[mode].items.length) positions[mode] = index;
}
let picks = [];
if (!olderArea && practiceParams.get('character') === '中') {
  const flagIndex = lessons[4].items.findIndex(question => question.flagGame);
  if (flagIndex >= 0) positions[4] = flagIndex;
}
let options = [];
let solved = false;
let drag = null;
let suppressPointerClick = false;
let storyIndex = 0;
let successAudio;
let answerSpeechTimer;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) saved.filter(key => keys.includes(key)).forEach(key => completed.add(key));
} catch {
  el('storage-note').textContent = '当前浏览器无法读取已保存的进度。';
}

const itemIndex = (position = positions[mode]) => mode === 0 ? characterOrder[position] : position;
const item = () => lessons[mode].items[itemIndex()];
const key = () => mode + ':' + itemIndex();
const button = (label, className, action) => {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  element.addEventListener('click', action);
  return element;
};

function selectMode(index) {
  if (mode === index) return;
  mode = index;
  start();
  el('question').focus();
}

const modeButtons = new Map(modeOrder.map(index => {
  const lesson = lessons[index];
  const control = button('', 'mode', () => selectMode(index));
  const icon = document.createElement('span');
  icon.className = 'mode-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = lesson.icon;
  const copy = document.createElement('span');
  copy.className = 'mode-copy';
  const title = document.createElement('span');
  title.textContent = lesson.title;
  const count = document.createElement('span');
  count.className = 'mode-count';
  count.textContent = itemCount(index);
  copy.append(title, count);
  control.append(icon, copy);
  return [index, control];
}));
el('modes').append(...modeButtons.values());
const entryCount = el('vocab-entry-count');
if (entryCount && typeof vocabularyCount === 'number') entryCount.textContent = vocabularyCount + ' / 1200 个词';

const dialogueButtons = new Map();
if (olderArea) {
  for (const [index, title] of [[1,'会话'],[5,'词语归位']]) {
    const control = button(title + ' · ' + itemCount(index), 'pill', () => selectMode(index));
    dialogueButtons.set(index, control);
    el('dialogue-activities').append(control);
  }
}

const pinyinButtons = new Map();
const pinyinActivities = el('pinyin-activities');
const pandaFeedback = el('panda-feedback');
if (pinyinActivities) {
  for (const [index, title] of [[6,'听音认字'],[7,'拼读拖拽']]) {
    const control = button(title + ' · ' + itemCount(index), 'pill', () => selectMode(index));
    pinyinButtons.set(index, control);
    pinyinActivities.append(control);
  }
}
const poemActivities = el('poem-activities');
const poemButtons = new Map();
if (poemActivities) {
  for (const [index, title] of [[3,'古诗接句'],[poemBuildMode,'拼古诗']]) {
    const control = button(title + ' · ' + itemCount(index), 'pill', () => selectMode(index));
    poemButtons.set(index, control);
    poemActivities.append(control);
  }
}
const vocabTopicsControl = el('game-topic');
if (vocabTopicsControl) {
  for (const topic of wordTopics) {
    const option = document.createElement('option');
    option.value = topic.id;
    option.textContent = topic.icon + ' ' + topic.title + ' · ' + topic.words.length;
    vocabTopicsControl.append(option);
  }
  vocabTopicsControl.value = activeVocabularyTopic || '';
  vocabTopicsControl.addEventListener('change', () => {
    activeVocabularyTopic = vocabTopicsControl.value;
    positions[vocabularyMode] = visiblePositions()[0];
    start();
  });
}
const hero = document.querySelector('.hero');
let gesture;
let changingArea = false;
hero.addEventListener('pointerdown', event => {
  if (changingArea || !event.isPrimary || event.pointerType === 'mouse') return;
  gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
  hero.setPointerCapture(event.pointerId);
});
hero.addEventListener('pointercancel', () => { gesture = null; });
hero.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const horizontal = event.clientX - gesture.x;
  const vertical = event.clientY - gesture.y;
  gesture = null;
  if (Math.abs(horizontal) < 44 || Math.abs(horizontal) < Math.abs(vertical) * 1.35) return;
  const destination = document.querySelector('.area-tabs a:not([aria-current])');
  changingArea = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.location.assign(destination.href);
    return;
  }
  hero.style.setProperty('--slide-distance', horizontal < 0 ? '-45px' : '45px');
  hero.classList.add('area-slide');
  window.setTimeout(() => window.location.assign(destination.href), 160);
});
window.addEventListener('pageshow', () => {
  changingArea = false;
  hero.classList.remove('area-slide');
});

function report(message, error = false, symbol = error ? '↻' : '✓') {
  const question = item();
  const compact = Boolean(question.sentence || (question.parts && !question.pinyinBlend));
  el('status-text').textContent = message;
  el('status-icon').textContent = symbol;
  el('status-icon').hidden = !compact || !message;
  el('status').classList.toggle('error', error);
}

function updateProgress() {
  const visible = visiblePositions();
  const total = visible.length;
  const count = visible.filter(position => completed.has(mode + ':' + itemIndex(position))).length;
  const current = visible.indexOf(positions[mode]) + 1;
  const progressLabel = '第 ' + current + ' / ' + total + ' 题 · 已完成 ' + count;
  el('counter').textContent = (item().sentence || item().parts) ? current + ' / ' + total : progressLabel;
  el('counter').setAttribute('aria-label', progressLabel);
  el('progress').max = total;
  el('progress').value = count;
  el('score').textContent = '★ ' + completed.size + ' / ' + keys.length + ' 颗星';
}

function renderPicks() {
  const question = item();
  const isSentence = Boolean(question.sentence);
  const hasSlots = isSentence || Boolean(question.parts);
  const positionsByShape = {side:['左', '右'], stack:['上', '下'], surround:['外框', '里面'], gate:['门框', '里面']};
  const positionNames = question.pinyinBlend ? (question.parts.length === 1 ? ['韵母'] : ['声母','韵母']) : positionsByShape[question.layout];
  const slots = el('slots');
  if (question.layout) slots.dataset.layout = question.layout;
  else delete slots.dataset.layout;
  el('slots').hidden = !hasSlots;
  el('slots').replaceChildren(...(hasSlots ? picks.map((choice, index) => {
    const slot = button(choice === null ? (isSentence ? '＿' : question.pinyinBlend ? positionNames[index] : '') : options[choice], 'slot', () => {
      picks[index] = null;
      report('');
      renderPicks();
      el('choices').children[choice].focus();
    });
    slot.dataset.slot = index;
    slot.classList.toggle('empty', choice === null);
    if ((question.layout === 'surround' || question.layout === 'gate') && index === 0 && options[choice] === question.parts[0]) {
      slot.classList.add('outline-piece');
    }
    if (solved) slot.classList.add('matched');
    slot.disabled = solved || choice === null;
    slot.setAttribute('aria-label', (isSentence ? (question.guide ? '单字空格：' : '词语空格：') : positionNames[index] + '部件：') + (choice === null ? '空' : options[choice] + '，点击移除'));
    return slot;
  }) : []));
  el('choices').replaceChildren(...options.map((choice, index) => {
    const control = button(choice, hasSlots ? 'choice tile' : 'choice', event => {
      if (hasSlots) {
        if (suppressPointerClick && event.detail > 0) return;
        const empty = isSentence ? 0 : question.pinyinBlend
          ? Number(question.parts.length > 1 && choice !== question.parts[0] && choice !== question.choices[0])
          : picks.indexOf(null);
        if (empty === -1) {
          report('先点一下已放入的部件，把它取出来。');
          speak(partNames[choice] || choice);
          return;
        }
        place(index, empty);
        if (!solved) el('slots').children[empty].focus();
      } else {
        picks[0] = index;
        report('');
        renderPicks();
        if (question.openDialogue && solved) {
          el('answer').textContent = choice;
          speak(choice);
        } else if (question.flagGame || question.autoCheck || question.openDialogue) checkAnswer();
        if (!solved || question.openDialogue) el('choices').children[index].focus();
      }
    });
    if (question.flagGame) {
      control.classList.add('flag-choice');
      control.setAttribute('aria-label', choice + '的旗座');
      control.textContent = '';
      const flag = document.createElement('span');
      flag.className = 'flag-marker';
      flag.setAttribute('aria-hidden', 'true');
      flag.textContent = picks[0] === index ? '🚩' : '';
      control.append(flag);
    }
    const picture = question.pictureChoices?.[choice];
    if (picture) {
      const icon = document.createElement('span');
      icon.className = 'choice-picture';
      icon.textContent = picture;
      control.classList.add('picture-choice');
      control.prepend(icon);
    }
    control.disabled = (solved && !question.openDialogue) || (hasSlots && picks.includes(index));
    if (hasSlots) {
      control.addEventListener('pointerdown', event => beginDrag(event, index));
      control.addEventListener('pointermove', moveDrag);
      control.addEventListener('pointerup', endDrag);
      control.addEventListener('pointercancel', clearDrag);
      control.addEventListener('lostpointercapture', clearDrag);
    } else {
      control.setAttribute('aria-pressed', String(picks[0] === index));
    }
    return control;
  }));
  el('check').hidden = solved || hasSlots || question.flagGame || question.autoCheck || question.openDialogue;
  el('check').disabled = picks.includes(null);
}

function place(choice, slot) {
  picks[slot] = choice;
  report('');
  renderPicks();
  const question = item();
  if (question.parts || question.sentence) checkAnswer();
  if (question.parts && !question.pinyinBlend) {
    const part = partNames[options[choice]] || options[choice];
    speak(solved ? part + '。' + question.answer + '。' : part);
  }
}

function targetSlot(event) {
  return document.elementFromPoint(event.clientX, event.clientY)?.closest('#slots .slot');
}

function beginDrag(event, choice) {
  if (!event.isPrimary || event.button !== 0 || drag) return;
  suppressPointerClick = false;
  const control = event.currentTarget;
  drag = {choice, pointer: event.pointerId, x:event.clientX, y:event.clientY, preview:null};
  control.setPointerCapture(event.pointerId);
}

function moveDrag(event) {
  if (!drag || drag.pointer !== event.pointerId) return;
  if (!drag.preview && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 7) {
    drag.preview = document.createElement('span');
    drag.preview.className = 'choice tile ghost';
    drag.preview.textContent = options[drag.choice];
    drag.preview.setAttribute('aria-hidden', 'true');
    document.body.append(drag.preview);
  }
  if (!drag.preview) return;
  drag.preview.style.left = event.clientX + 'px';
  drag.preview.style.top = event.clientY + 'px';
  document.querySelector('.slot.drop')?.classList.remove('drop');
  targetSlot(event)?.classList.add('drop');
}

function clearDrag() {
  drag?.preview?.remove();
  document.querySelector('.slot.drop')?.classList.remove('drop');
  drag = null;
}

function endDrag(event) {
  if (!drag || drag.pointer !== event.pointerId) return;
  const {preview, choice} = drag;
  const target = preview && targetSlot(event);
  clearDrag();
  if (!preview) return;
  // A pointer drag also emits a click. Consume it before the tile's click handler.
  suppressPointerClick = true;
  if (target) place(choice, Number(target.dataset.slot));
}

const questionPicker = el('question-picker');

function visiblePositions() {
  if (mode === vocabularyMode) {
    return vocabularyDisplayOrder.filter(position => vocabularyExercises[position].topicId === activeVocabularyTopic);
  }
  return lessons[mode].items.map((_, position) => position);
}

function pickerLabel(question) {
  if (mode === vocabularyMode) return question.answer;
  if (question.openDialogue) return question.scene;
  if (mode === 5) return question.guide ? question.guide.verb + question.guide.given + question.answer : question.answer;
  return question.label || question.answer;
}

function updateQuestionPicker() {
  if (!questionPicker) return;
  const menuKey = mode === vocabularyMode ? mode + ':' + activeVocabularyTopic : String(mode);
  if (questionPicker.dataset.mode !== menuKey) {
    const label = ['选字','选场景','选成语','选古诗','选字','选词','选字','选音节','选词','选诗句里的字'][mode];
    el('question-picker-label').textContent = label;
    const questions = lessons[mode].items;
    questionPicker.replaceChildren(...visiblePositions().map(position => {
      const option = document.createElement('option');
      option.value = String(position);
      option.textContent = pickerLabel(questions[itemIndex(position)]);
      return option;
    }));
    questionPicker.dataset.mode = menuKey;
  }
  questionPicker.value = String(positions[mode]);
}

questionPicker?.addEventListener('change', () => {
  const position = Number(questionPicker.value);
  if (!Number.isInteger(position) || position === positions[mode] || !visiblePositions().includes(position)) return;
  positions[mode] = position;
  start();
});

function start() {
  clearDrag();
  if (pandaFeedback) pandaFeedback.hidden = true;
  window.clearTimeout(answerSpeechTimer);
  window.speechSynthesis?.cancel();
  const question = item();
  const sentence = el('sentence');
  const compact = Boolean(question.sentence || (question.parts && !question.pinyinBlend));
  el('exercise-panel').classList.toggle('word-game', compact);
  el('exercise-panel').classList.toggle('character-game', Boolean(question.parts && !question.pinyinBlend));
  for (const id of ['mode-title', 'context', 'question', 'status-text', 'explanation', 'storage-note']) {
    el(id).classList.toggle('assistive-text', compact && (id !== 'explanation' || !question.parts));
  }
  sentence.hidden = !question.sentence;
  if (question.sentence) {
    const [before, after] = question.sentence;
    const beforeText = el('sentence-before');
    const afterText = el('sentence-after');
    const slots = el('slots');
    beforeText.textContent = before;
    afterText.textContent = after;
    if (question.guide) {
      const verb = document.createElement('span');
      verb.className = 'sentence-verb';
      verb.textContent = question.guide.verb;
      const noun = document.createElement('span');
      noun.className = 'sentence-noun';
      const given = document.createElement('span');
      given.textContent = question.guide.given;
      noun.append(given, slots);
      sentence.replaceChildren(beforeText, verb, noun, afterText);
    } else {
      sentence.replaceChildren(beforeText, slots, afterText);
    }
  } else {
    el('slots-home').append(el('slots'));
  }
  el('open-story').hidden = !stories[question.label];
  el('story').hidden = true;
  el('story-sources').open = false;
  el('celebration').hidden = true;
  storyIndex = 0;
  solved = false;
  picks = Array(question.parts?.length || 1).fill(null);
  options = question.flagGame ? ['左边','中间','右边'] : question.openDialogue ? [...question.choices] : [...question.choices, ...(question.parts || [question.answer])];
  for (let index = question.flagGame ? 0 : options.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [options[index], options[other]] = [options[other], options[index]];
  }
  const mainMode = mode === 5 ? 1 : mode === 7 ? 6 : mode === poemBuildMode ? 3 : mode;
  modeButtons.forEach((control, index) => control.setAttribute('aria-pressed', String(mainMode === index)));
  el('dialogue-activities').hidden = mainMode !== 1;
  dialogueButtons.forEach((control, index) => control.setAttribute('aria-pressed', String(mode === index)));
  if (poemActivities) poemActivities.hidden = mainMode !== 3;
  poemButtons.forEach((control, index) => control.setAttribute('aria-pressed', String(mode === index)));
  const gameTopicPicker = el('game-topic-picker');
  if (gameTopicPicker) gameTopicPicker.hidden = mode !== vocabularyMode;
  updatePoemBoard();
  if (pinyinActivities) pinyinActivities.hidden = mainMode !== 6;
  pinyinButtons.forEach((control, index) => control.setAttribute('aria-pressed', String(mode === index)));
  el('exercise-panel').classList.toggle('pinyin-game', mainMode === 6);
  el('exercise-panel').classList.toggle('pinyin-blend', Boolean(question.pinyinBlend));
  el('exercise-panel').classList.toggle('flag-game', Boolean(question.flagGame));
  el('mode-title').textContent = lessons[mode].title;
  const preview = el('part-preview');
  if (preview) {
    const showPreview = mode === 0;
    preview.hidden = !showPreview;
    el('practice-content').hidden = showPreview;
    if (showPreview) {
      const pictures = {木:'🌳',日:'☀️',月:'🌙',小:'🐜',大:'🐘',亻:'🧍',人:'🚶',囗:'🖼️',口:'👄',门:'🚪',氵:'💧',青:'🟩',讠:'💬',艹:'🌱',田:'🌾'};
      const names = {日:'日字旁',木:question.answer === '林' ? '木字旁' : '木字'};
      el('part-preview-cards').replaceChildren(...[...new Set(question.parts)].map(part => {
        const name = names[part] || partNames[part] || part;
        const control = document.createElement('button');
        control.type = 'button';
        control.className = 'choice part-preview-card';
        const glyph = document.createElement('strong');
        glyph.textContent = part;
        const caption = document.createElement('span');
        caption.textContent = (pictures[part] || '🧩') + ' ' + name + ' 🔊';
        control.append(glyph, caption);
        control.setAttribute('aria-label', '听' + name);
        control.addEventListener('click', () => speak(part === '木'
          ? (question.answer === '林' ? '这是木，像一棵树。放在左边的时候，可以叫木字旁。' : '这是木，像一棵树。')
          : name + '。'));
        return control;
      }));
      el('part-preview-start').onclick = () => {
        window.speechSynthesis?.cancel();
        preview.hidden = true;
        el('practice-content').hidden = false;
        el('choices').querySelector('button')?.focus();
      };
    }
  }
  el('exercise-panel').classList.toggle('open-dialogue', Boolean(question.openDialogue));
  updateQuestionPicker();
  el('context').textContent = question.context;
  el('question').textContent = question.prompt;
  const pictures = question.pictures || [];
  const clues = el('picture-clue');
  clues.hidden = pictures.length === 0;
  clues.replaceChildren(...pictures.map(([picture, label]) => {
    const icon = document.createElement('span');
    icon.setAttribute('role', 'img');
    icon.setAttribute('aria-label', label);
    if (picture === 'river') {
      icon.className = 'river-clue';
      const tree = document.createElement('span');
      tree.className = 'river-tree';
      tree.setAttribute('aria-hidden', 'true');
      tree.textContent = '🌳';
      icon.append(tree);
    } else {
      icon.textContent = picture;
    }
    return icon;
  }));
  el('result').hidden = true;
  const sceneVocab = el('scene-vocab');
  if (sceneVocab) sceneVocab.hidden = true;
  const last = positions[mode] === visiblePositions().at(-1);
  const controls = [
    ['listen', '🔊', question.sentence ? '听语境' : '听题'],
    ['hint', '💡', '提示'],
    ['check', '✓', '检查答案'],
    ['read', '🔊', '听完整答案'],
    ['next', last ? '↺' : '→', last ? '回到本项第一题' : '下一题']
  ];
  for (const [id, icon, label] of controls) {
    const control = el(id);
    control.textContent = compact ? icon : id === 'next' ? label + ' ' + icon : id === 'check' ? label : icon + ' ' + label;
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  report('');
  updateProgress();
  renderPicks();
}

function speak(message) {
  window.clearTimeout(answerSpeechTimer);
  if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
    report('这个浏览器暂时无法播放朗读。', true);
    return;
  }
  const speech = new SpeechSynthesisUtterance(message);
  speech.lang = 'zh-CN';
  speech.rate = 0.82;
  const voices = window.speechSynthesis.getVoices();
  const voice = window.gardenVoice?.(voices, 'zh-CN', true) || voices.find(voice => /^(zh[-_]CN|cmn)/i.test(voice.lang));
  if (voice) speech.voice = voice;
  speech.onerror = event => {
    if (!['interrupted', 'canceled'].includes(event.error)) report('朗读暂时无法播放，请检查设备的普通话语音设置。', true);
  };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
}

function playSuccess() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  try {
    successAudio ||= new Context();
    successAudio.resume().then(() => {
      const now = successAudio.currentTime;
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        const start = now + index * .09;
        const tone = successAudio.createOscillator();
        const volume = successAudio.createGain();
        tone.type = 'sine';
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(.0001, start);
        volume.gain.exponentialRampToValueAtTime(.13, start + .015);
        volume.gain.exponentialRampToValueAtTime(.0001, start + .21);
        tone.connect(volume).connect(successAudio.destination);
        tone.start(start);
        tone.stop(start + .22);
      });
    }).catch(() => {});
  } catch {}
}

function showSceneVocabulary() {
  const related = sceneVocabulary[mode]?.[itemIndex()];
  if (!related || !el('scene-vocab') || typeof vocabularyTopics === 'undefined') return;
  const [topicId, list] = related;
  const topic = vocabularyTopics.find(group => group.id === topicId);
  const words = list.split(' ').filter(word => topic.words.includes(word));
  el('scene-vocab-words').replaceChildren(...words.map(word => button(word, 'pill', () => speak(word))));
  const from = mode === 5 ? 'word-placement' : 'dialogue';
  const link = el('scene-vocab-link');
  link.href = './chinese-vocabulary.html?topic=' + topic.id + '&from=' + from + '&question=' + itemIndex();
  link.textContent = topic.icon + ' ' + topic.title + ' · ' + topic.words.length + ' 个词 →';
  el('scene-vocab').hidden = false;
}

function updatePoemBoard() {
  const board = el('poem-board');
  if (!board) return;
  board.hidden = mode !== poemBuildMode;
  if (board.hidden) return;
  let index = 0;
  board.replaceChildren(...poemLines.map(line => {
    const row = document.createElement('div');
    row.className = 'poem-row';
    for (const [word, pinyin] of line) {
      const cell = document.createElement('span');
      cell.className = 'poem-cell';
      if (index === positions[mode]) cell.classList.add('current');
      if (completed.has(poemBuildMode + ':' + index)) {
        const ruby = document.createElement('ruby');
        ruby.textContent = word;
        const reading = document.createElement('rt');
        reading.textContent = pinyin;
        ruby.append(reading);
        cell.append(ruby);
      } else {
        cell.textContent = '□';
      }
      row.append(cell);
      index++;
    }
    return row;
  }));
}

function showPanda(state) {
  if (!pandaFeedback) return;
  pandaFeedback.dataset.state = state;
  pandaFeedback.hidden = false;
}

function checkAnswer() {
  if (solved || picks.includes(null)) return;
  const question = item();
  const expected = question.parts || [question.answer];
  if (!question.openDialogue && !expected.every((part, index) => options[picks[index]] === part)) {
    report('再试一次，也可以点「提示」。', true);
    showPanda('retry');
    return;
  }
  solved = true;
  const earned = !completed.has(key());
  completed.add(key());
  try {
    localStorage.setItem(storageKey, JSON.stringify([...completed]));
  } catch {
    el('storage-note').textContent = '当前浏览器无法保存进度，刷新后可能丢失。';
  }
  const comparison = el('shape-pair');
  comparison.hidden = !question.shape;
  comparison.replaceChildren();
  if (question.shape) {
    const shape = document.createElement('span');
    shape.className = 'shape';
    shape.textContent = question.shape;
    shape.setAttribute('aria-hidden', 'true');
    comparison.append(shape, ' → ', question.answer);
  }
  el('answer').textContent = question.openDialogue ? options[picks[0]] : question.label || question.answer;
  const explanation = el('explanation');
  explanation.textContent = question.detail;
  if (question.video) {
    const link = document.createElement('a');
    link.className = 'character-video';
    link.href = question.video;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = '▶ 看央视讲「中」';
    explanation.append(link);
  }
  el('result').hidden = false;
  showPanda('success');
  showSceneVocabulary();
  if (question.sentence) {
    window.speechSynthesis?.cancel();
    el('celebration').hidden = false;
    playSuccess();
    answerSpeechTimer = window.setTimeout(() => speak(question.speech), 450);
  }
  report(question.openDialogue ? '你可以这样说，也可以听听其他说法。' : earned ? '答对了！获得 1 颗星。' : '答对了！这题的星星已经收下啦。');
  updateProgress();
  renderPicks();
  if (question.openDialogue) speak(options[picks[0]]);
  else el('next').focus();
  updatePoemBoard();
  if (question.flagGame || question.pinyinBlend || (question.autoCheck && !question.sentence)) speak(question.speech);
}

function renderStory() {
  const scenes = stories[item().label];
  const [art, line] = scenes[storyIndex];
  const choices = el('story-choices');
  const snakeQuiz = item().label === '画蛇添足' && storyIndex === scenes.length - 1;
  choices.hidden = !snakeQuiz;
  choices.replaceChildren();
  if (snakeQuiz) {
    choices.append(
      button('🐍', 'choice picture-choice', () => {
        const ending = '蛇没有脚，后来画好的人赢走了果汁。多添几笔反而把事情弄糟，这就叫“画蛇添足”。足，就是脚。';
        el('story-line').textContent = ending;
        el('story-art').textContent = '🐍 🏆 🧃';
        choices.hidden = true;
        speak(ending);
      }),
      button('🐍 🦶', 'choice picture-choice', () => {
        speak('这条蛇添上了脚。再看看，哪条蛇没有脚？');
      })
    );
    choices.firstElementChild.setAttribute('aria-label', '没有脚的蛇');
    choices.lastElementChild.setAttribute('aria-label', '添了脚的蛇');
  }
  el('story-art').textContent = art;
  const caption = el('story-line');
  const [before, after] = line.split('张僧繇');
  caption.textContent = before;
  if (after !== undefined) {
    const ruby = document.createElement('ruby');
    const reading = document.createElement('rt');
    ruby.textContent = '张僧繇';
    reading.textContent = 'zhāng sēng yóu';
    ruby.append(reading);
    caption.append(ruby, after);
  }
  el('story-next').textContent = storyIndex === scenes.length - 1 ? '再听一遍 ↺' : '下一幕 →';
  speak(line.replaceAll('张僧繇', '张僧游'));
}

el('check').addEventListener('click', checkAnswer);
el('open-story').addEventListener('click', () => {
  el('story').hidden = false;
  storyIndex = 0;
  const references = storySources[item().label] || [];
  const list = el('story-source-list');
  list.replaceChildren(...references.map(([label, href]) => {
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = label;
    row.append(link);
    return row;
  }));
  if (references.length === 0) {
    const row = document.createElement('li');
    row.textContent = '为本练习编写的生活小故事。';
    list.append(row);
  }
  renderStory();
});
el('story-listen').addEventListener('click', renderStory);
el('story-next').addEventListener('click', () => {
  storyIndex = (storyIndex + 1) % stories[item().label].length;
  renderStory();
});

el('hint').addEventListener('click', () => {
  report(item().hint, false, '💡');
  if ((item().pictures || mode === 6) && window.speechSynthesis) speak(item().hint);
});
el('listen').addEventListener('click', () => {
  const question = item();
  const clue = question.prompt.replace('＿', '，这里缺一个字');
  speak(question.listen || clue);
});
el('read').addEventListener('click', () => {
  const question = item();
  speak(question.openDialogue ? question.listen + ' ' + options[picks[0]] : question.speech);
});
el('next').addEventListener('click', () => {
  const visible = visiblePositions();
  positions[mode] = visible[(visible.indexOf(positions[mode]) + 1) % visible.length];
  start();
  el('question').focus();
});

start();
