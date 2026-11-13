
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authFetch } from "../utils/auth";
import { useCart } from "../context/CartContext";

function CheckoutPage() {
    const [form, setForm] = useState({
        name: "",
        address: "",
        phone: "",
        payment_method: "COD",
    });

    const [loading, setLoading] = useState(false);

    const nav = useNavigate();
    const { clearCart, cartItems, total } = useCart();

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const res = await authFetch(`${BASEURL}/api/orders/create/`, {
                method: "POST",
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (res.ok) {
                clearCart();
                alert("Order placed successfully!");
                nav("/");
            } else {
                alert(data.error || "Order failed");
            }
        } catch (error) {
            console.error("Checkout error:", error);
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const inputStyle =
        "w-full px-4 py-3.5 rounded-lg border border-[#E5E0D6] bg-[#FDFCF9] text-[#182536] outline-none focus:border-[#A68B58] focus:ring-2 focus:ring-[#A68B58]/10 transition";

    return (
        <main className="min-h-screen bg-[#F8F7F4] py-10 md:py-14">

            <div className="max-w-6xl mx-auto px-5 md:px-8">

                {/* Header */}
                <div className="mb-10">

                    <p className="text-[#A68B58] text-xs font-bold tracking-[0.2em] uppercase mb-3">
                        COMPLETE YOUR PURCHASE
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#182536]">
                        Secure Checkout
                    </h1>

                    <p className="text-gray-500 mt-3">
                        You're just one step away from completing your order.
                    </p>

                </div>

                {cartItems.length === 0 ? (

                    <div className="bg-white rounded-2xl border border-[#EAE6DD] p-12 text-center">

                        <div className="text-6xl mb-5">🛒</div>

                        <h2 className="text-2xl font-bold text-[#182536]">
                            Your Cart is Empty
                        </h2>

                        <p className="text-gray-500 mt-3">
                            Add some products before proceeding to checkout.
                        </p>

                        <Link
                            to="/"
                            className="inline-block mt-7 bg-[#182536] text-white px-8 py-3 rounded-lg hover:bg-[#A68B58] transition"
                        >
                            Explore Products
                        </Link>

                    </div>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Billing Form */}
                        <div className="lg:col-span-2">

                            <div className="bg-white rounded-2xl border border-[#EAE6DD] shadow-sm p-6 md:p-9">

                                <div className="mb-8 pb-5 border-b border-gray-100">

                                    <p className="text-[#A68B58] text-xs font-bold tracking-widest uppercase mb-2">
                                        STEP 01
                                    </p>

                                    <h2 className="text-2xl font-bold text-[#182536]">
                                        Billing Information
                                    </h2>

                                    <p className="text-gray-500 text-sm mt-2">
                                        Please provide your delivery details.
                                    </p>

                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">

                                    {/* Name */}
                                    <div>
                                        <label className="block text-sm font-semibold text-[#182536] mb-2">
                                            Full Name
                                        </label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={form.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            required
                                            className={inputStyle}
                                        />
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <label className="block text-sm font-semibold text-[#182536] mb-2">
                                            Delivery Address
                                        </label>

                                        <textarea
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            placeholder="Enter your complete delivery address"
                                            rows="4"
                                            required
                                            className={inputStyle + " resize-none"}
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-semibold text-[#182536] mb-2">
                                            Phone Number
                                        </label>

                                        <input
                                            type="tel"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            placeholder="Enter your phone number"
                                            required
                                            className={inputStyle}
                                        />
                                    </div>

                                    {/* Payment Method */}
                                    <div>

                                        <label className="block text-sm font-semibold text-[#182536] mb-3">
                                            Payment Method
                                        </label>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                            <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                                                form.payment_method === "COD"
                                                    ? "border-[#A68B58] bg-[#F8F5EE]"
                                                    : "border-gray-200"
                                            }`}>

                                                <input
                                                    type="radio"
                                                    name="payment_method"
                                                    value="COD"
                                                    checked={form.payment_method === "COD"}
                                                    onChange={handleChange}
                                                    className="accent-[#A68B58]"
                                                />

                                                <div>
                                                    <p className="font-semibold text-[#182536]">
                                                        Cash on Delivery
                                                    </p>

                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Pay when you receive
                                                    </p>
                                                </div>

                                            </label>

                                            <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                                                form.payment_method === "ONLINE"
                                                    ? "border-[#A68B58] bg-[#F8F5EE]"
                                                    : "border-gray-200"
                                            }`}>

                                                <input
                                                    type="radio"
                                                    name="payment_method"
                                                    value="ONLINE"
                                                    checked={form.payment_method === "ONLINE"}
                                                    onChange={handleChange}
                                                    className="accent-[#A68B58]"
                                                />

                                                <div>
                                                    <p className="font-semibold text-[#182536]">
                                                        Online Payment
                                                    </p>

                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Online payment option
                                                    </p>
                                                </div>

                                            </label>

                                        </div>

                                    </div>

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-[#182536] text-white py-4 rounded-lg font-bold hover:bg-[#A68B58] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {loading ? "Placing Order..." : "Place Order →"}
                                    </button>

                                    <p className="text-xs text-center text-gray-400">
                                        Thank you for choosing BuyNesT.
                                    </p>

                                </form>

                            </div>

                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">

                            <div className="bg-white rounded-2xl border border-[#EAE6DD] shadow-sm p-6 md:p-7 sticky top-24">

                                <h2 className="text-xl font-bold text-[#182536] mb-6">
                                    Order Summary
                                </h2>

                                <div className="space-y-4 mb-6">

                                    {cartItems.map((item) => (

                                        <div
                                            key={item.id}
                                            className="flex justify-between gap-3"
                                        >

                                            <div className="flex-1">

                                                <p className="text-sm font-semibold text-[#182536]">
                                                    {item.product_name}
                                                </p>

                                                <p className="text-xs text-gray-400 mt-1">
                                                    Quantity: {item.quantity}
                                                </p>

                                            </div>

                                            <p className="text-sm font-semibold text-[#182536]">
                                                ${(Number(item.product_price) * item.quantity).toFixed(2)}
                                            </p>

                                        </div>

                                    ))}

                                </div>

                                <div className="border-t border-gray-100 pt-5">

                                    <div className="flex justify-between mb-4 text-gray-500">
                                        <span>Total Items</span>

                                        <span>
                                            {cartItems.reduce(
                                                (sum, item) => sum + item.quantity,
                                                0
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-center">

                                        <span className="font-bold text-[#182536]">
                                            Total Amount
                                        </span>

                                        <span className="text-2xl font-bold text-[#A68B58]">
                                            ${Number(total).toFixed(2)}
                                        </span>

                                    </div>

                                </div>

                                <div className="mt-7 bg-[#F8F7F4] rounded-xl p-4">

                                    <p className="text-sm font-semibold text-[#182536]">
                                        BuyNesT Shopping
                                    </p>

                                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                                        Thank you for shopping with us.
                                        We appreciate your trust.
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        </main>
    );
}

export default CheckoutPage;
