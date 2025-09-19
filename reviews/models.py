from django.db import models
from django.conf import settings
from products.models import Product
from orders.models import Order, OrderItem


class Review(models.Model):
    product = models.ForeignKey(Product, related_name='reviews', on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='reviews', on_delete=models.CASCADE)
    rating = models.PositiveIntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField()
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('product', 'user')
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f"{self.product} - {self.user} ({self.rating})"

    @staticmethod
    def user_purchased_product(user, product) -> bool:
        return OrderItem.objects.filter(order__user=user, product=product).exists()

# Create your models here.
