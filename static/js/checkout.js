/**
 * Secure Checkout JavaScript Functionality
 * Handles payment processing and form validation
 */

// Global variables
let isLoading = false;
let selectedPaymentMethod = 'credit_card';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeCheckout();
    setupEventListeners();
    setupFormValidation();
    setupPaymentMethodToggle();
});

/**
 * Initialize checkout functionality
 */
function initializeCheckout() {
    console.log('Secure Checkout initialized');
    
    // Show card details by default
    showCardDetails();
    
    // Initialize animations
    initializeAnimations();
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Payment method selection
    document.querySelectorAll('input[name="payment_method"]').forEach(radio => {
        radio.addEventListener('change', function() {
            selectedPaymentMethod = this.value;
            togglePaymentDetails();
        });
    });
    
    // Card number formatting
    const cardNumberInput = document.getElementById('card_number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', formatCardNumber);
    }
    
    // Expiry date formatting
    const expiryInput = document.getElementById('expiry_date');
    if (expiryInput) {
        expiryInput.addEventListener('input', formatExpiryDate);
    }
    
    // CVV formatting
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', formatCVV);
    }
    
    // Form submission
    const checkoutForm = document.querySelector('.checkout-actions');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleFormSubmission);
    }
}

/**
 * Setup form validation
 */
function setupFormValidation() {
    // Real-time validation for card inputs
    const cardInputs = document.querySelectorAll('#card-details input');
    cardInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateCardInput(this);
        });
    });
}

/**
 * Setup payment method toggle
 */
function setupPaymentMethodToggle() {
    // Initially show card details
    showCardDetails();
}

/**
 * Toggle payment details based on selected method
 */
function togglePaymentDetails() {
    const cardDetails = document.getElementById('card-details');
    
    if (selectedPaymentMethod === 'credit_card' || selectedPaymentMethod === 'bank_card') {
        showCardDetails();
    } else {
        hideCardDetails();
    }
}

/**
 * Show card details section
 */
function showCardDetails() {
    const cardDetails = document.getElementById('card-details');
    if (cardDetails) {
        cardDetails.style.display = 'block';
        cardDetails.style.animation = 'slideInUp 0.5s ease-out';
    }
}

/**
 * Hide card details section
 */
function hideCardDetails() {
    const cardDetails = document.getElementById('card-details');
    if (cardDetails) {
        cardDetails.style.display = 'none';
    }
}

/**
 * Format card number with spaces
 */
function formatCardNumber(e) {
    let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    
    if (formattedValue.length > 19) {
        formattedValue = formattedValue.substr(0, 19);
    }
    
    e.target.value = formattedValue;
    
    // Detect card type
    detectCardType(value);
}

/**
 * Format expiry date
 */
function formatExpiryDate(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    e.target.value = value;
}

/**
 * Format CVV
 */
function formatCVV(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 3) {
        value = value.substring(0, 3);
    }
    
    e.target.value = value;
}

/**
 * Detect card type based on number
 */
function detectCardType(cardNumber) {
    const cardTypeIcon = document.querySelector('.card-input i');
    
    if (cardNumber.startsWith('4')) {
        cardTypeIcon.className = 'fab fa-cc-visa';
        cardTypeIcon.style.color = '#1a1f71';
    } else if (cardNumber.startsWith('5') || cardNumber.startsWith('2')) {
        cardTypeIcon.className = 'fab fa-cc-mastercard';
        cardTypeIcon.style.color = '#eb001b';
    } else if (cardNumber.startsWith('3')) {
        cardTypeIcon.className = 'fab fa-cc-amex';
        cardTypeIcon.style.color = '#006fcf';
    } else {
        cardTypeIcon.className = 'fas fa-credit-card';
        cardTypeIcon.style.color = '#6b7280';
    }
}

/**
 * Validate card input
 */
