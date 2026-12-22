/* ==========================================================================
   BIT — Interactive behavior
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Smooth-scroll for anchor links (fallback for browsers without scroll-behavior)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href").slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Highlight the active TOC link based on scroll position
  const sections = ["capabilities", "stack", "workspace", "philosophy", "start"];
  const tocLinks = sections.map((id) => document.querySelector(`.toc a[href="#${id}"]`));

  const observerOptions = {
    root: null,
    rootMargin: "-20% 0% -60% 0%",
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        tocLinks.forEach((link) => {
          if (link) {
            link.style.color = link.getAttribute("href") === `#${id}` ? "#e8e8ea" : "#6d7179";
            link.style.borderBottomColor =
              link.getAttribute("href") === `#${id}` ? "#00ff9d" : "transparent";
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // Typewriter animation for the hero command line
  const typewriterEl = document.getElementById("typewriter");
  const commandText = "echo \"I'm BIT.\"";
  let charIndex = 0;

  function type() {
    if (charIndex < commandText.length) {
      typewriterEl.textContent += commandText.charAt(charIndex);
      charIndex++;
      setTimeout(type, 60);
    }
  }

  // Start typing after a short delay
  setTimeout(type, 500);

  // Subtle reveal animation on scroll for cards
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { root: null, rootMargin: "0% 0% -10% 0%", threshold: 0 }
  );

  document.querySelectorAll(".card").forEach((card) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(12px)";
    card.style.transition = "opacity 0.5s ease, transform 0.5s ease";
    revealObserver.observe(card);
  });
});
