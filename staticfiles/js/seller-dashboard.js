// Modern Seller Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    
    // Initialize all modern dashboard features
initializeModernDashboard();

// Calculate stock percentages
calculateStockPercentages();
    
    console.log('Modern Seller Dashboard JavaScript loaded successfully!');
});

function initializeModernDashboard() {
    // Initialize floating action menu
    initializeFloatingMenu();
    
    // Initialize 3D animations
    initialize3DAnimations();
    
    // Initialize interactive features
    initializeInteractiveFeatures();
    
    // Initialize search and filtering
    initializeSearchAndFilter();
    
    // Initialize performance monitoring
    initializePerformanceMonitoring();
    
    // Initialize achievement system
    initializeAchievementSystem();
}

// Floating Action Menu
function initializeFloatingMenu() {
    const fabMain = document.querySelector('.fab-main');
    const fabOptions = document.querySelector('.fab-options');
    
    if (fabMain && fabOptions) {
        fabMain.addEventListener('click', function() {
            fabOptions.classList.toggle('active');
            this.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!fabMain.contains(e.target) && !fabOptions.contains(e.target)) {
                fabOptions.classList.remove('active');
                fabMain.classList.remove('active');
            }
        });
    }
}

// 3D Animations
function initialize3DAnimations() {
    // Animate stats cube on scroll
    const statsCube = document.querySelector('.stats-cube');
    if (statsCube) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                } else {
                    entry.target.style.animationPlayState = 'paused';
                }
            });
        });
        observer.observe(statsCube);
    }
    
    // Animate stat cards on scroll
    const statCards = document.querySelectorAll('.stat-card-3d');
    statCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.transition = 'all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                }
            });
        });
        observer.observe(card);
    });
    
    // Animate product cards
    const productCards = document.querySelectorAll('.product-card-3d');
    productCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.05}s`;
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px) scale(0.95)';
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0) scale(1)';
                    entry.target.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                }
            });
        });
        observer.observe(card);
    });
}

// Interactive Features
function initializeInteractiveFeatures() {
    // Add hover effects to all interactive elements
    const interactiveElements = document.querySelectorAll('.tip-card-3d, .alert-card-3d, .performance-card-3d');
    
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
            this.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.2)';
        });
        
        element.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
        });
    });
    
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('button, .btn-hero-primary, .btn-hero-secondary, .btn-alert-primary, .btn-alert-secondary, .btn-tip');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });
    });
    
    // Add loading states
    const actionButtons = document.querySelectorAll('.btn-hero-primary, .btn-add-product-3d, .btn-alert-primary');
    
    actionButtons.forEach(button => {
        button.addEventListener('click', function() {
            if (!this.classList.contains('loading')) {
                this.classList.add('loading');
                const originalText = this.innerHTML;
                this.innerHTML = '<span class="spinner"></span> Yükleniyor...';
                
                setTimeout(() => {
                    this.classList.remove('loading');
                    this.innerHTML = originalText;
                }, 2000);
            }
        });
    });
}

// Ripple Effect
function createRippleEffect(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    element.appendChild(ripple);
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// Search and Filter
function initializeSearchAndFilter() {
    const searchInput = document.getElementById('productSearch');
    const filterSelect = document.getElementById('productFilter');
    const productsGrid = document.getElementById('productsGrid');
    
    if (searchInput && filterSelect && productsGrid) {
        // Search functionality
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            filterProducts(searchTerm, filterSelect.value);
        });
        
        // Filter functionality
        filterSelect.addEventListener('change', function() {
            const searchTerm = searchInput.value.toLowerCase();
            filterProducts(searchTerm, this.value);
        });
    }
}

function filterProducts(searchTerm, filterValue) {
    const productCards = document.querySelectorAll('.product-card-3d');
    
    productCards.forEach(card => {
        const productName = card.querySelector('.product-name-3d')?.textContent.toLowerCase() || '';
        const productCategory = card.querySelector('.product-category-badge')?.textContent.toLowerCase() || '';
        const productStatus = card.dataset.status || '';
        const productStock = parseInt(card.dataset.stock) || 0;
        
        let matchesSearch = productName.includes(searchTerm) || productCategory.includes(searchTerm);
        let matchesFilter = true;
        
        // Apply filters
        switch(filterValue) {
            case 'active':
                matchesFilter = productStatus === 'active';
                break;
            case 'inactive':
                matchesFilter = productStatus === 'inactive';
                break;
            case 'low-stock':
                matchesFilter = productStock <= 5 && productStock > 0;
                break;
            case 'out-of-stock':
                matchesFilter = productStock === 0;
                break;
        }
        
        if (matchesSearch && matchesFilter) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease-in';
        } else {
            card.style.display = 'none';
        }
    });
}

// Performance Monitoring
function initializePerformanceMonitoring() {
    // CPU-dostu periyodik güncelleme
    let perfTimer = null;
    const startPerf = () => {
        if (perfTimer) return;
        perfTimer = setInterval(() => {
            if (document.visibilityState === 'visible') {
                updatePerformanceStats();
            }
        }, 30000);
    };
    const stopPerf = () => {
        if (perfTimer) {
            clearInterval(perfTimer);
            perfTimer = null;
        }
    };

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') startPerf(); else stopPerf();
    });
    startPerf();
    
    // Add performance indicators
    addPerformanceIndicators();
}

function updatePerformanceStats() {
    const statValues = document.querySelectorAll('.stat-value');
    
    statValues.forEach(stat => {
        stat.style.animation = 'pulse 0.5s ease-in-out';
        setTimeout(() => {
            stat.style.animation = '';
        }, 500);
    });
}

function addPerformanceIndicators() {
    // Add loading animations to charts
    const chartBars = document.querySelectorAll('.chart-bar');
    
    chartBars.forEach((bar, index) => {
        setTimeout(() => {
            bar.style.animation = 'slideUp 0.6s ease-out forwards';
        }, index * 100);
    });
}

// Achievement System
function initializeAchievementSystem() {
    // Check for achievements
    checkAchievements();
    
    // Add achievement animations
    const achievementSection = document.querySelector('.achievement-section');
    if (achievementSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateAchievements();
                }
            });
        });
        observer.observe(achievementSection);
    }
}

function checkAchievements() {
    // Simulate achievement checking
    const totalProducts = document.querySelector('.stat-card-3d.primary-gradient .stat-value')?.textContent || 0;
    const totalRevenue = document.querySelector('.stat-card-3d.success-gradient .stat-value')?.textContent || '₺0';
    
    if (parseInt(totalProducts) >= 10) {
        showAchievement('🎉 10 Ürün Başarısı!', '10 ürün eklediniz!');
    }
    
    if (totalRevenue !== '₺0') {
        showAchievement('💰 İlk Satış!', 'İlk satışınızı gerçekleştirdiniz!');
    }
}

function animateAchievements() {
    const achievementStats = document.querySelectorAll('.achievement-stat');
    
    achievementStats.forEach((stat, index) => {
        setTimeout(() => {
            stat.style.animation = 'bounceIn 0.8s ease-out forwards';
        }, index * 200);
    });
}

function showAchievement(title, message) {
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <div class="achievement-content">
            <div class="achievement-icon">🏆</div>
            <div class="achievement-text">
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Add CSS animations dynamically
const addModernAnimations = () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideUp {
            from { height: 0; opacity: 0; }
            to { height: var(--chart-height); opacity: 1; }
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        @keyframes bounceIn {
            0% { transform: scale(0.3); opacity: 0; }
            50% { transform: scale(1.05); }
            70% { transform: scale(0.9); }
            100% { transform: scale(1); opacity: 1; }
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
        
        .achievement-notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 20px;
            padding: 20px;
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
            transform: translateX(400px);
            transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            z-index: 1000;
            max-width: 350px;
        }
        
        .achievement-notification.show {
            transform: translateX(0);
        }
        
        .achievement-content {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .achievement-icon {
            font-size: 2rem;
        }
        
        .achievement-text h3 {
            margin: 0 0 5px 0;
            font-size: 1.1rem;
        }
        
        .achievement-text p {
            margin: 0;
            opacity: 0.9;
            font-size: 0.9rem;
        }
        
        .fab-options.active {
            opacity: 1;
            visibility: visible;
        }
        
        .fab-main.active {
            transform: rotate(45deg);
        }
        
        .loading {
            pointer-events: none;
        }
        
        .loading .spinner {
            margin-right: 8px;
        }
    `;
    
    document.head.appendChild(style);
};

// Initialize animations
addModernAnimations();

// Calculate stock percentages for progress bars
function calculateStockPercentages() {
    const stockFills = document.querySelectorAll('.stock-fill');
    
    stockFills.forEach(fill => {
        const stock = parseInt(fill.dataset.stock);
        let percentage = 0;
        
        if (stock > 0) {
            if (stock <= 5) {
                // Düşük stok: stok miktarına göre yüzde (1-5 stok = 20-100%)
                percentage = (stock / 5) * 100;
            } else {
                // Normal stok: 100%
                percentage = 100;
            }
        }
        
        fill.style.width = percentage + '%';
    });
}
