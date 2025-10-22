// Hotel Details Page JavaScript
document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    LanguageManager.translatePage();
    initDetailsPage();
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
                // Reload hotel details with new language
                if (currentHotel) {
                    displayHotelDetails(currentHotel);
                    const hotelName = typeof currentHotel.name === 'object' ? currentHotel.name[lang] : currentHotel.name;
                    updateBreadcrumb(hotelName);
                }
            }
        });
    });
}

let currentHotel = null;
let currentImageIndex = 0;

async function initDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const hotelId = urlParams.get('id');

    if (!hotelId) {
        showError();
        return;
    }

    try {
        currentHotel = await API.getHotelById(hotelId);

        if (!currentHotel) {
            showError();
            return;
        }

        displayHotelDetails(currentHotel);
        const lang = LanguageManager.getCurrentLanguage();
        const hotelName = typeof currentHotel.name === 'object' ? currentHotel.name[lang] : currentHotel.name;
        updateBreadcrumb(hotelName);

    } catch (error) {
        showError();
    }
}

// Display hotel details
function displayHotelDetails(hotel) {
    const container = document.getElementById('hotelDetails');
    const lang = LanguageManager.getCurrentLanguage() || 'en';
    
    // Get bilingual content
    const hotelName = typeof hotel.name === 'object' ? (hotel.name[lang] || hotel.name.en) : hotel.name;
    const hotelLocation = typeof hotel.location === 'object' ? (hotel.location[lang] || hotel.location.en) : hotel.location;
    const hotelDescription = typeof hotel.description === 'object' ? (hotel.description[lang] || hotel.description.en) : hotel.description;
    
    // Translated labels
    const reviewsText = LanguageManager.translate('details.reviews');
    const amenitiesText = LanguageManager.translate('details.amenities');
    const selectRoomText = LanguageManager.translate('details.selectRoom');
    const perNightText = LanguageManager.translate('card.perNight');
    const bookNowText = LanguageManager.translate('details.bookNow');
    
    const html = `
        <div class="container">
            <div class="hotel-details__container page-transition">
                <!-- Image Gallery -->
                <div class="hotel-gallery">
                    <div class="hotel-gallery__main">
                        <img src="${hotel.images[0]}" alt="${hotelName}" class="hotel-gallery__image" id="mainImage">
                        ${hotel.images.length > 1 ? `
                            <button class="hotel-gallery__arrow hotel-gallery__arrow--left" id="galleryPrev" aria-label="Previous image">&#10094;</button>
                            <button class="hotel-gallery__arrow hotel-gallery__arrow--right" id="galleryNext" aria-label="Next image">&#10095;</button>
                        ` : ''}
                    </div>
                    ${hotel.images.length > 1 ? `
                        <div class="hotel-gallery__thumbnails">
                            ${hotel.images.map((img, index) => `
                                <div class="hotel-gallery__thumbnail ${index === 0 ? 'hotel-gallery__thumbnail--active' : ''}" data-index="${index}">
                                    <img src="${img}" alt="${hotelName} - Image ${index + 1}">
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>

                <!-- Hotel Info -->
                <div class="hotel-info">
                    <div class="hotel-info__main">
                        <div class="hotel-info__header">
                            <h1 class="hotel-info__title">${hotelName}</h1>
                            <p class="hotel-info__location">📍 ${hotelLocation}</p>
                            <div class="hotel-info__rating-wrapper">
                                <div class="hotel-info__rating">
                                    <span>⭐</span>
                                    <span>${hotel.rating}</span>
                                </div>
                                <span class="hotel-info__reviews">(${hotel.reviews} ${reviewsText})</span>
                            </div>
                        </div>

                        <p class="hotel-info__description">${hotelDescription}</p>

                        <div class="hotel-info__amenities">
                            <h3>${amenitiesText}</h3>
                            <div class="amenities-list">
                                ${hotel.amenities.map(amenity => `
                                    <div class="amenity-item">
                                        <span class="amenity-item__icon">${getAmenityIcon(amenity)}</span>
                                        <span>${amenity}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Booking Card -->
                    <div class="booking-card">
                        <div class="booking-card__price">
                            <span class="booking-card__amount">$${hotel.price}</span>
                            <span class="booking-card__label">${perNightText}</span>
                        </div>

                        <div class="booking-card__rooms">
                            <h4>${selectRoomText}</h4>
                        ${hotel.rooms.map((room, index) => {
                            const roomType = typeof room.type === 'object' ? (room.type[lang] || room.type.en) : room.type;
                            return `
                                    <label class="room-option">
                                        <input type="radio" name="room" value="${index}" ${index === 0 ? 'checked' : ''} data-price="${room.price}">
                                        <div class="room-option__details">
                                            <div class="room-option__name">${roomType}</div>
                                            <div class="room-option__price">$${room.price}/${lang === 'ka' ? 'ღამე' : 'night'}</div>
                                        </div>
                                    </label>
                                `;
                            }).join('')}
                        </div>

                        <button class="btn btn--primary booking-card__button" id="bookNowBtn">
                            ${bookNowText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.innerHTML = html;

    // Initialize gallery
    if (hotel.images.length > 1) {
        initGallery(hotel.images);
    }

    // Initialize booking
    initBooking(hotel);
}

// Initialize image gallery
function initGallery(images) {
    const mainImage = document.getElementById('mainImage');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    const thumbnails = document.querySelectorAll('.hotel-gallery__thumbnail');

    function showImage(index) {
        currentImageIndex = index;
        mainImage.src = images[index];
        
        thumbnails.forEach((thumb, i) => {
            thumb.classList.toggle('hotel-gallery__thumbnail--active', i === index);
        });
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            const newIndex = (currentImageIndex - 1 + images.length) % images.length;
            showImage(newIndex);
        });

        nextBtn.addEventListener('click', () => {
            const newIndex = (currentImageIndex + 1) % images.length;
            showImage(newIndex);
        });
    }

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            const index = parseInt(thumb.dataset.index);
            showImage(index);
        });
    });
}

