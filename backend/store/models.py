
from django.db import models
from django.contrib.auth.models import User


# ==================================================
# 1. CATEGORY MODEL
# Related API: GET /api/categories/
# Purpose: Stores product categories.
# Examples: Clothing, Footwear, Accessories.
# ==================================================

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    def __str__(self):
        return self.name


# ==================================================
# 2. PRODUCT MODEL
# Related APIs:
# GET    /api/products/
# GET    /api/products/<id>/
# POST   /api/products/create/
# PATCH  /api/products/update/<id>/
# DELETE /api/products/delete/<id>/
#
# Purpose:
# Stores product information including name,
# category, gender, description, price and image.
# Available genders: Men and Women.
# ==================================================

class Product(models.Model):

    GENDER_CHOICES = [
        ('MEN', 'Men'),
        ('WOMEN', 'Women'),
    ]

    category = models.ForeignKey(
        Category,
        related_name='products',
        on_delete=models.CASCADE
    )

    name = models.CharField(max_length=200)

    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        default='MEN'
    )

    description = models.TextField(blank=True)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    image = models.ImageField(
        upload_to='products/',
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


# ==================================================
# 3. USER PROFILE MODEL
# Related APIs:
# GET   /api/profile/
# PUT   /api/profile/update/
# PATCH /api/profile/update/
#
# Purpose:
# Stores additional user information such as
# phone number and address.
# ==================================================

class UserProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE
    )

    phone = models.CharField(
        max_length=15,
        blank=True
    )

    address = models.TextField(blank=True)

    def __str__(self):
        return self.user.username


# ==================================================
# 4. ORDER MODEL
# Related API:
# POST /api/orders/create/
#
# Purpose:
# Stores customer orders and total order amount.
# ==================================================

class Order(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    def __str__(self):
        return f"Order {self.id}"


# ==================================================
# 5. ORDER ITEM MODEL
# Related API:
# POST /api/orders/create/
#
# Purpose:
# Stores individual products, quantities and prices
# associated with a particular order.
# ==================================================

class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        related_name='items',
        on_delete=models.CASCADE
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE
    )

    quantity = models.PositiveIntegerField(default=1)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    def __str__(self):
        return f"{self.quantity} x {self.product.name}"


# ==================================================
# 6. CART MODEL
# Related APIs:
# GET  /api/cart/
# POST /api/cart/add/
#
# Purpose:
# Stores the shopping cart associated with a user.
# ==================================================

class Cart(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cart {self.id} for {self.user}"

    @property
    def total(self):
        return sum(
            item.subtotal for item in self.items.all()
        )


# ==================================================
# 7. CART ITEM MODEL
# Related APIs:
# GET  /api/cart/
# POST /api/cart/add/
# POST /api/cart/update/
# POST /api/cart/remove/
#
# Purpose:
# Stores products and their quantities inside
# a shopping cart. Also calculates item subtotal.
# ==================================================

class CartItem(models.Model):

    cart = models.ForeignKey(
        Cart,
        related_name='items',
        on_delete=models.CASCADE
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE
    )

    quantity = models.PositiveIntegerField(default=1)

    @property
    def subtotal(self):
        return self.product.price * self.quantity

    def __str__(self):
        return f"{self.product.name} × {self.quantity}"
