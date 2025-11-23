// Main JavaScript for Stripe clone

// Simple scroll reveal animation
function initScrollReveal() {
  const elements = document.querySelectorAll('.fade-in');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  elements.forEach(element => {
    observer.observe(element);
  });
}

// Scroll reveal for sections with .in-view class
function initSectionReveal() {
  // Observe main sections
  const mainSections = document.querySelectorAll('section');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  });
  
  mainSections.forEach(section => {
    sectionObserver.observe(section);
  });
  
  // Observe specific elements
  const elements = document.querySelectorAll('.feature-row, .deepdive__inner, .solutions__grid, .case-study__inner, .pricing__grid, .final-cta__inner');
  const elementObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  });
  
  elements.forEach(element => {
    elementObserver.observe(element);
  });
}

// Mobile navigation toggle
function initMobileNav() {
  const nav = document.querySelector('.nav');
  const navInner = document.querySelector('.nav__inner');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');
  const actions = document.querySelector('.nav__actions');

  if (!toggle || (!nav && !navInner) || !links || !actions) return;

  const root = nav || navInner;

  const openNav = () => {
    root.classList.add('nav--open');
    toggle.setAttribute('aria-expanded', 'true');
  };

  const closeNav = () => {
    root.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  const isOpen = () => root.classList.contains('nav--open');

  toggle.setAttribute('type', 'button');
  toggle.setAttribute('aria-controls', 'nav-menu');
  toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    isOpen() ? closeNav() : openNav();
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!root.contains(e.target) && isOpen()) closeNav();
  });

  // Close on ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) closeNav();
  });

  // Close when clicking any nav link/action link
  root.querySelectorAll('.nav__link, .nav__actions a, .nav__actions .btn')
    .forEach(el => el.addEventListener('click', () => closeNav()));
}

// Smooth scroll for anchor links
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#' && href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  });
}

// Add fade-in class to sections for scroll reveal
function addFadeInClasses() {
  const sections = document.querySelectorAll('section');
  sections.forEach((section, index) => {
    if (index > 0) { // Skip first section (hero)
      section.classList.add('fade-in');
    }
  });
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  addFadeInClasses();
  initScrollReveal();
  initSectionReveal();
  initMobileNav();
  initSmoothScroll();
});

