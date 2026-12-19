'use strict';

const characterBank = [
  ['林','lín','木','木','左右','小鸟飞进了树林。'],
  ['明','míng','日','月','左右','打开灯，屋里变得明亮了。'],
  ['晴','qíng','日','青','左右','雨停了，天气转晴了。'],
  ['清','qīng','氵','青','左右','小河的水很清。'],
  ['情','qíng','忄','青','左右','今天我心情很好。'],
  ['请','qǐng','讠','青','左右','请把彩笔递给我。'],
  ['睛','jīng','目','青','左右','我用眼睛看见了彩虹。'],
  ['青','qīng','','','','雨后的青草绿油油的。'],
  ['轻','qīng','','','','小心点，轻轻把门关上。'],
  ['河','hé','氵','可','左右','小河从村子旁边流过。'],
  ['海','hǎi','氵','每','左右','我们一起去看海。'],
  ['湖','hú','氵','胡','左右','湖面上漂着一艘小船。'],
  ['洋','yáng','氵','羊','左右','这本书讲海洋里的小动物。'],
  ['洗','xǐ','氵','先','左右','吃饭前，我们先洗手。'],
  ['沙','shā','氵','少','左右','我用湿沙堆了一座城堡。'],
  ['休','xiū','亻','木','左右','跑累了，我们在树下休息。'],
  ['体','tǐ','亻','本','左右','体育课上，我们一起跳绳。'],
  ['好','hǎo','女','子','左右','老师，早上好！'],
  ['妈','mā','女','马','左右','妈妈给我讲了一个故事。'],
  ['吗','ma','口','马','左右','你想和我一起玩吗？'],
  ['问','wèn','门','口','包围','我想问老师一个问题。'],
  ['闪','shǎn','门','人','包围','夜空里的星星一闪一闪。'],
  ['回','huí','囗','口','包围','放学了，我们一起回家。'],
  ['苗','miáo','艹','田','上下','田里的小苗长高了。'],
  ['花','huā','艹','化','上下','春天到了，小花开了。'],
  ['草','cǎo','艹','早','上下','小羊在草地上吃草。'],
  ['尖','jiān','小','大','上下','我的铅笔尖尖的。'],
  ['从','cóng','人','人','左右','我们从教室走到操场。'],
  ['朋','péng','月','月','左右','我和朋友一起搭积木。'],
  ['中','zhōng','','','','我把小旗放在中间。'],
  ['中','zhòng','','','','我猜中了！'],
  ['行','xíng','','','','过马路要走人行道。'],
  ['行','háng','','','','我们排成一行。'],
  ['长','cháng','','','','这根绳子很长。'],
  ['长','zhǎng','','','','小树慢慢长高了。'],
  ['乐','lè','','','','祝你生日快乐！'],
  ['乐','yuè','','','','我们一起听音乐。'],
  ['重','zhòng','','','','这个书包很重。'],
  ['重','chóng','','','','我把积木重新搭起来。'],
  ['好','hào','','','','画画是我的爱好。'],
  ['觉','jué','','','','我觉得这本书很好看。'],
  ['觉','jiào','','','','天黑了，我们去睡觉。'],
  ['还','hái','','','','我还想听一个故事。'],
  ['还','huán','','','','明天我去图书馆还书。'],
  ['了','le','','','','我吃完饭了。'],
  ['了','liǎo','','','','我了解小兔子的习惯。'],
  ['单','dān','','','','我用单手拿起了水杯。'],
  ['单','shàn','','','','班上来了一位姓单的新同学。'],
  ['单','chán','','','','古代有一种称呼叫单于。'],
  ['着','zhe','','','','我手里拿着一支画笔。'],
  ['着','zháo','','','','小猫已经睡着了。'],
  ['着','zhuó','','','','出门前要注意着装。'],
  ['得','de','','','','妹妹跑得很快。'],
  ['得','dé','','','','我们队得了第一名。'],
  ['得','děi','','','','明天上学，我得早点睡。'],
  ['鹅','é','我','鸟','左右','白鹅在池塘里游来游去。'],
  ['马','mǎ','','','','小马跟着妈妈跑。'],
  ['麻','má','','','','芝麻小小的，闻起来很香。'],
  ['木','mù','','','','我们一起搭积木吧！'],
  ['目','mù','','','','我的目光跟着小鸟移动。'],
  ['绿','lǜ','纟','录','左右','春天来了，小草变绿了。']
];

