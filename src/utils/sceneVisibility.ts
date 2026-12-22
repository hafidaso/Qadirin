// Restart on demand when the canvas returns. Never keep a frame loop alive off screen.
export function watchScene(stage: HTMLElement, change: (visible: boolean) => void) {
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(([entry]) => change(entry.isIntersecting));
  observer.observe(stage);
  return observer;
}
