
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function HomePage() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    // Fetch latest products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(`${BASEURL}/api/products/`);

                if (!response.ok) {
                    throw new Error("Failed to load products");
                }

                const data = await response.json();

                const productList = Array.isArray(data)
                    ? data
                    : data.results || [];

                const latestProducts = productList
                    .filter((product) => product.image)
                    .slice(0, 5);

                setProducts(latestProducts);

            } catch (error) {
                console.error("Product loading error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [BASEURL]);

    // Automatically change new arrival products
    useEffect(() => {
        if (products.length <= 1) return;

        const interval = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % products.length);
        }, 3500);

        return () => clearInterval(interval);
    }, [products]);

    const activeProduct = products[activeIndex];

    // Generate image URL
    const getImageUrl = (image) => {
        if (!image) return "";

        if (image.startsWith("http")) return image;

        return `${BASEURL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    return (
        <div className="min-h-screen bg-[#F8F7F4] px-4 md:px-8">

            <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-72px)] overflow-hidden rounded-b-3xl">

                {/* Left Content */}
                <div className="bg-[#EEEAE1] px-7 md:px-12 xl:px-16 py-12 lg:py-10 flex flex-col justify-center">

                    <p className="text-[#A68B58] tracking-[4px] font-semibold text-xs md:text-sm mb-7">
                        THE ART OF BETTER SHOPPING
                    </p>

                    <h1 className="text-5xl md:text-6xl xl:text-7xl font-bold text-[#182536] leading-tight mb-7">
                        Find What
                        <br />
                        <span className="font-serif italic font-normal text-[#A68B58]">
                            You Love.
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-[#526174] leading-relaxed max-w-xl mb-9">
                        Discover thoughtfully selected products that bring
                        quality, style and value to your everyday life.
                    </p>

                    <button
                        onClick={() => navigate("/products")}
                        className="bg-[#182536] text-white px-8 py-5 rounded-lg font-bold text-base md:text-lg hover:bg-[#A68B58] transition-all duration-300 w-fit"
                    >
                        Explore Collection
                        <span className="ml-5">→</span>
                    </button>

                    <p className="text-[#64748B] tracking-wide mt-8 text-sm">
                        QUALITY · STYLE · VALUE
                    </p>

                </div>

                {/* Right New Arrivals Showcase */}
                <div className="bg-[#E5DFD2] flex flex-col items-center justify-center px-6 py-10 md:px-10 relative min-h-[500px] lg:min-h-0 overflow-hidden">

                    {/* Decorative Circles */}
                    <div className="absolute w-[280px] h-[280px] md:w-[390px] md:h-[390px] rounded-full border border-[#CDBD9B] opacity-70"></div>

                    <div className="absolute w-[230px] h-[230px] md:w-[320px] md:h-[320px] rounded-full border border-[#CDBD9B] opacity-70"></div>

                    <div className="relative z-10 w-full max-w-[440px] text-center">

                        <p className="text-[#A68B58] tracking-[5px] text-xs font-semibold mb-7">
                            NEW ARRIVALS
                        </p>

                        {loading ? (
                            <div className="h-[350px] flex items-center justify-center text-[#526174]">
                                Loading new arrivals...
                            </div>
                        ) : activeProduct ? (
                            <div
                                key={activeProduct.id}
                                className="animate-fade-in"
                            >

                                {/* Product Image */}
                                <div className="h-[300px] md:h-[340px] w-full flex items-center justify-center mb-6">

                                    <img
                                        src={getImageUrl(activeProduct.image)}
                                        alt={activeProduct.name}
                                        onClick={() => navigate(`/product/${activeProduct.id}`)}
                                        className="max-h-full max-w-full w-auto object-contain mix-blend-multiply cursor-pointer hover:scale-105 transition-transform duration-500"
                                    />

                                </div>

                                {/* Product Name */}
                                <h2
                                    onClick={() => navigate(`/product/${activeProduct.id}`)}
                                    className="text-xl md:text-2xl font-serif italic text-[#182536] px-3 cursor-pointer hover:text-[#A68B58] transition-colors"
                                >
                                    {activeProduct.name}
                                </h2>

                                <p className="text-[#A68B58] tracking-[5px] text-xs mt-6">
                                    SHOP WITH CONFIDENCE
                                </p>

                                {/* Product Indicators */}
                                {products.length > 1 && (
                                    <div className="flex justify-center gap-2 mt-7">
                                        {products.map((product, index) => (
                                            <button
                                                key={product.id}
                                                onClick={() => setActiveIndex(index)}
                                                aria-label={`Show product ${index + 1}`}
                                                className={`h-2 rounded-full transition-all duration-300 ${
                                                    activeIndex === index
                                                        ? "w-8 bg-[#A68B58]"
                                                        : "w-2 bg-[#CDBD9B]"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                )}

                            </div>
                        ) : (
                            <div className="h-[350px] flex flex-col items-center justify-center">
                                <div className="text-7xl mb-5">🛍️</div>

                                <h2 className="text-3xl font-serif italic text-[#182536]">
                                    BuyNesT
                                </h2>

                                <p className="text-[#A68B58] text-sm mt-4">
                                    New arrivals coming soon
                                </p>
                            </div>
                        )}

                    </div>

                </div>

            </section>

        </div>
    );
}

export default HomePage;
