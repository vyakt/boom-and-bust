import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initScrolly(): void {
  const sections = document.querySelectorAll<HTMLElement>('.scrolly');
  if (!sections.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(max-width: 720px)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  for (const section of sections) {
    const steps = Array.from(section.querySelectorAll<HTMLElement>('.step'));
    if (!section.querySelector('.scrolly-figure') || !steps.length) continue;
    section.classList.add('scrolly-enhanced');
    for (const step of steps) {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 65%',
        end: 'bottom 65%',
        onToggle: (self) => {
          if (self.isActive) activate(section, Number(step.dataset.step));
        },
      });
    }
  }
}

function activate(section: HTMLElement, idx: number): void {
  for (const el of section.querySelectorAll<Element>('[data-step]')) {
    const s = Number(el.getAttribute('data-step'));
    el.classList.toggle('is-active', s === idx);
    el.classList.toggle('is-past', s < idx);
  }
  for (const step of section.querySelectorAll<HTMLElement>('.step')) {
    step.classList.toggle('is-current', Number(step.dataset.step) === idx);
  }
}
