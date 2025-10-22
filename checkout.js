// Checkout Page JavaScript
document.addEventListener('DOMContentLoaded', () => {
    initLanguageSwitcher();
    LanguageManager.translatePage();
    initCheckoutPage();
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
                // Reload checkout with new language
                if (bookingData) {
                    displayCheckoutForm();
                }
            }
        });
    });
}

let bookingData = null;

function initCheckoutPage() {
    bookingData = Storage.getBooking();

    if (!bookingData) {
        showError();
        return;
    }

    displayCheckoutForm();
}

// Display checkout form
function displayCheckoutForm() {
    const container = document.getElementById('checkoutContent');
    const { hotel, room } = bookingData;
    const lang = LanguageManager.getCurrentLanguage() || 'en';

    // Get bilingual content
    const hotelName = typeof hotel.name === 'object' ? (hotel.name[lang] || hotel.name.en) : hotel.name;
    const hotelLocation = typeof hotel.location === 'object' ? (hotel.location[lang] || hotel.location.en) : hotel.location;
    const roomType = typeof room.type === 'object' ? (room.type[lang] || room.type.en) : room.type;

    // Calculate pricing
    const nights = 2; // Default 2 nights
    const subtotal = room.price * nights;
    const tax = subtotal * 0.1; // 10% tax
    const serviceFee = 25;
    const total = subtotal + tax + serviceFee;

    // Get translations
    const t = LanguageManager.translate.bind(LanguageManager);

    const html = `
        <div class="booking-form page-transition">
            <form id="checkoutForm">
                <!-- Guest Information -->
                <div class="booking-form__section">
                    <h2 class="booking-form__section-title">${t('checkout.guestInfo')}</h2>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label form-label--required" for="firstName">${t('checkout.firstName')}</label>
                            <input type="text" id="firstName" class="form-input" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label form-label--required" for="lastName">${t('checkout.lastName')}</label>
                            <input type="text" id="lastName" class="form-input" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label form-label--required" for="email">${t('checkout.email')}</label>
                        <input type="email" id="email" class="form-input" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label form-label--required" for="phone">${t('checkout.phone')}</label>
                        <input type="tel" id="phone" class="form-input" required>
                    </div>
                </div>

                <!-- Stay Details -->
                <div class="booking-form__section">
                    <h2 class="booking-form__section-title">${t('checkout.stayDetails')}</h2>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label form-label--required" for="checkIn">${t('checkout.checkIn')}</label>
                            <input type="date" id="checkIn" class="form-input" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label form-label--required" for="checkOut">${t('checkout.checkOut')}</label>
                            <input type="date" id="checkOut" class="form-input" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="guests">${t('checkout.guests')}</label>
                        <select id="guests" class="form-select">
                            <option value="1">1 ${t('checkout.guest')}</option>
                            <option value="2" selected>2 ${t('checkout.guests')}</option>
                            <option value="3">3 ${t('checkout.guests')}</option>
                            <option value="4">4 ${t('checkout.guests')}</option>
                            <option value="5">5+ ${t('checkout.guests')}</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="specialRequests">${t('checkout.specialRequests')}</label>
                        <textarea id="specialRequests" class="form-input" rows="4" placeholder="${t('checkout.specialRequests.placeholder')}"></textarea>
                    </div>
                </div>

                <!-- Payment Information -->
                <div class="booking-form__section">
                    <h2 class="booking-form__section-title">${t('checkout.payment')}</h2>
                    
                    <div class="form-group">
                        <label class="form-label form-label--required" for="cardName">${t('checkout.cardName')}</label>
                        <input type="text" id="cardName" class="form-input" required>
                    </div>

                    <div class="form-group">
                        <label class="form-label form-label--required" for="cardNumber">${t('checkout.cardNumber')}</label>
                        <input type="text" id="cardNumber" class="form-input" placeholder="1234 5678 9012 3456" maxlength="19" required>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label form-label--required" for="expiryDate">${t('checkout.expiryDate')}</label>
                            <input type="text" id="expiryDate" class="form-input" placeholder="MM/YY" maxlength="5" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label form-label--required" for="cvv">${t('checkout.cvv')}</label>
                            <input type="text" id="cvv" class="form-input" placeholder="123" maxlength="3" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="paymentMethod">${t('checkout.paymentMethod')}</label>
                        <select id="paymentMethod" class="form-select">
                            <option value="credit">${t('checkout.creditCard')}</option>
                            <option value="debit">${t('checkout.debitCard')}</option>
                            <option value="paypal">${t('checkout.paypal')}</option>
                        </select>
                    </div>
                </div>
            </form>
        </div>

        <!-- Order Summary -->
        <div class="order-summary fade-in">
            <h2 class="order-summary__title">${t('checkout.summary')}</h2>

            <div class="order-summary__hotel">
                <img src="${hotel.image}" alt="${hotelName}" class="order-summary__image">
                <div class="order-summary__hotel-info">
                    <h3>${hotelName}</h3>
                    <p class="order-summary__hotel-location">📍 ${hotelLocation}</p>
                    <div class="hotel-info__rating">⭐ ${hotel.rating}</div>
                </div>
            </div>

            <div class="order-summary__details">
                <div class="detail-row">
                    <span class="detail-row__label">${t('checkout.roomType')}</span>
                    <span class="detail-row__value">${roomType}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-row__label">${t('checkout.nights')}</span>
                    <span class="detail-row__value">${nights}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-row__label">${t('checkout.guests')}</span>
                    <span class="detail-row__value">2</span>
                </div>
            </div>

            <div class="order-summary__breakdown">
                <div class="price-row">
                    <span class="price-row__label">$${room.price} × ${nights} ${lang === 'ka' ? 'ღამე' : 'nights'}</span>
                    <span class="price-row__value">$${subtotal}</span>
                </div>
                <div class="price-row">
                    <span class="price-row__label">${t('checkout.serviceFee')}</span>
                    <span class="price-row__value">$${serviceFee}</span>
                </div>
                <div class="price-row">
                    <span class="price-row__label">${t('checkout.tax')}</span>
                    <span class="price-row__value">$${tax.toFixed(2)}</span>
                </div>
            </div>

            <div class="order-summary__total">
                <span class="order-summary__total-label">${t('checkout.total')}</span>
                <span class="order-summary__total-amount">$${total.toFixed(2)}</span>
            </div>

            <button type="submit" form="checkoutForm" class="btn btn--primary order-summary__button">
                ${t('checkout.confirm')}
            </button>
        </div>
    `;

    container.innerHTML = html;

    // Set minimum date for check-in (today)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('checkIn').setAttribute('min', today);
    document.getElementById('checkOut').setAttribute('min', today);

    // Initialize form submission
    initFormSubmission();

    // Add input formatting
    formatCardInputs();
}

