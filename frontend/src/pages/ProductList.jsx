
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";

function ProductList() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [products, setProducts] = useState([]);
    const [selectedGender, setSelectedGender] = useState("ALL");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams();

                if (selectedGender !== "ALL") {
                    params.append("gender", selectedGender);
                }

                if (search.trim()) {
                    params.append("search", search.trim());
                }

                const query = params.toString();

                const url = query
                    ? `${BASEURL}/api/products/?${query}`
                    : `${BASEURL}/api/products/`;

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("Unable to load products.");
                }

                const data = await response.json();
                setProducts(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [BASEURL, selectedGender, search]);

    return (
        <div className="min-h-screen bg-[#F8F7F4]">

            {/* Products Section */}
            <section className="max-w-7xl mx-auto px-5 py-14">

                <div className="text-center mb-10">
                    <p className="text-[#A68B58] tracking-widest text-sm mb-2">
                        OUR COLLECTION
                    </p>

                    <h2 className="text-3xl font-bold text-[#182536]">
                        Explore Products
                    </h2>
                </div>

                {/* Search */}
                <div className="max-w-md mx-auto mb-8">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-full px-5 py-3 outline-none focus:border-[#A68B58]"
                    />
                </div>

                {/* Gender Filter */}
                <div className="flex flex-wrap justify-center gap-3 mb-8">

                    {[
                        { label: "All Products", value: "ALL" },
                        { label: "Men", value: "MEN" },
                        { label: "Women", value: "WOMEN" }
                    ].map((item) => (
                        <button
                            key={item.value}
                            onClick={() => setSelectedGender(item.value)}
                            className={`px-6 py-2.5 rounded-full border transition-all ${
                                selectedGender === item.value
                                    ? "bg-[#182536] text-white border-[#182536]"
                                    : "bg-white text-[#182536] border-gray-300 hover:border-[#A68B58]"
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}

                </div>

                {/* Product Count */}
                <div className="flex justify-between items-center mb-6">
                    <p className="text-gray-500 text-sm">
                        Showing {products.length} products
                    </p>
                </div>

                {/* Products */}
                {loading ? (
                    <div className="text-center py-20">
                        Loading products...
                    </div>
                ) : error ? (
                    <div className="text-center py-20 text-red-600">
                        {error}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        No products found.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7">
                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                )}

            </section>

            {/* Footer */}
            <footer className="bg-[#182536] text-white py-8 text-center">
                <h2 className="text-xl font-bold tracking-widest mb-2">
                    BUY NEST
                </h2>

                <p className="text-gray-400 text-sm">
                    Your Style, Your Choice.
                </p>
            </footer>

        </div>
    );
}

export default ProductList;
