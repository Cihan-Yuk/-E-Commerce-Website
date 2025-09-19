/**
 * Premium Cart JavaScript Functionality
 * Advanced cart operations with enhanced UX
 */

// Global variables
let isLoading = false;
let cartData = {};
let wishlistItems = new Set();

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCart();
    setupEventListeners();
    initializeAnimations();
});

/**
 * Initialize cart functionality
 */
function initializeCart() {
    console.log('Premium Cart initialized');
    
    // Add loading states to buttons
    setupLoadingStates();
    
    // Initialize quantity inputs
    setupQuantityInputs();
    
    // Setup form validation
    setupFormValidation();
    
    // Initialize progress bar
    initializeProgressBar();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
}

/**
 * Initialize progress bar
 */
function initializeProgressBar() {
    const subtotalElement = document.querySelector('.subtotal');
    if (subtotalElement) {
        const subtotal = parseFloat(subtotalElement.textContent.replace(' ₺', '').replace(',', '.'));
        updateFreeShippingProgress(subtotal);
    }
    
    // Set initial progress bar width
    const progressFill = document.querySelector('#progress-fill');
    if (progressFill && subtotalElement) {
        const subtotal = parseFloat(subtotalElement.textContent.replace(' ₺', '').replace(',', '.'));
        const freeShippingThreshold = 500;
        const progress = Math.min((subtotal / freeShippingThreshold) * 100, 100);
        progressFill.style.width = `${progress}%`;
    }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Quantity input changes
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const itemId = this.closest('.cart-item').dataset.itemId;
            const quantity = parseInt(this.value);
            updateQuantity(itemId, quantity);
        });
        
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                this.blur();
            }
        });
    });
    
    // Prevent form submission on Enter
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && e.target.classList.contains('quantity-input')) {
            e.preventDefault();
        }
    });
    
    // Coupon input
    const couponInput = document.getElementById('coupon-code');
    if (couponInput) {
        couponInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyCoupon();
            }
        });
    }
    
    // Payment method selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            selectPaymentMethod(this);
        });
    });
}

/**
 * Setup loading states for buttons
 */
function setupLoadingStates() {
    const buttons = document.querySelectorAll('.quantity-btn, .btn-remove, .btn-clear, .btn-apply-coupon');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            if (!isLoading) {
                showButtonLoading(this);
            }
        });
    });
}

/**
 * Setup quantity inputs with validation
 */
function setupQuantityInputs() {
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('input', function() {
            const value = parseInt(this.value);
            const max = parseInt(this.getAttribute('max'));
            const min = parseInt(this.getAttribute('min'));
            
            if (value > max) {
                this.value = max;
                showNotification(`Maksimum ${max} adet seçebilirsiniz.`, 'warning');
            } else if (value < min) {
                this.value = min;
            }
        });
    });
}

/**
 * Setup form validation
 */
function setupFormValidation() {
    // Add real-time validation for quantity inputs
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('blur', function() {
            validateQuantityInput(this);
        });
    });
}

/**
 * Validate quantity input
 */
function validateQuantityInput(input) {
    const value = parseInt(input.value);
    const max = parseInt(input.getAttribute('max'));
    const min = parseInt(input.getAttribute('min'));
    
    if (isNaN(value) || value < min) {
        input.value = min;
        showNotification('Geçersiz miktar. Minimum 1 adet seçmelisiniz.', 'error');
    } else if (value > max) {
        input.value = max;
        showNotification(`Maksimum ${max} adet seçebilirsiniz.`, 'warning');
    }
}

/**
 * Update item quantity
 */
function updateQuantity(itemId, quantity) {
    if (isLoading) return;
    
    // Validate quantity
    if (quantity < 0) {
        showNotification('Miktar negatif olamaz.', 'error');
        return;
    }
    
    // Show loading
    showLoading();
    
    const formData = new FormData();
    formData.append('quantity', quantity);
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch(`/cart/update/${itemId}/`, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        
        if (data.success) {
            if (data.removed) {
                // Item was removed
                removeCartItem(itemId);
                showNotification(data.message, 'success');
            } else {
                // Update item display
                updateItemDisplay(itemId, data);
                showNotification(data.message, 'success');
            }
            
            // Update cart summary
            updateCartSummary(data);
            
            // Update cart count in header if exists
            updateCartCount(data.cart_count);
            
            // Add success animation
            addSuccessAnimation(itemId);
        } else {
            showNotification(data.message || 'Miktar güncellenirken bir hata oluştu.', 'error');
            // Revert input value
            revertQuantityInput(itemId);
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error updating quantity:', error);
        showNotification('Miktar güncellenirken bir hata oluştu.', 'error');
        revertQuantityInput(itemId);
    });
}

