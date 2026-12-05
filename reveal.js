(function () {
    // no animation for people who asked their system for reduced motion (content is just visible)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    // lets the CSS hide the blocks right away, before the first paint (no flash)
    document.documentElement.classList.add('js-reveal');

    // keep in sync with the selector list in css.css
    var SELECTOR = '.main_panel > :is(.people, .arts, .works_filters, .works_carousel, .works_dots, .content_card), [data-reveal]'
    function reveal(el, delay) {
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('reveal_anim', 'is_revealed');
        // once finished, drop the helper class so the element's own transitions work again
        setTimeout(function () {
            el.classList.remove('reveal_anim');
            el.style.transitionDelay = '';
        }, 900 + delay);
    }

    document.addEventListener('DOMContentLoaded', function () {
        var observer = new IntersectionObserver(function (entries) {
            var visible = entries.filter(function (e) { return e.isIntersecting; });

            // blocks that appear together come in one after another
            visible.sort(function (a, b) {
                return a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
            });

            visible.forEach(function (entry, i) {
                reveal(entry.target, Math.min(i, 4) * 100);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

        document.querySelectorAll(SELECTOR).forEach(function (el) { observer.observe(el); });
    });
})();