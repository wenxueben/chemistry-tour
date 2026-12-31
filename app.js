const main = document.querySelector('main');
const storageKey = 'hx-study-v1';
const progress = { done: [], stars: [], mistakes: [], last: 0 };
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) {
    const valid = id => Number.isInteger(id) && !!lessons[id];
    for (const key of ['done', 'stars', 'mistakes']) {
      if (Array.isArray(saved[key])) progress[key] = [...new Set(saved[key].filter(valid))];
    }
    if (valid(saved.last)) progress.last = saved.last;
  }
} catch {}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    document.querySelector('#notice').textContent = '浏览器不允许存储，进度仅在本次打开期间有效。';
  }
}

function updateList(key, id, include) {
  progress[key] = progress[key].filter(value => value !== id);
  if (include) progress[key].unshift(id);
}

function icon(name) {
  return `<i data-lucide="${name}" aria-hidden="true"></i>`;
}

function paintIcons() {
  icons.createIcons({ icons });
}

const units = chapters.map((title, index) => lessons.filter(item => item.chapter === index));
const finished = item => progress.done.includes(item.id);
const number = value => String(value).padStart(2, '0');

function home() {
  const count = progress.done.length;
  const resume = !finished(lessons[progress.last]) ? progress.last : lessons.find(item => !finished(item))?.id;
  return `<section class="hero">
    <div class="intro">
      <div class="edition">${icon('graduation-cap')}辽宁 · 高一上学期<span></span>人教版 必修第一册</div>
      <h1>高一化学<em>漫游记</em></h1>
      <p>从一粒盐到元素周期表，和小蓝一起探索化学世界！</p>
      <div class="actions">
        <a class="btn primary" href="#lesson/${resume ?? 0}">${icon('rocket')}${resume === undefined ? '重新温习' : count || progress.last ? '继续学习' : '开始学习'}${icon('arrow-right')}</a>
        <button class="btn" data-quiz="random">${icon('dices')}随机一题</button>
      </div>
    </div>
    <img class="buddy" src="images/buddy.png" alt="小蓝，一只穿着黄色运动鞋的蓝色烧瓶" width="620" height="406">
  </section>
  <section class="map">
    <div class="map-line">
      <h2>${icon('map')}章节地图</h2>
      <div class="total">学习进度 <div class="meter"><span style="width:${100 * count / lessons.length}%"></span></div><strong>${count} <b>/ ${lessons.length}</b></strong></div>
    </div>
    <div class="cards">${chapters.map((title, index) => {
      const done = units[index].filter(finished).length;
      return `<a href="#chapter/${index}" class="chapter color${index}">
        <div class="card-top"><span>第 ${number(index+1)} 章</span>${icon('arrow-up-right')}</div>
        <img src="images/chapter${index}.png" width="240" height="150" alt="">
        <h3>${title}</h3>
        <div class="detail">${units[index].length} 个知识点 <span>${done === units[index].length ? '已完成' : done ? '已学 ' + done + ' 个' : '未开始'}</span></div>
      </a>`;
    }).join('')}</div>
  </section>`;
}

function back(text = '学习首页', route = 'home') {
  return `<a class="back" href="#${route}">${icon('arrow-left')}${text}</a>`;
}

function starButton(item) {
  const starred = progress.stars.includes(item.id);
  const label = starred ? '取消收藏' : '收藏知识点';
  return `<button class="star" title="${label}" aria-label="${label}：${item.title}" aria-pressed="${starred}" data-star="${item.id}">${icon('star')}</button>`;
}

function lessonList(items) {
  return `<div class="list">${items.map(item => `<div class="row color${item.chapter}">
    <a href="#lesson/${item.id}"><b>${number(item.chapter + 1)}.${units[item.chapter].indexOf(item) + 1}</b>
      <span>${item.title}<small>${item.lead}</small></span>
      ${finished(item) ? '<span class="completed" title="已完成">' + icon('circle-check') + '</span>' : ''}
    </a>${starButton(item)}</div>`).join('')}</div>`;
}

