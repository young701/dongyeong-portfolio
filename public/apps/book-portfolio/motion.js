// Keep the recorded value readable throughout the reveal.
export function initMetricMotion() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const values = '.work-stats dd,.time-result,.type-outcome,.traffic-table strong,.result-emphasis,.contribution,.bar-comparison b';
  const charts = '.bar-track i,.growth-line svg path:nth-child(2)';
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (preference.matches) continue;
      let frames = [{ opacity: .45 }, { opacity: 1 }];
      if (target.matches('.bar-track i')) frames = [{ transform:'scaleX(0)' }, { transform:'scaleX(1)' }];
      if (target.matches('.growth-line path')) {
        const length = target.getTotalLength();
        frames = [{ strokeDasharray:String(length),strokeDashoffset:length },{ strokeDasharray:String(length),strokeDashoffset:0 }];
      }
      target.animate(frames, { duration:720, easing:'cubic-bezier(.22,1,.36,1)' });
    }
  }, { threshold:.2, rootMargin:'-95px 0px -52px 0px' });
  document.querySelectorAll(values + ',' + charts).forEach(element => observer.observe(element));
  return () => observer.disconnect();
}
