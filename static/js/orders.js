// Orders Page JavaScript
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
    initializeOrderActions();

    // Filter functionality
    function initializeFilters() {
        const statusFilter = document.getElementById('status-filter');
        const dateFilter = document.getElementById('date-filter');
        const amountFilter = document.getElementById('amount-filter');
        const clearFiltersBtn = document.getElementById('clear-filters');

        if (statusFilter) {
            statusFilter.addEventListener('change', applyFilters);
        }
        if (dateFilter) {
            dateFilter.addEventListener('change', applyFilters);
        }
        if (amountFilter) {
            amountFilter.addEventListener('change', applyFilters);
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
        const statusFilter = document.getElementById('status-filter');
        const dateFilter = document.getElementById('date-filter');
        const amountFilter = document.getElementById('amount-filter');
        
        const selectedStatus = statusFilter ? statusFilter.value : '';
        const selectedDate = dateFilter ? dateFilter.value : '';
        const selectedAmount = amountFilter ? amountFilter.value : '';

        const cards = document.querySelectorAll('.order-card');
        let visibleCount = 0;

        cards.forEach(card => {
            let show = true;

            // Status filter
            if (selectedStatus && card.dataset.status !== selectedStatus) {
                show = false;
            }

            // Date filter
            if (selectedDate && show) {
                const orderDate = new Date(card.dataset.date);
                const now = new Date();
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                
                switch (selectedDate) {
                    case 'today':
                        if (orderDate < today) show = false;
                        break;
                    case 'week':
                        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                        if (orderDate < weekAgo) show = false;
                        break;
                    case 'month':
                        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
                        if (orderDate < monthAgo) show = false;
                        break;
                    case 'year':
                        const yearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);
                        if (orderDate < yearAgo) show = false;
                        break;
                }
            }

            // Amount filter
            if (selectedAmount && show) {
                const amount = parseFloat(card.dataset.amount);
                switch (selectedAmount) {
                    case '0-100':
                        if (amount > 100) show = false;
                        break;
                    case '100-500':
                        if (amount < 100 || amount > 500) show = false;
                        break;
                    case '500-1000':
                        if (amount < 500 || amount > 1000) show = false;
                        break;
                    case '1000+':
                        if (amount <= 1000) show = false;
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
        const statusFilter = document.getElementById('status-filter');
        const dateFilter = document.getElementById('date-filter');
        const amountFilter = document.getElementById('amount-filter');

        if (statusFilter) statusFilter.value = '';
        if (dateFilter) dateFilter.value = '';
        if (amountFilter) amountFilter.value = '';

        applyFilters();
    }

    // Apply sorting
    function applySorting() {
        const sortSelect = document.getElementById('sort-select');
        if (!sortSelect) return;

        const sortValue = sortSelect.value;
        const grid = document.getElementById('orders-grid');
        if (!grid) return;

        const cards = Array.from(grid.querySelectorAll('.order-card'));
        
        cards.sort((a, b) => {
            switch (sortValue) {
                case 'newest':
                    return new Date(b.dataset.date) - new Date(a.dataset.date);
                case 'oldest':
                    return new Date(a.dataset.date) - new Date(b.dataset.date);
                case 'amount-high':
                    return parseFloat(b.dataset.amount) - parseFloat(a.dataset.amount);
                case 'amount-low':
                    return parseFloat(a.dataset.amount) - parseFloat(b.dataset.amount);
                case 'status':
                    const statusOrder = {
                        'pending': 1,
                        'processing': 2,
                        'shipped': 3,
                        'delivered': 4,
                        'cancelled': 5
                    };
                    return statusOrder[a.dataset.status] - statusOrder[b.dataset.status];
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

    // Initialize order actions
    function initializeOrderActions() {
        // Reorder functionality
        window.reorder = function(orderId) {
            showNotification('Tekrar sipariş özelliği yakında eklenecek!', 'info');
        };

        // Cancel order functionality
        window.cancelOrder = function(orderId) {
            showModal('cancel-order-modal');
            document.getElementById('confirm-cancel-order').onclick = function() {
                cancelOrderConfirm(orderId);
            };
        };
    }

    // Cancel order confirmation
    function cancelOrderConfirm(orderId) {
        const csrfToken = getCsrfToken();
        const button = document.getElementById('confirm-cancel-order');
        
        // Add loading state
        button.classList.add('loading');
        button.disabled = true;
        
        fetch(`/orders/cancel/${orderId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': csrfToken,
            },
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showNotification(data.message || 'Sipariş iptal edildi', 'success');
                closeModal('cancel-order-modal');
                
                // Update order status in UI
                const orderCard = document.querySelector(`[data-order-id="${orderId}"]`);
                if (orderCard) {
                    const statusBadge = orderCard.querySelector('.status-badge');
                    if (statusBadge) {
                        statusBadge.className = 'status-badge status-cancelled';
                        statusBadge.innerHTML = `
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0l.35-3.507A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                            </svg>
                            İptal Edildi
                        `;
                    }
                    
                    // Remove cancel button
                    const cancelBtn = orderCard.querySelector('.btn-danger');
                    if (cancelBtn) {
                        cancelBtn.remove();
                    }
                }
            } else {
                showNotification(data.message || 'Sipariş iptal edilemedi', 'error');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Sipariş iptal edilemedi', 'error');
        })
        .finally(() => {
            // Remove loading state
            button.classList.remove('loading');
            button.disabled = false;
        });
    }

    // Show notification
    function showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            max-width: 400px;
            animation: slideInRight 0.3s ease-out;
            border: 1px solid rgba(0, 0, 0, 0.05);
        `;
        
        const iconColor = type === 'error' ? '#ef4444' : type === 'info' ? '#3b82f6' : '#10b981';
        const iconBg = type === 'error' ? '#fee2e2' : type === 'info' ? '#dbeafe' : '#d1fae5';
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem 1.5rem;">
                <div style="width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; background: linear-gradient(135deg, ${iconColor} 0%, ${iconColor}dd 100%);">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.97a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                    </svg>
                </div>
                <div style="flex: 1; font-weight: 500; color: #1f2937;">${message}</div>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: #6b7280; cursor: pointer; padding: 0.25rem; border-radius: 4px; transition: all 0.2s ease;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
                    </svg>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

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

    // Add CSS for ripple effect and animations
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
        
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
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

    // Observe all order cards
    const orderCards = document.querySelectorAll('.order-card');
    orderCards.forEach(card => {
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
function searchOrders(query) {
    const cards = document.querySelectorAll('.order-card');
    const searchTerm = query.toLowerCase();
    
    cards.forEach(card => {
        const orderId = card.dataset.orderId;
        const orderText = card.textContent.toLowerCase();
        
        if (orderId.includes(searchTerm) || orderText.includes(searchTerm)) {
            card.style.display = 'block';
            card.classList.add('fade-in');
        } else {
            card.style.display = 'none';
            card.classList.remove('fade-in');
        }
    });
}
