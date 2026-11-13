
import { Route, Routes } from 'react-router-dom';

import HomePage from "./pages/HomePage";
import ProductList from "./pages/ProductList";
import ProductDetails from "./pages/ProductDetails";
import ProfilePage from "./pages/ProfilePage";

import Navbar from './components/Navbar';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import PrivateRouter from './components/PrivateRouter';
import AdminDashboard from './pages/AdminDashboard';

function App() {
    return (
        <>
            <Navbar />

            <Routes>

                {/* Home Page */}
                <Route
                    path="/"
                    element={<HomePage />}
                />

                {/* All Products */}
                <Route
                    path="/products"
                    element={<ProductList />}
                />

                {/* Product Details */}
                <Route
                    path="/product/:id"
                    element={<ProductDetails />}
                />

                {/* Cart */}
                <Route
                    path="/cart"
                    element={<CartPage />}
                />

                {/* Private Routes */}
                <Route element={<PrivateRouter />}>
                    <Route
                        path="/checkout"
                        element={<CheckoutPage />}
                    />

                    <Route
                        path="/profile"
                        element={<ProfilePage />}
                    />
                </Route>

                {/* Authentication */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                {/* Admin Dashboard */}
                <Route
                    path="/admin-dashboard"
                    element={<AdminDashboard />}
                />

            </Routes>
        </>
    );
}

export default App;