function chapterPage(index) {
  const items = units[index];
  return `<section class="page color${index}">${back()}
    <div class="heading"><div><p>第 ${number(index + 1)} 章 · 已完成 ${items.filter(finished).length} / ${items.length}</p>
    <h1>${chapters[index]}</h1></div><img src="images/chapter${index}.png" alt=""></div>
    ${lessonList(items)}<div class="actions"><button class="btn primary" data-quiz="${index}">${icon('flag')}本章闯关</button></div></section>`;
}

function shuffled(items) {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    const pick = Math.floor(Math.random() * (end + 1));
    [result[end], result[pick]] = [result[pick], result[end]];
  }
  return result;
}

function questionBox(item, label) {
  return `<div class="test" data-item="${item.id}"><h2>${icon('target')}${label}</h2><p>${item.question}</p>
    ${shuffled([0,1,2]).map((choice, index) => `<button class="choice" data-choice="${choice}"><b>${'ABC'[index]}</b>${item.choices[choice]}</button>`).join('')}
    <div class="feedback" role="status"></div></div>`;
}

function observation([label, formula, meaning, molecules]) {
  const model = molecules ? `<div class="particles" aria-hidden="true">${molecules.map(type => `<span class="${type}"></span>`).join('')}</div>` : '';
  return `${model}<strong>${formula}</strong><p>${meaning}</p>`;
}

function explore(id) {
  const experiment = explorations[id];
  if (!experiment) return '';
  return `<section class="experiment"><h2>${icon('atom')}${experiment.prompt}</h2>
    <div class="switches">${experiment.cases.map(([label], index) => `<button data-case="${index}" aria-pressed="${index === 0}">${label}</button>`).join('')}</div>
    <div class="observation" aria-live="polite">${observation(experiment.cases[0])}</div></section>`;
}

function lessonPage(item) {
  progress.last = item.id;
  persist();
  return `<article class="page reading color${item.chapter}">${back(chapters[item.chapter], 'chapter/' + item.chapter)}
    <div class="title"><h1>${item.title}</h1>${starButton(item)}</div>
    <p class="lead">${item.lead}</p>
    ${explore(item.id)}
    <ol>${item.notes.map(note => `<li>${note}</li>`).join('')}</ol>
    <div class="example"><h2>${icon('lightbulb')}举个例子</h2>${item.example.split('｜').map(part => `<p>${part}</p>`).join('')}</div>
    <p class="tip"><b>易错提醒</b>${item.trap}</p>
    ${questionBox(item, finished(item) ? '随堂回顾 · 已完成' : '随堂一题')}
  </article>`;
}

function normalized(text) {
  return text.normalize('NFKC').toLowerCase().replace(/\s/g, '').replaceAll('−','-');
}

function results() {
  const keyword = normalized(main.querySelector('input').value);
  const matches = text => normalized(text).includes(keyword);
  const category = main.querySelector('.tabs [aria-pressed=true]')?.textContent;
  const output = main.querySelector('#results');
  if (category) {
    output.innerHTML = reference[category].filter(row => matches(row.slice(1).join(' '))).map(([id, title, text]) =>
      `<div class="row"><a href="#lesson/${id}"><span>${title}<small>${text}</small></span>${icon('chevron-right')}</a></div>`).join('');
  } else {
    const found = lessons.filter(item => matches([chapters[item.chapter], item.title, item.lead, ...item.notes, item.example, item.trap, item.question].join(' ')));
    output.innerHTML = found.length ? lessonList(found) : '';
  }
  if (!output.children.length) output.innerHTML = '<p class="empty">没有找到匹配内容，换个关键词试试。</p>';
  paintIcons();
}

