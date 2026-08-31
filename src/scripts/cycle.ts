/**
 * Syncs the /pattern/ cycle diagram with the phase sections as the reader
 * scrolls, and lets a band be clicked to jump to its section. Progressive
 * enhancement only: without this, every band renders at full strength.
 */
export function initCycle(): void {
  const figure = document.querySelector<HTMLElement>('.cycle-diagram');
  if (!figure) return;

  const bands = Array.from(figure.querySelectorAll<SVGGElement>('.cycle-band'));
  const sections = bands
    .map((b) => document.getElementById(b.dataset.phase ?? ''))
    .filter((el): el is HTMLElement => el !== null);
  if (bands.length === 0 || sections.length !== bands.length) return;

  figure.classList.add('cycle-enhanced');

  const activate = (idx: number) => {
    bands.forEach((band, i) => {
      band.classList.toggle('is-active', i === idx);
      band.classList.toggle('is-past', i < idx);
    });
  };

  bands.forEach((band, i) => {
    band.addEventListener('click', () => {
      sections[i].scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
      activate(i);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      activate(sections.indexOf(visible.target as HTMLElement));
    },
    { rootMargin: '-25% 0px -55% 0px' },
  );
  sections.forEach((s) => observer.observe(s));

  activate(0);
}
