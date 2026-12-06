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
        ACTION_TYPES = [
        ('view', 'Просмотр'),
        ('click', 'Клик'),
        ('like', 'Лайк'),
        ('add_to_cart', 'Добавление в корзину'),
        ('purchase', 'Покупка'),
        ('save_for_later', 'Отложить'),
        ('share', 'Поделиться'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='activities')
    action = models.CharField(max_length=20, choices=ACTION_TYPES)
    duration = models.IntegerField(help_text='Время просмотра в секундах', null=True, blank=True)
    session_id = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    location = models.JSONField(help_text='{"lat": 55.75, "lng": 37.62}', null=True, blank=True)
    
    class Meta:
        db_table = 'user_activities'
        ordering = ['-created_at']
        verbose_name = 'Активность пользователя'
        verbose_name_plural = 'Активности пользователей'

    def __str__(self):
        return f'{self.user.username} - {self.action} - {self.product.name}'
