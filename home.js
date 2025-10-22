// Home Page JavaScript
document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    LanguageManager.translatePage();
    initHeroSlider();
    loadPopularHotels();
    initMobileMenu();
});

// Language Switcher Initialization
function initLanguageSwitcher() {
    const langButtons = document.querySelectorAll('.lang-btn');
    
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            if (LanguageManager.setLanguage(lang)) {
                LanguageManager.translatePage();
                // Reload hotels with new language
                loadPopularHotels();
            }
        });
    });
}

// Hero Slider Functionality
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero__slide');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    const dotsContainer = document.getElementById('sliderDots');
    let currentSlide = 0;
    let slideInterval;

    // Create dots
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.className = `hero__dot ${index === 0 ? 'hero__dot--active' : ''}`;
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.hero__dot');

    function goToSlide(n) {
        slides[currentSlide].classList.remove('hero__slide--active');
        dots[currentSlide].classList.remove('hero__dot--active');

        currentSlide = (n + slides.length) % slides.length;

        slides[currentSlide].classList.add('hero__slide--active');
        dots[currentSlide].classList.add('hero__dot--active');
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        goToSlide(currentSlide - 1);
    }

    function startAutoSlide() {
        slideInterval = setInterval(nextSlide, 5000);
    }

    function stopAutoSlide() {
        clearInterval(slideInterval);
    }

    // Event listeners
    nextBtn.addEventListener('click', () => {
        nextSlide();
        stopAutoSlide();
        startAutoSlide();
    });

    prevBtn.addEventListener('click', () => {
        prevSlide();
        stopAutoSlide();
        startAutoSlide();
    });

    // Start automatic sliding
    startAutoSlide();

    // Pause on hover
    const heroSlider = document.querySelector('.hero__slider');
    heroSlider.addEventListener('mouseenter', stopAutoSlide);
    heroSlider.addEventListener('mouseleave', startAutoSlide);
}

// Load Popular Hotels
async function loadPopularHotels() {
    const grid = document.getElementById('popularHotelsGrid');

    try {
        const hotels = await API.getPopularHotels(6);
        
        if (hotels.length === 0) {
            grid.innerHTML = '<p class="no-results">No hotels available at the moment.</p>';
            return;
        }

        grid.innerHTML = hotels.map((hotel, index) => createHotelCard(hotel, index)).join('');

        // Add click event to hotel cards
        document.querySelectorAll('.hotel-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const hotelId = e.currentTarget.dataset.hotelId;
                window.location.href = `details.html?id=${hotelId}`;
            });
        });

    } catch (error) {
        grid.innerHTML = `
            <div class="error-message show">
                <p>Unable to load hotels. Please try again later.</p>
            </div>
        `;
    }
}

// Create Hotel Card HTML
function createHotelCard(hotel, index) {
    const lang = LanguageManager.getCurrentLanguage() || 'en';
    const hotelName = typeof hotel.name === 'object' ? (hotel.name[lang] || hotel.name.en) : hotel.name;
    const hotelLocation = typeof hotel.location === 'object' ? (hotel.location[lang] || hotel.location.en) : hotel.location;
    const topRatedText = LanguageManager.translate('card.topRated');
    const perNightText = LanguageManager.translate('card.perNight');
    const viewDetailsText = LanguageManager.translate('card.viewDetails');
    
    return `
        <div class="hotel-card card stagger-item" data-hotel-id="${hotel.id}" style="animation-delay: ${index * 0.1}s">
            <div class="hotel-card__image-wrapper">
                <img src="${hotel.images[0]}" alt="${hotelName}" class="hotel-card__image">
                ${hotel.rating >= 4.8 ? `<span class="hotel-card__badge">${topRatedText}</span>` : ''}
            </div>
            <div class="hotel-card__content">
                <div class="hotel-card__header">
                    <h3 class="hotel-card__name">${hotelName}</h3>
                    <div class="hotel-card__rating">
                        <span>⭐</span>
                        <span>${hotel.rating}</span>
                    </div>
                </div>
                <p class="hotel-card__location">📍 ${hotelLocation}</p>
                <div class="hotel-card__footer">
                    <div class="hotel-card__price-wrapper">
                        <span class="hotel-card__price">$${hotel.price}</span>
                        <span class="hotel-card__price-label">${perNightText}</span>
                    </div>
                    <button class="btn btn--secondary">${viewDetailsText}</button>
                </div>
            </div>
        </div>
    `;
}

// Mobile Menu Toggle
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const menu = document.querySelector('.header__menu');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            menu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.header__link').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                menu.classList.remove('active');
            });
        });
    }
}

