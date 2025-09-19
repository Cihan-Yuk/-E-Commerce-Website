from django.shortcuts import redirect
from django.contrib import messages
from django.views.decorators.http import require_POST
from decimal import Decimal
from .models import Coupon


@require_POST
def apply_coupon(request):
    code = request.POST.get('code', '').strip()
    cart = get_or_create_cart(request)
    coupon = Coupon.objects.filter(code__iexact=code, is_active=True).first()
    if not coupon:
        messages.error(request, 'Geçersiz kupon.')
        return redirect('products:list')
    request.session['coupon_code'] = coupon.code
    messages.success(request, 'Kupon uygulandı.')
    return redirect('products:list')

# Create your views here.
