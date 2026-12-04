import {createIntro} from './intro.js?v=20261201-cursor10';

let wheel, entrance, timer;
let token = 0;


export function releaseGalleryIntro() {
  entrance?.dispose();
  entrance = undefined;
}
export function prepareGallery() {
  entrance = createIntro(() => {
    entrance = undefined;
    wheel?.startSpin();
  });
}
export function stopGallery() {
  token++;
  clearTimeout(timer);
  releaseGalleryIntro();
  wheel?.dispose();
  wheel = undefined;
}

export async function startGallery(books) {
  const stamp = ++token;
  const host = document.getElementById('gallery');
  host.innerHTML = `<a class="gallery-list-link" href="#gallery/index" aria-label="Index · 도서 30권 목록">Index <span>도서 30권</span> ↗</a><div id="wheel" class="wheel" role="region" aria-label="책 표지 원형 갤러리" tabindex="0"></div><a id="book-preview" class="book-preview" hidden><div class="preview-frame"><img alt="선택한 도서 표지"></div><div class="preview-meta"><span id="preview-title"></span><small id="preview-author"></small></div></a><div class="gallery-fallback" hidden><h1>서평을 만나는 또 다른 방법</h1><p>이 환경에서는 입체 갤러리를 표시할 수 없습니다.</p><a href="#gallery/index">Index · 도서 목록 열기 ↗</a></div>`;
  const preview = host.querySelector('#book-preview');
  const canvasHost = host.querySelector('#wheel');
  const error = () => {
    if (stamp !== token) return;
    stopGallery();
    host.querySelector('.gallery-fallback').hidden = false;
  };
  timer = setTimeout(error, 15000);

  try {
    const {createWheel} = await import('./vendor/wheel-original.js?v=20261201-cursor10');
    if (stamp !== token) return;
    wheel = createWheel(canvasHost, books, {
      waitForIntro: true,
      playEntrance: true,
      onSelect(book) {
        if (!book) { preview.hidden = true; return; }
        preview.href = '#gallery/book/' + book.id;
        const image = preview.querySelector('img');
        image.src = book.cover;
        image.alt = book.title + ' 표지';
        preview.querySelector('#preview-title').textContent = book.title;
        preview.querySelector('#preview-author').textContent = book.author + ' · 달';
        preview.hidden = false;
      },
      onOpen(book) { location.hash = 'gallery/book/' + book.id; },
      onReady() {
        if (stamp !== token) return;
        clearTimeout(timer);
        if (entrance) entrance.ready();
        else wheel?.startSpin();
      },
      onError: error
    });
    canvasHost.onkeydown = event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      wheel?.step(event.key === 'ArrowLeft' ? -1 : 1);
    };
  } catch {
    error();
  }
}
