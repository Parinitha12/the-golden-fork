/**
 * THE GOLDEN FORK - INTERACTIVE SCRIPTS
 * Vanilla JS implementations for premium UI interactions, scroll observers, carousel, lightbox, and validated forms.
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. STICKY HEADER & SCROLL STATE
       ========================================================================== */
    const header = document.querySelector('.site-header');
    const backToTopBtn = document.getElementById('backToTopBtn');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        
        // Sticky Header scroll state
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Back to top button visibility
        if (scrollY > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    // Back to top click handler
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    /* ==========================================================================
       2. MOBILE DRAWER NAVIGATION
       ========================================================================== */
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const closeDrawerBtn = document.getElementById('closeDrawer');
    const mobileDrawer = document.getElementById('mobileNavDrawer');
    
    // Create Backdrop Element dynamically
    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    document.body.appendChild(backdrop);

    function openDrawer() {
        mobileDrawer.classList.add('open');
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock body scroll
    }

    function closeDrawer() {
        mobileDrawer.classList.remove('open');
        backdrop.classList.remove('active');
        document.body.style.overflow = ''; // Unlock body scroll
    }

    mobileNavToggle.addEventListener('click', openDrawer);
    closeDrawerBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);

    // Close drawer when clicking a link
    const drawerLinks = document.querySelectorAll('.drawer-link, .drawer-cta');
    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeDrawer();
        });
    });

    /* ==========================================================================
       3. NAVIGATION ACTIVE LINK ACCORDING TO VIEWPORT (INTERSECTION OBSERVER)
       ========================================================================== */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const navObserverOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px', // Trigger when section is in the middle viewport area
        threshold: 0
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                // Update Desktop Links
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                // Update Mobile Drawer Links
                drawerLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => {
        navObserver.observe(section);
    });

    /* ==========================================================================
       4. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const revealObserverOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px', // Trigger slightly before entering view
        threshold: 0.15
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, revealObserverOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* ==========================================================================
       5. ANIMATED STATISTICS COUNT-UP (INTERSECTION OBSERVER)
       ========================================================================== */
    const statsSection = document.querySelector('.stats-container');
    const statNumbers = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    function animateStats() {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds
            const stepTime = 30; // 30ms step intervals
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target.toLocaleString();
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(current).toLocaleString();
                }
            }, stepTime);
        });
    }

    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !statsAnimated) {
                    animateStats();
                    statsAnimated = true;
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statsObserver.observe(statsSection);
    }

    /* ==========================================================================
       6. DYNAMIC MENU FILTERING
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item-card');
    const menuGrid = document.querySelector('.menu-grid');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update Active Filter Class
            filterButtons.forEach(button => button.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            // Quick Fade Out
            menuGrid.style.opacity = '0';

            setTimeout(() => {
                menuItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    if (filterValue === 'all' || category === filterValue) {
                        item.classList.remove('hide');
                    } else {
                        item.classList.add('hide');
                    }
                });

                // Fade In back
                menuGrid.style.opacity = '1';
            }, 300);
        });
    });

    /* ==========================================================================
       7. MASONRY GALLERY LIGHTBOX
       ========================================================================== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxCategory = document.getElementById('lightboxCategory');
    const lightboxTitle = document.getElementById('lightboxTitle');

    let currentGalleryIndex = 0;
    const galleryData = Array.from(galleryItems).map(item => ({
        src: item.querySelector('.gallery-img').getAttribute('src'),
        alt: item.querySelector('.gallery-img').getAttribute('alt'),
        title: item.getAttribute('data-title'),
        category: item.getAttribute('data-category')
    }));

    function showLightbox(index) {
        currentGalleryIndex = index;
        const currentData = galleryData[currentGalleryIndex];
        
        lightboxImg.setAttribute('src', currentData.src);
        lightboxImg.setAttribute('alt', currentData.alt);
        lightboxCategory.textContent = currentData.category;
        lightboxTitle.textContent = currentData.title;

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function hideLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        lightboxImg.setAttribute('src', ''); // Clear source to stop loading
    }

    function showNextImage() {
        let nextIndex = currentGalleryIndex + 1;
        if (nextIndex >= galleryData.length) nextIndex = 0;
        showLightbox(nextIndex);
    }

    function showPrevImage() {
        let prevIndex = currentGalleryIndex - 1;
        if (prevIndex < 0) prevIndex = galleryData.length - 1;
        showLightbox(prevIndex);
    }

    // Attach Click Events to Gallery Cards
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            showLightbox(index);
        });
    });

    lightboxClose.addEventListener('click', hideLightbox);
    lightboxNext.addEventListener('click', showNextImage);
    lightboxPrev.addEventListener('click', showPrevImage);

    // Close on backdrop click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            hideLightbox();
        }
    });

    // Keyboard Navigation for Lightbox
    window.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            hideLightbox();
        } else if (e.key === 'ArrowRight') {
            showNextImage();
        } else if (e.key === 'ArrowLeft') {
            showPrevImage();
        }
    });

    /* ==========================================================================
       8. TESTIMONIALS CAROUSEL (AUTO-SLIDING)
       ========================================================================== */
    const carousel = document.getElementById('testimonialCarousel');
    const slides = document.querySelectorAll('.testimonial-slide');
    const dotsContainer = document.getElementById('carouselDots');
    let carouselIndex = 0;
    let autoSlideInterval;

    // Generate Dots dynamically
    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = `dot ${i === 0 ? 'active' : ''}`;
        dot.setAttribute('aria-label', `Go to testimonial slide ${i + 1}`);
        dot.addEventListener('click', () => {
            goToSlide(i);
            resetAutoSlide();
        });
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    function updateCarouselPosition() {
        carousel.style.transform = `translateX(-${carouselIndex * 100}%)`;
        
        // Update active dot
        dots.forEach((dot, index) => {
            if (index === carouselIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function goToSlide(index) {
        carouselIndex = index;
        updateCarouselPosition();
    }

    function nextSlide() {
        carouselIndex++;
        if (carouselIndex >= slides.length) {
            carouselIndex = 0;
        }
        updateCarouselPosition();
    }

    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 5000); // Swipe every 5 seconds
    }

    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }

    // Touch Swipe support for Testimonial Carousel
    let startX = 0;
    let endX = 0;
    
    carousel.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        clearInterval(autoSlideInterval); // Stop sliding during swipe
    }, {passive: true});

    carousel.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        const diffX = startX - endX;

        if (Math.abs(diffX) > 50) {
            if (diffX > 0) {
                // Swipe Left -> next
                carouselIndex++;
                if (carouselIndex >= slides.length) carouselIndex = 0;
            } else {
                // Swipe Right -> prev
                carouselIndex--;
                if (carouselIndex < 0) carouselIndex = slides.length - 1;
            }
            updateCarouselPosition();
        }
        startAutoSlide(); // Resume sliding
    });

    startAutoSlide();

    /* ==========================================================================
       9. RESERVATION FORM VALIDATION & CONFIRMATION
       ========================================================================== */
    const resForm = document.getElementById('reservationForm');
    const successOverlay = document.getElementById('reservationSuccessOverlay');
    const successSummary = document.getElementById('successSummary');
    const successCloseBtn = document.getElementById('successCloseBtn');

    // Date Restriction: Set minimum date to today
    const dateInput = document.getElementById('resDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    // Form inputs validation watcher
    const formInputs = resForm.querySelectorAll('input[required], select[required]');
    
    formInputs.forEach(input => {
        input.addEventListener('blur', () => validateInput(input));
        input.addEventListener('input', () => {
            if (input.parentElement.classList.contains('invalid')) {
                validateInput(input);
            }
        });
    });

    function validateInput(input) {
        let isValid = true;
        const parent = input.parentElement;

        if (!input.value.trim()) {
            isValid = false;
        } else if (input.type === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            isValid = emailRegex.test(input.value.trim());
        } else if (input.type === 'tel') {
            // Simple generic phone format check (at least 10 chars)
            const cleaned = input.value.replace(/\D/g, '');
            isValid = cleaned.length >= 10;
        }

        if (isValid) {
            parent.classList.remove('invalid');
        } else {
            parent.classList.add('invalid');
        }

        return isValid;
    }

    resForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let isFormValid = true;

        formInputs.forEach(input => {
            const isInputValid = validateInput(input);
            if (!isInputValid) {
                isFormValid = false;
            }
        });

        if (isFormValid) {
            // Extract values for summary
            const nameVal = document.getElementById('resName').value;
            const guestsVal = document.getElementById('resGuests').options[document.getElementById('resGuests').selectedIndex].text;
            const dateVal = document.getElementById('resDate').value;
            const timeVal = document.getElementById('resTime').options[document.getElementById('resTime').selectedIndex].text;

            // Formatted Date
            const dateObj = new Date(dateVal);
            const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

            // Create Confirmation Summary Markup
            successSummary.innerHTML = `
                <div class="success-summary-item"><strong>Guest Name:</strong> ${nameVal}</div>
                <div class="success-summary-item"><strong>Party Size:</strong> ${guestsVal}</div>
                <div class="success-summary-item"><strong>Dining Date:</strong> ${formattedDate}</div>
                <div class="success-summary-item"><strong>Dining Time:</strong> ${timeVal}</div>
                <div class="success-summary-item"><strong>Status:</strong> Confirmed (Mocked)</div>
            `;

            // Display Success State Overlay
            successOverlay.classList.add('active');
        }
    });

    successCloseBtn.addEventListener('click', () => {
        successOverlay.classList.remove('active');
        resForm.reset();
        
        // Clear all validation styles
        formInputs.forEach(input => {
            input.parentElement.classList.remove('invalid');
        });
    });

    /* ==========================================================================
       10. NEWSLETTER FORM VALIDATION
       ========================================================================== */
    const newsletterForm = document.getElementById('newsletterForm');
    const newsEmail = document.getElementById('newsEmail');
    const newsSuccess = document.getElementById('newsletterSuccess');

    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailVal = newsEmail.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (emailRegex.test(emailVal)) {
            newsletterForm.classList.remove('invalid');
            newsSuccess.style.display = 'block';
            newsEmail.value = '';
            
            // Auto hide success text after 5s
            setTimeout(() => {
                newsSuccess.style.display = 'none';
            }, 5000);
        } else {
            newsletterForm.classList.add('invalid');
        }
    });

    newsEmail.addEventListener('input', () => {
        newsletterForm.classList.remove('invalid');
    });

});
