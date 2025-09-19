// Customer Header JavaScript (lightweight)
document.addEventListener('DOMContentLoaded', function() {
    const mobileToggle = document.querySelector('.customer-mobile-toggle');
    const customerNav = document.querySelector('.customer-nav');
    const header = document.querySelector('.customer-header');
    
    // Mobile menu toggle
    if (mobileToggle && customerNav) {
        mobileToggle.addEventListener('click', function() {
            customerNav.classList.toggle('mobile-open');
        });

        document.addEventListener('click', function(event) {
            if (!customerNav.contains(event.target) && !mobileToggle.contains(event.target)) {
                customerNav.classList.remove('mobile-open');
            }
        });
    }
    
    // Mark active nav item based on current path
    const navItems = document.querySelectorAll('.customer-nav-item');
    const currentPath = window.location.pathname.split('/')[1] || '';
    navItems.forEach(item => {
        const href = item.getAttribute('href') || '';
        const segment = href.split('/')[1] || '';
        if (segment && currentPath === segment) {
            item.classList.add('active');
        }
    });
    
    // Simple header hide/show on scroll (lightweight)
    if (header) {
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
            const st = window.pageYOffset || document.documentElement.scrollTop;
            if (st > lastScrollTop && st > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
            lastScrollTop = st;
    });
    header.style.transition = 'transform 0.3s ease-in-out';
    }
});
