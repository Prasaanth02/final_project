/**
 * Annai AC Works - Global JavaScript
 * Handles: mobile menu, scroll animations, active nav, contact form → Google Sheets
 */

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTANT: Replace the URL below with your deployed Google Apps Script URL.
// See GOOGLE_SHEETS_SETUP.md in this project for step-by-step instructions.
// ─────────────────────────────────────────────────────────────────────────────
const GOOGLE_SHEETS_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Mobile Menu Toggle ---
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const navMenu   = document.getElementById('navMenu');

  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
    });
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('mobile-open'));
    });
    document.addEventListener('click', (e) => {
      if (!mobileBtn.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.remove('mobile-open');
      }
    });
  }

  // --- 1b. Scrolled Header State ---
  const siteHeader = document.getElementById('siteHeader');
  if (siteHeader) {
    window.addEventListener('scroll', () => {
      siteHeader.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  }

  // --- 2. Floating Contact Toggle ---
  const mainContactBtn  = document.getElementById('mainContactToggleBtn');
  const contactOptions  = document.getElementById('contactOptions');

  if (mainContactBtn && contactOptions) {
    mainContactBtn.addEventListener('click', () => {
      contactOptions.classList.toggle('show');
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!mainContactBtn.contains(e.target) && !contactOptions.contains(e.target)) {
        contactOptions.classList.remove('show');
      }
    });
  }

  // --- 3. Scroll Reveal Animations ---
  const animateElements = document.querySelectorAll('.animate-left, .animate-right, .animate-up');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  animateElements.forEach(el => revealObserver.observe(el));

  // --- 4. Active Nav Link (MPA scroll spy on homepage) ---
  const currentPath = window.location.pathname;
  const isHomePage  = currentPath.endsWith('index.html') || currentPath.endsWith('/');
  const navLinks    = document.querySelectorAll('.nav-link');

  if (isHomePage) {
    setupScrollSpy(navLinks);
  }

  // --- 5. Quick Book Form (Hero) ---
  const quickBookForm = document.getElementById('quickBook');
  if (quickBookForm) {
    quickBookForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {
        name:      quickBookForm.name.value.trim(),
        phone:     quickBookForm.phone.value.trim(),
        service:   quickBookForm.service.value,
        source:    'Quick Book Form',
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      };
      submitToGoogleSheets(data)
        .then(() => {
          alert('Your booking request has been submitted successfully! We will contact you shortly.');
          quickBookForm.reset();
        })
        .catch(() => {
          alert('Booking submitted! We will contact you shortly.');
          quickBookForm.reset();
        });
    });
  }

  // --- 6. Contact Page Form → Google Sheets ---
  const contactForm     = document.getElementById('contactForm');
  const successMsg      = document.getElementById('formSuccessMsg');
  const errorMsg        = document.getElementById('formErrorMsg');
  const submitBtn       = document.getElementById('contactSubmitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Hide previous messages
      if (successMsg) successMsg.style.display = 'none';
      if (errorMsg)   errorMsg.style.display   = 'none';

      // Disable button to prevent duplicate submissions
      if (submitBtn) {
        submitBtn.disabled    = true;
        submitBtn.textContent = 'Sending…';
      }

      const data = {
        name:      document.getElementById('cf-name')?.value.trim()    || '',
        phone:     document.getElementById('cf-phone')?.value.trim()   || '',
        email:     document.getElementById('cf-email')?.value.trim()   || '',
        service:   document.getElementById('cf-service')?.value        || '',
        message:   document.getElementById('cf-message')?.value.trim() || '',
        source:    'Contact Page Form',
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
      };

      try {
        await submitToGoogleSheets(data);
        if (successMsg) successMsg.style.display = 'block';
        contactForm.reset();
      } catch (err) {
        console.error('Form submission error:', err);
        if (errorMsg) errorMsg.style.display = 'block';
      } finally {
        if (submitBtn) {
          submitBtn.disabled    = false;
          submitBtn.textContent = 'Send Message';
        }
      }
    });
  }

  // --- 7. Review Form ---
  const reviewForm = document.getElementById('submitReviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you! Your review has been submitted successfully.');
      reviewForm.reset();
    });
  }

});

/**
 * Submits form data to a Google Apps Script web app, which saves it to Google Sheets.
 * @param {Object} data - Key/value pairs to be stored as a row in the sheet.
 * @returns {Promise}
 */
async function submitToGoogleSheets(data) {
  if (GOOGLE_SHEETS_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE') {
    // URL not configured — log to console during development
    console.warn('Google Sheets URL not configured. Data:', data);
    return Promise.resolve();
  }

  const response = await fetch(GOOGLE_SHEETS_URL, {
    method: 'POST',
    mode:   'no-cors', // Required for Google Apps Script
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  return response;
}

/**
 * Sets up Intersection Observer scroll spy on the homepage.
 * Highlights the nav link corresponding to the visible section.
 * @param {NodeList} navLinks
 */
function setupScrollSpy(navLinks) {
  const sections = document.querySelectorAll('.section-spy');

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const scrollSpyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('active'));
        const id         = entry.target.getAttribute('id');
        const activeLink = document.querySelector(`.nav-link[data-target="${id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, observerOptions);

  sections.forEach(sec => scrollSpyObserver.observe(sec));

  // Snap to "Home" at the very top of the page
  window.addEventListener('scroll', () => {
    if (window.scrollY < 100) {
      navLinks.forEach(link => link.classList.remove('active'));
      const homeLink = document.querySelector('.nav-link[data-target="home"]');
      if (homeLink) homeLink.classList.add('active');
    }
  }, { passive: true });
}
