// Modern scroll reveal: content reveals as it enters the viewport, in either direction.
(() => {
  const selectors = '.hero > div, .section, .sectionhead, .foodcard, .banner, .pagehead, .panel, .cartitem, .ordercard, .stat, .footerinner > div';
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      } else {
        // Re-arm when leaving viewport so the animation runs again on scroll-up/down.
        entry.target.classList.remove('revealed');
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  const observe = (root=document) => root.querySelectorAll(selectors).forEach(el => {
    if (!el.classList.contains('scroll-reveal')) el.classList.add('scroll-reveal');
    observer.observe(el);
  });
  document.addEventListener('DOMContentLoaded', () => {
    observe();
    const mo = new MutationObserver(mutations => mutations.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType === 1) { if (n.matches?.(selectors)) observe(n.parentNode || document); else observe(n); }
    })));
    mo.observe(document.body, {childList:true, subtree:true});
  });
})();
