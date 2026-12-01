from django.contrib import admin
from .models import User, Company, Product, UserActivity

@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ('name', 'address', 'phone')
    search_fields = ('name', 'address')

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'company')
    list_filter = ('category', 'company')
    search_fields = ('name', 'description')

@admin.register(UserActivity)
class UserActivityAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'action', 'created_at')
    list_filter = ('action', 'created_at')