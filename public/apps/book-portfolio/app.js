import {prepareGallery,releaseGalleryIntro,startGallery,stopGallery} from './gallery.js?v=20261201-cursor10';
import {initMetricMotion} from './motion.js?v=20261201-cursor10';
import {createBookIndex} from './index.js?v=20261201-cursor10';
let projects, sources, books, reviews, readingNotes;
const requests = new Map();
function readJSON(file) {
  if (!requests.has(file)) {
    requests.set(file, fetch(new URL(file, import.meta.url)).then(response => {
      if (!response.ok) throw new Error(file);
      return response.json();
    }).catch(error => {
      requests.delete(file);
      throw error;
    }));
  }
  return requests.get(file);
}
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const br=s=>E(s).replaceAll('\n','<br>');
const highlights=['달출판사 서평단','콘텐츠 주제 기획과 표지 카피, 인사이트 분석','공유·저장 반응','책의 매력과 읽을 이유','책과 일상에서 발견한 질문','상황에 맞는 책을 추천하는 북스타그램','도서 리뷰와 독서 기록','종합적 우수함','하나의 이야기로 연결','단계별 브랜드 접점과 참여 방식','Apify 자동 수집과 Gemini의 유형·카피 분석'];
function rich(s){let out=br(s);for(const h of highlights)out=out.replace(E(h),`<mark>${E(h)}</mark>`);return out;}
function action(s){return `<div class="work-action"><h4>Action</h4><p>${rich(s)}</p></div>`;}
function imgs(n){let a=sources.images.filter(x=>x.page===n);a.sort((a,b)=>parseInt(a.object.match(/\d+/)[0])-parseInt(b.object.match(/\d+/)[0]));if(n===7)a=a.filter(x=>x.object.startsWith('X1.'));if(n===13)a.reverse();if(n===25){const order=[2,6,4,10,8,12];a.sort((x,y)=>order.indexOf(parseInt(x.object.match(/\d+/)[0]))-order.indexOf(parseInt(y.object.match(/\d+/)[0])));}return a;}
const phonePages=new Set([7,9,12,15,16]);
function figure(img,label='',credit='',quote=''){if(!img)return '';
const descriptions={5:'달출판사 서평단 모집 포스터',7:'브런치스토리 작가 프로필과 글 목록',9:'북스타그램 0페이지 프로필과 추천 게시물',10:'책 추천 콘텐츠 표지',12:'도서 블로그 프로필 및 게시물 화면',13:'네이버 블로그 유입 통계',15:'하고재비 매거진 인스타그램 프로필',16:'하고재비 오리지널 게시물',17:'하고재비 콘텐츠 유형별 표지',20:'매거진 분석 대시보드 화면',21:'콘텐츠 분석 시계열 그래프',23:'더:단백 경쟁 PT 제안서 표지',26:'마보 경쟁 PT 제안서 표지'};
const description=label||descriptions[img.page]||'작업 이미지';
const isPhone=phonePages.has(img.page);
const theme=img.page===12?'is-light':img.page===7?'is-brunch':'is-dark';
const media=isPhone
  ? `<button class="work-image-button phone-mockup ${theme}" type="button" data-image="assets/work/${E(img.file)}" aria-label="${E(description)} 크게 보기"><span class="phone-screen"><span class="phone-status" aria-hidden="true"><span class="phone-time">9:41</span><span class="phone-island"></span><span class="phone-battery"></span></span><img src="assets/work/${E(img.file)}" alt="${E(description)}" width="${img.width}" height="${img.height}" loading="lazy"><span class="phone-home" aria-hidden="true"></span></span></button>`
  : `<button class="work-image-button" type="button" data-image="assets/work/${E(img.file)}" aria-label="${E(description)} 크게 보기"><img src="assets/work/${E(img.file)}" alt="${E(description)}" width="${img.width}" height="${img.height}" loading="lazy"></button>`;
return `<figure${isPhone?' class="is-phone"':''}>${media}${label?`<figcaption>${E(label)}${credit?`<small>${E(credit)}</small>`:''}</figcaption>`:''}${quote?`<div class="excerpt"><span>본문 발췌</span><p>${E(quote)}</p></div>`:''}</figure>`;}
function gallery(n,opts={}){return `<div class="asset-grid count-${imgs(n).length}">${imgs(n).map((im,i)=>figure(im,opts.labels?.[i]||'',opts.credits?.[i]||'',opts.quotes?.[i]||'')).join('')}</div>`;}
function info(p){return `<dl class="work-meta"><div><dt>프로젝트 기간</dt><dd>${E(p.period)}</dd></div><div><dt>기여도</dt><dd><span class="share-dots" aria-hidden="true">${Array.from({length:5},(_,i)=>`<i style="--share:${Math.min(100,Math.max(0,(p.share-i*20)*5))}%"></i>`).join('')}</span>${p.share}%</dd></div></dl>`;}
function heading(p,title,subtitle='',detail=false){return `<div class="work-page-head"><div><${detail?'h2':'h1'} class="work-section-title">${br(title)}</${detail?'h2':'h1'}>${subtitle?`<p class="work-subtitle">${E(subtitle)}</p>`:''}</div>${detail?'':info(p)}</div>`;}
function stats(a,title='Result'){return `<section class="work-stats"><h4>${title}</h4><dl>${a.map(([l,v])=>`<div><dt>${E(l)}</dt><dd>${E(v)}</dd></div>`).join('')}</dl></section>`;}
function overview(p){const im=gallery(p.first);const account=p.accountStats?`<div class="account-evidence">${im}${stats(p.accountStats,'최근 30일 계정 인사이트')}</div>`:im;return `<section class="work-page overview-page" data-source-page="${p.first}">${heading(p,p.title,p.subtitle)}<div class="overview-grid"><div><section class="work-roles"><h3>ROLE</h3><ul>${p.roles.map(x=>`<li>${E(x)}</li>`).join('')}</ul></section>${action(p.action)}${p.overviewResult?`<p class="time-result">${E(p.overviewResult)}</p>`:''}</div><div class="overview-evidence ${p.id==='blog'?'wide-pair':''}">${account}${p.award?`<p class="award-label">${E(p.award)}</p>`:''}</div></div></section>`;}
function flows(labels){return `<div class="flow-strip">${labels.map(x=>`<span>${E(x)}</span>`).join('')}</div>`;}
function barPair(title,before,after,max=100,unit='%'){return `<div class="bar-comparison" role="img" aria-label="${E(title)} 이전 ${before}${unit}, 이후 ${after}${unit}">${title?`<p class="chart-heading">${E(title)}</p>`:''}${[['이전',before],['이후',after]].map(([l,v],i)=>`<div><span>${l}</span><div class="bar-track"><i class="${i?'after':''}" style="width:${v/max*100}%"></i></div><b>${v}${unit}</b></div>`).join('')}</div>`;}
function steps(items){return `<div class="strategy-grid">${items.map(([title,lead,bullets],i)=>`<section><h4><span>${String(i+1).padStart(2,'0')}</span>${E(title)}</h4><p class="strategy-lead">${E(lead)}</p><ul>${bullets.map(x=>`<li>${E(x)}</li>`).join('')}</ul></section>`).join('')}</div>`;}
function improvement(items){return `<ol class="improvement-list">${items.map(([h,t])=>`<li><h4>${E(h)}</h4><p>${E(t)}</p></li>`).join('')}</ol>`;}
function growthLine(){return `<div class="growth-line" role="img" aria-label="비팔로워 조회 비중 32퍼센트에서 64퍼센트로 상승"><p class="chart-heading">비팔로워 조회 비중</p><svg viewBox="0 0 320 145" aria-hidden="true"><path d="M20 115H300" fill="none" stroke="#ccc"/><path d="M35 95L280 35" fill="none" stroke="#0a0a0a" stroke-width="3"/><circle cx="35" cy="95" r="5" fill="#aaa"/><circle cx="280" cy="35" r="5" fill="#b3ff53"/><text x="35" y="78">32%</text><text x="264" y="20">64%</text><text x="20" y="139">이전</text><text x="266" y="139">이후</text></svg></div>`;}
function subtitle(p,s){if(s.kind==='showcase'||[10,13].includes(s.page))return p.title.replace('\n',' ');if([24,25,27,28].includes(s.page))return p.subtitle;return '';}
function body(p,s){const n=s.page;switch(s.kind){
case 'showcase':return `<div class="showcase-grid">${gallery(n,s)}${action(s.action)}</div>`;
case 'types':return `<div class="content-types">${s.types.map((x,i)=>`<section><h4>${E(x.title)}</h4><ul>${x.description.map(t=>`<li>${E(t)}</li>`).join('')}</ul>${figure(imgs(n)[i], '', '', '')}${x.result?`<p class="type-outcome">${E(x.result)}</p>`:''}</section>`).join('')}</div>`;
case 'results-images':return `<div class="showcase-grid">${gallery(n,{labels:s.captions})}<div>${stats(s.stats)}${action(s.action)}</div></div>`;
case 'blog-data':return `<div class="summary-results">${action(s.action)}${stats(s.stats,'Data')}</div>${flows(['관찰','유입 경로 확인','월간 유입 비중'])}<div class="data-three"><div><p>9월 검색 유입은 0%<br>검색 외의 방문 경로 확인</p>${figure(imgs(n)[0])}</div>${figure(imgs(n)[1])}<div class="traffic-table">${[['블로그 모바일','82.22%'],['인스타그램','10.62%'],['블로그 PC','3.95%'],['네이버 메인 PC','3.21%']].map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div></div>`;
case 'hago-results':return `<div class="summary-results">${action(s.action)}${stats(s.stats)}</div>${flows(['이전 → 이후','비팔로워 조회 비중','운영 개선안'])}<div class="data-three"><div>${barPair('',32,64)}<p class="result-emphasis">2배 상승 · +32%p</p></div>${growthLine()}${improvement([['소재 구분','확산형·구독형 콘텐츠의 목적 분리'],['표지 카피 정리','타깃의 관심사가 드러나는 제목 구성'],['후속 콘텐츠 예고','다음 게시물을 기대할 이유 제안']])}</div>`;
case 'ai-results':return `<div class="summary-results">${action(s.action)}${stats(s.stats)}</div>${flows(['분석 근거','콘텐츠 개선안','전후 성과'])}<div class="data-three">${figure(imgs(n)[0])}${improvement([['표지 카피','독자의 상황이 먼저 드러나는 제목'],['정보 배치','추천 이유와 핵심 문장을 순서대로 정리'],['저장·공유 유도','다시 찾거나 나눌 이유를 마지막 장에 제안']])}<div>${barPair('저장률 · 3배 상승',1.6,4.8,5)}${barPair('공유율 · 2배 상승',1.4,2.8,5)}</div></div>`;
case 'protein-strategy':return `${action(s.action)}${steps([['상황 분석','더:단백은 1등 이미지를 구축하고자 했지만, 소비자들은 이에 공감하지 못하고 있는 상황',['‘대한민국을 채우는 단백질 음료’라는 메시지로 1등 이미지 구축을 하고자 하는 더:단백','인지도는 높지만, 소비자는 더:단백을 1등 단백질 음료로 인식하지 않음']],['문제 정의','1등의 이유보다 결과만 강조해, 더:단백과 1등 이미지의 연결이 약하다',['소비자가 공감할 수 있는 ‘왜 1등인가’에 대한 이유 제시가 필요','1등이라는 결과와 제품의 강점 사이 연결 부족']],['솔루션','‘백투더:단백’ 세계관을 기획해 원인을 제시, 소비자가 1등 이미지에 자연스럽게 공감하도록 유도',['맛, 영양 성분, 플레이버의 다양성을 ‘종합적 우수함’이라는 하나의 USP로 재정의','세계관 기반 콘텐츠로 소비자가 더:단백의 강점을 자연스럽게 공감하도록 설계']]])}`;
case 'campaign':return `${action(s.action)}<h4 class="ideas-label">핵심 아이디어</h4>${gallery(n,s)}`;
case 'mabo-strategy':return `${action(s.action)}${steps([['상황 분석','명상이 정적이고 혼자 하는 활동으로 인식되어 시작하기 낯설다',['제한적인 명상 이미지','함께하는 활동을 선호하는 타깃']],['문제 정의','일상에서 가볍게 명상을 시작하고 함께할 수 있는 계기가 부족하다',['별도의 시간과 방법에 대한 부담','일상과 명상 사이 연결 필요']],['솔루션','‘마보행 열차’로 브랜드 인지부터 명상 참여와 공유까지 연결한다',['출발 → 환승 → 도착의 단계 설계','접점별 IMC로 명상 경험 제안']]])}`;
case 'mabo-ideas':return `${action(s.action)}<h4 class="ideas-label">핵심 아이디어</h4>${gallery(n,{labels:['출발 · 고민에 답하는 지하철 광고','환승 · 마보 노선도와 간이역','도착 · 나만의 MABOWAY 공유']})}`;
default:return '';
}}
const wrap=document.querySelector('.menu-wrap'),menu=document.querySelector('.menu-button');function closeMenu(){wrap.classList.remove('is-open');menu.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','메뉴 열기');}menu.onclick=()=>{const open=menu.getAttribute('aria-expanded')!=='true';wrap.classList.toggle('is-open',open);menu.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('is-open')){closeMenu();menu.focus();}});document.addEventListener('click',e=>{if(!wrap.contains(e.target))closeMenu();});
const kindFor=p=>p.category.startsWith('01')?'book':p.id==='hagojaebi'?'magazine':p.id==='ai'?'ai':'imc';
const workTitles = {dal:'달출판사 서평단 활동',brunch:'브런치스토리 작가 활동',bookstagram:'북스타그램 채널 운영',blog:'도서 블로그 운영',hagojaebi:'하고재비 매거진',ai:'인스타그램 매거진 분석 앱',protein:'더:단백 IMC 경쟁 PT',mabo:'마보 앱 경쟁 PT'};
let activeProject, sectionObserver, metricCleanup, bookIndex;

function workIndexURL() {
  const params = new URLSearchParams();
  if (filter !== 'all') params.set('category',filter);
  if (workState.query) params.set('q',workState.query);
  return '#work' + (params.size ? '?' + params : '');
}
function bookIndexURL() {
  const params = new URLSearchParams();
  if (listState.year) params.set('year',listState.year);
  if (listState.query) params.set('q',listState.query);
  return '#gallery/index' + (params.size ? '?' + params : '');
}
function rememberFilterURL(url) {
  history.replaceState(null,'',url);
  lastRoute = location.hash.slice(1);
}
function renderWorkIndex() {
  const table = document.querySelector('.work-table');
  table.innerHTML = `<div class="work-list-labels" aria-hidden="true"><span>프로젝트</span><span>기간 · 역할</span><span>기여도</span></div>` + projects.map((p,index) => {
    return `<a href="#work/${p.id}" class="work-project-row" data-kind="${kindFor(p)}" data-project-id="${p.id}">
      <span class="work-row-number">${String(index + 1).padStart(2,'0')}</span>
      <div class="work-row-description"><h2>${E(workTitles[p.id])}</h2><p>${E(p.subtitle)}</p><span class="work-row-category">${E(p.category.replace(/^\d+\s*/,''))}</span></div>
      <div class="work-row-meta"><span>${E(p.period)}</span><span>${E(p.roles.slice(0,2).join(' · '))}</span></div>
      <span class="work-row-share">${p.share}%<span class="work-open-arrow" aria-hidden="true">↗</span></span></a>`;
  }).join('');
  let stream = document.querySelector('.work-stream');
  if (!stream) { stream = document.createElement('section'); stream.className = 'work-stream'; document.getElementById('work').append(stream); }
  stream.innerHTML = `<div class="work-stream-heading"><h2>프로젝트 이어 보기</h2><p>아래로 스크롤하며 작업을 살펴보세요.</p></div>` + projects.map(p => `<article class="project-article stream-project" id="stream-${p.id}" data-stream-project="${p.id}"><header class="stream-project-heading"><p>${E(p.category.replace(/^\d+\s*/,''))}</p><a href="#work/${p.id}">개별 프로젝트 보기 ↗</a></header>${overview(p).replaceAll('<h1','<h2').replaceAll('</h1>','</h2>')}${p.pages.map(page => `<section class="work-page ${page.kind}" data-source-page="${page.page}">${heading(p,page.title,'',true).replaceAll('<h2','<h3').replaceAll('</h2>','</h3>')}${body(p,page)}</section>`).join('')}</article>`).join('');
  document.querySelector('.work-search input').value = workState.query;
  applyFilter(filter);
}
function applyFilter(kind) {
  const query = workState.query.trim().toLocaleLowerCase();
  let count = 0;
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.filter === kind));
    const total = projects?.filter(p => button.dataset.filter === 'all' || kindFor(p) === button.dataset.filter).length;
    button.querySelector('.filter-count').textContent = total ?? '';
  });
  document.querySelectorAll('.work-project-row').forEach(row => {
    const project = projects.find(p => p.id === row.dataset.projectId);
    row.hidden = (kind !== 'all' && row.dataset.kind !== kind) || !!(query && !(project.title + project.subtitle + project.roles.join(' ')).toLocaleLowerCase().includes(query));
    const stream = document.querySelector('[data-stream-project="'+project.id+'"]');
    if (stream) stream.hidden = row.hidden;
    if (!row.hidden) count++;
  });
  document.querySelector('.work-count').textContent = `${count}개 프로젝트`;
  document.querySelector('.work-empty').hidden = count > 0;
  if (document.querySelector('.work-stream')) document.querySelector('.work-stream').hidden = count === 0;
  document.querySelector('.work-search [type="reset"]').disabled = !workState.query && kind === 'all';
}
function renderWork(project) {
  sectionObserver?.disconnect();
  metricCleanup?.();
  activeProject = project.id;
  const current = projects.indexOf(project);
  const previous = projects[current - 1], next = projects[current + 1];
  const sectionLabels = {'showcase':'작업물','types':'콘텐츠 유형','results-images':'콘텐츠 성과','blog-data':'유입 분석','hago-results':'성과·개선','ai-results':'분석·개선','protein-strategy':'기획 전략','campaign':'캠페인','mabo-strategy':'기획 전략','mabo-ideas':'핵심 아이디어'};
  const links = [{id:'overview',title:'프로젝트 소개',short:'소개'},...project.pages.map(page => ({id:String(page.page),title:page.title.replaceAll('\n',' '),short:sectionLabels[page.kind] ?? '상세'}))];
  document.getElementById('project-detail').innerHTML = `
    <div class="project-toolbar"><a class="project-back" href="${E(workIndexURL())}"><span aria-hidden="true">←</span> Work 목록</a>
      <label class="project-switch"><span class="visually-hidden">다른 프로젝트 보기</span><select aria-label="다른 프로젝트 보기">${projects.map(p => `<option value="${p.id}" ${p.id === project.id ? 'selected' : ''}>${E(workTitles[p.id])}</option>`).join('')}</select></label></div>
    <div class="project-layout"><nav class="project-toc" aria-label="프로젝트 목차">${links.map((link,index) => `<a href="#work/${project.id}?section=${link.id}" data-project-section="${link.id}" aria-label="${E(link.title)}" ${index === 0 ? 'aria-current="location"' : ''}><span class="toc-long">${E(link.title)}</span><span class="toc-short" aria-hidden="true">${E(link.short)}</span></a>`).join('')}</nav>
    <article id="project-${project.id}" class="project-article" aria-label="${E(workTitles[project.id])}">
      <div id="project-section-overview" class="project-section" data-section-id="overview">${overview(project).replaceAll('<h3>','<h2>').replaceAll('</h3>','</h2>').replaceAll('<h4>','<h2>').replaceAll('</h4>','</h2>')}</div>
      ${project.pages.map(page => `<section id="project-section-${page.page}" class="work-page ${page.kind} project-section" data-section-id="${page.page}" data-source-page="${page.page}">${heading(project,page.title,'',true)}${body(project,page).replaceAll('<h4','<h3').replaceAll('</h4>','</h3>')}</section>`).join('')}
      ${project.id === 'dal' ? '<nav class="related-reading" aria-label="서평 읽기"><a href="#gallery/book/dal-10940">『빵, 공원, 농구하는 소녀』 서평 읽기</a></nav>' : ''}
      ${project.id === 'brunch' ? '<nav class="related-reading" aria-label="발행 글 원문"><a href="https://brunch.co.kr/@thesonofhee-o3/44" target="_blank" rel="noopener">온통 새벽 네 시였던 나의 여행</a><a href="https://brunch.co.kr/@thesonofhee-o3/47" target="_blank" rel="noopener">불완전함을 받아들일 때</a><a href="https://brunch.co.kr/@thesonofhee-o3/59" target="_blank" rel="noopener">순례길의 끝에서.</a></nav>' : ''}
    </article></div>
    <nav class="project-pagination" aria-label="프로젝트 이동">${previous ? `<a href="#work/${previous.id}"><span>이전 프로젝트</span>${E(workTitles[previous.id])}</a>` : '<span></span>'}<a href="${E(workIndexURL())}">Work 목록</a>${next ? `<a href="#work/${next.id}"><span>다음 프로젝트</span>${E(workTitles[next.id])}</a>` : '<span></span>'}</nav>`;
  document.querySelector('.project-switch select').onchange = event => navigate('#work/' + event.target.value);
  const sections = [...document.querySelectorAll('.project-section')];
  sectionObserver = new IntersectionObserver(() => {
    let current = sections[0];
    for (const section of sections) if (section.getBoundingClientRect().top <= 220) current = section;
    document.querySelectorAll('[data-project-section]').forEach(link => {
      if (link.dataset.projectSection === current.dataset.sectionId) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }, {rootMargin:'-160px 0px -45% 0px',threshold:[0,1]});
  sections.forEach(section => sectionObserver.observe(section));
  metricCleanup = initMetricMotion();
}
function renderBookIndex() {
  bookIndex?.dispose();
  bookIndex = createBookIndex(document.getElementById('book-index'),books,listState,readingBadge,() => rememberFilterURL(bookIndexURL()));
}
function readingBadge(id) {
  if (reviews?.[id]) return '작성 서평';
  if (readingNotes?.[id]) return '서평';
  return '';
}

function renderBook(book) {
  const original = reviews?.[book.id];
  const note = readingNotes?.[book.id];
  const next = books[(books.indexOf(book) + 1) % books.length];
  const originalBody = original ? `
    <article id="original-review" class="reading-body" tabindex="-1" aria-labelledby="original-review-title">
      <h2 id="original-review-title">${E(original.title)}</h2>
      <p class="review-byline">${E(original.author)} · ${E(original.published)}</p>
      <a class="review-original" href="${E(original.sourceUrl)}" target="_blank" rel="noopener">발행 원문 보기</a>
      ${original.paragraphs.map(text => ['온전히 한 명으로 머무는 시간','좋아하는 일로 향하는 온몸'].includes(text)
        ? `<h3>${E(text)}</h3>` : `<p>${E(text)}</p>`).join('')}
    </article>` : '';
  const noteBody = note ? `
    <article id="reading-note" class="reading-body" tabindex="-1" aria-labelledby="reading-note-title">
      <h2 id="reading-note-title">${E(note.title)}</h2>
      ${note.paragraphs.map(item => typeof item === 'string' ? `<p>${E(item)}</p>`
        : `<blockquote class="book-quote"><p>${E(item.quote)}</p><cite>${E(item.cite)}</cite></blockquote>`).join('')}
      ${note.quoteSource ? `<a class="review-original" href="${E(note.quoteSource)}" target="_blank" rel="noopener">인용 출처 · 교보문고 ‘책 속으로’</a> <a class="review-original" href="${E(note.sourceUrl)}" target="_blank" rel="noopener">참고 자료 · 출판사 도서 소개</a>`
        : `<a class="review-original" href="${E(note.sourceUrl)}" target="_blank" rel="noopener">${note.paragraphs.some(item => item.quote) ? '인용 출처 · 출판사 도서 상세(편집자 리뷰)' : '참고 자료 · 출판사 도서 소개'}</a>`}
    </article>` : '';
  const details = [
    ['Year.',book.year], ['Category.',book.category],
    ['Publisher.',book.publisher+' ('+book.published+')'], ['Author.',book.author], ['ISBN.',book.isbn]
  ];
  document.getElementById('book-reader').innerHTML = `
    <a class="back-work" href="#gallery/index">← 도서 목록</a>
    <div class="book-reader-header">
      <div>
        <h1>${E(book.title)}</h1>
        ${original ? '<button type="button" class="jump-review" data-reading-target="original-review">작성 서평 읽기 ↓</button>' : ''}
        ${note ? '<button type="button" class="jump-review" data-reading-target="reading-note">서평 읽기 ↓</button>' : ''}
        <p>${E(book.caption || book.author + ' 저자의 『' + book.title + '』')}</p>
      </div>
      <dl class="book-meta">${details.map(([label,value]) => `<div><dt>${label}</dt><dd>${E(value)}</dd></div>`).join('')}</dl>
    </div>
    <div class="book-cover-showcase">
      <img src="${E(book.cover)}" alt="${E(book.title)} 표지" width="${book.coverWidth}" height="${book.coverHeight}">
      <a href="${E(book.source)}" target="_blank" rel="noopener">달 · 공식 도서 상세 정보 ↗</a>
    </div>
    ${originalBody}${noteBody}
    ${!original && !note ? '<p class="reading-body pending-review">서평을 불러오지 못했습니다. 페이지를 새로고침해 주세요.</p>' : ''}
    <nav class="reading-end">
      <a href="#gallery">Gallery</a>
      ${original ? '<a href="#work/dal">서평단 활동 보기</a>' : ''}
      <a href="#gallery/book/${next.id}">다음 도서 · ${E(next.title)}</a>
    </nav>`;
}
const dialog=document.getElementById('work-image');document.addEventListener('click',e=>{const b=e.target.closest('[data-image]');if(!b)return;let i=dialog.querySelector('img');if(!i){i=document.createElement('img');dialog.insertBefore(i,dialog.querySelector('p'));}i.src=b.dataset.image;i.alt=b.querySelector('img').alt;dialog.querySelector('p').textContent=i.alt;dialog.showModal();});document.getElementById('close-work-image').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
document.querySelector('.copy-email').onclick=async()=>{try{await navigator.clipboard.writeText('0.creative33@gmail.com');document.getElementById('copy-status').textContent='이메일 주소를 복사했습니다.';}catch{document.getElementById('copy-status').textContent='0.creative33@gmail.com';}};
function clock(){document.getElementById('seoul-clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}clock();setInterval(clock,1000);

document.getElementById('skip-main').onclick=e=>{e.preventDefault();document.getElementById('main-content').focus({preventScroll:true});};

const screens = [...document.querySelectorAll('.screen')];
const main = document.querySelector('main');
const listState = { year: '', query: '', scroll: 0, selected: '' };
const workState = { query: '', scroll: 0, selected: '' };
let filter = 'all', navigation = 0, lastRoute, currentScreen;
history.scrollRestoration = 'manual';
const legacy = location.pathname.match(/^\/(index(?:\/(dal-\d+))?|about|contact|work)\/?$/);
if (legacy && !location.hash) {
  const route = legacy[2] ? 'gallery/book/' + legacy[2] : legacy[1] === 'index' ? 'gallery/index' : legacy[1];
  history.replaceState(null, '', '/#' + route);
}

function openScreen(id) {
  const home = id === 'gallery';
  document.body.classList.toggle('is-home', home);
  main.classList.toggle('gallery-layout', home);
  screens.forEach(screen => { screen.hidden = (screen.dataset.screen ?? screen.id) !== id; });
  document.body.classList.toggle('is-project',id === 'project-detail');
  const active = ['book-reader','book-index'].includes(id) ? 'gallery' : id === 'project-detail' ? 'work' : id;
  document.querySelectorAll('#navigation a,.footer nav a').forEach(link => {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  currentScreen = id;
}

function setStatus(id, message, retry = false) {
  let status = document.getElementById(id + '-status');
  if (!status) { status = document.createElement('p'); status.id = id + '-status'; status.setAttribute('role','status'); document.getElementById(id).prepend(status); }
  status.hidden = !message;
  status.textContent = message;
  if (!retry) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '다시 시도';
  button.onclick = () => { void show(true,true); };
  status.append(' ', button);
}

function moveFocus(target, scroll = false) {
  if (!target) return;
  target.tabIndex = -1;
  if (scroll) target.scrollIntoView({ block:'start', behavior:'instant' });
  target.focus({ preventScroll:true });
}

function restorePosition(top, target, focus, visit) {
  requestAnimationFrame(() => {
    if (visit !== navigation) return;
    if (focus) moveFocus(target);
    window.scrollTo({top,behavior:'instant'});
  });
}
function rememberLists() {
  if (currentScreen === 'book-index') listState.scroll = window.scrollY;
  if (currentScreen === 'work') workState.scroll = window.scrollY;
}
function navigate(hash) {
  rememberLists();
  if (location.hash !== hash) history.pushState(null,'',hash);
  void show(true,true);
}
async function show(force = false, focus = false) {
  const rawRoute = location.hash.slice(1) || 'gallery';
  if (rawRoute === lastRoute && !force) return;
  rememberLists();
  lastRoute = rawRoute;
  const [route,queryString = ''] = rawRoute.split('?');
  const params = new URLSearchParams(queryString);
  const visit = ++navigation;
  const id = route.startsWith('work/') ? 'project-detail' : route.startsWith('gallery/book/') ? 'book-reader'
    : route === 'gallery/index' ? 'book-index' : ['work','about','contact','gallery'].includes(route) ? route : 'not-found';
  stopGallery();
  bookIndex?.dispose(); bookIndex = undefined;
  if (id !== 'project-detail') { sectionObserver?.disconnect(); metricCleanup?.(); activeProject = undefined; }
  if (id === 'gallery') prepareGallery();
  openScreen(id);
  document.body.classList.remove('startup');
  closeMenu();
  window.scrollTo({top:0,behavior:'instant'});
  document.title = ({'book-index':'Index','book-reader':'도서 상세','project-detail':'Work','not-found':'페이지를 찾을 수 없습니다'}[id] ?? id[0].toUpperCase() + id.slice(1)) + ' — 임동영';
  try {
    if (id === 'work' || id === 'project-detail') {
      if (!projects || !sources) {
        setStatus(id,'프로젝트를 불러오는 중…');
        const data = await Promise.all([readJSON('content.json'),readJSON('assets/sources.json')]);
        if (visit !== navigation) return;
        [projects,sources] = data;
      }
      setStatus(id,'');
      if (id === 'work') {
        filter = ['book','magazine','ai','imc'].includes(params.get('category')) ? params.get('category') : 'all';
        workState.query = params.get('q') ?? '';
        renderWorkIndex();
        const selected = [...document.querySelectorAll('.work-project-row')].find(row => row.dataset.projectId === workState.selected && !row.hidden);
        restorePosition(workState.scroll,selected ?? document.querySelector('#work h1'),focus,visit);
      } else {
        const project = projects.find(item => route === 'work/' + item.id);
        if (!project) { openScreen('not-found'); return; }
        workState.selected = project.id;
        if (activeProject !== project.id) renderWork(project);
        document.title = workTitles[project.id] + ' — 임동영';
        const section = document.getElementById('project-section-' + (params.get('section') ?? 'overview'));
        requestAnimationFrame(() => {
          if (visit !== navigation) return;
          if (section && params.has('section')) moveFocus(section.querySelector('h1,h2'),true);
          else { if (focus) moveFocus(document.querySelector('#project-detail h1')); window.scrollTo({top:0,behavior:'instant'}); }
        });
      }
    } else if (['gallery','book-index','book-reader'].includes(id)) {
      if (!books) setStatus('gallery','도서 표지를 불러오는 중…');
      const data = await readJSON('books.json');
      if (visit !== navigation) return;
      books = data;
      setStatus('gallery','');
      if (id === 'gallery') { await startGallery(books); return; }
      [reviews,readingNotes] = await Promise.all([
        reviews ?? readJSON('reviews.json').catch(() => undefined),
        readingNotes ?? readJSON('reading-notes.json').catch(() => undefined)
      ]);
      if (visit !== navigation) return;
      if (id === 'book-index') {
        listState.year = params.get('year') ?? '';
        listState.query = params.get('q') ?? '';
        renderBookIndex();
        const selected = [...document.querySelectorAll('.index-row')].find(row => row.dataset.bookId === listState.selected);
        restorePosition(listState.scroll,selected ?? document.querySelector('#book-index h1'),focus,visit);
      } else {
        const book = books.find(item => route === 'gallery/book/' + item.id);
        if (!book) { openScreen('not-found'); return; }
        listState.selected = book.id;
        renderBook(book);
        document.querySelectorAll('#book-reader a[href="#gallery/index"]').forEach(link => { link.href = bookIndexURL(); link.textContent = '← Index · 도서 목록'; });
        document.title = book.title + ' — 임동영';
        restorePosition(0,document.querySelector('#book-reader h1'),focus,visit);
      }
    } else {
      restorePosition(0,document.querySelector('#'+id+' h1'),focus,visit);
    }
  } catch (error) {
    if (visit !== navigation) return;
    console.error(error);
    if (id === 'gallery') releaseGalleryIntro();
    if (['work','project-detail','gallery'].includes(id)) setStatus(id,'불러오지 못했습니다. 다시 시도해 주세요.',true);
    else openScreen('not-found');
  }
}
window.addEventListener('popstate',() => { void show(false,true); });
window.addEventListener('hashchange',() => { void show(false,true); });
document.addEventListener('click',event => {
  if (event.target.closest('[data-work-top]')) { event.preventDefault(); workState.scroll = 0; window.scrollTo({top:0,behavior:'instant'}); moveFocus(document.querySelector('#work h1')); return; }
  const jump = event.target.closest('[data-project-section]');
  if (jump && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const section = document.getElementById('project-section-'+jump.dataset.projectSection);
    rememberFilterURL(jump.hash);
    moveFocus(section?.querySelector('h1,h2'),true);
    return;
  }
  const reviewJump = event.target.closest('.jump-review');
  if (reviewJump) { moveFocus(document.getElementById(reviewJump.dataset.readingTarget),true); return; }
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.id === 'skip-main') return;
  event.preventDefault();
  navigate(link.hash);
});
document.querySelectorAll('[data-filter]').forEach(button => {
  button.onclick = () => {
    filter = button.dataset.filter;
    workState.scroll = 0;
    applyFilter(filter);
    rememberFilterURL(workIndexURL());
  };
});
const workSearch = document.querySelector('.work-search');
workSearch.onsubmit = event => event.preventDefault();
workSearch.oninput = event => { workState.query = event.target.value; applyFilter(filter); rememberFilterURL(workIndexURL()); };
workSearch.onreset = event => {
  event.preventDefault();
  workState.query = ''; filter = 'all'; workState.scroll = 0;
  workSearch.querySelector('input').value = '';
  applyFilter(filter); rememberFilterURL(workIndexURL());
  workSearch.querySelector('input').focus();
};
void show();
