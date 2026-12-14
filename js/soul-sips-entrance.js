// Run the ornament only while its link is visible. Navigation works without JS.
(() => {
  const door = document.querySelector('#read-play .sip-door');
  if (!door || !('IntersectionObserver' in window)) return;
  let visible = false;
  const sync = () => door.classList.toggle('sip-awake', visible && !document.hidden);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(door);
  document.addEventListener('visibilitychange', sync);
})();
