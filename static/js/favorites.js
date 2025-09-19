// Favorites Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // CSRF Token management
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
    }

    function getCsrfToken() {
        const fromCookie = getCookie('csrftoken');
        if (fromCookie) return fromCookie;
        const input = document.querySelector('input[name="csrfmiddlewaretoken"]');
        return input ? input.value : '';
    }

    // Initialize filters and sorting
    initializeFilters();
    initializeSorting();
    initializeFavoriteButtons();
    initializeClearAll();
    initializeAddToCart();

    // Filter functionality
    function initializeFilters() {
        const categoryFilter = document.getElementById('category-filter');
        const priceFilter = document.getElementById('price-filter');
        const stockFilter = document.getElementById('stock-filter');
        const clearFiltersBtn = document.getElementById('clear-filters');

        if (categoryFilter) {
            categoryFilter.addEventListener('change', applyFilters);
        }
        if (priceFilter) {
            priceFilter.addEventListener('change', applyFilters);
        }
        if (stockFilter) {
            stockFilter.addEventListener('change', applyFilters);
        }
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', clearFilters);
        }
    }

    // Sorting functionality
    function initializeSorting() {
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', applySorting);
        }
    }

    // Apply filters
    function applyFilters() {
        const categoryFilter = document.getElementById('category-filter');
        const priceFilter = document.getElementById('price-filter');
        const stockFilter = document.getElementById('stock-filter');
        
        const selectedCategory = categoryFilter ? categoryFilter.value : '';
        const selectedPrice = priceFilter ? priceFilter.value : '';
        const selectedStock = stockFilter ? stockFilter.value : '';

        const cards = document.querySelectorAll('.favorite-card');
        let visibleCount = 0;

        cards.forEach(card => {
            let show = true;

            // Category filter
            if (selectedCategory && card.dataset.category !== selectedCategory) {
                show = false;
            }

            // Price filter
            if (selectedPrice && show) {
                const price = parseFloat(card.dataset.price);
                switch (selectedPrice) {
                    case '0-100':
                        if (price > 100) show = false;
                        break;
                    case '100-500':
                        if (price < 100 || price > 500) show = false;
                        break;
                    case '500-1000':
                        if (price < 500 || price > 1000) show = false;
                        break;
                    case '1000+':
                        if (price <= 1000) show = false;
                        break;
                }
            }

            // Stock filter
            if (selectedStock && show) {
                const stock = parseInt(card.dataset.stock);
                switch (selectedStock) {
                    case 'in-stock':
                        if (stock <= 0) show = false;
                        break;
                    case 'low-stock':
                        if (stock <= 0 || stock > 5) show = false;
                        break;
                    case 'out-of-stock':
                        if (stock > 0) show = false;
                        break;
                }
            }

            if (show) {
                card.style.display = 'block';
                card.classList.add('fade-in');
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.classList.remove('fade-in');
            }
        });

        // Show/hide no results message
        const noResults = document.getElementById('no-results');
        if (noResults) {
            if (visibleCount === 0) {
                noResults.style.display = 'block';
            } else {
                noResults.style.display = 'none';
            }
        }
    }

    // Clear all filters
    function clearFilters() {
        const categoryFilter = document.getElementById('category-filter');
        const priceFilter = document.getElementById('price-filter');
        const stockFilter = document.getElementById('stock-filter');

        if (categoryFilter) categoryFilter.value = '';
        if (priceFilter) priceFilter.value = '';
        if (stockFilter) stockFilter.value = '';

        applyFilters();
    }

    // Apply sorting
    function applySorting() {
        const sortSelect = document.getElementById('sort-select');
        if (!sortSelect) return;

        const sortValue = sortSelect.value;
        const grid = document.getElementById('favorites-grid');
        if (!grid) return;

        const cards = Array.from(grid.querySelectorAll('.favorite-card'));
        
        cards.sort((a, b) => {
            switch (sortValue) {
                case 'newest':
                    return new Date(b.dataset.date) - new Date(a.dataset.date);
                case 'oldest':
                    return new Date(a.dataset.date) - new Date(b.dataset.date);
                case 'price-low':
                    return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
                case 'price-high':
                    return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
                case 'name-a':
                    return a.dataset.name.localeCompare(b.dataset.name);
                case 'name-z':
                    return b.dataset.name.localeCompare(a.dataset.name);
                default:
                    return 0;
            }
        });

        // Re-append sorted cards
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('slide-up');
            grid.appendChild(card);
        });
    }

    // Initialize favorite buttons
    function initializeFavoriteButtons() {
        const favoriteButtons = document.querySelectorAll('.favorite-btn, .btn-remove-favorite');
        
        favoriteButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = this.getAttribute('data-product-id');
                if (productId) {
                    toggleFavorite(productId, this);
                }
            });
        });
    }

    // Toggle favorite
    function toggleFavorite(productId, button) {
        const csrfToken = getCsrfToken();
        
        // Add loading state
        button.classList.add('loading');
        button.disabled = true;
        
        fetch(`/users/favorites/toggle/${productId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,
            },
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification(data.message, 'success');
                
                // Update button state
                const favoriteBtn = document.querySelector(`.favorite-btn[data-product-id="${productId}"]`);
                if (favoriteBtn) {
                    if (data.is_favorited) {
                        favoriteBtn.classList.add('active');
                    } else {
                        favoriteBtn.classList.remove('active');
                    }
                }
                
                // Remove card if unfavorited
                if (!data.is_favorited) {
                    const card = document.querySelector(`.favorite-card[data-product-id="${productId}"]`);
                    if (card) {
                        card.classList.add('removing');
                        setTimeout(() => {
                            card.remove();
                            
                            // Check if any cards remain
                            const remainingCards = document.querySelectorAll('.favorite-card');
                            if (remainingCards.length === 0) {
                                location.reload();
                            }
                        }, 500);
                    }
                }
            } else {
                showNotification(data.message || 'Bir hata oluştu', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Bir hata oluştu', 'error');
        })
        .finally(() => {
            // Remove loading state
            button.classList.remove('loading');
            button.disabled = false;
        });
    }

    // Initialize clear all functionality
    function initializeClearAll() {
        const clearAllBtn = document.getElementById('clear-all-favorites');
        const confirmBtn = document.getElementById('confirm-clear-all');
        
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', function() {
                showModal('clear-all-modal');
            });
        }
        
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                clearAllFavorites();
            });
        }
    }

    // Clear all favorites
    function clearAllFavorites() {
        const cards = document.querySelectorAll('.favorite-card');
        const csrfToken = getCsrfToken();
        
        if (cards.length === 0) return;
        
        // Add loading state
        const confirmBtn = document.getElementById('confirm-clear-all');
        if (confirmBtn) {
            confirmBtn.classList.add('loading');
            confirmBtn.disabled = true;
        }
        
        // Remove all cards with animation
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('removing');
            }, index * 100);
        });
        
        // After animation, reload page
        setTimeout(() => {
            location.reload();
        }, cards.length * 100 + 500);
    }

    // Initialize add to cart functionality
    function initializeAddToCart() {
        const addToCartButtons = document.querySelectorAll('.add-to-cart');
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const productId = this.getAttribute('data-product-id');
                if (productId) {
                    addToCart(productId, this);
                }
            });
        });
    }

    // Add to cart
    function addToCart(productId, button) {
        const csrfToken = getCsrfToken();
        
        // Add loading state
        button.classList.add('loading');
        button.disabled = true;
        
        fetch(`/cart/add/${productId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,
            },
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification(data.message || 'Ürün sepete eklendi', 'success');
                
                // Update cart count in header
                updateCartCount(data.cart_count);
            } else {
                showNotification(data.message || 'Sepete eklenirken hata oluştu', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Sepete eklenirken hata oluştu', 'error');
        })
        .finally(() => {
            // Remove loading state
            button.classList.remove('loading');
            button.disabled = false;
        });
    }

    // Update cart count in header
    function updateCartCount(count) {
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(element => {
            element.textContent = count;
            element.style.display = count > 0 ? 'inline' : 'none';
        });
    }

    // Show notification
    function showNotification(message, type = 'success') {
        const notification = document.getElementById('favorite-notification');
        const messageElement = document.getElementById('notification-message');
        
        if (notification && messageElement) {
            messageElement.textContent = message;
            
            // Update notification style based on type
            const notificationIcon = notification.querySelector('.notification-icon');
            if (notificationIcon) {
                if (type === 'error') {
                    notificationIcon.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
                } else {
                    notificationIcon.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
                }
            }
            
            notification.style.display = 'block';
            notification.classList.add('fade-in');
            
            setTimeout(() => {
                hideNotification();
            }, 3000);
        } else {
            alert(message);
        }
    }

    // Hide notification
    window.hideNotification = function() {
        const notification = document.getElementById('favorite-notification');
        if (notification) {
            notification.classList.remove('fade-in');
            setTimeout(() => {
                notification.style.display = 'none';
            }, 300);
        }
    };

    // Modal functions
    function showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Close modal on outside click
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target.id);
        }
    });

    // Close modal on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal[style*="flex"]');
            if (openModal) {
                closeModal(openModal.id);
            }
        }
    });

    // Add ripple effect to buttons
    function createRipple(event) {
        const button = event.currentTarget;
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
        circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
        circle.classList.add('ripple');
        
        const ripple = button.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }
        
        button.appendChild(circle);
    }

    // Add ripple effect to all buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', createRipple);
    });

    // Add CSS for ripple effect
    const style = document.createElement('style');
    style.textContent = `
        .btn {
            position: relative;
            overflow: hidden;
        }
        
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            transform: scale(0);
            animation: ripple 600ms linear;
            pointer-events: none;
        }
        
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // Initialize animations on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeIn 0.6s ease-out';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe all favorite cards
    const favoriteCards = document.querySelectorAll('.favorite-card');
    favoriteCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        observer.observe(card);
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            const focusedElement = document.activeElement;
            if (focusedElement.classList.contains('btn') || focusedElement.classList.contains('filter-select') || focusedElement.classList.contains('sort-select')) {
                focusedElement.style.outline = '2px solid var(--brand-accent)';
                focusedElement.style.outlineOffset = '2px';
            }
        }
    });

    // Remove focus styles on mouse click
    document.addEventListener('mousedown', function() {
        const focusedElement = document.activeElement;
        if (focusedElement) {
            focusedElement.style.outline = 'none';
        }
    });

    // Initialize page
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Search functionality (if needed in future)
function searchFavorites(query) {
    const cards = document.querySelectorAll('.favorite-card');
    const searchTerm = query.toLowerCase();
    
    cards.forEach(card => {
        const productName = card.dataset.name;
        const category = card.querySelector('.product-category').textContent.toLowerCase();
        
        if (productName.includes(searchTerm) || category.includes(searchTerm)) {
            card.style.display = 'block';
            card.classList.add('fade-in');
        } else {
            card.style.display = 'none';
            card.classList.remove('fade-in');
        }
    });
}
