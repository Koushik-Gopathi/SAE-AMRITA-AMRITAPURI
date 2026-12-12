// Scrolling helpers that cooperate with Lenis smooth scrolling.
// The home page runs Lenis, which cancels the browser's own smooth scroll
// (scrollIntoView / scrollTo with behavior 'smooth'), so links stopped part-way.
// When Lenis is active we ask it to scroll; otherwise we fall back to the browser.

let lenis = null

// Keep section headings clear of the fixed nav.
function navOffset() {
  const nav = document.querySelector('.nav')
  return -Math.round(nav ? nav.getBoundingClientRect().bottom : 76)
}

export function setLenis(instance) {
  lenis = instance
}

export function scrollToElement(el) {
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: navOffset(), duration: 1.2 })
    return
  }
  const top = el.getBoundingClientRect().top + window.scrollY + navOffset()
  window.scrollTo({ top, behavior: 'smooth' })
}

// Scroll to an absolute page offset (used by scroll-driven sections to jump to a step).
export function scrollToY(y, { immediate = false, duration = 1 } = {}) {
  if (lenis) {
    lenis.scrollTo(y, { immediate, duration })
    return
  }
  window.scrollTo({ top: y, behavior: immediate ? 'instant' : 'smooth' })
}

export function scrollToTop({ smooth = true } = {}) {
  if (lenis) {
    lenis.scrollTo(0, { immediate: !smooth, duration: 1.2 })
    return
  }
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
}

