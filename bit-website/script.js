// BIT website — minimal interactivity

document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('.toc a');
  const sections = document.querySelectorAll('section[id]');

  // Highlight active TOC link on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    },
    { rootMargin: '-20% 0% -60% 0%', threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
});
