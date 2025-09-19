// SanalMarket App JavaScript
document.addEventListener('DOMContentLoaded', function () {
  
  // Initialize cart functionality
  initializeCartIntegration();
  
  // Mobile menu toggle
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu');
  
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', menu.classList.contains('open'));
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
  
  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href && href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });
  
  // Add loading states to forms
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', function() {
      const submitBtn = this.querySelector('button[type="submit"], input[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Yükleniyor...';
      }
    });
  });
  
  // Add ripple effect to buttons
  document.querySelectorAll('.btn, button').forEach(button => {
    button.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.classList.add('ripple');
      
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });
  
  // Auto-hide alerts after 5 seconds
  document.querySelectorAll('.alert').forEach(alert => {
    setTimeout(() => {
      alert.style.opacity = '0';
      setTimeout(() => {
        alert.remove();
      }, 300);
    }, 5000);
  });
  
  // Add search functionality to search inputs
  const searchInputs = document.querySelectorAll('input[type="search"], .search-input');
  searchInputs.forEach(input => {
    input.addEventListener('keypress', function(e) {
      if (e.key === 'Enter' && this.value.trim()) {
        const form = this.closest('form');
        if (form) {
          form.submit();
        }
      }
    });
  });
  
  // Add quantity controls for cart items
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const input = this.parentNode.querySelector('.qty-input');
      const currentValue = parseInt(input.value) || 0;
      
      if (this.classList.contains('qty-decrease')) {
        if (currentValue > 1) {
          input.value = currentValue - 1;
        }
      } else if (this.classList.contains('qty-increase')) {
        input.value = currentValue + 1;
      }
      
      // Trigger change event
      input.dispatchEvent(new Event('change'));
    });
  });
  
  // Add image lazy loading
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.remove('lazy');
          imageObserver.unobserve(img);
        }
      });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
      imageObserver.observe(img);
    });
  }
  
  // Add keyboard navigation
  document.addEventListener('keydown', function(e) {
    // Escape key to close mobile menu
    if (e.key === 'Escape') {
      if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    }
    
    // Ctrl/Cmd + K for search focus
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      const searchInput = document.querySelector('input[type="search"], .search-input');
      if (searchInput) {
        searchInput.focus();
      }
    }
  });
  
  // Add scroll to top functionality
  const scrollToTopBtn = document.createElement('button');
  scrollToTopBtn.className = 'scroll-to-top';
  scrollToTopBtn.innerHTML = '↑';
  scrollToTopBtn.setAttribute('aria-label', 'Yukarı çık');
  document.body.appendChild(scrollToTopBtn);
  
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      scrollToTopBtn.classList.add('show');
    } else {
      scrollToTopBtn.classList.remove('show');
    }
  });
  
  scrollToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
  
  // Add CSS for new elements
  const style = document.createElement('style');
  style.textContent = `
    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid #ffffff;
      border-radius: 50%;
      border-top-color: transparent;
      animation: spin 1s ease-in-out infinite;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    .ripple {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.6);
      transform: scale(0);
      animation: ripple-animation 0.6s linear;
      pointer-events: none;
    }
    
    @keyframes ripple-animation {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }
    
    .scroll-to-top {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 50px;
      height: 50px;
      background: var(--orange);
      color: white;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      font-size: 20px;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      z-index: 1000;
      box-shadow: 0 4px 15px rgba(255, 106, 0, 0.3);
    }
    
    .scroll-to-top.show {
      opacity: 1;
      visibility: visible;
    }
    
    .scroll-to-top:hover {
      background: #e65a00;
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(255, 106, 0, 0.4);
    }
    
    .alert {
      transition: opacity 0.3s ease;
    }
    
    img.lazy {
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    
    img.lazy.loaded {
      opacity: 1;
    }
  `;
  
  document.head.appendChild(style);
  
  console.log('SanalMarket App JavaScript loaded successfully!');
});

