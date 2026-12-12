// Cards get a soft red glow that follows the mouse while it is over them.
// One listener for the whole page: it writes the pointer position into the
// hovered card's --mx / --my, and the glow itself is CSS (see index.css).
export const SPOTLIGHT_SELECTOR = [
  '.season',
  '.club-tile',
  '.club-list__item',
  '.club-item-card',
  '.vortex-legacy__year',
  '.club-contact a',
  '.timeline__card',
  '.triumph',
  '.project',
].join(',')

export function initSpotlight() {
  if (typeof window === 'undefined') return
  // Only for real mice/trackpads; touch screens have no hover.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

  let frame = 0
  let last = null

  window.addEventListener(
    'pointermove',
    (e) => {
      last = e
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const card = last.target instanceof Element ? last.target.closest(SPOTLIGHT_SELECTOR) : null
        if (!card) return
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${last.clientX - r.left}px`)
        card.style.setProperty('--my', `${last.clientY - r.top}px`)
      })
    },
    { passive: true }
  )
}