const byId = id => document.getElementById(id);
const status = byId('maker-status');
const results = byId('maker-results');
const pinyinInput = byId('maker-pinyin');
const toneMarks = {'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4};

function pinyinKey(input) {
  const raw = input.trim().toLowerCase().replace(/u:|v/g,'ü').normalize('NFD');
  const suffix = raw.match(/[1-5]$/)?.[0];
  let tone = suffix ? Number(suffix) : 0;
  let syllable = '';
  for (const character of raw.replace(/[1-5]$/, '')) {
    if (toneMarks[character]) {
      if (!suffix) tone = toneMarks[character];
    } else {
      syllable += character;
    }
  }
  return {syllable:syllable.normalize('NFC'), tone};
}

let officialReadings = {};
let officialPairs = {};
const readingsByWord = new Map();
const cueByReading = new Map();

function indexPronunciationCues() {
  readingsByWord.clear();
  cueByReading.clear();
  const addReading = (word, reading) => {
    if (!readingsByWord.has(word)) readingsByWord.set(word, new Set());
    readingsByWord.get(word).add(reading);
  };
  for (const [reading, words] of Object.entries(officialReadings)) {
    for (const word of words) addReading(word, reading);
  }
  for (const [word, reading] of characterBank) addReading(word, reading);
  for (const [reading, words] of Object.entries(officialReadings)) {
    // Prefer a basic-plane character with only this reading in the dictionary.
    const cue = [...words].find(word => /^[\u4E00-\u9FFF]$/u.test(word) && readingsByWord.get(word).size === 1);
    if (cue) cueByReading.set(reading, cue);
  }
}

function pronunciationCue([word, reading, , , , sentence]) {
  if (sentence) return {text:sentence, label:'听例句：' + sentence};
  if (!reading) return {};
  if (readingsByWord.get(word)?.size === 1) return {text:word + '。', label:'听汉字 ' + word + '，' + reading};
  const cue = cueByReading.get(reading);
  if (cue) return {text:cue + '。', label:'听同音字 ' + cue + '，' + reading, homophone:cue};
  return {};
}

function mergeEntries(curated, supplemental) {
  const seen = new Set(curated.map(([word, reading]) => word + reading));
  return [...curated, ...supplemental.filter(([word, reading]) => {
    const key = word + reading;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  })];
}

function findByPinyin(query) {
  const wanted = pinyinKey(query);
  const matches = reading => {
    const candidate = pinyinKey(reading);
    return candidate.syllable === wanted.syllable && (!wanted.tone || (candidate.tone || 5) === wanted.tone);
  };
  return mergeEntries(characterBank.filter(entry => matches(entry[1])),
    Object.keys(officialReadings).filter(matches).flatMap(reading => [...officialReadings[reading]].map(word => [word, reading])));
}

function findByParts(first, second) {
  return mergeEntries(characterBank.filter(entry => entry[2] === first && entry[3] === second),
    (officialPairs[first + second] || []).map(([word, reading]) => [word, reading, first, second]));

}

const synthesis = window.speechSynthesis;
let loopTimer;
let speechRun = 0;

function stopSpeech() {
  speechRun++;
  window.clearTimeout(loopTimer);
  synthesis?.cancel();
}

function readSentence(sentence, repeat = false) {
  stopSpeech();
  if (!synthesis || typeof SpeechSynthesisUtterance !== 'function') return;
  const run = speechRun;
  const lessonVoices = synthesis.getVoices();
  const voice = window.gardenVoice?.(lessonVoices, 'zh-CN', true) || lessonVoices.find(item => /^(zh[-_]cn|cmn)/i.test(item.lang));
  function play() {
    if (run !== speechRun) return;
    const speech = new SpeechSynthesisUtterance(sentence);
    speech.lang = 'zh-CN';
    speech.rate = .85;
    if (voice) speech.voice = voice;
    if (repeat) speech.onend = () => {
      if (run === speechRun) loopTimer = window.setTimeout(play, 100);
    };
    synthesis.speak(speech);
  }
  play();
}

function renderCharacters(matches, emptyMessage) {
  status.textContent = matches.length ? '找到 ' + matches.length + ' 种结果' : emptyMessage;
  results.replaceChildren();
  let offset = 0;
  const more = document.createElement('button');
  more.className = 'pill';
  more.type = 'button';
  more.textContent = '➕';
  more.setAttribute('aria-label', '显示更多汉字');
  function appendPage() {
    more.remove();
    results.append(...matches.slice(offset, offset + 24).map(entry => {
    const [word,pinyin,first,second,layout,sentence] = entry;
    const card = document.createElement('article');
    card.className = 'maker-card';
    const top = document.createElement('header');
    const ruby = document.createElement('ruby');
    ruby.textContent = word;
    const accent = document.createElement('rt');
    accent.textContent = pinyin;
    ruby.append(accent);
    const read = document.createElement('button');
    read.className = 'pill';
    read.type = 'button';
    read.textContent = '🔊';
    const cue = pronunciationCue(entry);
    top.append(ruby);
    if (cue.text) {
      read.setAttribute('aria-label', cue.label);
      read.title = cue.label;
      read.addEventListener('click', () => readSentence(cue.text));
      top.append(read);
    }
    if (first && second) {
      const components = document.createElement('p');
      components.className = 'context';
      components.textContent = first + ' ＋ ' + second + (layout ? ' · ' + layout + '结构' : '');
      card.append(top,components);
    } else {
      card.append(top);
    }
    const example = document.createElement('p');
    example.textContent = sentence || (cue.homophone ? '同音字：' + cue.homophone : '');
    if (example.textContent) card.append(example);
    return card;
    }));
    offset += 24;
    if (offset < matches.length) results.append(more);
  }
  more.addEventListener('click', appendPage);
  appendPage();
}

const partNames = {木:'木字',日:'日字',月:'月字',氵:'三点水',忄:'竖心旁',讠:'言字旁',目:'目字旁',亻:'单人旁',艹:'草字头',囗:'大口框',口:'口字',门:'门字框',纟:'绞丝旁',女:'女字旁'};
const initialNames = {ch:'车的开头',k:'开的开头',z:'走的开头',b:'八的开头',c:'草的开头',d:'大的开头',f:'飞的开头',g:'狗的开头',h:'海的开头',j:'鸡的开头',l:'林的开头',m:'妈妈的开头',n:'你的开头',p:'跑的开头',q:'清的开头',r:'人的开头',s:'三的开头',sh:'书的开头',t:'兔的开头',w:'我的开头',x:'小的开头',y:'羊的开头',zh:'中的开头',none:'没有声母'};
const finalNames = {ê:'诶的韵母',ie:'姐的韵母',iang:'羊的韵母',iong:'熊的韵母',iou:'牛的韵母',uei:'回的韵母',uen:'春的韵母',uo:'果的韵母',uai:'快的韵母',uan:'弯的韵母',uang:'光的韵母',ueng:'翁的韵母',üe:'月的韵母',üan:'圆的韵母',ün:'云的韵母',a:'啊',ao:'袄',an:'安',ang:'昂',ai:'爱',e:'鹅',en:'恩',eng:'灯的韵母',ei:'飞的韵母',ia:'家的韵母',ian:'天的韵母',iao:'苗的韵母',in:'林的韵母',ing:'清的韵母',i:'衣',o:'波的韵母',ong:'中的韵母',ou:'藕',u:'屋',ua:'花的韵母',ui:'回的韵母',ü:'鱼的韵母'};
const tones = [['1','ˉ','一声'],['2','ˊ','二声'],['3','ˇ','三声'],['4','ˋ','四声'],['5','·','轻声']];
const vowelSpellings = {yi:'i',ya:'ia',ye:'ie',yao:'iao',you:'iou',yan:'ian',yin:'in',yang:'iang',ying:'ing',yong:'iong',yu:'ü',yue:'üe',yuan:'üan',yun:'ün',wu:'u',wa:'ua',wo:'uo',wai:'uai',wei:'uei',wan:'uan',wen:'uen',wang:'uang',weng:'ueng'};
const shortFinals = {iu:'iou',ui:'uei',un:'uen'};

function splitReading(reading) {
  const {syllable, tone} = pinyinKey(reading);
  const initial = syllable.match(/^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcs])(?=.)/)?.[0] || '';
  let final = vowelSpellings[syllable] || syllable.slice(initial.length);
  if (syllable === 'ng') return {initial:'none',final:'ng',tone:tone || 5};
  if (/^[jqx]$/.test(initial)) final = final.replace(/^u/,'ü');
  return {initial:initial || 'none',final:shortFinals[final] || final,tone:tone || 5};
}

