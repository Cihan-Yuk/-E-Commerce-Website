from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, authenticate
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.urls import reverse
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.cache import never_cache

from .models import Address, Favorite
from .forms import UserRegistrationForm, UserUpdateForm, AddressForm
from .models import User
from products.models import Product


def register(request):
    if request.method == 'POST':
        form = UserRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, 'Kayıt başarılı!')
            return redirect('dashboard:home')
    else:
        form = UserRegistrationForm()
    return render(request, 'users/register.html', {'form': form})


@never_cache
def user_login(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        
        if user is not None:
            login(request, user)
            messages.success(request, f'Hoş geldin, {user.username}!')
            
            # Kullanıcı rolüne göre yönlendir
            if user.role == 'super_admin':
                return redirect('dashboard:crm')
            elif user.role == 'seller':
                return redirect('dashboard:seller')
            elif user.role == 'customer':
                return redirect('dashboard:customer_home')
            else:
                return redirect('dashboard:home')
        else:
            messages.error(request, 'Kullanıcı adı veya şifre hatalı.')
    
    return render(request, 'users/login.html')


@login_required
@never_cache
def profile(request):
    if request.method == 'POST':
        form = UserUpdateForm(request.POST, instance=request.user)
        if form.is_valid():
            form.save()
            messages.success(request, 'Profil bilgileriniz başarıyla güncellendi.')
            return redirect('users:profile')
        else:
            messages.error(request, 'Form hataları var. Lütfen kontrol edin.')
    else:
        form = UserUpdateForm(instance=request.user)
    
    addresses = request.user.addresses.all()
    
    # Get user statistics
    user_stats = {
        'orders_count': request.user.orders.count(),
        'favorites_count': request.user.favorites.count(),
        'addresses_count': addresses.count(),
        'member_since': request.user.date_joined.year
    }
    
    return render(request, 'users/profile.html', {
        'form': form, 
        'addresses': addresses,
        'user_stats': user_stats
    })


@login_required
@never_cache
def post_login_redirect(request):
    if request.user.role == User.ROLE_ADMIN:
        return redirect('dashboard:crm')
    if request.user.role == User.ROLE_SELLER:
        return redirect('dashboard:seller')
    return redirect('dashboard:customer_home')


@login_required
def address_add(request):
    if request.method == 'POST':
        form = AddressForm(request.POST)
        if form.is_valid():
            address = form.save(commit=False)
            address.user = request.user
            if address.is_default:
                request.user.addresses.update(is_default=False)
            address.save()
            messages.success(request, 'Adres eklendi.')
            return redirect('users:profile')
    else:
        form = AddressForm()
    return render(request, 'users/address_form.html', {'form': form})


@login_required
def address_list(request):
    addresses = request.user.addresses.all()
    return render(request, 'users/address_list.html', {'addresses': addresses})


@login_required
def address_edit(request, pk: int):
    address = get_object_or_404(Address, pk=pk, user=request.user)
    if request.method == 'POST':
        form = AddressForm(request.POST, instance=address)
        if form.is_valid():
            if address.is_default:
                request.user.addresses.exclude(pk=address.pk).update(is_default=False)
            form.save()
            messages.success(request, 'Adres güncellendi.')
            return redirect('users:addresses')
    else:
        form = AddressForm(instance=address)
    return render(request, 'users/address_form.html', {'form': form, 'address': address})


@login_required
def address_delete(request, pk: int):
    address = get_object_or_404(Address, pk=pk, user=request.user)
    if request.method == 'POST':
        address.delete()
        messages.info(request, 'Adres silindi.')
        return redirect('users:addresses')
    return render(request, 'users/address_confirm_delete.html', {'address': address})


@login_required
def favorites_list(request):
    """Kullanıcının favorilerini listele"""
    favorites = Favorite.objects.filter(user=request.user).select_related('product', 'product__category').order_by('-created_at')
    
    # Get unique categories for filter
    categories = set()
    for favorite in favorites:
        categories.add(favorite.product.category)
    categories = sorted(categories, key=lambda x: x.name)
    
    return render(request, 'users/favorites.html', {
        'favorites': favorites,
        'total_favorites': favorites.count(),
        'categories': categories
    })

@login_required
@require_POST
def toggle_favorite(request, product_id):
    """Ürünü favorilere ekle/çıkar"""
    try:
        product = get_object_or_404(Product, id=product_id)
        favorite, created = Favorite.objects.get_or_create(
            user=request.user,
            product=product
        )
        
        if not created:
            # Zaten favorilerde varsa kaldır
            favorite.delete()
            is_favorited = False
            message = f"{product.name} favorilerden kaldırıldı"
        else:
            # Favorilere eklendi
            is_favorited = True
            message = f"{product.name} favorilere eklendi"
        
        return JsonResponse({
            'success': True,
            'is_favorited': is_favorited,
            'message': message,
            'total_favorites': request.user.favorites.count()
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Bir hata oluştu'
        }, status=400)

@login_required
def check_favorite_status(request, product_id):
    """Ürünün favori durumunu kontrol et"""
    try:
        is_favorited = Favorite.objects.filter(
            user=request.user,
            product_id=product_id
        ).exists()
        
        return JsonResponse({
            'success': True,
            'is_favorited': is_favorited
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Bir hata oluştu'
        }, status=400)

# Create your views here.
