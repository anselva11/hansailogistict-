/**
 * HANSAI LOGISTICS & TRUCKING — Core Navigation, Filters & Interactive Controls
 */

function initNavigation() {
  const header = document.getElementById('site-header');
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileServicesBtn = document.getElementById('mobile-services-toggle');
  const mobileServicesSubmenu = document.getElementById('mobile-services-submenu');

  // Sticky header elevation on scroll
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 16) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile drawer toggle
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.classList.toggle('hidden');
      document.body.classList.toggle('overflow-hidden', !isExpanded);
    });
  }

  // Mobile Services accordion
  if (mobileServicesBtn && mobileServicesSubmenu) {
    mobileServicesBtn.addEventListener('click', () => {
      const expanded = mobileServicesBtn.getAttribute('aria-expanded') === 'true';
      mobileServicesBtn.setAttribute('aria-expanded', String(!expanded));
      mobileServicesSubmenu.classList.toggle('hidden');
    });
  }

  // Accessible desktop dropdown toggle
  document.querySelectorAll('[data-dropdown-trigger]').forEach((btn) => {
    const parent = btn.closest('.nav-dropdown');
    if (!parent) return;
    btn.addEventListener('click', (e) => {
      if (window.innerWidth >= 1024) {
        e.preventDefault();
        parent.classList.toggle('is-open');
      }
    });
    document.addEventListener('click', (e) => {
      if (!parent.contains(e.target)) {
        parent.classList.remove('is-open');
      }
    });
  });
}

function initFleetFilter() {
  const filterButtons = document.querySelectorAll('[data-fleet-filter]');
  const cards = document.querySelectorAll('[data-fleet-card]');
  const countEl = document.getElementById('fleet-visible-count');
  if (!filterButtons.length || !cards.length) return;

  function applyFilter(category) {
    let visible = 0;
    cards.forEach((card) => {
      const cardCat = card.getAttribute('data-fleet-category');
      const match = category === 'ALL' || cardCat === category;
      card.classList.toggle('hidden', !match);
      if (match) visible += 1;
    });

    if (countEl) {
      countEl.textContent = `${visible} vehicle configurations displayed`;
    }

    filterButtons.forEach((btn) => {
      const active = btn.getAttribute('data-fleet-filter') === category;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('bg-[#0B2342]', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('border-[#0B2342]', active);
      btn.classList.toggle('bg-white', !active);
      btn.classList.toggle('text-[#0B2342]', !active);
      btn.classList.toggle('border-slate-300', !active);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-fleet-filter'));
    });
  });
}

function initNetworkMaps() {
  const mapButtons = document.querySelectorAll('[data-map-target]');
  const mapFrame = document.getElementById('network-active-map');
  const mapTitle = document.getElementById('network-map-title');
  const mapLocation = document.getElementById('network-map-location');
  const mapRole = document.getElementById('network-map-role');

  if (!mapButtons.length || !mapFrame) return;

  mapButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-map-src');
      const title = btn.getAttribute('data-map-title');
      const location = btn.getAttribute('data-map-location');
      const role = btn.getAttribute('data-map-role');

      if (src) mapFrame.src = src;
      if (mapTitle && title) mapTitle.textContent = title;
      if (mapLocation && location) mapLocation.textContent = location;
      if (mapRole && role) mapRole.textContent = role;

      mapButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('border-[#155AA8]', isActive);
        b.classList.toggle('bg-[#0B2342]', isActive);
        b.classList.toggle('text-white', isActive);
        b.classList.toggle('bg-white', !isActive);
        b.classList.toggle('text-[#0B2342]', !isActive);
        b.classList.toggle('border-slate-200', !isActive);
      });
    });
  });
}

// Pre-select service on Quote page if ?service=... is passed
function initQuotePreselect() {
  const serviceSelect = document.getElementById('quote-service-required');
  if (!serviceSelect) return;
  const params = new URLSearchParams(window.location.search);
  const service = params.get('service');
  if (!service) return;

  const optionMatch = Array.from(serviceSelect.options).find(
    (opt) => opt.value.toLowerCase() === service.toLowerCase()
  );
  if (optionMatch) {
    serviceSelect.value = optionMatch.value;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFleetFilter();
  initNetworkMaps();
  initQuotePreselect();
});
