'use strict';

const i18n = {
  'zh-TW': {
    nameUrl:'回報者不能包含網址',
    updated:'表格最後更新', search:'搜尋類別、縮寫或地址', onlyFridge:'只看冰箱常駐', onlyMax:'只看滿級', hideRare:'隱藏不常煮',
    fridge:'冰箱常駐', low:'非滿級', rare:'不常煮', copy:'點地址複製', report:'回報', copied:'已複製', copyFail:'複製失敗，請手動複製',
    count:'筆地址', empty:'找不到符合條件的地址', reset:'清除搜尋與篩選', failed:'資料載入失敗，請重新整理頁面。',
    source:'完整表格：', team:'維護人員', remove:'地址主人想移除這個地址？請聯絡：', credits:'資料來源(Credits)：', madeBy:'製作：', sheetName:'托蘭異世錄 料理地址表 Food Buff（Google 試算表）',
    legal1:'本站為玩家自製的非營利工具，未使用任何遊戲相關資源，《托蘭異世錄》相關版權皆屬於 Asobimo 所有。',
    legal2:'料理地址為玩家公開分享的資訊，可能已過時或不正確，如有問題請透過網站上的回報功能回報。',
    new:'回報新地址', heading:'料理地址回報', close:'關閉', type:'回報類型', add:'新增地址', invalid:'地址失效', level:'等級變動',
    category:'類別', address:'地址', lv:'等級', current:'目前等級', note:'備註', required:'必填', optional:'選填',
    reason:'已被封、找不到住址、屋主已搬家…', hint:'最多 200 字，不可含網址', reporter:'回報者（選填）', anon:'匿名', send:'送出',
    digits:'請輸入 7～9 位數字', duplicate:'這個地址已在該類別', missing:'這個地址不在表上', full:'已達滿級，無法再提升', badLevel:'請選擇有效的等級',
    needNote:'請填寫失效原因', longName:'回報者最多 32 字', verify:'請完成人機驗證', network:'送出失敗，請稍後再試', success:'回報成功', test:'回報功能尚未開放（測試中）'
  },
  en: {
    nameUrl:'Reporter name cannot contain URLs',
    updated:'Last updated', search:'Search by buff, abbreviation or address', onlyFridge:'Fridge only', onlyMax:'Max level only', hideRare:'Hide rarely cooked',
    fridge:'Always in fridge', low:'Below max', rare:'Rarely cooked', copy:'Tap address to copy', report:'Report', copied:'Copied', copyFail:'Copy failed. Please copy manually.',
    count:'addresses', empty:'No matching addresses', reset:'Clear search and filters', failed:'Could not load data. Please refresh.',
    source:'Full table:', team:'Maintainers', remove:'Own an address and want it removed? Contact', credits:'Credits:', madeBy:'Made by', sheetName:'Toram Food Buff Addresses (Google Sheets)',
    legal1:'This is a non-profit tool made by players. It uses no game assets, and all Toram Online copyrights belong to Asobimo.',
    legal2:'Food addresses are shared publicly by players and may be outdated or incorrect. If you find a problem, please use the report button on this site.',
    new:'Report new address', heading:'Report an address', close:'Close', type:'Report type', add:'New address', invalid:'Invalid address', level:'Level change',
    category:'Buff', address:'Address', lv:'Level', current:'Current level', note:'Notes', required:'Required', optional:'Optional',
    reason:'Blocked, address not found, owner moved…', hint:'Up to 200 characters, no URLs', reporter:'Reporter (optional)', anon:'Anonymous', send:'Submit',
    digits:'Enter 7–9 digits', duplicate:'Address already listed for this buff', missing:'Address not listed for this buff', full:'Already at max level', badLevel:'Select a valid level',
    needNote:'Please explain why the address is invalid', longName:'Reporter name must be 32 characters or fewer', verify:'Complete the verification', network:'Submission failed. Please try again.', success:'Report submitted', test:'Reports are not open yet (testing)'
  },
  ja: {
    nameUrl:'報告者名にURLは使用できません',
    updated:'最終更新日', search:'カテゴリ・略称・住所で検索', onlyFridge:'冷蔵庫常備のみ', onlyMax:'最大レベルのみ', hideRare:'低頻度を非表示',
    fridge:'冷蔵庫常備', low:'最大レベル未満', rare:'低頻度', copy:'住所を押してコピー', report:'報告', copied:'コピーしました', copyFail:'コピーできませんでした。手動でコピーしてください。',
    count:'件の住所', empty:'該当する住所がありません', reset:'検索と絞り込みを解除', failed:'読み込みに失敗しました。再読み込みしてください。',
    source:'元の表：', team:'管理者', remove:'ご自身の住所の削除をご希望の方は、こちらまでご連絡ください。', credits:'データ元（Credits）：', madeBy:'制作：', sheetName:'トーラム 料理住所表 Food Buff（Google スプレッドシート）',
    legal1:'本サイトはプレイヤーが制作した非営利ツールで、ゲーム関連の素材は使用していません。『トーラムオンライン』に関する著作権はすべてアソビモに帰属します。',
    legal2:'料理住所はプレイヤーが公開・共有した情報のため、古い・誤っている場合があります。お気づきの点はサイトの報告機能からお知らせください。',
    new:'新規住所を報告', heading:'料理住所の報告', close:'閉じる', type:'報告の種類', add:'住所の追加', invalid:'無効な住所', level:'レベル変更',
    category:'カテゴリ', address:'住所', lv:'レベル', current:'現在のレベル', note:'備考', required:'必須', optional:'任意',
    reason:'ブロックされた、住所が見つからない、引っ越したなど', hint:'200文字以内、URL不可', reporter:'報告者（任意）', anon:'匿名', send:'送信',
    digits:'7～9桁の数字を入力してください', duplicate:'このカテゴリに登録済みの住所です', missing:'このカテゴリにない住所です', full:'すでに最大レベルです', badLevel:'有効なレベルを選択してください',
    needNote:'無効な理由を記入してください', longName:'報告者名は32文字以内です', verify:'認証を完了してください', network:'送信できませんでした。後でもう一度お試しください。', success:'報告を送信しました', test:'報告機能はテスト中です'
  }
};

