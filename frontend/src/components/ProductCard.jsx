
import { Link } from "react-router-dom";

function ProductCard({ product }) {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http://") || image.startsWith("https://")) {
            return image;
        }

        return `${BASEURL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    const imageUrl = getImageUrl(product.image);

    const genderLabel = {
        MEN: "Men",
        WOMEN: "Women",
        UNISEX: "Unisex",
        NA: "General"
    };

    return (
        <Link
            to={`/product/${product.id}`}
            className="group block bg-white rounded-xl overflow-hidden border border-[#EAE6DD] hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
            <div className="relative h-64 bg-[#F1EEE7] flex items-center justify-center overflow-hidden">

                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-contain p-5 group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="text-gray-400 text-center">
                        <span className="text-5xl block mb-2">🛍️</span>
                        <span className="text-sm">No Image Available</span>
                    </div>
                )}

                <span className="absolute top-4 left-4 bg-[#182536] text-white text-[10px] font-semibold tracking-widest px-3 py-2 rounded-sm">
                    BUY NEST
                </span>

                <span className="absolute top-4 right-4 bg-white text-[#182536] text-xs font-medium px-3 py-2 rounded-full">
                    {genderLabel[product.gender] || "General"}
                </span>

            </div>

            <div className="p-5">

                <p className="text-xs text-[#A68B58] mb-2">
                    {product.category?.name}
                </p>

                <h2 className="text-base font-semibold text-[#182536] truncate group-hover:text-[#A68B58] transition-colors">
                    {product.name}
                </h2>

                <div className="flex items-center justify-between mt-4">

                    <div>
                        <p className="text-xs text-gray-400 mb-1">
                            Price
                        </p>

                        <p className="text-xl font-bold text-[#182536]">
                            ${product.price}
                        </p>
                    </div>

                    <span className="text-sm font-semibold text-[#A68B58] border-b border-[#A68B58] pb-1">
                        View Details →
                    </span>

                </div>

            </div>
        </Link>
    );
}

export default ProductCard;
