/**
 * HANSAI LOGISTICS & TRUCKING — Corporate Image Lightbox
 */

function initLightbox() {
  const triggers = document.querySelectorAll('[data-lightbox-src]');
  if (!triggers.length) return;

  // Build lightbox DOM once
  const modal = document.createElement('div');
  modal.id = 'hansai-lightbox';
  modal.className = 'lightbox-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Image Preview');
  modal.innerHTML = `
    <div class="relative w-full max-w-5xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 bg-[#0B2342] text-white">
        <div>
          <p id="lb-category" class="text-[11px] uppercase tracking-[0.16em] text-[#2489D8] font-semibold"></p>
          <h3 id="lb-title" class="text-sm sm:text-base font-semibold tracking-tight"></h3>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="lb-prev" aria-label="Previous image" class="px-2.5 py-1.5 text-xs border border-white/20 hover:bg-white/10 transition-colors">Prev</button>
          <button type="button" id="lb-next" aria-label="Next image" class="px-2.5 py-1.5 text-xs border border-white/20 hover:bg-white/10 transition-colors">Next</button>
          <button type="button" id="lb-close" aria-label="Close preview" class="ml-1 px-3 py-1.5 text-xs font-semibold bg-[#155AA8] hover:bg-[#2489D8] transition-colors">Close</button>
        </div>
      </div>
      <div class="bg-[#07182E] flex items-center justify-center max-h-[72vh] overflow-hidden">
        <img id="lb-image" src="" alt="" class="max-h-[72vh] w-auto object-contain" />
      </div>
      <div id="lb-caption-wrap" class="px-5 py-3 bg-[#F4F6F9] border-t border-slate-200 text-xs sm:text-sm text-[#52637A] flex flex-wrap items-center justify-between gap-2">
        <span id="lb-caption"></span>
        <span id="lb-counter" class="text-xs font-medium text-[#0B2342]"></span>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const imgEl = modal.querySelector('#lb-image');
  const titleEl = modal.querySelector('#lb-title');
  const categoryEl = modal.querySelector('#lb-category');
  const captionEl = modal.querySelector('#lb-caption');
  const counterEl = modal.querySelector('#lb-counter');
  const prevBtn = modal.querySelector('#lb-prev');
  const nextBtn = modal.querySelector('#lb-next');
  const closeBtn = modal.querySelector('#lb-close');

  let galleryItems = [];
  let currentIndex = 0;

  function collectVisibleTriggers() {
    return Array.from(document.querySelectorAll('[data-lightbox-src]')).filter((el) => {
      const card = el.closest('[data-fleet-card], [data-gallery-item]');
      return !card || !card.classList.contains('hidden');
    });
  }

  function renderSlide(index) {
    if (!galleryItems.length) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const src = item.getAttribute('data-lightbox-src') || '';
    const title = item.getAttribute('data-lightbox-title') || 'HANSAI Logistics & Trucking';
    const category = item.getAttribute('data-lightbox-category') || 'Operations Gallery';
    const caption = item.getAttribute('data-lightbox-caption') || '';

    imgEl.src = src;
    imgEl.alt = title;
    titleEl.textContent = title;
    categoryEl.textContent = category;
    captionEl.textContent = caption;
    counterEl.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
  }

  function openLightbox(trigger) {
    galleryItems = collectVisibleTriggers();
    const idx = galleryItems.indexOf(trigger);
    renderSlide(idx >= 0 ? idx : 0);
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(trigger);
    });
  });

  prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
  closeBtn.addEventListener('click', closeLightbox);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });
}

document.addEventListener('DOMContentLoaded', initLightbox);
