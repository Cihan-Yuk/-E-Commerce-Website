from django.shortcuts import render, redirect
from django.contrib import messages
from django.views.decorators.cache import cache_page, never_cache
from django.db.models import Prefetch
from products.models import Product, Category
from products.forms import ProductForm, CategoryForm
from users.decorators import role_required
from users.models import User
from orders.models import Order, OrderItem
from django.db.models import Sum, Count, F
from django.db.models.deletion import ProtectedError
from users.forms import UserRoleForm, UserRegistrationForm
from coupons.forms import CouponForm
from coupons.models import Coupon
from orders.models import Order, OrderItem


@never_cache
def home(request):
    # Giriş yapmamışsa login'e
    if not request.user.is_authenticated:
        return redirect('users:login')
    # Rollere göre hedef sayfayı sadeleştir
    if request.user.role == 'super_admin':
        return redirect('dashboard:crm')
    if request.user.role == 'seller':
        return redirect('dashboard:seller')
    # müşteri için özel bir yönlendirme: Siparişlerim
    return redirect('dashboard:customer_home')


@never_cache
def customer_home(request):
    """Müşteri ana sayfası - Modern ürün galerisi"""
    if not request.user.is_authenticated or request.user.role != 'customer':
        return redirect('homepage')
    
    # Tüm kategoriler
    categories = Category.objects.all()
    
    # Tüm ürünler (aktif olanlar)
    all_products = Product.objects.filter(
        is_active=True
    ).select_related('category').order_by('-created_at')
    
    # İstatistikler
    total_products = all_products.count()
    
    return render(request, 'homepage.html', {
        'categories': categories,
        'all_products': all_products,
        'total_products': total_products,
    })


@never_cache
def homepage(request):
    """Ana sayfa - Modern ürün galerisi"""
    # Giriş yapmış kullanıcıları kendi anasayfalarına yönlendir
    if request.user.is_authenticated:
        if getattr(request.user, 'role', None) == 'customer':
            return redirect('dashboard:customer_home')
        if getattr(request.user, 'role', None) == 'seller':
            return redirect('dashboard:seller')
        if getattr(request.user, 'role', None) == 'super_admin':
            return redirect('dashboard:crm')
    # Tüm kategoriler
    categories = Category.objects.all()
    
    # Tüm ürünler (aktif olanlar)
    all_products = Product.objects.filter(
        is_active=True
    ).select_related('category').order_by('-created_at')
    
    # İstatistikler
    total_products = all_products.count()
    
    return render(request, 'homepage.html', {
        'categories': categories,
        'all_products': all_products,
        'total_products': total_products,
    })


def test_css(request):
    """CSS test sayfası"""
    return render(request, 'test_css.html')


def test_urls(request):
    """URL test sayfası - tüm URL'leri test etmek için"""
    from django.urls import reverse, NoReverseMatch
    
    url_tests = []
    
    # Test edilecek URL'ler
    test_urls = [
        ('homepage', 'homepage', []),
        ('products:list', 'products:list', []),
        ('users:login', 'users:login', []),
        ('users:register', 'users:register', []),
        ('dashboard:customer', 'dashboard:customer', []),
        ('orders:create', 'orders:create', []),
        ('coupons:apply', 'coupons:apply', []),
    ]
    
    for url_name, description, args in test_urls:
        try:
            url = reverse(url_name, args=args)
            url_tests.append({
                'name': url_name,
                'description': description,
                'url': url,
                'status': '✅ Çalışıyor',
                'error': None
            })
        except NoReverseMatch as e:
            url_tests.append({
                'name': url_name,
                'description': description,
                'url': None,
                'status': '❌ Hata',
                'error': str(e)
            })
    
    return render(request, 'test_urls.html', {
        'url_tests': url_tests
    })


@role_required('super_admin')
@never_cache
def crm_dashboard(request):
    total_sales = Order.objects.filter(is_paid=True).aggregate(total=Sum('total_amount'))['total'] or 0
    active_orders = Order.objects.exclude(status=Order.STATUS_DELIVERED).count()
    total_users = User.objects.count()
    total_products = Product.objects.count()
    
    top_products = (
        OrderItem.objects.values('product__name')
        .annotate(
            total_qty=Sum('quantity'),
            total_revenue=Sum(F('quantity') * F('price'))
        )
        .order_by('-total_qty')[:5]
    )
    new_users = User.objects.order_by('-date_joined')[:5]
    
    return render(request, 'dashboard/crm_dashboard.html', {
        'total_sales': total_sales,
        'active_orders': active_orders,
        'total_users': total_users,
        'total_products': total_products,
        'top_products': top_products,
        'new_users': new_users,
    })