/**
 * Remove item from cart
 */
function removeItem(itemId) {
    if (isLoading) return;
    
    // Show confirmation modal
    if (confirm('Bu ürünü sepetten kaldırmak istediğinizden emin misiniz?')) {
        performRemoveItem(itemId);
    }
}

/**
 * Perform remove item operation
 */
function performRemoveItem(itemId) {
    showLoading();
    
    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch(`/cart/remove/${itemId}/`, {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        
        if (data.success) {
            removeCartItem(itemId);
            showNotification(data.message, 'success');
            updateCartSummary(data);
            updateCartCount(data.cart_count);
            
            // Check if cart is empty
            if (data.cart_count === 0) {
                showEmptyCart();
            }
        } else {
            showNotification(data.message || 'Ürün kaldırılırken bir hata oluştu.', 'error');
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error removing item:', error);
        showNotification('Ürün kaldırılırken bir hata oluştu.', 'error');
    });
}

/**
 * Clear entire cart
 */
function clearCart() {
    if (isLoading) return;
    
    // Show confirmation modal
    if (confirm('Sepetinizdeki tüm ürünleri kaldırmak istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
        performClearCart();
    }
}

/**
 * Perform clear cart operation
 */
function performClearCart() {
    showLoading();
    
    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch('/cart/clear/', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        
        if (data.success) {
            // Başarıyla temizlendi: bildirimi göster
            showNotification(data.message, 'success');
            
            // DOM'dan tüm sepet öğelerini kaldır
            document.querySelectorAll('.cart-item').forEach(el => el.remove());
            
            // Özet değerlerini sıfırla
            const subtotalEl = document.querySelector('.subtotal');
            const taxEl = document.querySelector('.tax');
            const totalEl = document.querySelector('.total');
            if (subtotalEl) subtotalEl.textContent = '0.00 ₺';
            if (taxEl) taxEl.textContent = '0.00 ₺';
            if (totalEl) totalEl.textContent = '0.00 ₺';
            
            // Hero bölümündeki ürün sayısını sıfırla
            const countEl = document.querySelector('.item-count');
            if (countEl) countEl.textContent = '(0 ürün)';
            
            // Sepet boş state'ini göster (varsa)
            const cartLayout = document.querySelector('.cart-layout');
            if (cartLayout && cartLayout.parentElement) {
                // Eğer boş state yoksa minimal bir boş state yerleştir
                const empty = document.createElement('div');
                empty.className = 'empty-cart';
                empty.innerHTML = '<div class="empty-content"><h2 class="empty-title">Sepetiniz Boş</h2><div class="empty-actions"><a href="/products/" class="btn-start-shopping"><i class="fas fa-shopping-bag"></i><span>Alışverişe Başla</span></a></div></div>';
                cartLayout.replaceWith(empty);
            }
            
            // Header sepet sayısını güncelle
            updateCartCount(0);
        } else {
            showNotification(data.message || 'Sepet temizlenirken bir hata oluştu.', 'error');
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error clearing cart:', error);
        showNotification('Sepet temizlenirken bir hata oluştu.', 'error');
    });
}

/**
 * Save cart for later
 */
function saveCart() {
    if (isLoading) return;
    
    showLoading();
    
    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch('/cart/save/', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        
        if (data.success) {
            showNotification('Sepet başarıyla kaydedildi!', 'success');
        } else {
            showNotification(data.message || 'Sepet kaydedilirken bir hata oluştu.', 'error');
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error saving cart:', error);
        showNotification('Sepet kaydedilirken bir hata oluştu.', 'error');
    });
}

/**
 * Add to wishlist
 */
function addToWishlist(productId) {
    if (wishlistItems.has(productId)) {
        showNotification('Bu ürün zaten favorilerinizde!', 'info');
        return;
    }
    
    const formData = new FormData();
    formData.append('product_id', productId);
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch('/wishlist/add/', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            wishlistItems.add(productId);
            updateWishlistButton(productId, true);
            showNotification('Ürün favorilere eklendi!', 'success');
        } else {
            showNotification(data.message || 'Ürün favorilere eklenirken bir hata oluştu.', 'error');
        }
    })
    .catch(error => {
        console.error('Error adding to wishlist:', error);
        showNotification('Ürün favorilere eklenirken bir hata oluştu.', 'error');
    });
}