function lookup(isSearch) {
  const title = isSearch ? '搜索知识点' : '知识速查';
  return `<section class="page">${back()}<h1>${title}</h1>
    ${isSearch ? '' : `<div class="tabs">${Object.keys(reference).map((name,index) => `<button aria-pressed="${!index}">${name}</button>`).join('')}</div>`}
    <label class="search-box">${icon('search')}<input type="search" aria-label="${title}" placeholder="${isSearch ? '搜索章节、知识点或化学式' : '在当前分类中搜索'}"></label>
    <div id="results" class="${isSearch ? '' : 'list'}"></div></section>`;
}

function notebook(mistakes) {
  const items = progress[mistakes ? 'mistakes' : 'stars'].map(id => lessons[id]);
  return `<section class="page">${back()}<div class="title"><h1>${mistakes ? '错题本' : '我的收藏'} · ${items.length}</h1></div>
    ${items.length ? `${mistakes ? '<button class="btn primary" data-quiz="mistakes">' + icon('rotate-ccw') + '错题重练</button>' : ''}${lessonList(items)}` :
      `<div class="empty"><img src="images/buddy.png" alt=""><h2>${mistakes ? '目前没有待订正的题' : '还没有收藏知识点'}</h2>
      <a class="btn primary" href="${mistakes ? '#practice' : '#home'}">${mistakes ? '去闯关' : '探索章节'}${icon('arrow-right')}</a></div>`}
  </section>`;
}

function practice() {
  return `<section class="page">${back()}<h1>闯关练习</h1><div class="actions">
    <button class="btn primary" data-quiz="mix">${icon('trophy')}综合挑战 · 8 题</button>
    <button class="btn" data-quiz="random">${icon('dices')}随机一题</button>
    </div><div class="list">${chapters.map((chapter, index) => `<div class="row color${index}">
    <a href="#quiz/${index}"><b>第 ${index+1} 章</b><span>${chapter}<small>${units[index].length} 题</small></span>${icon('arrow-right')}</a>
    </div>`).join('')}</div></section>`;
}

let quiz;
function startQuiz(mode) {
  let items, title;
  if (mode === 'mistakes') {
    items = shuffled(progress.mistakes.map(id => lessons[id]));
    if (!items.length) return notebook(true);
    title = '错题重练';
  } else if (mode === 'mix') {
    items = shuffled(units.flatMap(group => shuffled(group).slice(0,2)));
    title = '综合挑战';
  } else if (units[Number(mode)]) {
    items = shuffled(units[Number(mode)]);
    title = chapters[Number(mode)];
  } else {
    items = shuffled(lessons).slice(0,1);
    title = '随机一题';
  }
  quiz = { title, mode, items, index: 0, missed: [] };
  return quizView();
}

function quizView() {
  const { title, items, index, missed } = quiz;
  const item = items[index];
  const exit = quiz.mode === 'mistakes' ? back('错题本','mistakes') : back('闯关练习','practice');
  if (!item) return `<section class="page">${exit}<div class="score">${icon('trophy')}
    <h1>${missed.length ? '挑战完成' : '全部答对！'}</h1><p>答对 ${items.length - missed.length} / ${items.length} 题</p>
    <div class="actions">${missed.length ? `<button class="btn primary" data-redo>${icon('rotate-ccw')}重做本轮错题</button>` : ''}
    <a class="btn" href="#home">返回学习地图</a></div></div>${lessonList(missed)}</section>`;
  return `<section class="page reading">${exit}<div class="title"><h1>${title}</h1>${starButton(item)}</div>
    ${questionBox(item, `第 ${index+1} / ${items.length} 题 · ${chapters[item.chapter]}`)}</section>`;
}

