// Hotels Page JavaScript
document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    LanguageManager.translatePage();
    initHotelsPage();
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
                // Reload hotels and filters with new language
                initHotelsPage();
            }
        });
    });
}

let allHotels = [];
let filteredHotels = [];

async function initHotelsPage() {
    try {
        // Load all hotels
        allHotels = await API.fetchHotels();
        filteredHotels = [...allHotels];

        // Populate location filter
        await populateLocationFilter();

        // Display hotels
        displayHotels(filteredHotels);

        // Initialize filters
        initFilters();

    } catch (error) {
        showError();
    }
}

// Populate location filter dropdown
async function populateLocationFilter() {
    const locationFilter = document.getElementById('locationFilter');
    const lang = LanguageManager.getCurrentLanguage();
    
    // Clear existing options except the first one
    while (locationFilter.options.length > 1) {
        locationFilter.remove(1);
    }
    
    const locations = await API.getLocations(lang);

    locations.forEach(location => {
        const option = document.createElement('option');
        option.value = location;
        option.textContent = location;
        locationFilter.appendChild(option);
    });
}

// Initialize filters and search
function initFilters() {
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const locationFilter = document.getElementById('locationFilter');
    const priceFilter = document.getElementById('priceFilter');
    const ratingFilter = document.getElementById('ratingFilter');
    const sortBy = document.getElementById('sortBy');
    const resetFilters = document.getElementById('resetFilters');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');

    // Search functionality
    searchButton.addEventListener('click', applyFilters);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            applyFilters();
        }
    });

    // Filter changes
    locationFilter.addEventListener('change', applyFilters);
    priceFilter.addEventListener('change', applyFilters);
    ratingFilter.addEventListener('change', applyFilters);
    sortBy.addEventListener('change', applyFilters);

    // Reset filters
    resetFilters.addEventListener('click', resetAllFilters);
    clearFiltersBtn.addEventListener('click', resetAllFilters);
}

// Apply filters and sorting
function applyFilters() {
    const lang = LanguageManager.getCurrentLanguage();
    const filters = {
        search: document.getElementById('searchInput').value,
        location: document.getElementById('locationFilter').value,
        maxPrice: document.getElementById('priceFilter').value,
        minRating: document.getElementById('ratingFilter').value
    };

    const sortBy = document.getElementById('sortBy').value;

    // Filter hotels
    filteredHotels = API.filterHotels(allHotels, filters, lang);

    // Sort hotels
    filteredHotels = API.sortHotels(filteredHotels, sortBy);

    // Display results
    displayHotels(filteredHotels);
}

// Reset all filters
function resetAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('locationFilter').value = '';
    document.getElementById('priceFilter').value = '';
    document.getElementById('ratingFilter').value = '';
    document.getElementById('sortBy').value = 'rating-desc';

    filteredHotels = [...allHotels];
    displayHotels(filteredHotels);
}

// Display hotels
function displayHotels(hotels) {
    const grid = document.getElementById('hotelsGrid');
    const resultsCount = document.getElementById('resultsCount');
    const noResults = document.getElementById('noResults');
    const lang = LanguageManager.getCurrentLanguage();

    // Update results count
    const showingText = LanguageManager.translate('hotels.showing');
    const hotelText = hotels.length === 1 ? LanguageManager.translate('hotels.hotel') : LanguageManager.translate('hotels.hotels');
    resultsCount.textContent = `${showingText} ${hotels.length} ${hotelText}`;

    if (hotels.length === 0) {
        grid.innerHTML = '';
        noResults.classList.add('show');
        return;
    }

    noResults.classList.remove('show');
    grid.innerHTML = hotels.map((hotel, index) => createHotelCard(hotel, index)).join('');

    // Add click event to hotel cards
    document.querySelectorAll('.hotel-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const hotelId = e.currentTarget.dataset.hotelId;
            window.location.href = `details.html?id=${hotelId}`;
        });
    });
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
        <div class="hotel-card card fade-in-up" data-hotel-id="${hotel.id}" style="animation-delay: ${index * 0.05}s">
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

// Show error message
function showError() {
    const grid = document.getElementById('hotelsGrid');
    grid.innerHTML = `
        <div class="error-message show">
            <p>Unable to load hotels. Please try again later.</p>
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