let pinyinEntries = [];
function indexReadings() {
  pinyinEntries = [...new Set([...characterBank.map(entry => entry[1]), ...Object.keys(officialReadings)])]
    .map(reading => ({reading,...splitReading(reading)}));
}
indexReadings();
indexPronunciationCues();
const slots = [byId('maker-slot-one'),byId('maker-slot-two'),byId('maker-tone-slot')];
const banks = [byId('maker-bank-one'),byId('maker-bank-two'),byId('maker-tone-bank')];
const chosen = [null,null,null];
let activeMethod = 'parts';
let drag;
let suppressClick = false;

function rubyText(word, pinyin) {
  const ruby = document.createElement('ruby');
  const rt = document.createElement('rt');
  ruby.textContent = word;
  rt.textContent = pinyin;
  ruby.append(rt);
  return ruby;
}

function updateEquation(playAnswer = false) {
  const labels = activeMethod === 'parts' ? ['第一个部件','第二个部件','声调'] : ['声母','韵母','声调'];
  slots.forEach((slot,index) => {
    const tile = chosen[index];
    slot.replaceChildren();
    slot.dataset.filled = String(Boolean(tile));
    slot.disabled = !tile;
    slot.setAttribute('aria-label', labels[index] + (tile ? '：' + tile.label + '，点一下移除' : '空格'));
    if (tile) slot.textContent = tile.label;
    else {
      const caption = document.createElement('small');
      caption.textContent = ['🟩','🟦','🎵'][index];
      caption.setAttribute('aria-hidden', 'true');
      slot.append(caption);
    }
  });
  const output = byId('maker-output');
  output.textContent = '✨';
  if (!chosen[0] || !chosen[1] || (activeMethod === 'pinyin' && !chosen[2])) {
    status.textContent = '';
    results.replaceChildren();
    return [];
  }
  const matches = activeMethod === 'parts'
    ? findByParts(chosen[0].id, chosen[1].id)
    : pinyinEntries.filter(q => q.initial === chosen[0].id && q.final === chosen[1].id && q.tone === Number(chosen[2].id)).flatMap(q => findByPinyin(q.reading + (q.tone === 5 ? '5' : '')));
  renderCharacters(matches, '当前字库没有这个组合，换一块试试。');
  if (matches.length) {
    const [word,pinyin] = matches[0];
    output.replaceChildren(rubyText(word,pinyin));
    if (matches.length > 1) output.append('…');
    const cue = pronunciationCue(matches[0]);
    if (playAnswer && cue.text) readSentence(cue.text);
  }
  return matches;
}

