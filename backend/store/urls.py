
from django.urls import path
from . import views

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)


urlpatterns = [
    path('register/', views.register_view),
    path('token/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    path('me/', views.get_current_user),

    path('products/', views.get_products),
    path('products/<int:pk>/', views.get_product),
    path('products/create/', views.create_product),
    path('products/update/<int:pk>/', views.update_product),
    path('products/delete/<int:pk>/', views.delete_product),

    path('categories/', views.get_categories),

    path('cart/', views.get_cart),
    path('cart/add/', views.add_to_cart),
    path('cart/remove/', views.remove_from_cart),
    path('cart/update/', views.update_cart_quantity),

    path('orders/create/', views.create_order),

    path('profile/', views.get_user_profile),
    path('profile/update/', views.update_user_profile),
]