/**
 * Apply coupon code
 */
function applyCoupon() {
    const couponCode = document.getElementById('coupon-code').value.trim();
    
    if (!couponCode) {
        showNotification('Lütfen kupon kodunu girin.', 'warning');
        return;
    }
    
    if (isLoading) return;
    
    showLoading();
    
    const formData = new FormData();
    formData.append('coupon_code', couponCode);
    formData.append('csrfmiddlewaretoken', getCsrfToken());
    
    fetch('/cart/apply-coupon/', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
        },
        credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(data => {
        hideLoading();
        
        if (data.success) {
            showNotification(data.message, 'success');
            updateCartSummary(data);
            document.getElementById('coupon-code').value = '';
        } else {
            showNotification(data.message || 'Kupon kodu geçersiz.', 'error');
        }
    })
    .catch(error => {
        hideLoading();
        console.error('Error applying coupon:', error);
        showNotification('Kupon uygulanırken bir hata oluştu.', 'error');
    });
}

/**
 * Select payment method
 */
function selectPaymentMethod(element) {
    // Remove active class from all options
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('active');
    });
    
    // Add active class to selected option
    element.classList.add('active');
    
    // Add visual feedback
    element.style.transform = 'scale(0.95)';
    setTimeout(() => {
        element.style.transform = 'scale(1)';
    }, 150);
}

/**
 * Proceed to checkout
 */
function proceedToCheckout() {
    // Check if cart has items
    const cartItems = document.querySelectorAll('.cart-item');
    if (cartItems.length === 0) {
        showNotification('Sepetinizde ürün bulunmuyor.', 'warning');
        return;
    }
    
    // Check if payment method is selected
    const selectedPayment = document.querySelector('.payment-option.active');
    if (!selectedPayment) {
        showNotification('Lütfen ödeme yöntemi seçin.', 'warning');
        return;
    }
    
    // Redirect to secure checkout page
    window.location.href = '/orders/checkout/';
}

/**
 * Update item display after quantity change
 */
function updateItemDisplay(itemId, data) {
    const item = document.querySelector(`[data-item-id="${itemId}"]`);
    if (!item) return;
    
    // Update total price
    const totalPriceElement = item.querySelector('.total-price');
    if (totalPriceElement && data.item_total) {
        totalPriceElement.textContent = `${data.item_total.toFixed(2)} ₺`;
    }
    
    // Update quantity input
    const quantityInput = item.querySelector('.quantity-input');
    if (quantityInput) {
        quantityInput.value = data.quantity || quantityInput.value;
    }
    
    // Update stock info
    const stockInfo = item.querySelector('.stock-info');
    if (stockInfo && data.stock) {
        stockInfo.innerHTML = `<i class="fas fa-box"></i> Stok: ${data.stock} adet`;
    }
}

/**
 * Remove cart item from DOM
 */
function removeCartItem(itemId) {
    const item = document.querySelector(`[data-item-id="${itemId}"]`);
    if (item) {
        // Add removal animation
        item.style.transition = 'all 0.5s ease';
        item.style.transform = 'translateX(-100%)';
        item.style.opacity = '0';
        
        setTimeout(() => {
            item.remove();
        }, 500);
    }
}

/**
 * Update cart summary
 */
