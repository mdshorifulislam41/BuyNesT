
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import {
    authFetch,
    getAccessToken
} from "../utils/auth";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);

    // Fetch Cart from Backend
    const fetchCart = async () => {

        const token = getAccessToken();

        if (!token) {
            setCartItems([]);
            setTotal(0);
            return;
        }

        try {

            const res = await authFetch(`${BASEURL}/api/cart/`);

            if (res.status === 401) {
                console.error("Unauthorized: Please login again.");
                return;
            }

            if (!res.ok) {
                throw new Error("Failed to fetch cart");
            }

            const data = await res.json();

            setCartItems(data.items || []);
            setTotal(data.total || 0);

        } catch (error) {
            console.error("Error fetching cart:", error);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    // Add Product to Cart
    const addToCart = async (productId) => {

        try {

            const res = await authFetch(`${BASEURL}/api/cart/add/`, {
                method: "POST",
                body: JSON.stringify({
                    product_id: productId
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to add product");
            }

            await fetchCart();

        } catch (error) {
            console.error("Error adding to cart:", error);
        }
    };

    // Remove Product from Cart
    const removeFromCart = async (itemId) => {

        try {

            const res = await authFetch(`${BASEURL}/api/cart/remove/`, {
                method: "POST",
                body: JSON.stringify({
                    item_id: itemId
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to remove product");
            }

            await fetchCart();

        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    // Update Cart Quantity
    const updateQuantity = async (itemId, quantity) => {

        if (quantity < 1) {
            await removeFromCart(itemId);
            return;
        }

        try {

            const res = await authFetch(`${BASEURL}/api/cart/update/`, {
                method: "POST",
                body: JSON.stringify({
                    item_id: itemId,
                    quantity: quantity
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to update quantity");
            }

            await fetchCart();

        } catch (error) {
            console.error("Error updating quantity:", error);
        }
    };

    // Clear Cart
    const clearCart = () => {
        setCartItems([]);
        setTotal(0);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                total,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                fetchCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
};


// Custom Cart Hook
export const useCart = () => {

    const context = useContext(CartContext);

    if (!context) {
        throw new Error(
            "useCart must be used inside CartProvider"
        );
    }

    return context;
};
