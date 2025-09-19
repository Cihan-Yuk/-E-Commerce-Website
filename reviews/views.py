from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Review
from products.models import Product


@login_required
def add_review(request, product_slug):
    product = get_object_or_404(Product, slug=product_slug)
    if request.method == 'POST':
        rating = int(request.POST.get('rating', 5))
        comment = request.POST.get('comment', '')
        if not Review.user_purchased_product(request.user, product):
            messages.error(request, 'Bu ürünü satın alan kullanıcılar yorum yapabilir.')
            return redirect('products:detail', slug=product.slug)
        Review.objects.update_or_create(
            product=product,
            user=request.user,
            defaults={'rating': rating, 'comment': comment, 'is_approved': False}
        )
        messages.info(request, 'Yorumunuz onay sonrası yayınlanacaktır.')
        return redirect('products:detail', slug=product.slug)
    return render(request, 'reviews/add_review.html', {'product': product})

# Create your views here.
