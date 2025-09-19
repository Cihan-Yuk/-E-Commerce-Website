from django.db import models
from django.conf import settings
from products.models import Product


class Order(models.Model):
    PAYMENT_COD = 'cod'
    PAYMENT_CARD = 'card'
    PAYMENT_CHOICES = [
        (PAYMENT_COD, 'Kapıda Ödeme'),
        (PAYMENT_CARD, 'Kredi Kartı'),
    ]

    STATUS_PENDING = 'pending'
    STATUS_PROCESSING = 'processing'
    STATUS_SHIPPED = 'shipped'
    STATUS_DELIVERED = 'delivered'
    STATUS_CANCELLED = 'cancelled'
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Beklemede'),
        (STATUS_PROCESSING, 'İşleniyor'),
        (STATUS_SHIPPED, 'Kargoda'),
        (STATUS_DELIVERED, 'Teslim Edildi'),
        (STATUS_CANCELLED, 'İptal Edildi'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='orders', on_delete=models.CASCADE)
    shipping_address = models.CharField(max_length=255)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    payment_method = models.CharField(max_length=10, choices=PAYMENT_CHOICES)
    is_paid = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Order #{self.pk} - {self.user}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)

    @property
    def total_price(self):
        return self.price * self.quantity

# Create your models here.
