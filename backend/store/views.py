
from django.contrib.auth.models import User

from rest_framework.response import Response
from rest_framework.decorators import (
    api_view,
    permission_classes,
    parser_classes
)
from rest_framework.permissions import (
    IsAuthenticated,
    AllowAny,
    IsAdminUser
)
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser
)
from rest_framework import status

from .models import (
    Product,
    Category,
    Cart,
    CartItem,
    Order,
    OrderItem,
    UserProfile
)

from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ProductSerializer,
    CategorySerializer,
    CartSerializer,
    CartItemSerializer,
    UserProfileSerializer
)


# =====================================
# PRODUCT APIs
# =====================================

# Get All Products with Gender, Category and Search Filter
@api_view(['GET'])
def get_products(request):

    products = Product.objects.all().order_by('-created_at')

    # Gender Filter
    gender = request.query_params.get('gender')

    if gender and gender.upper() != 'ALL':
        products = products.filter(gender=gender.upper())

    # Category Filter
    category = request.query_params.get('category')

    if category:
        products = products.filter(
            category__slug=category.lower()
        )

    # Product Search
    search = request.query_params.get('search')

    if search:
        products = products.filter(
            name__icontains=search
        )

    serializer = ProductSerializer(
        products,
        many=True,
        context={'request': request}
    )

    return Response(serializer.data)


# Get Single Product
@api_view(['GET'])
def get_product(request, pk):

    try:
        product = Product.objects.get(id=pk)

        serializer = ProductSerializer(
            product,
            context={'request': request}
        )

        return Response(serializer.data)

    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )


# Get All Categories
@api_view(['GET'])
def get_categories(request):

    categories = Category.objects.all()

    serializer = CategorySerializer(
        categories,
        many=True
    )

    return Response(serializer.data)


# Create Product - Admin Only
@api_view(['POST'])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def create_product(request):

    serializer = ProductSerializer(
        data=request.data,
        context={'request': request}
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                'message': 'Product created successfully',
                'product': serializer.data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Update Product - Admin Only
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def update_product(request, pk):

    try:
        product = Product.objects.get(id=pk)

    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    serializer = ProductSerializer(
        product,
        data=request.data,
        partial=True,
        context={'request': request}
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                'message': 'Product updated successfully',
                'product': serializer.data
            }
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Delete Product - Admin Only
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_product(request, pk):

    try:
        product = Product.objects.get(id=pk)

    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    product.delete()

    return Response({
        'message': 'Product deleted successfully'
    })


# =====================================
# CART APIs
# =====================================

# Get User Cart
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):

    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    serializer = CartSerializer(cart)

    return Response(serializer.data)


# Add Product to Cart
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):

    product_id = request.data.get('product_id')

    try:
        product = Product.objects.get(id=product_id)

    except (Product.DoesNotExist, ValueError, TypeError):
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    cart, created = Cart.objects.get_or_create(
        user=request.user
    )

    item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product
    )

    if not created:
        item.quantity += 1
        item.save()

    return Response({
        'message': 'Product added to cart',
        'cart': CartSerializer(cart).data
    })


# Update Cart Quantity
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):

    item_id = request.data.get('item_id')
    quantity = request.data.get('quantity')

    if not item_id or quantity is None:
        return Response(
            {'error': 'Item ID and quantity are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        item = CartItem.objects.get(
            id=item_id,
            cart__user=request.user
        )

        quantity = int(quantity)

        if quantity < 1:
            item.delete()

            return Response({
                'message': 'Cart item removed'
            })

        item.quantity = quantity
        item.save()

        serializer = CartItemSerializer(item)

        return Response(serializer.data)

    except (CartItem.DoesNotExist, ValueError, TypeError):
        return Response(
            {'error': 'Invalid cart item or quantity'},
            status=status.HTTP_400_BAD_REQUEST
        )


# Remove Cart Item
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):

    item_id = request.data.get('item_id')

    deleted_count, _ = CartItem.objects.filter(
        id=item_id,
        cart__user=request.user
    ).delete()

    if deleted_count == 0:
        return Response(
            {'error': 'Cart item not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    return Response({
        'message': 'Item removed from cart'
    })


# =====================================
# ORDER API
# =====================================

# Create Order
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):

    try:
        data = request.data
        phone = data.get('phone')

        if (
            not phone
            or not str(phone).isdigit()
            or len(str(phone)) < 10
        ):
            return Response(
                {'error': 'Invalid phone number'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        if not cart.items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total = sum(
            item.product.price * item.quantity
            for item in cart.items.all()
        )

        order = Order.objects.create(
            user=request.user,
            total_amount=total
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )

        cart.items.all().delete()

        return Response(
            {
                'message': 'Order created successfully',
                'order_id': order.id
            },
            status=status.HTTP_201_CREATED
        )

    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# =====================================
# AUTHENTICATION APIs
# =====================================

# User Registration
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):

    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        UserProfile.objects.get_or_create(
            user=user
        )

        return Response(
            {
                'message': 'User created successfully',
                'user': UserSerializer(user).data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Get Current User Information
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):

    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
        'is_staff': request.user.is_staff,
        'is_superuser': request.user.is_superuser
    })


# =====================================
# USER PROFILE APIs
# =====================================

# Get Logged-in User Profile
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_profile(request):

    profile, created = UserProfile.objects.get_or_create(
        user=request.user
    )

    serializer = UserProfileSerializer(profile)

    return Response(serializer.data)


# Update User Profile
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_user_profile(request):

    profile, created = UserProfile.objects.get_or_create(
        user=request.user
    )

    serializer = UserProfileSerializer(
        profile,
        data=request.data,
        partial=True
    )

    if serializer.is_valid():
        serializer.save()

        return Response({
            'message': 'Profile updated successfully',
            'profile': serializer.data
        })

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
