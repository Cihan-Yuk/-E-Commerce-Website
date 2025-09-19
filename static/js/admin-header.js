// Admin Header JavaScript
document.addEventListener('DOMContentLoaded', function() {
    
    // Header scroll effect
    const adminHeader = document.querySelector('.admin-header');
    if (adminHeader) {
        // Ensure initial brand-dark background
        adminHeader.style.background = 'var(--brand-dark)';
        adminHeader.style.backdropFilter = 'none';

        window.addEventListener('scroll', function() {
            // Keep brand-dark on scroll and optionally add a subtle shadow only
            if (window.scrollY > 50) {
                adminHeader.style.background = 'var(--brand-dark)';
                adminHeader.style.backdropFilter = 'none';
                adminHeader.style.boxShadow = '0 6px 18px rgba(0,0,0,0.25)';
            } else {
                adminHeader.style.background = 'var(--brand-dark)';
                adminHeader.style.backdropFilter = 'none';
                adminHeader.style.boxShadow = 'none';
            }
        }, { passive: true });
    }

    // Active navigation highlighting
    const navItems = document.querySelectorAll('.admin-nav-item');
    navItems.forEach(item => {
        if (item.classList.contains('active')) {
            item.style.background = 'rgba(255, 255, 255, 0.12)';
            item.style.color = 'white';
        }
    });

    // Smooth hover animations
    navItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.25)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
        });
    });

    // User menu interactions
    const userMenu = document.querySelector('.admin-user-menu');
    if (userMenu) {
        userMenu.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
        });

        userMenu.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    }

    // Logout button animation
    const logoutBtn = document.querySelector('.admin-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px) scale(1.05)';
        });

        logoutBtn.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    }

    // Brand icon animation
    const brandIcon = document.querySelector('.admin-brand-icon');
    if (brandIcon) {
        brandIcon.addEventListener('mouseenter', function() {
            this.style.transform = 'rotate(15deg) scale(1.1)';
            this.style.background = 'rgba(255, 255, 255, 0.2)';
        });

        brandIcon.addEventListener('mouseleave', function() {
            this.style.transform = 'rotate(0deg) scale(1)';
            this.style.background = 'rgba(255, 255, 255, 0.15)';
        });
    }

    // Breadcrumb interactions
    const breadcrumbItems = document.querySelectorAll('.admin-breadcrumb-item');
    breadcrumbItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(3px)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });

    // Mobile menu toggle (if needed)
    const mobileMenuToggle = document.querySelector('.admin-mobile-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', function() {
            const nav = document.querySelector('.admin-nav');
            nav.classList.toggle('mobile-open');
        });
    }

    // Add loading animation to page transitions
    const adminContent = document.querySelector('.admin-content');
    if (adminContent) {
        adminContent.style.opacity = '0';
        adminContent.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            adminContent.style.transition = 'all 0.6s ease-out';
            adminContent.style.opacity = '1';
            adminContent.style.transform = 'translateY(0)';
        }, 100);
    }

    // Add ripple effect to buttons
    const adminButtons = document.querySelectorAll('.admin-btn, .admin-nav-item, .admin-logout-btn');
    adminButtons.forEach(button => {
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

    // Add CSS for ripple effect
    const style = document.createElement('style');
    style.textContent = `
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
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
        
        .admin-btn, .admin-nav-item, .admin-logout-btn {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(style);

    // Add notification badge animation
    const notificationBadges = document.querySelectorAll('.admin-nav-item .badge');
    notificationBadges.forEach(badge => {
        if (badge) {
            badge.style.animation = 'pulse 2s infinite';
        }
    });

    // Add CSS for notification badge animation
    const badgeStyle = document.createElement('style');
    badgeStyle.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(badgeStyle);

    // Add smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href.length > 1) {
                e.preventDefault();
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    // Add keyboard navigation support
    document.addEventListener('keydown', function(e) {
        if (e.altKey && e.key === 'h') {
            const homeLink = document.querySelector('a[href*="crm"]');
            if (homeLink) homeLink.click();
        }
        if (e.altKey && e.key === 'p') {
            const productsLink = document.querySelector('a[href*="products"]');
            if (productsLink) productsLink.click();
        }
        if (e.altKey && e.key === 'o') {
            const ordersLink = document.querySelector('a[href*="orders"]');
            if (ordersLink) ordersLink.click();
        }
        if (e.altKey && e.key === 'u') {
            const usersLink = document.querySelector('a[href*="users"]');
            if (usersLink) usersLink.click();
        }
    });

    // Add tooltip for keyboard shortcuts
    const navItemsWithTooltip = document.querySelectorAll('.admin-nav-item');
    navItemsWithTooltip.forEach(item => {
        const text = item.textContent.trim();
        let shortcut = '';
        
        if (text.includes('Özet')) shortcut = 'Alt + H';
        else if (text.includes('Ürünler')) shortcut = 'Alt + P';
        else if (text.includes('Siparişler')) shortcut = 'Alt + O';
        else if (text.includes('Kullanıcılar')) shortcut = 'Alt + U';
        
        if (shortcut) {
            item.title = `${text} (${shortcut})`;
        }
    });

    console.log('Admin Header JavaScript loaded successfully! 🚀');
});
