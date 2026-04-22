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
    // Only setup mobile menu on mobile devices
    if (window.innerWidth <= 768) {
      setupMobileMenu(navMenu);
    }

    // Re-setup on resize
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth <= 768) {
          setupMobileMenu(navMenu);
        } else {
          // Reset to desktop structure
          resetDesktopMenu(navMenu);
        }
      }, 250);
    });

    // Open menu function
    const openMenu = () => {
      if (window.innerWidth <= 768) {
        navMenu.classList.add('mobile-open');
        document.body.style.overflow = 'hidden';
        
        // Show overlay
        const overlay = document.querySelector('.mobile-menu-overlay');
        if (overlay) {
          overlay.classList.add('active');
        }
      }
    };

    // Close menu function
    const closeMenu = () => {
      navMenu.classList.remove('mobile-open');
      document.body.style.overflow = '';
      
      // Hide overlay
      const overlay = document.querySelector('.mobile-menu-overlay');
      if (overlay) {
        overlay.classList.remove('active');
      }
    };

    // Toggle menu button click
    mobileBtn.addEventListener('click', openMenu);

    // Close button handler (delegated)
    navMenu.addEventListener('click', (e) => {
      if (e.target.classList.contains('mobile-menu-close')) {
        closeMenu();
      }
    });

    // Close on nav link click
    navMenu.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-link')) {
        // Allow the link to navigate first, then close menu after a short delay
        setTimeout(() => {
          closeMenu();
        }, 100);
      }
    });

    // Close on overlay click
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('mobile-menu-overlay')) {
        closeMenu();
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

/**
 * Sets up the mobile menu structure with header, content, and footer
 * @param {HTMLElement} navMenu
 */
function setupMobileMenu(navMenu) {
  // Check if already set up
  if (navMenu.querySelector('.mobile-menu-header')) return;

  // Create overlay if it doesn't exist
  if (!document.querySelector('.mobile-menu-overlay')) {
    const overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    document.body.appendChild(overlay);
  }

  // Get existing nav links and clone them to preserve all attributes
  const existingLinks = Array.from(navMenu.querySelectorAll('.nav-link')).map(link => link.cloneNode(true));

  // Clear the nav menu
  navMenu.innerHTML = '';

  // Create mobile menu header
  const header = document.createElement('div');
  header.className = 'mobile-menu-header';
  header.innerHTML = `
    <div class="mobile-menu-logo">
      <img src="assets/icons/logo.jpg" alt="Annai AC Works">
    </div>
    <button class="mobile-menu-close" aria-label="Close menu">×</button>
  `;

  // Create mobile menu content wrapper
  const content = document.createElement('div');
  content.className = 'mobile-menu-content';

  // Create main navigation section
  const mainNav = document.createElement('div');
  mainNav.className = 'mobile-menu-main';

  // Add cloned links back (preserves href and all attributes)
  existingLinks.forEach(link => {
    mainNav.appendChild(link);
  });

  // Create footer section
  const footer = document.createElement('div');
  footer.className = 'mobile-menu-footer';
  footer.innerHTML = `
    <div class="mobile-menu-footer-title">Quick Access</div>
    <div class="mobile-menu-footer-links">
      <a href="tel:+919842170448" class="mobile-footer-link">
        <svg class="mobile-footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
        </svg>
        Call Us
      </a>
      <a href="https://wa.me/919842170448" class="mobile-footer-link">
        <svg class="mobile-footer-icon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/>
        </svg>
        WhatsApp
      </a>
      <a href="contact.html" class="mobile-footer-link">
        <svg class="mobile-footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
        Contact Form
      </a>
    </div>
  `;

  // Assemble the structure
  content.appendChild(mainNav);
  content.appendChild(footer);
  navMenu.appendChild(header);
  navMenu.appendChild(content);
}

/**
 * Resets the navigation menu to desktop structure
 * @param {HTMLElement} navMenu
 */
function resetDesktopMenu(navMenu) {
  // Check if it's in mobile structure
  if (!navMenu.querySelector('.mobile-menu-header')) return;

  // Get the nav links from mobile structure
  const links = Array.from(navMenu.querySelectorAll('.nav-link'));

  // Clear everything
  navMenu.innerHTML = '';

  // Add links back directly
  links.forEach(link => {
    navMenu.appendChild(link);
  });

  // Remove overlay
  const overlay = document.querySelector('.mobile-menu-overlay');
  if (overlay) {
    overlay.remove();
  }

  // Reset body overflow
  document.body.style.overflow = '';
}
