# 🛒 SanalMarket Sepet Sistemi

Modern ve göz alıcı sepet sayfası sistemi. Django tabanlı e-ticaret projesi için geliştirilmiştir.

## ✨ Özellikler

### 🎨 Tasarım
- **Modern UI/UX**: Gradient renkler, gölge efektleri ve smooth animasyonlar
- **Responsive Design**: Tüm cihazlarda mükemmel görünüm
- **Gradient Text**: Başlıklarda gradient renk efektleri
- **Hover Effects**: İnteraktif hover animasyonları
- **Custom Scrollbar**: Modern scrollbar tasarımı

### ⚡ İşlevsellik
- **AJAX Miktar Güncelleme**: Sayfa yenilenmeden miktar değişikliği
- **Ürün Kaldırma**: Sepetten ürün çıkarma işlevi
- **Progress Bar**: Ücretsiz kargo için progress göstergesi
- **Sticky Summary**: Sayfa kaydırılırken sabit kalan sipariş özeti
- **Loading States**: Yükleme durumları için görsel geri bildirim

### 📱 Responsive
- **Desktop**: 1200px genişliğinde grid layout
- **Tablet**: Tek sütun layout
- **Mobile**: Mobil optimize edilmiş tasarım
- **Touch Friendly**: Dokunmatik cihazlar için optimize

## 🚀 Kurulum

### 1. Django App Kurulumu
```bash
# Cart app'i settings.py'a ekleyin
INSTALLED_APPS = [
    ...
    'cart',
    ...
]
```

### 2. URL Konfigürasyonu
```python
# SanalMarket/urls.py
from django.urls import path, include

urlpatterns = [
    ...
    path('cart/', include(('cart.urls', 'cart'), namespace='cart')),
    ...
]
```

### 3. Veritabanı Migrasyonu
```bash
python manage.py makemigrations cart
python manage.py migrate
```

### 4. Admin Panel
```python
# cart/admin.py otomatik olarak oluşturulur
# Django admin panelinde sepet yönetimi
```

## 📁 Dosya Yapısı

```
SanalMarket/
├── cart/
│   ├── __init__.py
│   ├── admin.py          # Admin panel konfigürasyonu
│   ├── apps.py           # App konfigürasyonu
│   ├── models.py         # Cart ve CartItem modelleri
│   ├── urls.py           # URL routing
│   └── views.py          # Sepet görünümleri
├── static/
│   ├── css/
│   │   └── cart.css      # Modern sepet stilleri
│   └── js/
│       └── cart.js       # Sepet işlevselliği
└── templates/
    └── cart/
        └── cart.html     # Sepet template'i
```

## 🎯 Kullanım

### Sepet Görünümü
```python
# cart/views.py
@login_required
def cart_view(request):
    """Modern sepet görünümü"""
    cart = Cart.objects.get(user=request.user)
    cart_items = CartItem.objects.filter(cart=cart)
    
    context = {
        'cart_items': cart_items,
        'subtotal': subtotal,
        'shipping': shipping,
        'total': total,
    }
    return render(request, 'cart/cart.html', context)
```

### Sepete Ürün Ekleme
```python
@login_required
@require_POST
def add_to_cart(request):
    """Sepete ürün ekleme"""
    product_id = request.POST.get('product_id')
    quantity = int(request.POST.get('quantity', 1))
    
    cart, created = Cart.objects.get_or_create(user=request.user)
    cart_item, created = CartItem.objects.get_or_create(
        cart=cart, product_id=product_id, defaults={'quantity': quantity}
    )
```

### Miktar Güncelleme
```python
@login_required
@require_POST
def update_cart_item(request, item_id):
    """Sepet öğesi miktarını güncelleme"""
    quantity = int(request.POST.get('quantity', 1))
    cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
    cart_item.quantity = quantity
    cart_item.save()
```

## 🎨 CSS Özellikleri

### Gradient Renkler
```css
.cart-header h1 {
    background: linear-gradient(135deg, #1e293b, #475569);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}
```

### Hover Efektleri
```css
.cart-item:hover {
    background: linear-gradient(135deg, #f8fafc, #f1f5f9);
    transform: translateX(4px);
}
```

### Animasyonlar
```css
@keyframes fadeInUp {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
}
```

## ⚡ JavaScript Özellikleri

### CartManager Sınıfı
```javascript
class CartManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.initAnimations();
        this.initQuantityControls();
    }
}
```

### Event Handling
```javascript
bindEvents() {
    // Quantity buttons
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = btn.closest('.cart-item').dataset.itemId;
            const change = btn.textContent === '+' ? 1 : -1;
            this.updateQuantity(itemId, change);
        });
    });
}
```

### AJAX İşlemleri
```javascript
async updateQuantity(itemId, change, newValue = null) {
    try {
        const response = await fetch(`/cart/update/${itemId}/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': this.getCSRFToken(),
            },
            body: JSON.stringify({ quantity: quantity })
        });
        
        if (response.ok) {
            this.showSuccess(itemElement);
        }
    } catch (error) {
        this.showError('Bir hata oluştu.');
    }
}
```

## 📱 Responsive Breakpoints

```css
/* Desktop */
@media (min-width: 1024px) {
    .cart-content {
        grid-template-columns: 1fr 400px;
    }
}

/* Tablet */
@media (max-width: 1024px) {
    .cart-content {
        grid-template-columns: 1fr;
    }
}

/* Mobile */
@media (max-width: 768px) {
    .cart-item {
        grid-template-columns: 80px 1fr;
    }
}
```

## 🎭 Animasyonlar

### Fade In
```css
.cart-item {
    animation: fadeInUp 0.8s ease;
}
```

### Hover Transform
```css
.cart-item:hover .cart-item-image {
    transform: scale(1.05);
}
```

### Progress Bar
```css
.free-shipping-bar {
    transition: width 0.8s ease;
}
```

## 🔧 Özelleştirme

### Renk Teması
```css
:root {
    --primary-color: #8b5cf6;
    --secondary-color: #a855f7;
    --success-color: #10b981;
    --danger-color: #dc2626;
    --warning-color: #f59e0b;
}
```

### Font Ailesi
```css
body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
```

### Border Radius
```css
.cart-container {
    border-radius: 20px;
}
```

## 🚀 Performans Optimizasyonları

- **CSS Grid**: Modern layout sistemi
- **CSS Variables**: Kolay özelleştirme
- **Minimal JavaScript**: Sadece gerekli işlevsellik
- **Optimized Images**: Responsive image handling
- **Lazy Loading**: Gerektiğinde yükleme

## 🧪 Test

### Demo Sayfası
```bash
# test_cart.html dosyasını tarayıcıda açın
# Tüm özellikleri test edin
```

### Django Test
```bash
python manage.py test cart
```

## 📚 Bağımlılıklar

- **Django**: 3.2+ (Python 3.8+)
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+
- **CSS Grid**: CSS Grid desteği
- **ES6+**: Modern JavaScript desteği

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📞 İletişim

- **Proje**: SanalMarket E-Ticaret
- **Geliştirici**: AI Assistant
- **Tarih**: 2024

---

**⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!**