const $ = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const {WORKER_URL, TURNSTILE_SITE_KEY} = window.FOOD_CONFIG;
let categories, toastTimer, widget, token = '', busy = false;
let lang = ({zh:'zh-TW',ja:'ja'})[navigator.language.split('-')[0]] || 'en';
try {
  const saved = localStorage.getItem('food-lang');
  if (Object.keys(i18n).includes(saved)) lang = saved;
} catch {}
const t = key => i18n[lang][key];
const nameOf = c => lang === 'zh-TW' ? c.zh : c.en;

function translate() {
  document.documentElement.lang = $('lang').value = lang;
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $('query').setAttribute('aria-label', $('query').placeholder = t('search'));
  $('reporter').placeholder = t('anon');
  $('close').setAttribute('aria-label', t('close'));
  if (categories) render();
  else if ($('cards').getAttribute('aria-busy') === 'false') $('status').textContent = t('failed');
}
$('lang').onchange = e => {
  lang = e.target.value;
  try { localStorage.setItem('food-lang', lang); } catch {}
  translate();
};

function el(tag, cls, text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#' + id);
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
}
function toast(text) {
  clearTimeout(toastTimer);
  $('toast').textContent = text;
  toastTimer = setTimeout(() => $('toast').textContent = '', 2400);
}
async function copyAddress(addr) {
  try {
    await navigator.clipboard.writeText(addr);
    toast(t('copied'));
  } catch {
    const input = el('textarea','');
    input.value = addr;
    document.body.append(input);
    input.select();
    try {
      toast(t(document.execCommand('copy') ? 'copied' : 'copyFail'));
    } catch { toast(t('copyFail')); }
    input.remove();
  }
}
function chip(c, a) {
  const box = el('div', 'chip' + (a.rare ? ' rare' : ''));
  const number = el('button', 'number' + (a.lv < 10 ? ' blue' : a.fridge ? ' red' : ''), a.addr);
  const description = [a.addr, 'Lv' + a.lv];
  if (a.fridge) {
    const snow = icon('snow');
    snow.classList.add('red');
    number.prepend(snow);
    description.push(t('fridge'));
  }
  if (a.lv < 10) number.append(el('small','', 'Lv' + a.lv));
  if (a.rare) {
    number.append(icon('clock'));
    description.push(t('rare'));
  }
  number.setAttribute('aria-label', number.title = description.join(' · ') + ' · ' + t('copy'));
  number.onclick = () => copyAddress(a.addr);
  const flag = el('button','flag');
  flag.append(icon('flag'));
  flag.setAttribute('aria-label', flag.title = t('report') + ' ' + a.addr);
  flag.onclick = () => openReport(c, a.addr);
  box.append(number, flag);
  return box;
}
function render() {
  if (!categories) return;
  const query = $('query').value.trim().toLowerCase();
  const cards = document.createDocumentFragment();
  let total = 0;
  for (const c of categories) {
    const match = [c.zh,c.en,c.abbr].some(s => s.toLowerCase().includes(query));
    const results = c.addresses.filter(a => (match || a.addr.includes(query)) &&
      (!$('fridge').checked || a.fridge) && (!$('max').checked || a.lv === 10) &&
      (!$('regular').checked || !a.rare));
    if (!results.length) continue;
    total += results.length;
    const card = el('article','');
    card.style.setProperty('--group', c.color);
    const row = el('div','row');
    const title = el('h2','',nameOf(c));
    const secondary = lang === 'zh-TW' && c.zh !== c.en ? c.en : '';
    const abbr = c.abbr !== c.en ? '(' + c.abbr + ')' : '';
    title.append(el('span','', ' ' + [secondary,abbr].filter(Boolean).join(' ')));
    const add = el('button','new',t('new'));
    add.onclick = () => openReport(c);
    row.append(title,add);
    const grid = el('div','grid');
    grid.append(...results.map(a => chip(c,a)));
    card.append(row,grid);
    cards.append(card);
  }
  $('cards').replaceChildren(cards);
  $('count').textContent = total + ' ' + t('count');
  $('status').textContent = total ? '' : t('empty');
  $('reset').hidden = total > 0;
}
$('tools').oninput = render;
$('tools').onsubmit = e => e.preventDefault();
$('reset').onclick = () => { $('tools').reset(); render(); $('query').focus(); };

