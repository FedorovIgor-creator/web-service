from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    preferences = models.JSONField(default=dict, blank=True)
    
    class Meta:
        db_table = 'users'

class Company(models.Model):
    name = models.CharField(max_length=200)
    address = models.CharField(max_length=300)
    location = models.CharField(max_length=100, help_text="Формат: 'lat,lng'")
    phone = models.CharField(max_length=20, blank=True)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'companies'
        verbose_name = 'Компания'
        verbose_name_plural = 'Компании'
    
    def __str__(self):
        return self.name

class Product(models.Model):
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(blank=True)
    customization_options = models.JSONField(default=list, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='products')
    
    class Meta:
        db_table = 'products'
        verbose_name = 'Товар'
        verbose_name_plural = 'Товары'
    
    def __str__(self):
        return self.name

class UserActivity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    action = models.CharField(max_length=50)  # view, click, like, purchase
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'user_activities'
        verbose_name = 'Активность пользователя'
        verbose_name_plural = 'Активности пользователей'