function answerQuestion(button) {
  const test = button.closest('.test');
  const item = lessons[Number(test.dataset.item)];
  const correct = Number(button.dataset.choice) === item.answer;
  const wasWrong = progress.mistakes.includes(item.id);
  for (const option of test.querySelectorAll('.choice')) {
    option.disabled = true;
    if (Number(option.dataset.choice) === item.answer) option.classList.add('right');
    else if (option === button) option.classList.add('wrong');
  }
  updateList('mistakes', item.id, !correct);
  if (correct) updateList('done', item.id, true);
  persist();
  let action = '<button class="btn" data-retry>再试一次</button>';
  if (quiz) {
    if (!correct) quiz.missed.push(item);
    const next = quiz.mode === 'random' ? '再来一题' : quiz.index + 1 === quiz.items.length ? '查看成绩' : '下一题';
    action = `<button class="btn primary" data-next>${next}${icon('arrow-right')}</button><a class="back" href="#lesson/${item.id}">回顾知识点</a>`;
  } else if (correct) {
    action = item.id < lessons.length - 1 ? `<a class="btn primary" href="#lesson/${item.id+1}">下一个知识点 ${icon('arrow-right')}</a>` : '<a class="btn primary" href="#home">返回学习地图</a>';
  }
  const feedback = test.querySelector('.feedback');
  feedback.innerHTML = `<strong>${correct ? wasWrong ? '答对了！已移出错题本' : '答对了！这个知识点已点亮' : '再想一想，已记入错题本'}</strong>
    <p>正确答案：${item.choices[item.answer]}。${item.reason}</p><div class="actions">${action}</div>`;
  paintIcons();
  feedback.scrollIntoView({ block: 'nearest' });
}

main.addEventListener('input', results);
main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if ('case' in data) {
    for (const control of main.querySelectorAll('.switches button')) control.setAttribute('aria-pressed', control === button);
    main.querySelector('.observation').innerHTML = observation(explorations[progress.last].cases[data.case]);
  } else if (button.closest('.tabs')) {
    for (const tab of main.querySelectorAll('.tabs button')) tab.setAttribute('aria-pressed', tab === button);
    main.querySelector('input').value = '';
    results();
  } else if ('quiz' in data) {
    location.hash = 'quiz/' + data.quiz;
  } else if ('next' in data || 'redo' in data) {
    if ('redo' in data) {
      quiz.items = shuffled(quiz.missed);
      quiz.index = 0;
      quiz.missed = [];
    } else if (quiz.mode === 'random') {
      const previous = quiz.items[0];
      quiz.items = shuffled(lessons.filter(item => item !== previous)).slice(0,1);
      quiz.missed = [];
    } else quiz.index++;
    main.innerHTML = quizView();
    paintIcons();
    window.scrollTo(0,0);
  } else if ('star' in data) {
    const id = Number(data.star);
    updateList('stars', id, !progress.stars.includes(id));
    persist();
    if (location.hash === '#stars') main.innerHTML = notebook(false);
    else button.outerHTML = starButton(lessons[id]);
    paintIcons();
  } else if ('choice' in data) answerQuestion(button);
  else if ('retry' in data) {
    const test = button.closest('.test');
    test.outerHTML = questionBox(lessons[Number(test.dataset.item)], '再试一次');
    paintIcons();
    main.querySelector('.test').scrollIntoView({block:'nearest'});
  }
});

function render() {
  const [route, param] = (location.hash.slice(1) || 'home').split('/');
  const active = ['lesson','chapter'].includes(route) ? 'home' : route === 'quiz' ? 'practice' : route;
  for (const link of document.querySelectorAll('header a')) {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const id = Number(param);
  quiz = null;
  if (route === 'chapter' && units[id]) main.innerHTML = chapterPage(id);
  else if (route === 'lesson' && lessons[id]) main.innerHTML = lessonPage(lessons[id]);
  else if (route === 'quiz') main.innerHTML = startQuiz(param);
  else if (route === 'practice') main.innerHTML = practice();
  else if (route === 'mistakes' || route === 'stars') main.innerHTML = notebook(route === 'mistakes');
  else if (route === 'lookup' || route === 'search') {
    main.innerHTML = lookup(route === 'search');
    results();
    if (route === 'search') main.querySelector('input').focus();
  }
  else main.innerHTML = home();
  paintIcons();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();