function selection() {
  const type = $('type').value;
  const c = categories.find(c => c.zh === $('category').value);
  const addr = $('addr').value;
  const old = c.addresses.find(a => a.addr === addr);
  let levels = [];
  if (type === 'add') levels = c.element ? [10,9,8] : [10];
  if (type === 'level' && old && c.element) {
    for (let i = old.lv + 1; i <= 10; i++) levels.push(i);
  }
  return {type,c,addr,old,levels};
}
function updateFields() {
  const {type,old,levels} = selection();
  const invalid = type === 'invalid';
  $('levelRow').hidden = invalid;
  $('lv').replaceChildren(...levels.map(n => new Option('Lv' + n, n)));
  $('lv').disabled = levels.length < 2;
  $('current').textContent = type === 'level' && old ?
    t('current') + ' Lv' + old.lv + (old.lv === 10 ? ' · ' + t('full') : '') : '';
  $('note').required = invalid;
  $('required').textContent = t(invalid ? 'required' : 'optional');
  $('note').placeholder = t(invalid ? 'reason' : 'hint');
  $('message').textContent = '';
}
function updateCategories() {
  const previous = $('category').value;
  const options = categories.filter(c => $('type').value !== 'level' || c.element);
  $('category').replaceChildren(...options.map(c => new Option(nameOf(c), c.zh)));
  if (options.some(c => c.zh === previous)) $('category').value = previous;
  updateFields();
}
$('type').onchange = updateCategories;
$('category').onchange = updateFields;
$('addr').oninput = () => {
  if ($('type').value === 'level') updateFields();
};
$('report').oninput = () => $('message').textContent = '';
$('close').onclick = () => dialog.close();
dialog.oncancel = e => { if (busy) e.preventDefault(); };
dialog.onclose = () => {
  if (widget != null) window.turnstile.remove(widget);
  widget = undefined;
  token = '';
};