@role_required('super_admin')
def crm_users(request):
    users = User.objects.all().order_by('-date_joined')
    return render(request, 'dashboard/crm_users.html', {'users': users})


@role_required('super_admin')
def crm_user_create(request):
    if request.method == 'POST':
        form = UserRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password1'])
            user.save()
            messages.success(request, f'"{user.username}" kullanıcısı başarıyla oluşturuldu.')
            return redirect('dashboard:crm_users')
    else:
        form = UserRegistrationForm()
    return render(request, 'dashboard/crm_user_form.html', {'form': form, 'title': 'Yeni Kullanıcı Ekle'})


@role_required('super_admin')
def crm_user_role(request, user_id: int):
    u = User.objects.get(id=user_id)
    if request.method == 'POST':
        form = UserRoleForm(request.POST, instance=u)
        if form.is_valid():
            form.save()
            return redirect('dashboard:crm_users')
    else:
        form = UserRoleForm(instance=u)
    return render(request, 'dashboard/crm_user_role.html', {'form': form, 'user_obj': u})


@role_required('super_admin')
def crm_orders(request):
    orders = Order.objects.all().order_by('-created_at')
    return render(request, 'dashboard/crm_orders.html', {'orders': orders})


@role_required('super_admin')
def crm_order_status(request, order_id: int):
    order = Order.objects.get(id=order_id)
    if request.method == 'POST':
        status = request.POST.get('status')
        if status in dict(Order.STATUS_CHOICES):
            order.status = status
            order.save(update_fields=['status'])
            return redirect('dashboard:crm_orders')
    return render(request, 'dashboard/crm_order_status.html', {'order': order, 'choices': Order.STATUS_CHOICES})


@role_required('super_admin')
def crm_coupons(request):
    coupons = Coupon.objects.all().order_by('-id')
    return render(request, 'dashboard/crm_coupons.html', {'coupons': coupons})


@role_required('super_admin')
def crm_coupon_create(request):
    if request.method == 'POST':
        form = CouponForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('dashboard:crm_coupons')
    else:
        form = CouponForm()
    return render(request, 'dashboard/crm_coupon_form.html', {'form': form})


@role_required('super_admin')
def crm_coupon_edit(request, coupon_id: int):
    coupon = Coupon.objects.get(id=coupon_id)
    if request.method == 'POST':
        form = CouponForm(request.POST, instance=coupon)
        if form.is_valid():
            form.save()
            return redirect('dashboard:crm_coupons')
    else:
        form = CouponForm(instance=coupon)
    return render(request, 'dashboard/crm_coupon_form.html', {'form': form})


@role_required('super_admin')
def crm_coupon_delete(request, coupon_id: int):
    coupon = Coupon.objects.get(id=coupon_id)
    if request.method == 'POST':
        coupon.delete()
        return redirect('dashboard:crm_coupons')
    return render(request, 'dashboard/confirm_delete.html', {'title': 'Kuponu Sil', 'name': coupon.code})


@role_required('seller')
@never_cache
def seller_dashboard(request):
    # Satıcının ürünleri
    products = Product.objects.filter(seller=request.user).select_related('category')
    
    # Satış istatistikleri
    items = OrderItem.objects.filter(product__seller=request.user)
    total_sold = items.aggregate(q=Sum('quantity'))['q'] or 0
    
    # Toplam gelir
    total_revenue = items.aggregate(revenue=Sum(F('quantity') * F('price')))['revenue'] or 0
    
    # Aktif ürün sayısı
    active_products = products.filter(is_active=True).count()
    
    # Düşük stok ürünleri (5 ve altı)
    low_stock_products = products.filter(stock__lte=5, stock__gt=0).count()
    
    # Stokta olmayan ürünler
    out_of_stock_products = products.filter(stock=0).count()
    
    # Son siparişler
    recent_orders = OrderItem.objects.filter(
        product__seller=request.user
    ).select_related('order', 'product').order_by('-order__created_at')[:5]
    
    # En çok satan ürünler
    top_selling_products = items.values('product__name').annotate(
        total_quantity=Sum('quantity')
    ).order_by('-total_quantity')[:5]
    
    # Son eklenen ürünler (template'de kullanılan)
    recent_products = products.order_by('-created_at')[:5]
    
    return render(request, 'dashboard/seller_dashboard.html', {
        'products': products,
        'total_sold': total_sold,
        'total_revenue': total_revenue,
        'active_products': active_products,
        'low_stock_products': low_stock_products,
        'out_of_stock_products': out_of_stock_products,
        'recent_orders': recent_orders,
        'top_selling_products': top_selling_products,
        'recent_products': recent_products,
    })


