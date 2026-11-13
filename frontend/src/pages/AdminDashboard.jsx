
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function AdminDashboard() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const emptyForm = {
        name: "",
        category_id: "",
        gender: "",
        description: "",
        price: "",
        image: null
    };

    const [form, setForm] = useState(emptyForm);
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        checkAdmin();
    }, []);

    // Check Admin Access
    const checkAdmin = async () => {
        try {
            const response = await authFetch(`${BASEURL}/api/me/`);

            if (!response.ok) {
                setAllowed(false);
                return;
            }

            const user = await response.json();

            if (user.is_staff || user.is_superuser) {
                setAllowed(true);
                await fetchData();
            } else {
                setAllowed(false);
            }

        } catch (err) {
            setError("Unable to verify admin access.");
        } finally {
            setLoading(false);
        }
    };

    // Fetch Products and Categories
    const fetchData = async () => {
        try {
            const [productResponse, categoryResponse] = await Promise.all([
                fetch(`${BASEURL}/api/products/`),
                fetch(`${BASEURL}/api/categories/`)
            ]);

            if (!productResponse.ok || !categoryResponse.ok) {
                throw new Error("Failed to load data");
            }

            const productData = await productResponse.json();
            const categoryData = await categoryResponse.json();

            setProducts(productData);
            setCategories(categoryData);

        } catch (err) {
            setError(err.message);
        }
    };

    // Handle Form Changes
    const handleChange = (e) => {
        const { name, value, files } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "image" ? files[0] : value
        }));
    };

    // Reset Form
    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    // Add or Update Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        const formData = new FormData();

        formData.append("name", form.name);
        formData.append("category_id", form.category_id);
        formData.append("gender", form.gender);
        formData.append("description", form.description);
        formData.append("price", form.price);

        if (form.image) {
            formData.append("image", form.image);
        }

        try {
            const url = editingId
                ? `${BASEURL}/api/products/update/${editingId}/`
                : `${BASEURL}/api/products/create/`;

            const response = await authFetch(url, {
                method: editingId ? "PATCH" : "POST",
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(JSON.stringify(data));
            }

            setMessage(
                editingId
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

            resetForm();
            await fetchData();

        } catch (err) {
            setError(err.message);
        }
    };

    // Edit Product
    const handleEdit = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name,
            category_id: product.category?.id || "",
            gender: ["MEN", "WOMEN"].includes(product.gender)
                ? product.gender
                : "",
            description: product.description || "",
            price: product.price,
            image: null
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete Product
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            const response = await authFetch(
                `${BASEURL}/api/products/delete/${id}/`,
                { method: "DELETE" }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Delete failed");
            }

            setMessage("Product deleted successfully!");
            await fetchData();

        } catch (err) {
            setError(err.message);
        }
    };

    // Product Image URL
    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http")) {
            return image;
        }

        return `${BASEURL}${image.startsWith("/") ? "" : "/"}${image}`;
    };

    // Loading
    if (loading) {
        return (
            <div className="p-10 text-center">
                Loading...
            </div>
        );
    }

    // Admin Access
    if (!allowed) {
        return (
            <div className="p-10 text-center text-red-600">
                Access denied. Admin only.
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F7F4] px-4 py-10">
            <div className="max-w-7xl mx-auto">

                <h1 className="text-3xl font-bold text-[#182536] mb-8">
                    Admin Dashboard
                </h1>

                {/* Success Message */}
                {message && (
                    <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
                        {message}
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
                        {error}
                    </div>
                )}

                {/* Product Form */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-10">

                    <h2 className="text-xl font-semibold mb-6">
                        {editingId ? "Edit Product" : "Add New Product"}
                    </h2>

                    <form
                        onSubmit={handleSubmit}
                        className="grid md:grid-cols-2 gap-5"
                    >

                        {/* Product Name */}
                        <div>
                            <label className="block mb-2">
                                Product Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block mb-2">
                                Category
                            </label>

                            <select
                                name="category_id"
                                value={form.category_id}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3"
                            >
                                <option value="">
                                    Select Category
                                </option>

                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Gender */}
                        <div>
                            <label className="block mb-2">
                                Target Audience
                            </label>

                            <select
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg p-3"
                            >
                                <option value="">
                                    Select Gender
                                </option>

                                <option value="MEN">
                                    Men
                                </option>

                                <option value="WOMEN">
                                    Women
                                </option>
                            </select>
                        </div>

                        {/* Price */}
                        <div>
                            <label className="block mb-2">
                                Price (BDT)
                            </label>

                            <input
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        {/* Description */}
                        <div className="md:col-span-2">
                            <label className="block mb-2">
                                Description
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        {/* Product Image */}
                        <div className="md:col-span-2">
                            <label className="block mb-2">
                                Product Image
                            </label>

                            <input
                                type="file"
                                name="image"
                                accept="image/*"
                                onChange={handleChange}
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="md:col-span-2 flex gap-3">

                            <button
                                type="submit"
                                className="bg-[#182536] text-white px-6 py-3 rounded-lg hover:bg-[#A68B58] transition"
                            >
                                {editingId
                                    ? "Update Product"
                                    : "Add Product"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="border px-6 py-3 rounded-lg"
                                >
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>
                </div>

                {/* Manage Products */}
                <div className="bg-white rounded-xl shadow-sm p-6">

                    <h2 className="text-xl font-semibold mb-6">
                        Manage Products ({products.length})
                    </h2>

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead>
                                <tr className="border-b">
                                    <th className="p-3">Image</th>
                                    <th className="p-3">Product</th>
                                    <th className="p-3">Category</th>
                                    <th className="p-3">Gender</th>
                                    <th className="p-3">Price</th>
                                    <th className="p-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {products.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="border-b"
                                    >

                                        <td className="p-3">
                                            {product.image && (
                                                <img
                                                    src={getImageUrl(product.image)}
                                                    alt={product.name}
                                                    className="w-14 h-14 object-cover rounded"
                                                />
                                            )}
                                        </td>

                                        <td className="p-3">
                                            {product.name}
                                        </td>

                                        <td className="p-3">
                                            {product.category?.name}
                                        </td>

                                        <td className="p-3">
                                            {product.gender === "MEN"
                                                ? "Men"
                                                : product.gender === "WOMEN"
                                                ? "Women"
                                                : product.gender || "Not assigned"}
                                        </td>

                                        <td className="p-3">
                                            ৳{product.price}
                                        </td>

                                        <td className="p-3">
                                            <div className="flex gap-2">

                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="bg-blue-600 text-white px-3 py-2 rounded"
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="bg-red-600 text-white px-3 py-2 rounded"
                                                >
                                                    Delete
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))}

                                {products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="p-6 text-center text-gray-500"
                                        >
                                            No products available.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default AdminDashboard;
