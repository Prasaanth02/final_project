# Annai Air Conditioner - MPA Layout

This repository contains the strict Multi-Page Application (MPA) layout for Annai Air Conditioner. 
The static site has been optimized for performance, scalability, and maintainability.

## Structure

```
project/
│
├── index.html
├── gallery.html
├── reviews.html
├── contact.html
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── assets/
│   ├── images/
│   └── icons/
│
└── README.md
```

## Features
- **Strict MPA**: Pure HTML5 files linked together efficiently without SPA libraries. No inline CSS/JS.
- **Shared CSS/JS**: All pages strictly use `css/style.css` and `js/script.js`.
- **Intelligent Navbar**: 
    - Smooth hover animations and custom mobile hamburger toggle.
    - Dynamic `.active` link highlighting via `IntersectionObserver` on `index.html`.
    - Static active links initialized properly on sub-pages.
- **Interactive UI Components**: 
    - Custom fluid glassmorphism design.
    - Horizontal snapping scroll on `.reviews-horizontal-scroll` for mobile and desktop.
    - Responsive equal-sized CSS grid layout in `gallery.html`.

## Deployment
This project is deployable to **GitHub Pages**, **Vercel**, **Netlify**, or any basic web server out of the box. Just copy the root folder.
