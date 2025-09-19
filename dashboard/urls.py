from django.urls import path
from . import views


urlpatterns = [
    path('', views.home, name='home'),
    path('crm/', views.crm_dashboard, name='crm'),
    path('seller/', views.seller_dashboard, name='seller'),
    path('me/', views.customer_dashboard, name='customer'),
    path('me/home/', views.customer_home, name='customer_home'),
    path('seller/products/new/', views.seller_product_create, name='seller_product_create'),
    path('seller/products/<int:product_id>/edit/', views.seller_product_edit, name='seller_product_edit'),
    path('seller/products/<int:product_id>/delete/', views.seller_product_delete, name='seller_product_delete'),
    path('seller/products/', views.seller_products, name='seller_products'),
    path('seller/orders/', views.seller_orders, name='seller_orders'),
    path('seller/reviews/', views.seller_reviews, name='seller_reviews'),
    path('crm/categories/', views.crm_category_list, name='crm_categories'),
    path('crm/categories/new/', views.crm_category_create, name='crm_category_create'),
    path('crm/categories/<int:category_id>/edit/', views.crm_category_edit, name='crm_category_edit'),
    path('crm/categories/<int:category_id>/delete/', views.crm_category_delete, name='crm_category_delete'),
    path('crm/users/', views.crm_users, name='crm_users'),
    path('crm/users/new/', views.crm_user_create, name='crm_user_create'),
    path('crm/users/<int:user_id>/role/', views.crm_user_role, name='crm_user_role'),
    path('crm/orders/', views.crm_orders, name='crm_orders'),
    path('crm/orders/<int:order_id>/status/', views.crm_order_status, name='crm_order_status'),
    path('crm/coupons/', views.crm_coupons, name='crm_coupons'),
    path('crm/coupons/new/', views.crm_coupon_create, name='crm_coupon_create'),
    path('crm/coupons/<int:coupon_id>/edit/', views.crm_coupon_edit, name='crm_coupon_edit'),
    path('crm/coupons/<int:coupon_id>/delete/', views.crm_coupon_delete, name='crm_coupon_delete'),
    path('crm/products/', views.crm_products, name='crm_products'),
    path('crm/products/new/', views.crm_product_create, name='crm_product_create'),
    path('crm/products/<int:product_id>/edit/', views.crm_product_edit, name='crm_product_edit'),
    path('crm/products/<int:product_id>/delete/', views.crm_product_delete, name='crm_product_delete'),
    path('crm/reviews/', views.crm_reviews, name='crm_reviews'),
    path('crm/reviews/<int:review_id>/approve/', views.crm_review_approve, name='crm_review_approve'),
    path('crm/reviews/<int:review_id>/delete/', views.crm_review_delete, name='crm_review_delete'),
    path('crm/orders/<int:order_id>/', views.crm_order_detail, name='crm_order_detail'),
]