@role_required('seller')
def seller_product_create(request):
    # Kategori kontrolü
    if Category.objects.count() == 0:
        messages.warning(request, 'Önce kategori oluşturmanız gerekiyor. <a href="{% url "dashboard:crm_category_create" %}">Kategori Oluştur</a>')
        return redirect('dashboard:seller')
    
    if request.method == 'POST':
        # File upload için request.FILES gerekli
        form = ProductForm(request.POST, request.FILES)
        if form.is_valid():
            product = form.save(commit=False)
            product.seller = request.user
            product.save()  # image local'e yüklenir
            messages.success(request, f'"{product.name}" ürünü başarıyla oluşturuldu.')
            return redirect('dashboard:seller')
        else:
            messages.error(request, 'Form hataları var. Lütfen kontrol edin.')
    else:
        form = ProductForm()
    return render(request, 'dashboard/seller_product_form.html', {'form': form})



@role_required('seller')
def seller_product_edit(request, product_id: int):
    product = Product.objects.get(id=product_id, seller=request.user)
    if request.method == 'POST':
        # File upload için request.FILES gerekli
        form = ProductForm(request.POST, request.FILES, instance=product)
        if form.is_valid():
            try:
                form.save()
                messages.success(request, f'"{product.name}" ürünü başarıyla güncellendi.')
                return redirect('dashboard:seller')
            except Exception as e:
                print(f"Form save error: {e}")
                messages.error(request, f"Kaydetme hatası: {e}")
                form.add_error(None, f"Kaydetme hatası: {e}")
        else:
            print(f"Form errors: {form.errors}")
            messages.error(request, 'Form hataları var. Lütfen kontrol edin.')
    else:
        form = ProductForm(instance=product)
    return render(request, 'dashboard/seller_product_form.html', {'form': form})


@role_required('seller')
def seller_product_delete(request, product_id: int):
    product = Product.objects.get(id=product_id, seller=request.user)
    if request.method == 'POST':
        try:
            product.delete()
            messages.success(request, f'"{product.name}" ürünü silindi.')
        except ProtectedError:
            # Ürün siparişlerde kullanılıyorsa silinemez; pasif hale getir
            product.is_active = False
            product.save(update_fields=['is_active'])
            messages.warning(request, f'"{product.name}" ürünü geçmiş siparişlerde kullanıldığı için silinemedi. Ürün pasif hale getirildi.')
        return redirect('dashboard:seller_products')
    return render(request, 'dashboard/confirm_delete.html', {'title': 'Ürünü Sil', 'name': product.name})


@role_required('seller')
def seller_products(request):
    products = Product.objects.filter(seller=request.user).select_related('category').order_by('-created_at')
    return render(request, 'dashboard/seller_products.html', {'products': products})


@role_required('seller')
def seller_orders(request):
    orders = OrderItem.objects.filter(
        product__seller=request.user
    ).select_related('order', 'product').order_by('-order__created_at')
    return render(request, 'dashboard/seller_orders.html', {'orders': orders})


@role_required('seller')
def seller_reviews(request):
    reviews = Review.objects.filter(product__seller=request.user).select_related('product', 'user').order_by('-created_at')
    return render(request, 'dashboard/seller_reviews.html', {'reviews': reviews})


@role_required('super_admin')
def crm_category_list(request):
    categories = Category.objects.all().order_by('name')
    return render(request, 'dashboard/crm_categories.html', {'categories': categories})


@role_required('super_admin')
def crm_category_create(request):
    if request.method == 'POST':
        form = CategoryForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect('dashboard:crm_categories')
    else:
        form = CategoryForm()
    return render(request, 'dashboard/crm_category_form.html', {'form': form})


