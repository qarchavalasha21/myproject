// API Module - Handles all data fetching operations
const API = (() => {
    const API_URL = './data/hotels.json';
    let cachedHotels = null;

    // Fetch all hotels
    async function fetchHotels() {
        try {
            if (cachedHotels) {
                return cachedHotels;
            }

            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error('Failed to fetch hotels');
            }
            
            const hotels = await response.json();
            cachedHotels = hotels;
            return hotels;
        } catch (error) {
            console.error('Error fetching hotels:', error);
            throw error;
        }
    }

    // Get a single hotel by ID
    async function getHotelById(id) {
        try {
            const hotels = await fetchHotels();
            return hotels.find(hotel => hotel.id === parseInt(id));
        } catch (error) {
            console.error('Error fetching hotel:', error);
            throw error;
        }
    }

    // Get popular hotels (rating >= 4.7)
    async function getPopularHotels(limit = 6) {
        try {
            const hotels = await fetchHotels();
            return hotels
                .filter(hotel => hotel.rating >= 4.7)
                .sort((a, b) => b.rating - a.rating)
                .slice(0, limit);
        } catch (error) {
            console.error('Error fetching popular hotels:', error);
            throw error;
        }
    }

    // Filter hotels by criteria
    function filterHotels(hotels, filters, lang = 'en') {
        let filtered = [...hotels];

        // Filter by location
        if (filters.location && filters.location !== '') {
            filtered = filtered.filter(hotel => {
                const hotelLocation = typeof hotel.location === 'object' ? hotel.location[lang] : hotel.location;
                return hotelLocation === filters.location;
            });
        }

        // Filter by max price
        if (filters.maxPrice && filters.maxPrice !== '') {
            filtered = filtered.filter(hotel => 
                hotel.price <= parseInt(filters.maxPrice)
            );
        }

        // Filter by min rating
        if (filters.minRating && filters.minRating !== '') {
            filtered = filtered.filter(hotel => 
                hotel.rating >= parseFloat(filters.minRating)
            );
        }

        // Search by name or location
        if (filters.search && filters.search !== '') {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(hotel => {
                const hotelName = typeof hotel.name === 'object' ? hotel.name[lang] : hotel.name;
                const hotelLocation = typeof hotel.location === 'object' ? hotel.location[lang] : hotel.location;
                return hotelName.toLowerCase().includes(searchTerm) ||
                       hotelLocation.toLowerCase().includes(searchTerm);
            });
        }

        return filtered;
    }

    // Sort hotels
    function sortHotels(hotels, sortBy) {
        const sorted = [...hotels];

        switch (sortBy) {
            case 'rating-desc':
                return sorted.sort((a, b) => b.rating - a.rating);
            case 'rating-asc':
                return sorted.sort((a, b) => a.rating - b.rating);
            case 'price-asc':
                return sorted.sort((a, b) => a.price - b.price);
            case 'price-desc':
                return sorted.sort((a, b) => b.price - a.price);
            case 'name-asc':
                return sorted.sort((a, b) => a.name.localeCompare(b.name));
            default:
                return sorted;
        }
    }

    // Get unique locations
    async function getLocations(lang = 'en') {
        try {
            const hotels = await fetchHotels();
            const locations = [...new Set(hotels.map(hotel => {
                return typeof hotel.location === 'object' ? hotel.location[lang] : hotel.location;
            }))];
            return locations.sort();
        } catch (error) {
            console.error('Error fetching locations:', error);
            return [];
        }
    }

    // Public API
    return {
        fetchHotels,
        getHotelById,
        getPopularHotels,
        filterHotels,
        sortHotels,
        getLocations
    };
})();

// Storage utilities for favorites and bookings
const Storage = (() => {
    const FAVORITES_KEY = 'luxstay_favorites';
    const BOOKING_KEY = 'luxstay_current_booking';

    function getFavorites() {
        const favorites = localStorage.getItem(FAVORITES_KEY);
        return favorites ? JSON.parse(favorites) : [];
    }

    function addFavorite(hotelId) {
        const favorites = getFavorites();
        if (!favorites.includes(hotelId)) {
            favorites.push(hotelId);
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        }
    }

    function removeFavorite(hotelId) {
        const favorites = getFavorites();
        const updated = favorites.filter(id => id !== hotelId);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    }

    function isFavorite(hotelId) {
        const favorites = getFavorites();
        return favorites.includes(hotelId);
    }

    function saveBooking(bookingData) {
        localStorage.setItem(BOOKING_KEY, JSON.stringify(bookingData));
    }

    function getBooking() {
        const booking = localStorage.getItem(BOOKING_KEY);
        return booking ? JSON.parse(booking) : null;
    }

    function clearBooking() {
        localStorage.removeItem(BOOKING_KEY);
    }

    return {
        getFavorites,
        addFavorite,
        removeFavorite,
        isFavorite,
        saveBooking,
        getBooking,
        clearBooking
    };
})();