function updateCartSummary(data) {
    if (data.subtotal !== undefined) {
        const subtotalElement = document.querySelector('.subtotal');
        if (subtotalElement) {
            subtotalElement.textContent = `${data.subtotal.toFixed(2)} ₺`;
        }
    }
    
    if (data.tax !== undefined) {
        const taxElement = document.querySelector('.tax');
        if (taxElement) {
            taxElement.textContent = `${data.tax.toFixed(2)} ₺`;
        }
    }
    
    if (data.total !== undefined) {
        const totalElement = document.querySelector('.total');
        if (totalElement) {
            totalElement.textContent = `${data.total.toFixed(2)} ₺`;
        }
    }
    
    // Update free shipping progress
    updateFreeShippingProgress(data.subtotal);
}

/**
 * Update free shipping progress
 */
function updateFreeShippingProgress(subtotal) {
    const progressFill = document.querySelector('#progress-fill');
    const progressText = document.querySelector('#progress-text');
    const remainingAmount = document.querySelector('#remaining-amount');
    
    if (!progressFill || !progressText) return;
    
    const freeShippingThreshold = 500;
    const progress = Math.min((subtotal / freeShippingThreshold) * 100, 100);
    
    progressFill.style.width = `${progress}%`;
    
    if (subtotal >= freeShippingThreshold) {
        progressText.innerHTML = '<i class="fas fa-check-circle"></i> <span>Ücretsiz kargo kazandınız!</span>';
        progressText.style.color = '#10b981';
    } else {
        const remaining = freeShippingThreshold - subtotal;
        if (remainingAmount) {
            remainingAmount.textContent = remaining.toFixed(0);
        }
        progressText.innerHTML = `<i class="fas fa-truck"></i> <span><span id="remaining-amount">${remaining.toFixed(0)}</span> ₺ daha alışveriş yapın!</span>`;
        progressText.style.color = '#10b981';
    }
}

/**
 * Show empty cart state
 */
function showEmptyCart() {
    const cartContent = document.querySelector('.cart-content');
    if (cartContent) {
        cartContent.innerHTML = `
            <div class="empty-cart">
                <div class="empty-content">
                    <div class="empty-animation">
                        <div class="empty-icon">
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="empty-particles">
                            <div class="particle"></div>
                            <div class="particle"></div>
                            <div class="particle"></div>
                        </div>
                    </div>
                    <h2 class="empty-title">Sepetiniz Boş</h2>
                    <p class="empty-description">
                        Henüz sepetinizde ürün bulunmuyor. Hemen alışverişe başlayın ve 
                        harika ürünler keşfedin! Özel indirimler ve kampanyalar sizi bekliyor.
                    </p>
                    <div class="empty-actions">
                        <a href="/products/" class="btn-start-shopping">
                            <i class="fas fa-shopping-bag"></i>
                            <span>Alışverişe Başla</span>
                        </a>
                        <a href="/products/?category=trending" class="btn-trending">
                            <i class="fas fa-fire"></i>
                            <span>Trend Ürünler</span>
                        </a>
                    </div>
                </div>
            </div>
        `;
    }
}

/**
 * Revert quantity input to original value
 */
function revertQuantityInput(itemId) {
    const item = document.querySelector(`[data-item-id="${itemId}"]`);
    if (item) {
        const quantityInput = item.querySelector('.quantity-input');
        if (quantityInput) {
            // Get original value from data attribute or default to 1
            const originalValue = quantityInput.getAttribute('data-original-value') || 1;
            quantityInput.value = originalValue;
        }
    }
}

/**
 * Add success animation to item
 */
function addSuccessAnimation(itemId) {
    const item = document.querySelector(`[data-item-id="${itemId}"]`);
    if (item) {
        item.style.animation = 'none';
        item.offsetHeight; // Trigger reflow
        item.style.animation = 'successPulse 0.6s ease-in-out';
    }
}

/**
 * Update wishlist button state
 */
function updateWishlistButton(productId, isInWishlist) {
    const button = document.querySelector(`[onclick="addToWishlist(${productId})"]`);
    if (button) {
        const icon = button.querySelector('i');
        if (isInWishlist) {
            icon.className = 'fas fa-heart';
            button.style.background = 'var(--accent)';
            button.style.color = 'var(--text-white)';
        } else {
            icon.className = 'far fa-heart';
            button.style.background = 'var(--bg-tertiary)';
            button.style.color = 'var(--text-secondary)';
        }
    }
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl + Enter to proceed to checkout
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            proceedToCheckout();
        }
        
        // Escape to close notifications
        if (e.key === 'Escape') {
            hideNotification();
        }
    });
}

