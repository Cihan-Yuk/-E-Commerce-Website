from django.db import models
from decimal import Decimal


class Coupon(models.Model):
    TYPE_PERCENT = 'percent'
    TYPE_FIXED = 'fixed'
    TYPE_CHOICES = [
        (TYPE_PERCENT, 'Yüzde'),
        (TYPE_FIXED, 'Sabit'),
    ]

    code = models.CharField(max_length=30, unique=True)
    discount_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    value = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)
    valid_from = models.DateTimeField(null=True, blank=True)
    valid_to = models.DateTimeField(null=True, blank=True)

    def __str__(self) -> str:
        return self.code

    def apply(self, amount: Decimal) -> Decimal:
        if not self.is_active:
            return amount
        if self.discount_type == self.TYPE_PERCENT:
            return max(Decimal('0'), amount - (amount * (self.value / Decimal('100'))))
        return max(Decimal('0'), amount - self.value)

# Create your models here.
