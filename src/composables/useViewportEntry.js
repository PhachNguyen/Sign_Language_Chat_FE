import { onBeforeUnmount, onMounted } from 'vue'

export function useViewportEntry(target, onEntry, { threshold = 0, rootMargin = '0px' } = {}) {
  let observer

  onMounted(() => {
    const element = target.value
    if (!element) return

    if (
      !window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      onEntry()
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold))
          return
        observer.disconnect()
        onEntry()
      },
      { threshold, rootMargin },
    )
    observer.observe(element)
  })

  onBeforeUnmount(() => observer?.disconnect())
}
