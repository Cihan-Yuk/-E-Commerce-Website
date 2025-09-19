// Quick Buy: Adds a "Hemen Al" button to product cards and detail pages
// Works anywhere product elements have data-product-id and data-product-name

(function() {
  console.log('Quick buy script loading...');
  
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

  function addQuickBuyButtons() {
    console.log('Adding quick buy buttons...');
    
    // Product card action areas - both old and new structure
    const productCards = document.querySelectorAll('.product-card, .product-card-modern');
    console.log('Found product cards:', productCards.length);
    
    productCards.forEach((card, index) => {
      const productId = card.getAttribute('data-product-id');
      const productName = card.getAttribute('data-product-name') || 
                         (card.querySelector('[data-product-name]') && card.querySelector('[data-product-name]').getAttribute('data-product-name')) || 
                         (card.querySelector('.product-name, .product-name-modern') && card.querySelector('.product-name, .product-name-modern').textContent.trim());
      
      console.log(`Card ${index}: ID=${productId}, Name=${productName}`);
      
      if (!productId || !productName) {
        console.log(`Skipping card ${index}: missing ID or name`);
        return;
      }

      // Check if quick buy button already exists
      if (card.querySelector('.btn-quick-buy')) {
        console.log(`Quick buy button already exists in card ${index}`);
        return;
      }

      // For modern cards, add to product-actions-modern
      // For old cards, add to product-actions or create one
      let actions = card.querySelector('.product-actions-modern, .product-actions');
      if (!actions) {
        console.log(`Creating actions container for card ${index}`);
        actions = document.createElement('div');
        actions.className = card.classList.contains('product-card-modern') ? 'product-actions-modern' : 'product-actions';
        card.appendChild(actions);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = card.classList.contains('product-card-modern') ? 'btn-modern btn-quick-buy-modern' : 'action-btn btn-quick-buy';
      btn.setAttribute('data-product-id', productId);
      btn.setAttribute('data-product-name', productName);
      
      // Check if product is out of stock
      const stockBadge = card.querySelector('.stock-badge.out, .stock-badge-modern.out');
      if (stockBadge) {
        btn.disabled = true;
        console.log(`Product ${productId} is out of stock, disabling button`);
      }
      
      if (card.classList.contains('product-card-modern')) {
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v.5A1.5 1.5 0 0 0 6.5 12h3a1.5 1.5 0 0 0 1.5-1.5V10h2.5a.5.5 0 0 0 0-1H11V7h2.5a.5.5 0 0 0 0-1H11V4h2.5a.5.5 0 0 0 0-1H11v-.5A1.5 1.5 0 0 0 9.5 1h-3z"/></svg>Hemen Al';
      } else {
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v.5A1.5 1.5 0 0 0 6.5 12h3a1.5 1.5 0 0 0 1.5-1.5V10h2.5a.5.5 0 0 0 0-1H11V7h2.5a.5.5 0 0 0 0-1H11V4h2.5a.5.5 0 0 0 0-1H11v-.5A1.5 1.5 0 0 0 9.5 1h-3z"/></svg><span class="btn-text">Hemen Al</span>';
      }

      actions.appendChild(btn);
      console.log(`Added quick buy button to card ${index}`);
    });

    // Product detail primary area
    const detailBtnContainer = document.querySelector('.add-to-cart-section');
    const detailProductIdEl = document.querySelector('[data-product-id]');
    if (detailBtnContainer && !detailBtnContainer.querySelector('.btn-quick-buy') && detailProductIdEl) {
      const productId = detailProductIdEl.getAttribute('data-product-id');
      const productName = detailProductIdEl.getAttribute('data-product-name') || 
                         (document.querySelector('.product-detail-title') && document.querySelector('.product-detail-title').textContent.trim());
      
      console.log('Detail page: ID=', productId, 'Name=', productName);
      
      if (productId && productName) {
        const quickRow = document.createElement('div');
        quickRow.className = 'quick-buy-row';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-add-to-cart btn-quick-buy-wide';
        btn.setAttribute('data-product-id', productId);
        btn.setAttribute('data-product-name', productName);
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v2H2.5a.5.5 0 0 0 0 1H5v.5A1.5 1.5 0 0 0 6.5 12h3a1.5 1.5 0 0 0 1.5-1.5V10h2.5a.5.5 0 0 0 0-1H11V7h2.5a.5.5 0 0 0 0-1H11V4h2.5a.5.5 0 0 0 0-1H11v-.5A1.5 1.5 0 0 0 9.5 1h-3z"/></svg> Hemen Satın Al';
        quickRow.appendChild(btn);
        detailBtnContainer.appendChild(quickRow);
        console.log('Added quick buy button to detail page');
      }
    }
  }

  function attachHandlers() {
    console.log('Attaching event handlers...');
    const buttons = document.querySelectorAll('.btn-quick-buy, .btn-quick-buy-wide, .btn-quick-buy-modern, .btn-quick-buy-detail');
    console.log('Found buttons:', buttons.length);
    
    buttons.forEach((btn, index) => {
      if (btn.dataset.quickBuyBound === '1') {
        console.log(`Button ${index} already bound`);
        return;
      }
      
      btn.dataset.quickBuyBound = '1';
      console.log(`Binding click handler to button ${index}`);
      
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Quick buy button clicked!');
        
        const productId = this.getAttribute('data-product-id');
        const productName = this.getAttribute('data-product-name');
        console.log('Product ID:', productId, 'Name:', productName);
        
        if (!productId) {
          console.error('No product ID found');
          return;
        }

        const originalHtml = this.innerHTML;
        this.disabled = true;
        this.innerHTML = '<span class="spinner"></span> Ekleniyor...';

        const formData = new FormData();
        const qtyInput = document.querySelector('#quantity');
        const quantity = qtyInput ? parseInt(qtyInput.value || '1') : 1;
        formData.append('quantity', String(quantity));

        console.log('Sending request to cart add endpoint');

        // Add timeout for better UX
        const timeoutId = setTimeout(() => {
          this.disabled = false;
          this.innerHTML = originalHtml;
          alert('İstek zaman aşımına uğradı. Lütfen tekrar deneyin.');
        }, 10000); // 10 second timeout

        // Get cart add URL from data attribute or construct it
        const cartAddUrl = this.getAttribute('data-cart-url') || `/cart/add/${productId}/`;

        fetch(cartAddUrl, {
          method: 'POST',
          body: formData,
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRFToken': getCsrfToken()
          },
          credentials: 'same-origin'
        })
        .then(res => {
          clearTimeout(timeoutId);
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then(data => {
          console.log('Response received:', data);
          
          if (data && data.success) {
            console.log('Product added successfully, redirecting...');
            
            // Show success message
            if (data.message) {
              // Create a temporary success message
              const successMsg = document.createElement('div');
              successMsg.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #10b981;
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                z-index: 10000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                font-weight: 600;
              `;
              successMsg.textContent = data.message;
              document.body.appendChild(successMsg);
              
              // Remove message after 3 seconds
              setTimeout(() => {
                if (successMsg.parentNode) {
                  successMsg.parentNode.removeChild(successMsg);
                }
              }, 3000);
            }
            
            // Redirect to cart instead of checkout
            setTimeout(() => {
              window.location.href = data.redirect_url || '/cart/';
            }, 1000);
            
          } else {
            throw new Error(data.message || 'Bilinmeyen hata');
          }
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          console.error('Error:', error);
          
          // Show error message without alert
          const errorMsg = document.createElement('div');
          errorMsg.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #ef4444;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            font-weight: 600;
          `;
          errorMsg.textContent = error.message || 'Ürün sepete eklenirken bir hata oluştu.';
          document.body.appendChild(errorMsg);
          
          // Remove error message after 5 seconds
          setTimeout(() => {
            if (errorMsg.parentNode) {
              errorMsg.parentNode.removeChild(errorMsg);
            }
          }, 5000);
          
          this.disabled = false;
          this.innerHTML = originalHtml;
        });
      });
    });
  }

  function init() {
    console.log('Quick buy script initializing...');
    addQuickBuyButtons();
    attachHandlers();

    // Dinamik içerik için tek seferlik, güvenli gözlem
    const observer = new MutationObserver((mutations, obs) => {
      console.log('DOM changed, re-initializing (once)...');
      addQuickBuyButtons();
      attachHandlers();
      // Sonsuz tetiklenmeyi önle
      obs.disconnect();
      // Gerekirse 1 saniye sonra tekrar bağlan (opsiyonel, hafif)
      setTimeout(() => {
        obs.observe(document.body, { childList: true, subtree: true });
      }, 1000);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    console.log('Quick buy script initialized');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