@role_required('super_admin')
def crm_category_edit(request, category_id: int):
    category = Category.objects.get(id=category_id)
    if request.method == 'POST':
        form = CategoryForm(request.POST, instance=category)
        if form.is_valid():
            form.save()
            return redirect('dashboard:crm_categories')
    else:
        form = CategoryForm(instance=category)
    return render(request, 'dashboard/crm_category_form.html', {'form': form})


@role_required('super_admin')
def crm_category_delete(request, category_id: int):
    category = Category.objects.get(id=category_id)
    if request.method == 'POST':
        category.delete()
        return redirect('dashboard:crm_categories')
    return render(request, 'dashboard/confirm_delete.html', {'title': 'Kategoriyi Sil', 'name': category.name})


# Admin product management
from products.forms import AdminProductForm


@role_required('super_admin')
def crm_products(request):
    products = Product.objects.select_related('seller', 'category').all().order_by('name')
    return render(request, 'dashboard/crm_products.html', {'products': products})


@role_required('super_admin')
def crm_product_create(request):
    if request.method == 'POST':
        # File upload için request.FILES gerekli
        form = AdminProductForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, 'Ürün başarıyla oluşturuldu.')
            return redirect('dashboard:crm_products')
        else:
            messages.error(request, 'Form hataları var. Lütfen kontrol edin.')
    else:
        form = AdminProductForm()
    return render(request, 'dashboard/crm_product_form.html', {'form': form})


@role_required('super_admin')
def crm_product_edit(request, product_id: int):
    product = Product.objects.get(id=product_id)
    if request.method == 'POST':
        # File upload için request.FILES gerekli
        form = AdminProductForm(request.POST, request.FILES, instance=product)
        if form.is_valid():
            form.save()
            messages.success(request, f'"{product.name}" ürünü başarıyla güncellendi.')
            return redirect('dashboard:crm_products')
        else:
            messages.error(request, 'Form hataları var. Lütfen kontrol edin.')
    else:
        form = AdminProductForm(instance=product)
    return render(request, 'dashboard/crm_product_form.html', {'form': form})


@role_required('super_admin')
def crm_product_delete(request, product_id: int):
    product = Product.objects.get(id=product_id)
    if request.method == 'POST':
        product.delete()
        return redirect('dashboard:crm_products')
    return render(request, 'dashboard/confirm_delete.html', {'title': 'Ürünü Sil', 'name': product.name})


# Reviews moderation
from reviews.models import Review


@role_required('super_admin')
def crm_reviews(request):
    reviews = Review.objects.select_related('product', 'user').order_by('-created_at')
    return render(request, 'dashboard/crm_reviews.html', {'reviews': reviews})


@role_required('super_admin')
def crm_review_approve(request, review_id: int):
    review = Review.objects.get(id=review_id)
    review.is_approved = True
    review.save(update_fields=['is_approved'])
    return redirect('dashboard:crm_reviews')


@role_required('super_admin')
def crm_review_delete(request, review_id: int):
    review = Review.objects.get(id=review_id)
    if request.method == 'POST':
        review.delete()
    return redirect('dashboard:crm_reviews')


# Order detail
@role_required('super_admin')
def crm_order_detail(request, order_id: int):
    order = Order.objects.select_related('user').prefetch_related('items__product').get(id=order_id)
    return render(request, 'dashboard/crm_order_detail.html', {'order': order})


@role_required('customer')
@never_cache
def customer_dashboard(request):
    # Kategoriler ve her kategoriden rastgele ürünler
    categories_with_products = []
    categories = Category.objects.all()[:6]
    for category in categories:
        products = Product.objects.filter(category=category, is_active=True).order_by('?')[:4]
        if products.exists():
            categories_with_products.append({
                'category': category,
                'products': products
            })
    # İstatistikler
    total_products = Product.objects.filter(is_active=True).count()
    total_categories = Category.objects.count()
    # Öne çıkan ürünler (rastgele)
    featured_products = Product.objects.filter(is_active=True).order_by('?')[:6]
    # Son eklenen ürünler
    latest_products = Product.objects.filter(is_active=True).order_by('-created_at')[:6]
    # Arama
    search_query = request.GET.get('search')
    return render(request, 'dashboard/customer_dashboard.html', {
        'categories_with_products': categories_with_products,
        'total_products': total_products,
        'total_categories': total_categories,
        'featured_products': featured_products,
        'latest_products': latest_products,
        'search_query': search_query,
    })