// Footer interactions (mobile collapsible columns)
document.addEventListener('DOMContentLoaded', function () {
  const mq = window.matchMedia('(max-width: 768px)');
  let attached = false;
  function setupFooterAccordions() {
    const footerCols = document.querySelectorAll('.site-footer .footer-col');
    footerCols.forEach(col => {
      const title = col.querySelector('.footer-title');
      const links = col.querySelector('.footer-links');
      if (!title || !links) return;

      // Reset on desktop
      if (!mq.matches) {
        col.classList.add('open');
        links.style.display = '';
        return;
      }

      // Mobile default closed
      col.classList.remove('open');
      links.style.display = 'none';

      if (!title.dataset.bound) {
        title.dataset.bound = 'true';
        title.addEventListener('click', function () {
          const isOpen = col.classList.contains('open');
          if (isOpen) {
            col.classList.remove('open');
            links.style.display = 'none';
          } else {
            col.classList.add('open');
            links.style.display = 'block';
          }
        });
      }
    });
  }

  setupFooterAccordions();
  window.addEventListener('resize', setupFooterAccordions);
});

/**
 * Cart Integration Functions
 */

// Initialize cart integration
function initializeCartIntegration() {
  // Load cart count on page load
  loadCartCount();
  
  // Setup global addToCart function
  window.addToCart = addToCart;
  
  // Setup global updateCartCount function
  window.updateCartCount = updateCartCount;
  
  // Setup global showNotification function
  window.showNotification = showNotification;
}

// Load cart count from server
function loadCartCount() {
  fetch('/cart/count/', {
    method: 'GET',
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'same-origin'
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      updateCartCount(data.count);
    }
  })
  .catch(error => {
    console.log('Cart count not available');
  });
}

// Add product to cart
function addToCart(productId, productName, quantity = 1) {
  const button = document.querySelector(`[data-product-id="${productId}"]`);
  if (!button) {
    console.error('Add to cart button not found for product:', productId);
    return;
  }
  
  const originalContent = button.innerHTML;
  button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Ekleniyor...';
  button.disabled = true;

  const formData = new FormData();
  formData.append('quantity', quantity);
  formData.append('csrfmiddlewaretoken', getCsrfToken());

  fetch(`/cart/add/${productId}/`, {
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
      showNotification(data.message || `${productName} sepete eklendi`, 'success');
      updateCartCount(data.cart_count);
    } else {
      showNotification(data.message || 'Ürün sepete eklenirken bir hata oluştu.', 'error');
    }
  })
  .catch(error => {
    console.error('Error adding to cart:', error);
    showNotification('Ürün sepete eklenirken bir hata oluştu.', 'error');
  })
  .finally(() => {
    button.innerHTML = originalContent;
    button.disabled = false;
  });
}

// Update cart count display
function updateCartCount(count) {
  const cartCountElements = document.querySelectorAll('.cart-count, .cart-badge');
  cartCountElements.forEach(element => {
    element.textContent = count;
    element.style.display = count > 0 ? 'flex' : 'none';
    
    // Add bounce animation
    if (count > 0) {
      element.style.animation = 'cartBounce 0.3s ease-out';
      setTimeout(() => {
        element.style.animation = '';
      }, 300);
    }
  });
}

// Show notification
function showNotification(message, type = 'success') {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll('.cart-notification');
  existingNotifications.forEach(notification => notification.remove());
  
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'cart-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : type === 'info' ? '#3b82f6' : '#10b981'};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 0.5rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    transform: translateX(400px);
    transition: transform 0.3s ease;
    max-width: 300px;
    font-weight: 500;
  `;
  
  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 0.75rem;">
      <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : type === 'info' ? 'info-circle' : 'check-circle'}"></i>
      <span>${message}</span>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Show notification
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Auto hide after 4 seconds
  setTimeout(() => {
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 4000);
}

// Get CSRF token
function getCsrfToken() {
  const token = document.querySelector('[name=csrfmiddlewaretoken]');
  return token ? token.value : '';
}

// Add CSS for cart animations
const cartStyles = `
  @keyframes cartBounce {
    0% { transform: scale(0); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }
  
  .cart-count {
    position: absolute;
    top: -8px;
    right: -8px;
    background: #ef4444;
    color: white;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    min-width: 20px;
  }
`;

// Add cart styles to head
if (!document.querySelector('#cart-styles')) {
  const style = document.createElement('style');
  style.id = 'cart-styles';
  style.textContent = cartStyles;
  document.head.appendChild(style);
}
