
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import { useCart } from '../context/CartContext.jsx';

import {
    clearTokens,
    getAccessToken,
    authFetch
} from '../utils/auth.js';

function Navbar() {
    const BASE = import.meta.env.VITE_DJANGO_BASE_URL;

    const { cartItems } = useCart();

    const navigate = useNavigate();
    const location = useLocation();

    const [isStaff, setIsStaff] = useState(false);

    const isLoggedIn = !!getAccessToken();

    const cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Check Admin Permission
    useEffect(() => {
        let active = true;

        const checkAdmin = async () => {
            if (!isLoggedIn) {
                setIsStaff(false);
                return;
            }

            try {
                const res = await authFetch(`${BASE}/api/me/`);

                if (!res.ok) {
                    if (active) setIsStaff(false);
                    return;
                }

                const data = await res.json();

                if (active) {
                    setIsStaff(
                        data.is_staff === true ||
                        data.is_superuser === true
                    );
                }

            } catch (error) {
                console.error('Admin check failed:', error);

                if (active) {
                    setIsStaff(false);
                }
            }
        };

        checkAdmin();

        return () => {
            active = false;
        };

    }, [isLoggedIn, BASE, location.pathname]);

    // Logout
    const handleLogout = () => {
        clearTokens();
        setIsStaff(false);
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="bg-white/85 backdrop-blur-md border-b border-purple-100/80 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-[72px] flex justify-between items-center">

                {/* Brand Logo */}
                <Link to="/" className="flex items-center gap-2.5 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                        </svg>
                    </div>

                    <span className="text-2xl font-extrabold bg-gradient-to-r from-indigo-950 via-indigo-800 to-violet-600 bg-clip-text text-transparent tracking-tight">
                        BuyNesT
                    </span>
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-2 sm:gap-6">

                    {/* Home */}
                    <Link
                        to="/"
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold ${
                            isActive('/')
                                ? 'text-violet-700 bg-violet-50'
                                : 'text-slate-600 hover:text-violet-600'
                        }`}
                    >
                        Home
                    </Link>

                    {/* Products */}
                    <Link
                        to="/products"
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold ${
                            isActive('/products')
                                ? 'text-violet-700 bg-violet-50'
                                : 'text-slate-600 hover:text-violet-600'
                        }`}
                    >
                        Products
                    </Link>

                    {!isLoggedIn ? (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/login"
                                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-violet-600"
                            >
                                Login
                            </Link>

                            <Link
                                to="/signup"
                                className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl"
                            >
                                Sign Up
                            </Link>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 sm:gap-4">

                            {/* Profile */}
                            <Link
                                to="/profile"
                                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold ${
                                    isActive('/profile')
                                        ? 'text-violet-700 bg-violet-50'
                                        : 'text-slate-600 hover:text-violet-600'
                                }`}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>

                                Profile
                            </Link>

                            {/* Admin Dashboard - Staff Only */}
                            {isStaff && (
                                <Link
                                    to="/admin-dashboard"
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-md transition-all ${
                                        isActive('/admin-dashboard')
                                            ? 'ring-2 ring-violet-300'
                                            : ''
                                    }`}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-4 h-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <rect x="3" y="3" width="7" height="7" />
                                        <rect x="14" y="3" width="7" height="7" />
                                        <rect x="14" y="14" width="7" height="7" />
                                        <rect x="3" y="14" width="7" height="7" />
                                    </svg>

                                    Admin Dashboard
                                </Link>
                            )}

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                            >
                                Logout
                            </button>

                        </div>
                    )}

                    {/* Divider */}
                    <div className="h-6 w-[1px] bg-slate-200 hidden sm:block"></div>

                    {/* Cart */}
                    <Link
                        to="/cart"
                        className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border ${
                            isActive('/cart')
                                ? 'bg-violet-50 border-violet-200 text-violet-700'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-violet-50'
                        }`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-4 h-4 text-violet-600"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="20" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>

                        <span>Cart</span>

                        {cartCount > 0 && (
                            <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;