// Initialize booking functionality
function initBooking(hotel) {
    const bookNowBtn = document.getElementById('bookNowBtn');
    const roomOptions = document.querySelectorAll('input[name="room"]');

    bookNowBtn.addEventListener('click', () => {
        const selectedRoom = document.querySelector('input[name="room"]:checked');
        const roomIndex = parseInt(selectedRoom.value);
        const room = hotel.rooms[roomIndex];

        // Save booking data to localStorage
        const bookingData = {
            hotel: {
                id: hotel.id,
                name: hotel.name,
                location: hotel.location,
                image: hotel.images[0],
                rating: hotel.rating
            },
            room: room,
            timestamp: new Date().toISOString()
        };

        Storage.saveBooking(bookingData);

        // Redirect to checkout
        window.location.href = 'checkout.html';
    });
}

// Get amenity icon
function getAmenityIcon(amenity) {
    const icons = {
        'WiFi': '📶',
        'Pool': '🏊',
        'Spa': '💆',
        'Restaurant': '🍽️',
        'Gym': '💪',
        'Parking': '🅿️',
        'Beach Access': '🏖️',
        'Water Sports': '🏄',
        'Fireplace': '🔥',
        'Ski Access': '⛷️',
        'Hiking Trails': '🥾',
        'Rooftop Bar': '🍸',
        'Concierge': '🛎️',
        'Art Gallery': '🎨',
        'Lake Access': '🚣',
        'Kayaking': '🛶',
        'Fishing': '🎣',
        'Fire Pit': '🔥',
        'Desert Tours': '🌵',
        'Yoga Classes': '🧘',
        'Historic Tours': '🏛️',
        'Library': '📚',
        'Courtyard': '🏛️',
        'Rooftop Lounge': '🌆',
        'Business Center': '💼',
        'Surfboard Rentals': '🏄',
        'Bike Rentals': '🚴',
        'Garden': '🌿',
        'Yoga Studio': '🧘',
        'Eco Tours': '🌱',
        'Rooftop Pool': '🏊',
        'Valet Parking': '🚗',
        'Celebrity Chef': '👨‍🍳',
        'Live Music': '🎵',
        'River Views': '🌊'
    };

    return icons[amenity] || '✨';
}

// Update breadcrumb
function updateBreadcrumb(hotelName) {
    const breadcrumb = document.getElementById('breadcrumbHotel');
    if (breadcrumb) {
        breadcrumb.textContent = hotelName;
    }
}

// Show error
function showError() {
    document.getElementById('hotelDetails').style.display = 'none';
    document.getElementById('errorMessage').classList.add('show');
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
    }
}

