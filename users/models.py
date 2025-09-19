from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.utils import timezone
from django.conf import settings


class User(AbstractUser):
    ROLE_SUPER_ADMIN = 'super_admin'
    ROLE_CUSTOMER = 'customer'
    ROLE_SELLER = 'seller'
    ROLE_CHOICES = [
        (ROLE_SUPER_ADMIN, 'Süper Admin'),
        (ROLE_CUSTOMER, 'Müşteri'),
        (ROLE_SELLER, 'Satıcı'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_CUSTOMER)
    phone = models.CharField(max_length=20, blank=True)

    def __str__(self) -> str:
        return f"{self.username} ({self.role})"


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='addresses')
    title = models.CharField(max_length=100)
    full_name = models.CharField(max_length=120)
    line1 = models.CharField(max_length=255)
    line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default='Türkiye')
    postcode = models.CharField(max_length=20)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_default', '-created_at']

    def __str__(self) -> str:
        return f"{self.title} - {self.city}"


class Favorite(models.Model):
    """Kullanıcı favorileri"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['user', 'product']
        ordering = ['-created_at']
        verbose_name = 'Favori'
        verbose_name_plural = 'Favoriler'

    def __str__(self):
        return f"{self.user.username} - {self.product.name}"

# Create your models here.