function place(tile, fromTap) {
  searched = false;
  chosen[tile.slot] = tile;
  const matches = updateEquation(true);
  if (fromTap && !matches.length) readSentence(tile.audio);
}

function hoveredSlot(event, tile) {
  const target = document.elementFromPoint(event.clientX,event.clientY)?.closest('.maker-slot[data-slot]');
  return Number(target?.dataset.slot) === tile.slot ? target : null;
}

function endDrag() {
  if (!drag) return;
  drag.ghost?.remove();
  slots.forEach(slot => { delete slot.dataset.drop; });
  drag = undefined;
  stopSpeech();
  if (refreshPending) refreshDictionary();
}

function makeTile(tile) {
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'maker-tile';
  control.dataset.slot = tile.slot;
  control.textContent = tile.label;
  control.setAttribute('aria-label', tile.name || tile.label);
  control.addEventListener('click', event => {
    if (suppressClick && event.detail > 0) return;
    place(tile,true);
  });
  control.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    suppressClick = false;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    control.setPointerCapture(event.pointerId);
  });
  control.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.ghost && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) > 6) {
      const ghost = document.createElement('span');
      ghost.className = 'maker-tile maker-ghost';
      ghost.dataset.slot = tile.slot;
      ghost.setAttribute('aria-hidden','true');
      ghost.textContent = tile.label;
      document.body.append(ghost);
      drag.ghost = ghost;
      readSentence(tile.audio,true);
    }
    if (!drag.ghost) return;
    drag.ghost.style.left = event.clientX + 'px';
    drag.ghost.style.top = event.clientY + 'px';
    slots.forEach(slot => { delete slot.dataset.drop; });
    const target = hoveredSlot(event,tile);
    if (target) target.dataset.drop = 'true';
  });
  control.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const moved = Boolean(drag.ghost);
    const target = moved && hoveredSlot(event,tile);
    endDrag();
    if (moved) suppressClick = true;
    if (target) place(tile,false);
  });
  control.addEventListener('pointercancel', endDrag);
  control.addEventListener('lostpointercapture', endDrag);
  return control;
}

