type Data = Record<string, string | number>;
type AnalyticsWindow = Window & { umami?: { track(name: string, data: Data): unknown } };

export function track(name: string, data: Data, host: Window = window) {
  try {
    // The homepage globe uses its same-origin parent's tracker, never a second tag.
    const umami = (host as AnalyticsWindow).umami;
    if (umami) Promise.resolve(umami.track(name, data)).catch(() => {});
  } catch {
    // Blocked analytics or a cross-origin embed must not interrupt navigation.
  }
}

export function storyEvents(prose: HTMLElement) {
  const path = location.pathname;
  track('crisis-view', { path });
  prose.addEventListener('click', event => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!(link instanceof HTMLAnchorElement) || link.origin !== location.origin) return;
    if (!/^\/boom-and-bust\/(crashes|episodes)\/[^/]+\/?$/.test(link.pathname)) return;
    track('related-crisis-click', {
      path, destination: link.pathname, placement: link.closest('.story-links') ? 'related' : 'inline',
    });
  });

  // Measure the bottom edge of the viewport against the story, excluding recommendations.
  const related = prose.querySelector('.story-links');
  let next = 25;
  let pending = false;
  function measure() {
    pending = false;
    const bounds = prose.getBoundingClientRect();
    const end = related?.getBoundingClientRect().top ?? bounds.bottom;
    if (end <= bounds.top || document.hidden) return;
    const depth = 100 * (innerHeight - bounds.top) / (end - bounds.top);
    while (next <= 100 && depth >= next) {
      track('reading-depth', { path, percent: next });
      next += 25;
    }
    if (next > 100) window.removeEventListener('scroll', schedule);
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(measure);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  schedule();
}
