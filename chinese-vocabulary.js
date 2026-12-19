'use strict';

const byId = id => document.getElementById(id);
const topicControl = byId('vocab-topic');
const search = byId('vocab-search');
const wordList = byId('vocab-words');
const feedback = byId('vocab-feedback');
const params = new URLSearchParams(window.location.search);
let selectedWord = '';

byId('vocab-total').textContent = vocabularyCount + ' / 1200 个词';
topicControl.add(new Option('全部场景', 'all'));
for (const topic of vocabularyTopics) {
  topicControl.add(new Option(topic.icon + ' ' + topic.title + ' · ' + topic.words.length, topic.id));
}
const requestedTopic = params.get('topic');
topicControl.value = vocabularyTopics.some(topic => topic.id === requestedTopic) ? requestedTopic : vocabularyTopics[0].id;
const from = params.get('from');
if (from === 'word-placement' || from === 'dialogue') {
  const practiceLink = byId('return-to-practice');
  const index = params.get('question');
  practiceLink.href = './chinese-growth-5.0.2.html?practice=' + from + '&question=' + encodeURIComponent(index || '0');
  practiceLink.textContent = '← 返回刚才的练习';
}

function speakVocabulary(text, message = feedback) {
  if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
    message.textContent = '这个浏览器暂时无法朗读。';
    return;
  }
  message.textContent = '';
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  utterance.rate = .78;
  const lessonVoices = speechSynthesis.getVoices();
  const voice = window.gardenVoice?.(lessonVoices, 'zh-CN', true) || lessonVoices.find(v => /^(zh[-_]cn|cmn)/i.test(v.lang));
  if (voice) utterance.voice = voice;
  utterance.onerror = event => {
    if (!['interrupted', 'canceled'].includes(event.error)) message.textContent = '请检查设备的普通话语音设置。';
  };
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function selectWord(word) {
  selectedWord = word;
  byId('vocab-current').textContent = word;
  byId('vocab-selected').hidden = false;
  const play = byId('vocab-play');
  if (play) {
    const query = '?practice=vocabulary&word=' + encodeURIComponent(word);
    byId('vocab-play-listen').href = './chinese-growth.html' + query;
    byId('vocab-play-sentence').href = './chinese-growth-5.0.2.html' + query;
    play.hidden = false;
  }
  for (const control of wordList.children) control.setAttribute('aria-pressed', String(control.textContent === word));
  speakVocabulary(word);
}

function renderWords() {
  const query = search.value.trim();
  const groups = topicControl.value === 'all' ? vocabularyTopics : vocabularyTopics.filter(topic => topic.id === topicControl.value);
  const words = groups.flatMap(topic => typeof orderedVocabularyWords === 'function' ? orderedVocabularyWords(topic) : topic.words).filter(word => word.includes(query));
  wordList.replaceChildren(...words.map(word => {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'choice';
    control.textContent = word;
    control.setAttribute('aria-pressed', String(word === selectedWord));
    control.addEventListener('click', () => selectWord(word));
    return control;
  }));
  if (!words.includes(selectedWord)) {
    selectedWord = '';
    byId('vocab-selected').hidden = true;
    const play = byId('vocab-play');
    if (play) play.hidden = true;
  }
  byId('vocab-matches').textContent = words.length ? words.length + ' 个词' : '没有找到这个词。';
}

topicControl.addEventListener('change', () => {
  search.value = '';
  feedback.textContent = '';
  renderWords();
});
search.addEventListener('input', renderWords);
byId('vocab-repeat').addEventListener('click', () => speakVocabulary(selectedWord));
const alphabetExamples = [
  ['ā','阿'], ['bā','八'], ['cǎo','草'], ['dà','大'], ['é','鹅'], ['fēi','飞'],
  ['gǒu','狗'], ['huā','花'], ['yī','衣'], ['jī','鸡'], ['kāi','开'], ['lù','路'],
  ['mā','妈'], ['niǎo','鸟'], ['bō','波'], ['pǎo','跑'], ['qiú','球'], ['rén','人'],
  ['sān','三'], ['tù','兔'], ['wū','屋'], null, ['wǒ','我'], ['xiǎo','小'], ['yú','鱼'], ['zǒu','走']
];
const alphabet = byId('alphabet-cards');
if (alphabet) {
  const alphabetFeedback = byId('alphabet-feedback');
  alphabetExamples.forEach((example, index) => {
    const letter = String.fromCharCode(65 + index);
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'choice alphabet-card';
    const pair = document.createElement('strong');
    pair.textContent = letter + ' ' + letter.toLowerCase();
    const caption = document.createElement('small');
    caption.textContent = example ? example.join(' · ') : '听小知识';
    control.append(pair, caption);
    control.addEventListener('click', () => {
      const speech = example ? example[1] : '平常给汉字注拼音，很少用到这个字母。它可以用来拼写外来语、少数民族语言和方言。';
      speakVocabulary(speech, alphabetFeedback);
    });
    alphabet.append(control);
  });
}
const initialExamples = [
  ['b','bā','八'],['p','pǎo','跑'],['m','mā','妈'],['f','fēi','飞'],
  ['d','dà','大'],['t','tù','兔'],['n','niú','牛'],['l','lù','路'],
  ['g','gǒu','狗'],['k','kāi','开'],['h','huā','花'],['j','jī','鸡'],
  ['q','qiú','球'],['x','xiǎo','小'],['zh','zhū','猪'],['ch','chē','车'],
  ['sh','shū','书'],['r','rén','人'],['z','zǒu','走'],['c','cǎo','草'],['s','sān','三']
];
const finalExamples = [
  ['a','bā','八'],['o','bō','波'],['e','é','鹅'],['i','yī','衣'],['u','wū','屋'],['ü','yú','鱼'],
  ['ai','bái','白'],['ei','fēi','飞'],['ao','bāo','包'],['ou','kǒu','口'],
  ['ia','jiā','家'],['ie','dié','蝶'],['iao','xiǎo','小'],['iou','niú','牛'],
  ['ua','huā','花'],['uo','duō','多'],['uai','kuài','快'],['uei','guī','归'],['üe','yuè','月'],
  ['an','shān','山'],['en','mén','门'],['in','lín','林'],['ian','tiān','天'],
  ['uan','chuán','船'],['uen','lún','轮'],['üan','yuán','圆'],['ün','yún','云'],
  ['ang','táng','糖'],['eng','dēng','灯'],['ing','xīng','星'],['ong','dōng','东'],
  ['iang','liáng','凉'],['uang','guāng','光'],['ueng','wēng','翁'],['iong','xióng','熊']
];
function renderSoundCards(id, entries) {
  const group = byId(id);
  if (!group) return;
  for (const [sound, pinyin, word] of entries) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'choice alphabet-card';
    const title = document.createElement('strong');
    title.textContent = sound;
    const example = document.createElement('small');
    example.textContent = pinyin + ' · ' + word;
    control.append(title, example);
    control.addEventListener('click', () => speakVocabulary(word, byId('sounds-feedback')));
    group.append(control);
  }
}
renderSoundCards('starter-initials', initialExamples.slice(0,4));
renderSoundCards('all-initials', initialExamples);
renderSoundCards('starter-finals', finalExamples.slice(0,6));
renderSoundCards('all-finals', finalExamples);
for (const control of document.querySelectorAll('[data-read]')) {
  control.addEventListener('click', () => speakVocabulary(control.dataset.read,
    control.closest('#pinyin-sounds') ? byId('sounds-feedback') : control.closest('#pinyin-alphabet') ? byId('alphabet-feedback') : feedback));
}
renderWords();
