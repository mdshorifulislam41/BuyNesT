
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function CartPage() {
    const {
        cartItems,
        total,
        removeFromCart,
        updateQuantity
    } = useCart();

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    return (
        <main className="min-h-screen bg-[#F8F7F4] py-10 md:py-14">

            <div className="max-w-6xl mx-auto px-5 md:px-8">

                {/* Page Heading */}
                <div className="mb-10">
                    <p className="text-[#A68B58] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                        YOUR SHOPPING EXPERIENCE
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#182536]">
                        Shopping Cart
                    </h1>

                    <p className="text-gray-500 mt-3">
                        Review your selected products before checkout.
                    </p>
                </div>

                {cartItems.length === 0 ? (

                    /* Empty Cart */
                    <div className="bg-white rounded-2xl border border-[#EAE6DD] p-12 md:p-16 text-center shadow-sm">

                        <div className="text-6xl mb-6">🛒</div>

                        <h2 className="text-2xl font-bold text-[#182536]">
                            Your Cart is Empty
                        </h2>

                        <p className="text-gray-500 mt-3">
                            You haven't added any products to your cart yet.
                        </p>

                        <Link
                            to="/"
                            className="inline-block mt-8 bg-[#182536] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#A68B58] transition"
                        >
                            Explore Products →
                        </Link>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Cart Items */}
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAE6DD] p-5 md:p-7 shadow-sm">

                            <div className="flex justify-between items-center border-b border-gray-100 pb-5 mb-5">
                                <h2 className="text-xl font-bold text-[#182536]">
                                    Your Items
                                </h2>

                                <span className="text-sm text-gray-500">
                                    {cartItems.length} Items
                                </span>
                            </div>

                            <div className="space-y-6">

                                {cartItems.map((item) => (

                                    <div
                                        key={item.id}
                                        className="flex flex-col sm:flex-row gap-5 pb-6 border-b border-gray-100 last:border-0"
                                    >

                                        {/* Product Image */}
                                        <div className="w-full sm:w-28 h-28 bg-[#EEEAE1] rounded-xl flex items-center justify-center overflow-hidden shrink-0">

                                            {item.product_image && (
                                                <img
                                                    src={
                                                        item.product_image.startsWith("http")
                                                            ? item.product_image
                                                            : `${BASEURL}${item.product_image}`
                                                    }
                                                    alt={item.product_name}
                                                    className="w-full h-full object-contain p-2"
                                                />
                                            )}

                                        </div>

                                        {/* Product Information */}
                                        <div className="flex-1">

                                            <h3 className="text-lg font-bold text-[#182536]">
                                                {item.product_name}
                                            </h3>

                                            <p className="text-[#A68B58] font-bold mt-2">
                                                ${item.product_price}
                                            </p>

                                            <p className="text-xs text-gray-400 mt-1">
                                                Price per item
                                            </p>

                                            {/* Quantity Controls */}
                                            <div className="flex flex-wrap items-center gap-4 mt-5">

                                                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.id,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                        disabled={item.quantity <= 1}
                                                        className="px-4 py-2 text-[#182536] hover:bg-[#EEEAE1] disabled:opacity-40"
                                                    >
                                                        −
                                                    </button>

                                                    <span className="px-4 py-2 font-semibold text-[#182536]">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(
                                                                item.id,
                                                                item.quantity + 1
                                                            )
                                                        }
                                                        className="px-4 py-2 text-[#182536] hover:bg-[#EEEAE1]"
                                                    >
                                                        +
                                                    </button>

                                                </div>

                                                <button
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-sm text-red-500 hover:text-red-700 font-medium"
                                                >
                                                    Remove
                                                </button>

                                            </div>

                                        </div>

                                        {/* Item Subtotal */}
                                        <div className="sm:text-right">
                                            <p className="text-xs text-gray-400">
                                                Subtotal
                                            </p>

                                            <p className="text-lg font-bold text-[#182536] mt-1">
                                                ${(Number(item.product_price) * item.quantity).toFixed(2)}
                                            </p>
                                        </div>

                                    </div>

                                ))}

                            </div>

                            <Link
                                to="/"
                                className="inline-block mt-4 text-[#A68B58] font-semibold hover:text-[#182536] transition"
                            >
                                ← Continue Shopping
                            </Link>

                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">

                            <div className="bg-white rounded-2xl border border-[#EAE6DD] p-6 md:p-7 shadow-sm sticky top-24">

                                <h2 className="text-xl font-bold text-[#182536] mb-6">
                                    Order Summary
                                </h2>

                                <div className="flex justify-between text-gray-500 mb-4">
                                    <span>Items</span>
                                    <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                                </div>

                                <div className="flex justify-between text-gray-500 mb-5">
                                    <span>Subtotal</span>
                                    <span>${Number(total).toFixed(2)}</span>
                                </div>

                                <div className="border-t border-gray-100 pt-5">

                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-bold text-[#182536]">
                                            Total
                                        </span>

                                        <span className="text-2xl font-bold text-[#A68B58]">
                                            ${Number(total).toFixed(2)}
                                        </span>
                                    </div>

                                </div>

                                <Link
                                    to="/checkout"
                                    className="block text-center w-full mt-7 bg-[#182536] text-white py-4 rounded-lg font-semibold hover:bg-[#A68B58] transition-all duration-300"
                                >
                                    Proceed to Checkout →
                                </Link>

                                <p className="text-xs text-gray-400 text-center mt-5">
                                    Thank you for shopping with BuyNesT.
                                </p>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </main>
    );
}

export default CartPage;
