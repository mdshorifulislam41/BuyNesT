
import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";

function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { addToCart } = useCart();

    useEffect(() => {
        setLoading(true);
        setError(null);

        fetch(`${BASEURL}/api/products/${id}/`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch product details");
                }
                return response.json();
            })
            .then((data) => {
                setProduct(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [id, BASEURL]);

    const handleAddToCart = () => {
        if (!localStorage.getItem("access_token")) {
            navigate("/login");
            return;
        }

        addToCart(product.id);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F7F4] flex justify-center items-center">
                <div className="w-12 h-12 border-4 border-[#A68B58] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-6">
                <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
                    <h2 className="text-2xl font-bold text-red-600">
                        Something went wrong
                    </h2>
                    <p className="text-gray-500 mt-3">{error}</p>
                    <Link to="/" className="inline-block mt-6 text-[#A68B58] font-semibold">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-[#182536]">
                        Product Not Found
                    </h2>
                    <Link to="/" className="text-[#A68B58] mt-4 inline-block">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    const imageUrl = product.image?.startsWith("http")
        ? product.image
        : `${BASEURL}${product.image}`;

    return (
        <main className="min-h-screen bg-[#F8F7F4] py-10 md:py-16">
            <div className="max-w-6xl mx-auto px-5 md:px-8">

                {/* Breadcrumb */}
                <div className="text-sm text-gray-500 mb-8">
                    <Link to="/" className="hover:text-[#A68B58]">
                        Home
                    </Link>
                    <span className="mx-2">/</span>
                    <span className="text-[#182536] font-medium">
                        Product Details
                    </span>
                </div>

                {/* Product Details Card */}
                <div className="bg-white rounded-2xl overflow-hidden border border-[#EAE6DD] shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2">

                        {/* Product Image */}
                        <div className="bg-[#EEEAE1] min-h-[350px] md:min-h-[550px] flex items-center justify-center p-8 md:p-12">
                            {product.image ? (
                                <img
                                    src={imageUrl}
                                    alt={product.name}
                                    className="w-full h-full max-h-[480px] object-contain"
                                />
                            ) : (
                                <div className="text-6xl">🛍️</div>
                            )}
                        </div>

                        {/* Product Information */}
                        <div className="p-7 md:p-12 flex flex-col justify-center">

                            <p className="text-[#A68B58] text-xs font-bold tracking-[0.2em] uppercase mb-5">
                                BUY NEST COLLECTION
                            </p>

                            <h1 className="text-3xl md:text-4xl font-bold text-[#182536] leading-tight">
                                {product.name}
                            </h1>

                            <div className="w-16 h-1 bg-[#A68B58] mt-6 mb-7 rounded-full"></div>

                            <p className="text-gray-600 leading-8 text-base">
                                {product.description || "Discover this product from our collection."}
                            </p>

                            {/* Price */}
                            <div className="mt-8 py-6 border-y border-gray-100">
                                <p className="text-sm text-gray-400 mb-2">
                                    Product Price
                                </p>

                                <p className="text-3xl font-bold text-[#182536]">
                                    ${product.price}
                                </p>
                            </div>

                            {/* Add to Cart */}
                            <button
                                onClick={handleAddToCart}
                                className="w-full mt-8 bg-[#182536] text-white py-4 rounded-lg font-semibold hover:bg-[#A68B58] transition-all duration-300"
                            >
                                Add to Cart 🛒
                            </button>

                            <div className="mt-6 flex items-center gap-3 text-sm text-gray-500">
                                <span className="text-[#A68B58]">✓</span>
                                Quality Products
                            </div>

                            <div className="mt-3 flex items-center gap-3 text-sm text-gray-500">
                                <span className="text-[#A68B58]">✓</span>
                                Easy and Convenient Shopping
                            </div>

                            <Link
                                to="/"
                                className="mt-8 text-[#A68B58] font-semibold hover:text-[#182536] transition"
                            >
                                ← Continue Shopping
                            </Link>

                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

export default ProductDetails;