function validateCardInput(input) {
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    switch (input.id) {
        case 'card_number':
            const cardNumber = value.replace(/\s/g, '');
            if (cardNumber.length < 13 || cardNumber.length > 19) {
                isValid = false;
                errorMessage = 'Geçerli bir kart numarası girin';
            } else if (!luhnCheck(cardNumber)) {
                isValid = false;
                errorMessage = 'Geçersiz kart numarası';
            }
            break;
            
        case 'expiry_date':
            const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
            if (!expiryRegex.test(value)) {
                isValid = false;
                errorMessage = 'MM/YY formatında girin';
            } else {
                const [month, year] = value.split('/');
                const currentDate = new Date();
                const currentYear = currentDate.getFullYear() % 100;
                const currentMonth = currentDate.getMonth() + 1;
                
                if (parseInt(year) < currentYear || 
                    (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
                    isValid = false;
                    errorMessage = 'Kartın süresi dolmuş';
                }
            }
            break;
            
        case 'cvv':
            if (value.length < 3 || value.length > 4) {
                isValid = false;
                errorMessage = 'Geçerli bir CVV girin';
            }
            break;
            
        case 'card_name':
            if (value.length < 2) {
                isValid = false;
                errorMessage = 'Kart üzerindeki ismi girin';
            }
            break;
    }
    
    // Show/hide error
    showInputError(input, isValid, errorMessage);
    
    return isValid;
}

/**
 * Luhn algorithm for card validation
 */
function luhnCheck(cardNumber) {
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i));
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

/**
 * Show input error
 */
function showInputError(input, isValid, errorMessage) {
    // Remove existing error
    const existingError = input.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Remove error styling
    input.style.borderColor = '';
    
    if (!isValid) {
        // Add error styling
        input.style.borderColor = '#ef4444';
        
        // Add error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#ef4444';
        errorDiv.style.fontSize = '0.75rem';
        errorDiv.style.marginTop = '0.25rem';
        errorDiv.textContent = errorMessage;
        
        input.parentNode.appendChild(errorDiv);
    }
}

/**
 * Validate entire form
 */
function validateForm() {
    let isValid = true;
    
    // Check if address is selected
    const selectedAddress = document.querySelector('input[name="address"]:checked');
    if (!selectedAddress) {
        showNotification('Lütfen bir teslimat adresi seçin.', 'error');
        isValid = false;
    }
    
    // Check if payment method is selected
    const selectedPayment = document.querySelector('input[name="payment_method"]:checked');
    if (!selectedPayment) {
        showNotification('Lütfen bir ödeme yöntemi seçin.', 'error');
        isValid = false;
    }
    
    // Validate card details if credit card is selected
    if (selectedPaymentMethod === 'credit_card' || selectedPaymentMethod === 'bank_card') {
        const cardInputs = document.querySelectorAll('#card-details input');
        cardInputs.forEach(input => {
            if (!validateCardInput(input)) {
                isValid = false;
            }
        });
    }
    
    return isValid;
}

/**
 * Process payment
 */
function processPayment() {
    if (isLoading) return;
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Show loading
    showLoading();
    
    // Simulate payment processing
    setTimeout(() => {
        hideLoading();
        showSuccessModal();
    }, 3000);
}

/**
 * Handle form submission
 */
function handleFormSubmission(e) {
    e.preventDefault();
    processPayment();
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
 * Show success modal
 */
function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.style.display = 'flex';
        
        // Add animation
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.9)';
        setTimeout(() => {
            modal.style.opacity = '1';
            modal.style.transform = 'scale(1)';
            modal.style.transition = 'all 0.3s ease';
        }, 10);
    }
}

/**
 * Close success modal
 */
function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    if (modal) {
        modal.style.opacity = '0';
        modal.style.transform = 'scale(0.9)';
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

/**
 * Initialize animations
 */
function initializeAnimations() {
    // Add entrance animations to sections
    const sections = document.querySelectorAll('.order-section');
    sections.forEach((section, index) => {
        section.style.animationDelay = `${index * 0.1}s`;
        section.classList.add('animate-in');
    });
}

/**
 * Show notification
 */
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 2rem;
        right: 2rem;
        background: ${type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#10b981'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        transform: translateX(400px);
        transition: all 0.3s ease;
        max-width: 400px;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.75rem;">
            <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'check-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto hide after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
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
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .animate-in {
        animation: slideInUp 0.6s ease-out both;
    }
    
    .error-message {
        color: #ef4444;
        font-size: 0.75rem;
        margin-top: 0.25rem;
    }
`;
document.head.appendChild(style);

// Export functions for global access
window.processPayment = processPayment;
window.closeSuccessModal = closeSuccessModal;
