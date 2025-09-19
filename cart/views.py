from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction
from .models import Cart, CartItem
from products.models import Product


def get_or_create_cart(user):
    """Kullanıcı için sepet oluştur veya mevcut sepeti getir"""
    cart, created = Cart.objects.get_or_create(user=user)
    return cart


@login_required
def cart_view(request):
    """Sepet sayfası görünümü"""
    cart = get_or_create_cart(request.user)
    cart_items = cart.items.select_related('product').all()
    
    context = {
        'cart': cart,
        'cart_items': cart_items,
        'subtotal': cart.subtotal,
        'tax': cart.tax,
        'total': cart.total,
    }
    return render(request, 'cart/cart.html', context)


@login_required
@require_POST
def add_to_cart(request, product_id):
    """Sepete ürün ekleme"""
    try:
        product = get_object_or_404(Product, id=product_id, is_active=True)
        quantity = int(request.POST.get('quantity', 1))
        
        if quantity <= 0:
            return JsonResponse({
                'success': False,
                'message': 'Geçersiz miktar.'
            })
        
        if quantity > product.stock:
            return JsonResponse({
                'success': False,
                'message': f'Stokta sadece {product.stock} adet mevcut.'
            })
        
        cart = get_or_create_cart(request.user)
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            if cart_item.quantity > product.stock:
                cart_item.quantity = product.stock
            cart_item.save()
        
        return JsonResponse({
            'success': True,
            'message': f'{product.name} sepete eklendi.',
            'cart_count': cart.total_items
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Ürün sepete eklenirken bir hata oluştu.'
        })


@login_required
@require_POST
def update_cart_item(request, item_id):
    """Sepet öğesi miktarını güncelleme"""
    try:
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        quantity = int(request.POST.get('quantity', 1))
        
        if quantity <= 0:
            cart_item.delete()
            return JsonResponse({
                'success': True,
                'message': 'Ürün sepetten kaldırıldı.',
                'removed': True
            })
        
        if quantity > cart_item.product.stock:
            return JsonResponse({
                'success': False,
                'message': f'Stokta sadece {cart_item.product.stock} adet mevcut.'
            })
        
        cart_item.quantity = quantity
        cart_item.save()
        
        cart = cart_item.cart
        return JsonResponse({
            'success': True,
            'message': 'Miktar güncellendi.',
            'item_total': float(cart_item.total_price),
            'subtotal': float(cart.subtotal),
            'tax': float(cart.tax),
            'total': float(cart.total),
            'cart_count': cart.total_items
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Miktar güncellenirken bir hata oluştu.'
        })


@login_required
@require_POST
def remove_from_cart(request, item_id):
    """Sepetten ürün kaldırma"""
    try:
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        product_name = cart_item.product.name
        cart_item.delete()
        
        cart = cart_item.cart
        return JsonResponse({
            'success': True,
            'message': f'{product_name} sepetten kaldırıldı.',
            'subtotal': float(cart.subtotal),
            'tax': float(cart.tax),
            'total': float(cart.total),
            'cart_count': cart.total_items
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Ürün kaldırılırken bir hata oluştu.'
        })


@login_required
@require_POST
def clear_cart(request):
    """Sepeti temizleme"""
    try:
        cart = get_or_create_cart(request.user)
        cart.items.all().delete()
        
        return JsonResponse({
            'success': True,
            'message': 'Sepet temizlendi.'
        })
        
    except Exception as e:
        return JsonResponse({
            'success': False,
            'message': 'Sepet temizlenirken bir hata oluştu.'
        })


@login_required
def cart_count(request):
    """Sepet sayısını getir"""
    try:
        cart = get_or_create_cart(request.user)
        return JsonResponse({
            'success': True,
            'count': cart.total_items
        })
    except Exception as e:
        return JsonResponse({
            'success': False,
            'count': 0
        })