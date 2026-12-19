(() => {
  const synth = window.speechSynthesis;
  const key = 'garden.voices.v1';
  const read = () => {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
  };
  let preferences = read();
  const tag = v => v.lang.toLowerCase().replaceAll('_', '-');
  const isEnglish = v => /^en(-|$)/.test(tag(v));
  const isChinese = v => /^(zh|cmn|yue)(-|$)/.test(tag(v));
  const mainland = v => /^(zh(-hans)?-cn|cmn)(-|$)/.test(tag(v));
  const identity = v => JSON.stringify([v.voiceURI, v.name, tag(v)]);
  const label = v => v.name || v.voiceURI || v.lang;
  function pick(voices, language, lesson = false) {
    const en = language.toLowerCase().startsWith('en');
    const pool = voices.filter(en ? isEnglish : lesson ? mainland : isChinese);
    const chosen = pool.find(v => identity(v) === preferences[en ? 'en' : 'zh']);
    if (chosen) return chosen;
    const candidates = pool.filter(en ? v => /^en-au(-|$)/.test(tag(v)) : mainland);
    const name = en ? /^karen$/i : /^(婷婷|ting\s*ting)$/i;
    const uri = en ? /[.:-]karen$/i : /[.:-]tingting$/i;
    return candidates.find(v => name.test((v.name || '').trim()))
      || candidates.find(v => name.test((v.name || '').split(/[（(]/)[0].trim()) || uri.test(v.voiceURI))
      || candidates[0] || (en && pool.find(v => tag(v).startsWith('en-gb'))) || pool[0];
  }
  window.gardenVoice = pick;
  function init() {
    const host = document.querySelector('[data-garden-voices]');
    if (!host) return;
    // Keep the setting in the lower right of the page, clear of drag targets.
    (host.closest('footer') || host.closest('main') || document.body).append(host);
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `<style>
      :host{display:block;width:fit-content;max-width:100%;margin:6px 0 4px auto;font:14px/1.55 system-ui,sans-serif;color:#274c3b;text-align:left}
      details{position:relative}
      summary{display:flex;align-items:center;justify-content:flex-end;gap:9px;min-height:36px;padding:0 8px;cursor:pointer;list-style:none;font-size:12px;color:#52675e;background:#f6faf3;border-radius:10px}
      summary::-webkit-details-marker{display:none}
      #now{overflow-wrap:anywhere}strong{white-space:nowrap;font-weight:600;color:#216647;text-decoration:underline;text-underline-offset:3px}
      .panel{position:absolute;z-index:80;bottom:calc(100% + 5px);right:0;box-sizing:border-box;width:min(340px,calc(100vw - 58px));max-height:70vh;max-height:70dvh;overflow:auto;background:#f6faf3;border:1px solid #cbdcca;border-radius:16px;padding:4px 14px 12px;box-shadow:0 6px 24px #14352620}
      @media(pointer:coarse){summary{min-height:44px}}
      label{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;margin:10px 0}
      label span{grid-column:1/-1}select,button{font:inherit;color:inherit;border:1px solid #bacfbe;border-radius:10px;background:white;padding:8px;min-width:0;min-height:42px}
      select{width:100%;font-size:16px}button{cursor:pointer}button:hover{background:#e4f4de}p{margin:8px 0 14px;font-size:13px;overflow-wrap:anywhere}
    </style><details><summary><span id="now"></span><strong>更换</strong></summary><div class="panel">
    <label><span>英文朗读</span><select id="en" aria-label="英文朗读音色"></select><button data-test="en">试听</button></label>
    <label><span>中文翻译（可选粤语）</span><select id="zh" aria-label="中文翻译音色"></select><button data-test="zh">试听</button></label>
    <button id="reset">恢复默认</button>
    
    <p role="status" id="notice"></p></div></details>`;
    const byId = id => root.getElementById(id);
    const box = root.querySelector('details');
    document.addEventListener('pointerdown', e => { if (!e.composedPath().includes(host)) box.open=false; });
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape') { box.open=false; root.querySelector('summary').focus(); }
    });
    let voices = [], preview;
    function render() {
      voices = synth?.getVoices() || [];
      const current = [];
      let defaults = true;
      for (const lang of ['en','zh']) {
        const en = lang === 'en', select = byId(lang);
        const pool = voices.filter(en ? isEnglish : isChinese);
        select.replaceChildren(new Option(en ? '默认 · Karen' : '默认 · 婷婷',''));
        for (const v of pool) {
          const cantonese = /^(yue|zh(-hant)?-hk)/.test(tag(v));
          select.add(new Option((cantonese ? '粤语 / 香港 · ' : '') + label(v) + ' · ' + v.lang,identity(v)));
        }
        if (preferences[lang] && !pool.some(v => identity(v) === preferences[lang]))
          select.add(new Option('之前选择的声音暂不可用', preferences[lang]));
        select.value = preferences[lang] || '';
        const v = pick(voices,lang);
        const standard = v && (en ? /^en-au(-|$)/.test(tag(v)) : mainland(v))
          && ((en ? /^karen$/i : /^(婷婷|ting\s*ting)$/i).test((v.name || '').split(/[（(]/)[0].trim())
            || (en ? /[.:-]karen$/i : /[.:-]tingting$/i).test(v.voiceURI));
        defaults = defaults && standard;
        current.push(v ? label(v) : '浏览器自动选择');
        select.disabled = !pool.length;
      }
      byId('now').textContent = '当前：' + (!synth ? '不支持朗读' : !voices.length ? '浏览器自动选择'
        : defaults ? '默认：Karen/婷婷' : current.join('/'));
    }
    function save() {
      try { localStorage.setItem(key,JSON.stringify(preferences)); byId('notice').textContent='已保存在本浏览器。'; }
      catch { byId('notice').textContent='无法保存，仅在本页有效。'; }
      render();
    }
    for (const lang of ['en','zh']) byId(lang).onchange = e => { preferences[lang]=e.target.value; save(); };
    byId('reset').onclick = () => {preferences={};save();};
    root.querySelectorAll('[data-test]').forEach(button => {
      button.disabled = !synth || !window.SpeechSynthesisUtterance;
      button.onclick = () => {
        const en = button.dataset.test === 'en';
        const v = pick(synth.getVoices(),button.dataset.test);
        synth.cancel();
        const u = preview = new SpeechSynthesisUtterance(en ? 'Apple. I like apples.' : '苹果。我喜欢吃苹果。');
        if(v) u.voice=v;
        u.lang=v?.lang || (en ? 'en-AU' : 'zh-CN');
        u.rate=en ? .82 : .88;
        u.volume=.72;
        byId('notice').textContent='试听 · '+(v ? label(v) : '浏览器自动选择');
        u.onerror=()=>{ if(preview===u) byId('notice').textContent='试听未完成，请检查语音包或网络。'; };
        synth.speak(u);
      };
    });
    render();
    synth?.addEventListener('voiceschanged',render);
    window.addEventListener('pageshow',render);
    window.addEventListener('storage',render);
  }
  function sync(){ preferences=read(); }
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',sync);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
