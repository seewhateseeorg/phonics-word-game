'use strict';

const banner = document.querySelector('[data-english-scenes]');
let touchStart;
let navigating = false;

banner?.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.pointerType === 'mouse' || event.target.closest('a')) return;
  touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  banner.setPointerCapture(event.pointerId);
});

banner?.addEventListener('pointercancel', () => { touchStart = undefined; });
banner?.addEventListener('pointerup', event => {
  if (touchStart?.id !== event.pointerId) return;
  const horizontal = event.clientX - touchStart.x;
  const vertical = event.clientY - touchStart.y;
  touchStart = undefined;
  if (navigating || Math.abs(horizontal) < 44 || Math.abs(horizontal) < Math.abs(vertical) * 1.35) return;

  const direction = horizontal < 0 ? 'next' : 'previous';
  const destination = banner.querySelector('[data-direction="' + direction + '"]').href;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.location.assign(destination);
    return;
  }
  navigating = true;
  banner.style.setProperty('--slide-distance', horizontal < 0 ? '-48px' : '48px');
  banner.classList.add('slide-out');
  window.setTimeout(() => window.location.assign(destination), 160);
});

window.addEventListener('pageshow', () => {
  navigating = false;
  banner?.classList.remove('slide-out');
});
