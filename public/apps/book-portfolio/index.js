const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

// The index keeps the original six-column list and cursor-following cover.
// Pointer motion runs only while the cover is catching up to the cursor.
export function createBookIndex(host, books, state, badge, onFilter) {
  const E = escapeHTML;
  const years = [...new Set(books.map(book => book.year))];
  host.innerHTML = `
    <div class="index-heading"><div><h1>Index</h1><p>책을 읽고, 문장으로 남긴 기록.</p></div><a class="index-home-link" href="#gallery">회전 갤러리 보기 <span aria-hidden="true">↗</span></a></div>
    <form class="index-tools" role="search" aria-label="도서 찾기">
      <label>발행 연도<select name="year"><option value="">전체 연도</option>${years.map(year => `<option>${E(year)}</option>`).join('')}</select></label>
      <label class="index-search-label">제목·저자 검색<input name="query" type="search" placeholder="제목이나 저자를 입력하세요" autocomplete="off"></label>
      <button type="reset" class="index-reset">초기화</button><p class="index-count" role="status" aria-live="polite"></p>
    </form>
    <div class="list-header index-columns" aria-hidden="true"><span>No.</span><span>Year</span><span>Title</span><span>Author</span><span>Publisher</span><span>Category</span></div>
    <ol class="index-list"></ol><p class="index-empty" hidden>일치하는 책이 없습니다. 검색어를 바꾸거나 필터를 초기화해 주세요.</p>
    <div class="cursor-follower" aria-hidden="true"><div class="follower-card"><div class="follower-echo follower-echo-2"></div><div class="follower-echo follower-echo-1"></div><div class="follower-inner"><img alt=""></div></div></div>`;
  const form = host.querySelector('form');
  const list = host.querySelector('.index-list');
  const follower = host.querySelector('.cursor-follower');
  const card = follower.querySelector('.follower-card');
  const image = follower.querySelector('img');
  const echoes = [...follower.querySelectorAll('.follower-echo')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const byId = new Map(books.map(book => [book.id, book]));
  let frame = 0, active, x = 0, y = 0, targetX = 0, targetY = 0, disposed = false;

  function hide() {
    active = undefined;
    follower.classList.remove('is-active');
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function draw() {
    frame = 0;
    if (disposed || !active) return;
    const dx = targetX - x, dy = targetY - y;
    x += dx * .16; y += dy * .16;
    const rotation = reduced.matches ? 0 : Math.max(-5, Math.min(5, dx * .045));
    card.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rotation}deg)`;
    echoes.forEach((echo, index) => { echo.style.transform = `translate(${-dx * .08 * (index + 1)}px,${-dy * .08 * (index + 1)}px) rotate(${-rotation * (index + 1)}deg)`; });
    if (Math.abs(dx) + Math.abs(dy) > .2) frame = requestAnimationFrame(draw);
  }
  function show(book, clientX, clientY) {
    if (!fine.matches) return;
    const width = card.offsetWidth, height = card.offsetHeight;
    targetX = Math.max(16, Math.min(innerWidth - width - 16, clientX + 28));
    targetY = Math.max(110, Math.min(innerHeight - height - 60, clientY - height / 2));
    if (!active) { x = targetX; y = targetY; }
    if (active !== book.id) { image.src = book.cover; image.alt = ''; }
    active = book.id;
    follower.classList.add('is-active');
    if (reduced.matches) { x = targetX; y = targetY; }
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function move(event) {
    const row = event.target.closest('.index-row');
    if (!row) { hide(); return; }
    show(byId.get(row.dataset.bookId), event.clientX, event.clientY);
  }
  function focus(event) {
    const row = event.target.closest('.index-row');
    if (!row) return;
    const rect = row.getBoundingClientRect();
    show(byId.get(row.dataset.bookId), innerWidth - 270, rect.top + rect.height / 2);
  }
  function update(notify = true) {
    hide();
    state.year = form.elements.year.value;
    state.query = form.elements.query.value;
    const query = state.query.trim().toLocaleLowerCase();
    const selected = books.filter(book => (!state.year || book.year === state.year) && (!query || (book.title + ' ' + book.author).toLocaleLowerCase().includes(query)));
    list.innerHTML = selected.map(book => `<li class="index-item"><a class="index-row index-columns" href="#gallery/book/${E(book.id)}" data-book-id="${E(book.id)}">
      <span class="index-no">${String(books.indexOf(book) + 1).padStart(2, '0')}</span><span class="index-year">${E(book.year)}</span>
      <img class="index-mobile-cover" src="${E(book.cover)}" alt="" width="60" height="84" loading="lazy">
      <span class="index-book-title">${E(book.title)}${badge(book.id) ? `<small class="review-badge">${E(badge(book.id))}</small>` : ''}</span>
      <span class="index-author">${E(book.author)}</span><span class="index-publisher">${E(book.publisher)}</span><span class="index-category">${E(book.category)}</span>
      <span class="index-row-open" aria-hidden="true">↗</span></a></li>`).join('');
    host.querySelector('.index-count').textContent = `${selected.length} / ${books.length}권`;
    host.querySelector('.index-empty').hidden = selected.length > 0;
    form.querySelector('[type="reset"]').disabled = !state.year && !state.query;
    if (notify) { state.scroll = 0; onFilter(); }
  }
  form.elements.year.value = state.year;
  form.elements.query.value = state.query;
  form.oninput = () => update();
  form.onsubmit = event => event.preventDefault();
  form.onreset = event => { event.preventDefault(); form.elements.year.value = ''; form.elements.query.value = ''; update(); form.elements.query.focus(); };
  list.addEventListener('pointermove', move);
  list.addEventListener('pointerleave', hide);
  list.addEventListener('focusin', focus);
  list.addEventListener('focusout', hide);
  window.addEventListener('scroll', hide, {passive:true});
  window.addEventListener('resize', hide);
  fine.addEventListener('change', hide);
  update(false);
  return {
    refreshBadges() { update(false); },
    dispose() {
      disposed = true; hide();
      window.removeEventListener('scroll', hide);
      window.removeEventListener('resize', hide);
      fine.removeEventListener('change', hide);
    }
  };
}
