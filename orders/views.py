from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from users.models import Address
from cart.models import Cart
from .models import Order, OrderItem


@login_required
def checkout(request):
    """Güvenli ödeme sayfası"""
    try:
        cart = Cart.objects.get(user=request.user)
        cart_items = cart.items.select_related('product').all()
        
        if not cart_items.exists():
            messages.warning(request, 'Sepetinizde ürün bulunmuyor.')
            return redirect('cart:view')
        
        # Kullanıcının adreslerini al
        addresses = Address.objects.filter(user=request.user)
        
        context = {
            'cart': cart,
            'cart_items': cart_items,
            'addresses': addresses,
            'subtotal': cart.subtotal,
            'tax': cart.tax,
            'total': cart.total,
        }
        return render(request, 'orders/checkout.html', context)
        
    except Cart.DoesNotExist:
        messages.warning(request, 'Sepetinizde ürün bulunmuyor.')
        return redirect('cart:view')


@login_required
@transaction.atomic
def create_order(request):
    # Cart kaldırıldı: sipariş oluşturma devre dışı
    messages.error(request, 'Sipariş oluşturma geçici olarak devre dışı (sepet kaldırıldı).')
    return redirect('products:list')

    if request.method == 'POST':
        address_id = request.POST.get('address')
        payment_method = request.POST.get('payment_method')
        address = Address.objects.filter(id=address_id, user=request.user).first()
        if not address:
            messages.error(request, 'Geçerli bir adres seçiniz.')
            return redirect('orders:create')

        order = Order.objects.create(
            user=request.user,
            shipping_address=f"{address.full_name}, {address.line1} {address.line2} {address.city} {address.postcode}",
            payment_method=payment_method,
        )
        total = 0

        order.total_amount = total
        order.is_paid = payment_method == Order.PAYMENT_CARD
        order.save(update_fields=['total_amount', 'is_paid'])

        # sepet kaldırıldığı için temizlik yok
        messages.success(request, 'Siparişiniz oluşturuldu.')
        return redirect('dashboard:home')

    addresses = request.user.addresses.all()
    return render(request, 'orders/create_order.html', {'addresses': addresses})

@login_required
def order_list(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at').prefetch_related('items__product')
    return render(request, 'orders/my_orders.html', {'orders': orders})


@login_required
def order_detail(request, order_id: int):
    order = Order.objects.filter(id=order_id, user=request.user).prefetch_related('items__product').first()
    if not order:
        messages.error(request, 'Sipariş bulunamadı.')
        return redirect('orders:my_orders')
    return render(request, 'orders/my_order_detail.html', {'order': order})