let challengeScript;
async function showChallenge() {
  if (!TURNSTILE_SITE_KEY) return;
  if (!challengeScript) {
    challengeScript = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = () => resolve();  // 動態載入的 api.js 不能用 turnstile.ready()，onload 時就能 render
      script.onerror = reject;
      document.head.append(script);
    });
  }
  try {
    await challengeScript;
    if (!dialog.open || widget != null) return;
    widget = window.turnstile.render('#challenge', {
      sitekey:TURNSTILE_SITE_KEY, size:'flexible', language:lang === 'zh-TW' ? 'zh-tw' : lang,
      callback:value => { token = value; $('message').textContent = ''; },
      'expired-callback':() => { token = ''; },
      'error-callback':() => { token = ''; $('message').textContent = t('verify'); }
    });
  } catch {
    challengeScript = undefined;
    $('message').textContent = t('network');
  }
}
function openReport(c, addr = '') {
  $('report').reset();
  $('type').value = addr ? 'invalid' : 'add';
  updateCategories();
  $('category').value = c.zh;
  $('addr').value = addr;
  updateFields();
  dialog.showModal();
  showChallenge();
}

function validate({type,c,addr,old,levels}, lv, note, reporter) {
  if (!/^[0-9]{7,9}$/.test(addr)) return 'digits';
  if (type === 'add' && old) return 'duplicate';
  if (type !== 'add' && !old) return 'missing';
  if (type === 'level' && (!c.element || old.lv >= 10)) return 'full';
  if (type !== 'invalid' && !levels.includes(lv)) return 'badLevel';
  if (type === 'invalid' && !note) return 'needNote';
  if (note.length > 200 || /http|www\.|\.com\b|(?:[\p{L}\d-]+\.)+(?:[a-z]{2,63}\b|台灣|中国|日本)|\b(?:\d{1,3}\.){3}\d{1,3}\b/iu.test(note.normalize('NFKC'))) return 'hint';
  if (reporter.length > 32) return 'longName';
  if (/(https?:|www\.|\.(com|net|org|io|cc|tw|cn|jp|gg|me|xyz)\b|discord\.gg)/i.test(reporter)) return 'nameUrl';
  if (TURNSTILE_SITE_KEY && !token) return 'verify';
}
$('report').onsubmit = async e => {
  e.preventDefault();
  if (busy) return;
  const info = selection();
  const {type,c,addr} = info;
  const lv = type === 'invalid' ? null : Number($('lv').value);
  const note = $('note').value.trim();
  const reporter = $('reporter').value.trim();
  const error = validate(info,lv,note,reporter);
  if (error) {
    $('message').textContent = t(error);
    return;
  }
  // Worker 一律以繁中類型與類別比對，與介面語言無關。
  const body = JSON.stringify({type:i18n['zh-TW'][type], category:c.zh, addr, lv, note, reporter,
    website:$('website').value, turnstileToken:token});
  if (!WORKER_URL) {
    console.log(body);
    $('message').textContent = t('test');
    return;
  }
  busy = $('submit').disabled = $('close').disabled = true;
  $('message').textContent = '';
  try {
    const response = await fetch(WORKER_URL.replace(/\/+$/, '') + '/report', {
      method:'POST', headers:{'Content-Type':'application/json'}, body,
      signal:AbortSignal.timeout(20000)
    });
    const result = await response.json();
    if (response.ok && result.ok === true) {
      dialog.close();
      toast(t('success'));
    } else $('message').textContent = result.error || t('network');
  } catch {
    $('message').textContent = t('network');
  } finally {
    busy = $('submit').disabled = $('close').disabled = false;
    if (dialog.open && widget != null) {
      token = '';
      window.turnstile.reset(widget);
    }
  }
};

translate();
fetch('data/food.json')
  .then(response => {
    if (!response.ok) throw new Error(response.status);
    return response.json();
  })
  .then(data => {
    const time = document.querySelector('time');
    time.dateTime = time.textContent = data.updated;
    $('source').href = data.sheet_url;
    $('team').textContent = data.maintainers;
    categories = data.categories;
    render();
  })
  .catch(error => {
    console.error(error);
    $('status').textContent = t('failed');
  })
  .finally(() => $('cards').setAttribute('aria-busy','false'));
