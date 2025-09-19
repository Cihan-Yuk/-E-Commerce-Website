from django.urls import path
from . import views


urlpatterns = [
    path('checkout/', views.checkout, name='checkout'),
    path('create/', views.create_order, name='create'),
    path('my/', views.order_list, name='my_orders'),
    path('my/<int:order_id>/', views.order_detail, name='my_order_detail'),
]


