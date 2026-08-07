document.addEventListener('DOMContentLoaded', () => {
  
  // === DYNAMIC PORTFOLIO GALLERIES (MOCK DATA USING PLACEHOLDERS) ===
  const galleries = {
    lifestyle: [
      { src: 'assets/projects/project2.png', title: 'Urban Moods — Lifestyle' },
      { src: 'assets/projects/project1.png', title: 'Concrete Spaces — Lifestyle' },
      { src: 'assets/projects/project3.png', title: 'Branding Studio — Lifestyle' }
    ],
    portrait: [
      { src: 'assets/projects/project1.png', title: 'Studio Silhouette — Portrait' },
      { src: 'assets/projects/project2.png', title: 'Tokyo Neon Portrait — Portrait' }
    ],
    travel: [
      { src: 'assets/projects/project2.png', title: 'Shibuya Nights — Travel' },
      { src: 'assets/projects/project1.png', title: 'Minimalist Architecture — Travel' }
    ],
    spaces: [
      { src: 'assets/projects/project1.png', title: 'Concrete Museum — Spaces' },
      { src: 'assets/projects/project3.png', title: 'Design Office Mockup — Spaces' }
    ],
    projects: [
      { src: 'assets/projects/project3.png', title: 'Cenoarte Set & Exhibition Design — Custom commercial spaces, museum displays, and set designs.' },
      { src: 'assets/projects/project4.png', title: 'Moana Glass Lahaina — Handcrafted hot-glass furnace sculptures and instructor work.' },
      { src: 'assets/projects/project1.png', title: 'MCG Surfboards — Brand graphics, apparel art, and custom board illustration.' },
      { src: 'assets/projects/project2.png', title: 'TheNewspaperAct — Interactive public art street installations and visual projects.' }
    ],
    series: [
      { src: 'assets/projects/project4.png', title: 'Chrome Surrealism — Series' },
      { src: 'assets/projects/project1.png', title: 'Geometric Shapes — Series' }
    ]
  };

  let currentGallery = [];
  let currentImageIndex = 0;

  // === MOBILE NAVIGATION MENU ===
  const menuToggle = document.querySelector('.menu-toggle');
  const navList = document.querySelector('.nav-list');
  const navLinks = document.querySelectorAll('.nav-link');

  if (menuToggle && navList) {
    menuToggle.addEventListener('click', () => {
      navList.classList.toggle('active');
      const spans = menuToggle.querySelectorAll('span');
      if (navList.classList.contains('active')) {
        spans[0].style.transform = 'translateY(8px) rotate(45deg)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'translateY(-8px) rotate(-45deg)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navList.classList.remove('active');
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  // === NAVIGATION ACTIVE LINK ON SCROLL ===
  const sections = document.querySelectorAll('section[id]');
  const highlightNav = () => {
    const scrollY = window.scrollY;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(link => link.classList.remove('active'));
          navLink.classList.add('active');
        } else {
          navLink.classList.remove('active');
        }
      }
    });
  };
  window.addEventListener('scroll', highlightNav);

  // === LIGHTBOX SLIDER GALLERY ===
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const lightboxCaption = document.querySelector('.lightbox-caption');
  const lightboxClose = document.querySelector('.lightbox-close');
  const arrowLeft = document.querySelector('.lightbox-arrow-left');
  const arrowRight = document.querySelector('.lightbox-arrow-right');
  const blurbs = document.querySelectorAll('.square-blurb');

  const updateLightboxImage = () => {
    if (currentGallery.length > 0) {
      const item = currentGallery[currentImageIndex];
      lightboxImg.style.opacity = '0';
      
      setTimeout(() => {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.title;
        lightboxCaption.textContent = item.title;
        lightboxImg.style.opacity = '1';
      }, 150);
    }
  };

  if (lightbox && lightboxImg && lightboxCaption && lightboxClose) {
    
    // Open Lightbox when clicking a category blurb
    blurbs.forEach(blurb => {
      blurb.addEventListener('click', () => {
        const category = blurb.getAttribute('data-category');
        currentGallery = galleries[category] || [];
        currentImageIndex = 0;
        
        if (currentGallery.length > 0) {
          updateLightboxImage();
          lightbox.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    // Close Lightbox
    const closeLightbox = () => {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => {
        lightboxImg.src = '';
        lightboxImg.alt = '';
        lightboxCaption.textContent = '';
      }, 300);
    };

    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    // Slider Controls
    const nextImage = () => {
      if (currentGallery.length > 0) {
        currentImageIndex = (currentImageIndex + 1) % currentGallery.length;
        updateLightboxImage();
      }
    };

    const prevImage = () => {
      if (currentGallery.length > 0) {
        currentImageIndex = (currentImageIndex - 1 + currentGallery.length) % currentGallery.length;
        updateLightboxImage();
      }
    };

    arrowRight.addEventListener('click', (e) => {
      e.stopPropagation();
      nextImage();
    });

    arrowLeft.addEventListener('click', (e) => {
      e.stopPropagation();
      prevImage();
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (lightbox.classList.contains('active')) {
        if (e.key === 'Escape') {
          closeLightbox();
        } else if (e.key === 'ArrowRight') {
          nextImage();
        } else if (e.key === 'ArrowLeft') {
          prevImage();
        }
      }
    });
  }

  // === CONTACT FORM HANDLING (MINIMALIST BANNER) ===
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.querySelector('.form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!name || !email || !subject || !message) {
        showStatus('Please fill in all fields.', 'error');
        return;
      }

      if (!validateEmail(email)) {
        showStatus('Please enter a valid email address.', 'error');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      setTimeout(() => {
        showStatus('Thank you! Your message has been sent successfully.', 'success');
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }, 1500);
    });

    const showStatus = (msg, type) => {
      formStatus.textContent = msg;
      formStatus.className = 'form-status'; 
      formStatus.classList.add(type);
      
      if (type === 'error') {
        setTimeout(() => {
          formStatus.style.display = 'none';
        }, 5000);
      }
    };

    const validateEmail = (email) => {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    };
  }
});