/**
 * Initialize animations
 */
function initializeAnimations() {
    // Add entrance animations to cart items
    const cartItems = document.querySelectorAll('.cart-item');
    cartItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
        item.classList.add('animate-in');
    });
}

/**
 * Show loading overlay
 */
function showLoading() {
    isLoading = true;
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'flex';
    }
}

/**
 * Hide loading overlay
 */
function hideLoading() {
    isLoading = false;
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

/**
 * Show button loading state
 */
function showButtonLoading(button) {
    const originalContent = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    button.disabled = true;
    
    // Store original content for restoration
    button.setAttribute('data-original-content', originalContent);
}

/**
 * Hide button loading state
 */
function hideButtonLoading(button) {
    const originalContent = button.getAttribute('data-original-content');
    if (originalContent) {
        button.innerHTML = originalContent;
        button.removeAttribute('data-original-content');
    }
    button.disabled = false;
}

/**
 * Show notification
 */
function showNotification(message, type = 'success') {
    const notification = document.getElementById('cart-notification');
    const messageElement = document.getElementById('notification-message');
    const iconElement = notification.querySelector('.notification-icon i');
    
    if (!notification || !messageElement) return;
    
    // Set message
    messageElement.textContent = message;
    
    // Set type-specific styling
    if (iconElement) {
        switch (type) {
            case 'success':
                notification.style.borderLeft = '4px solid #10b981';
                iconElement.className = 'fas fa-check-circle';
                iconElement.parentElement.style.background = '#10b981';
                break;
            case 'error':
                notification.style.borderLeft = '4px solid #ef4444';
                iconElement.className = 'fas fa-exclamation-circle';
                iconElement.parentElement.style.background = '#ef4444';
                break;
            case 'warning':
                notification.style.borderLeft = '4px solid #f59e0b';
                iconElement.className = 'fas fa-exclamation-triangle';
                iconElement.parentElement.style.background = '#f59e0b';
                break;
            case 'info':
                notification.style.borderLeft = '4px solid #3b82f6';
                iconElement.className = 'fas fa-info-circle';
                iconElement.parentElement.style.background = '#3b82f6';
                break;
        }
    }
    
    // Show notification
    notification.style.display = 'block';
    notification.classList.add('show');
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        hideNotification();
    }, 5000);
}

/**
 * Hide notification
 */
function hideNotification() {
    const notification = document.getElementById('cart-notification');
    if (notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.style.display = 'none';
        }, 300);
    }
}

/**
 * Get CSRF token
 */
function getCsrfToken() {
    const token = document.querySelector('[name=csrfmiddlewaretoken]');
    return token ? token.value : '';
}

/**
 * Update cart count in header
 */
function updateCartCount(count) {
    // Update cart count in header if exists
    const cartCountElements = document.querySelectorAll('.cart-count, .cart-badge');
    cartCountElements.forEach(element => {
        element.textContent = count;
        element.style.display = count > 0 ? 'inline' : 'none';
        
        // Add bounce animation
        element.style.animation = 'none';
        element.offsetHeight; // Trigger reflow
        element.style.animation = 'bounce 0.6s ease-in-out';
    });
}

/**
 * Utility function to format currency
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: 2
    }).format(amount);
}

/**
 * Utility function to debounce function calls
 */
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

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes successPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
    }
    
    @keyframes bounce {
        0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
        40% { transform: translateY(-10px); }
        60% { transform: translateY(-5px); }
    }
    
    .animate-in {
        animation: slideInUp 0.6s ease-out both;
    }
    
    .payment-option.active {
        border-color: #6366f1;
        background: #f0f9ff;
        transform: scale(1.02);
    }
`;
document.head.appendChild(style);

// Export functions for global access
window.updateQuantity = updateQuantity;
window.removeItem = removeItem;
window.clearCart = clearCart;
window.proceedToCheckout = proceedToCheckout;
window.addToWishlist = addToWishlist;
window.applyCoupon = applyCoupon;
window.saveCart = saveCart;
window.hideNotification = hideNotification;
