from django.shortcuts import render, get_object_or_404
from django.db.models import Q, Prefetch
from django.views.decorators.cache import cache_page
from django.utils.decorators import method_decorator
from django.views.generic import ListView, DetailView
from django.http import JsonResponse
from .models import Product, Category


@cache_page(60 * 15)  # Cache for 15 minutes
def product_list(request):
    # Optimize database queries with select_related and prefetch_related
    # Load only necessary relations; do not prefetch reviews on list view
    products = Product.objects.filter(is_active=True).select_related('category')
    
    # Cache categories
    categories = Category.objects.all().only('name', 'slug')
    
    # Kategori filtresi
    category_slug = request.GET.get('category')
    if category_slug:
        products = products.filter(category__slug=category_slug)
    
    # Arama filtresi
    search_query = request.GET.get('search')
    if search_query:
        products = products.filter(
            Q(name__icontains=search_query) |
            Q(description__icontains=search_query) |
            Q(category__name__icontains=search_query)
        )
    
    # Pagination for better performance
    from django.core.paginator import Paginator
    paginator = Paginator(products, 20)  # Show 20 products per page
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    return render(request, 'products/product_list.html', {
        'products': page_obj,
        'categories': categories,
        'search_query': search_query,
        'selected_category': category_slug,
        'page_obj': page_obj
    })


@cache_page(60 * 30)  # Cache for 30 minutes
def product_detail(request, slug):
    # Optimize single product query
    product = get_object_or_404(
        Product.objects.select_related('category').prefetch_related('reviews'),
        slug=slug, 
        is_active=True
    )
    
    # Get related products efficiently
    related_products = Product.objects.filter(
        category=product.category,
        is_active=True
    ).exclude(id=product.id).select_related('category')[:4]
    
    return render(request, 'products/product_detail.html', {
        'product': product,
        'related_products': related_products
    })


# Class-based views for better performance
class ProductListView(ListView):
    model = Product
    template_name = 'products/product_list.html'
    context_object_name = 'products'
    paginate_by = 20
    
    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True).select_related('category')
        
        # Kategori filtresi
        category_slug = self.request.GET.get('category')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)
        
        # Arama filtresi
        search_query = self.request.GET.get('search')
        if search_query:
            queryset = queryset.filter(
                Q(name__icontains=search_query) |
                Q(description__icontains=search_query) |
                Q(category__name__icontains=search_query)
            )
        
        return queryset
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['categories'] = Category.objects.all().only('name', 'slug')
        context['search_query'] = self.request.GET.get('search')
        context['selected_category'] = self.request.GET.get('category')
        return context


class ProductDetailView(DetailView):
    model = Product
    template_name = 'products/product_detail.html'
    context_object_name = 'product'
    
    def get_queryset(self):
        return Product.objects.filter(is_active=True).select_related('category').prefetch_related('reviews')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        product = self.get_object()
        
        # Get related products efficiently
        context['related_products'] = Product.objects.filter(
            category=product.category,
            is_active=True
        ).exclude(id=product.id).select_related('category')[:4]
        
        return context