function changeMethod(method) {
  endDrag();
  stopSpeech();
  activeMethod = method;
  searched = false;
  chosen.fill(null);
  pinyinInput.value = '';
  const useParts = method === 'parts';
  byId('maker-tones').hidden = useParts;
  byId('maker-search').hidden = useParts;
  byId('use-parts').setAttribute('aria-pressed', String(useParts));
  byId('use-pinyin').setAttribute('aria-pressed', String(!useParts));
  renderBanks();
  updateEquation();
  status.textContent = useParts ? '🌳 木 ＋ 木' : '👆 🔤 ＋ 🔤 ＋ 🎵';
}

function renderBanks() {
  const useParts = activeMethod === 'parts';
  const pairKeys = Object.keys(officialPairs).map(key => [...key]);
  const labels = useParts ? ['第一个部件','第二个部件'] : ['声母','韵母'];
  const values = useParts
    ? [[...characterBank.map(q => q[2]).filter(Boolean), ...pairKeys.map(q => q[0])],
      [...characterBank.map(q => q[3]).filter(Boolean), ...pairKeys.map(q => q[1])]]
    : [pinyinEntries.map(q => q.initial), pinyinEntries.map(q => q.final)];
  for (const [slot, keys] of values.entries()) {
    const heading = byId('maker-bank-' + (slot === 0 ? 'one' : 'two') + '-title');
    heading.textContent = ['🟩', '🟦'][slot];
    heading.setAttribute('aria-label', labels[slot]);
    heading.title = labels[slot];
    const distinct = [...new Set(keys)];
    banks[slot].replaceChildren();
    let offset = 0;
    const more = document.createElement('button');
    more.className = 'pill';
    more.type = 'button';
    more.textContent = '➕';
    more.setAttribute('aria-label', '显示更多' + labels[slot]);
    function appendTiles() {
      more.remove();
      banks[slot].append(...distinct.slice(offset, offset + 40).map(id => makeTile({
      id,slot,label:id === 'none' ? '∅' : id,name:id === 'none' ? '没有声母' : id,
      audio:useParts ? partNames[id] || id : slot === 0 ? initialNames[id] || '声母' : finalNames[id] || '韵母'
      })));
      offset += 40;
      if (offset < distinct.length) banks[slot].append(more);
    }
    more.addEventListener('click', appendTiles);
    appendTiles();
  }
  banks[2].replaceChildren(...tones.map(([id,label,name]) => makeTile({id,label,name,audio:name,slot:2})));
}

for (const [index,slot] of slots.entries()) {
  slot.addEventListener('click', () => {
    stopSpeech();
    searched = false;
    chosen[index] = null;
    updateEquation();
  });
}
window.addEventListener('blur', endDrag);
byId('use-parts').addEventListener('click', () => changeMethod('parts'));
byId('use-pinyin').addEventListener('click', () => changeMethod('pinyin'));
byId('pinyin-form').addEventListener('submit', event => {
  event.preventDefault();
  searched = true;
  stopSpeech();
  renderCharacters(findByPinyin(pinyinInput.value), '当前字库没找到这个拼音，换一个试试。');
});
async function loadDictionary(file, apply) {
  try {
    const response = await fetch('./' + file + '?v=1');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    apply(await response.json());
    indexReadings();
    if (drag) refreshPending = true;
    else refreshDictionary();
  } catch (error) {
    console.warn('汉字资料加载失败', file, error);
    byId('maker-dictionary-warning').hidden = false;
  }
}

let refreshPending = false;
let searched = false;
function refreshDictionary() {
  refreshPending = false;
  renderBanks();
  if (searched) renderCharacters(findByPinyin(pinyinInput.value), '🔎 没找到这个拼音');
  else if (chosen.some(Boolean)) updateEquation();
}

loadDictionary('hanzi-readings.json', data => { officialReadings = data; indexPronunciationCues(); });
loadDictionary('hanzi-component-pairs.json', data => { officialPairs = data; });

changeMethod('parts');