// Initialize form submission
function initFormSubmission() {
    const form = document.getElementById('checkoutForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate form
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Get form data
        const formData = {
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            checkIn: document.getElementById('checkIn').value,
            checkOut: document.getElementById('checkOut').value,
            guests: document.getElementById('guests').value,
            specialRequests: document.getElementById('specialRequests').value
        };

        // Simulate booking confirmation
        confirmBooking(formData);
    });
}

// Confirm booking
function confirmBooking(formData) {
    // Generate booking reference
    const reference = 'LUX' + Date.now().toString().slice(-8);

    // Show success modal
    showSuccessModal(reference);

    // Clear booking from storage
    Storage.clearBooking();
}

// Show success modal
function showSuccessModal(reference) {
    const modal = document.getElementById('successModal');
    const bookingRef = document.getElementById('bookingReference');

    bookingRef.textContent = reference;
    modal.classList.add('show');

    // Prevent scrolling
    document.body.style.overflow = 'hidden';
}

// Format card inputs
function formatCardInputs() {
    const cardNumber = document.getElementById('cardNumber');
    const expiryDate = document.getElementById('expiryDate');
    const cvv = document.getElementById('cvv');

    // Format card number (add spaces every 4 digits)
    cardNumber.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
        e.target.value = formattedValue;
    });

    // Format expiry date (MM/YY)
    expiryDate.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        e.target.value = value;
    });

    // CVV - numbers only
    cvv.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    // Phone - format as needed
    const phone = document.getElementById('phone');
    phone.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^\d\-\+\(\)\s]/g, '');
    });
}

// Show error
function showError() {
    document.getElementById('checkoutContent').style.display = 'none';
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

