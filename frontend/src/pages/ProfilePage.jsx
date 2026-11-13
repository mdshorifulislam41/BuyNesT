
import { useEffect, useState } from "react";
import { authFetch } from "../utils/auth";

function ProfilePage() {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({
        phone: "",
        address: ""
    });

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await authFetch(
                    `${BASEURL}/api/profile/`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.detail || "Failed to load profile"
                    );
                }

                setProfile(data);
                setForm({
                    phone: data.phone || "",
                    address: data.address || ""
                });

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [BASEURL]);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        try {
            const response = await authFetch(
                `${BASEURL}/api/profile/update/`,
                {
                    method: "PATCH",
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || JSON.stringify(data)
                );
            }

            setProfile(data.profile);

            setForm({
                phone: data.profile.phone || "",
                address: data.profile.address || ""
            });

            setEditing(false);
            setMessage("Profile updated successfully!");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setForm({
            phone: profile?.phone || "",
            address: profile?.address || ""
        });

        setEditing(false);
        setError("");
        setMessage("");
    };

    const getInitials = (name) => {
        return name
            ? name.substring(0, 2).toUpperCase()
            : "U";
    };

    // Loading UI
    if (loading) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="mt-4 text-slate-500 font-medium">
                    Loading your profile...
                </p>
            </div>
        );
    }

    // Error UI
    if (error && !profile) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-slate-50 p-5">
                <div className="bg-white shadow-lg rounded-2xl p-8 text-center max-w-md w-full">
                    <div className="text-5xl mb-4">⚠️</div>
                    <h2 className="text-xl font-bold text-slate-800">
                        Unable to Load Profile
                    </h2>
                    <p className="text-red-500 mt-3">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F4F6FB] py-10 px-4 sm:px-6">

            <div className="max-w-5xl mx-auto">

                {/* Page Heading */}
                <div className="mb-8">
                    <p className="text-indigo-600 font-semibold text-sm uppercase tracking-widest">
                        My Account
                    </p>

                    <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mt-2">
                        Profile Dashboard
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage your personal information and account details.
                    </p>
                </div>

                {/* Main Profile Card */}
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 overflow-hidden border border-slate-100">

                    {/* Profile Banner */}
                    <div className="relative bg-gradient-to-r from-[#172554] via-[#312E81] to-[#6366F1] px-6 sm:px-10 py-10 sm:py-12">

                        <div className="absolute -top-16 -right-10 w-64 h-64 bg-white/10 rounded-full"></div>
                        <div className="absolute -bottom-24 right-52 w-64 h-64 bg-white/5 rounded-full"></div>

                        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">

                            <div className="flex items-center gap-5">

                                {/* Avatar */}
                                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white text-indigo-700 flex items-center justify-center text-3xl sm:text-4xl font-bold shadow-lg border-4 border-white/30">
                                    {getInitials(profile?.username)}
                                </div>

                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-bold text-white">
                                        {profile?.username}
                                    </h2>

                                    <p className="text-indigo-100 mt-2">
                                        {profile?.email || "Customer Account"}
                                    </p>

                                    <div className="inline-flex items-center gap-2 bg-white/15 text-white px-3 py-1 rounded-full text-xs font-semibold mt-3 border border-white/20">
                                        <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                                        BuyNesT Customer
                                    </div>
                                </div>
                            </div>

                            {!editing && (
                                <button
                                    onClick={() => {
                                        setError("");
                                        setMessage("");
                                        setEditing(true);
                                    }}
                                    className="bg-white text-indigo-700 font-semibold px-6 py-3 rounded-xl hover:bg-indigo-50 hover:scale-105 transition duration-300 shadow-md"
                                >
                                    ✏️ Edit Profile
                                </button>
                            )}

                        </div>
                    </div>

                    {/* Profile Content */}
                    <div className="p-6 sm:p-10">

                        {/* Success Message */}
                        {message && (
                            <div className="mb-6 flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-5 py-4 rounded-xl">
                                <span className="text-xl">✓</span>
                                <p className="font-medium">{message}</p>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-5 py-4 rounded-xl">
                                {error}
                            </div>
                        )}

                        {!editing ? (

                            <>
                                {/* Section Heading */}
                                <div className="flex items-center justify-between mb-7">
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">
                                            Personal Information
                                        </h3>
                                        <p className="text-sm text-slate-500 mt-1">
                                            Your account information
                                        </p>
                                    </div>

                                    <span className="text-2xl">👤</span>
                                </div>

                                {/* Information Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    {/* Username */}
                                    <div className="group bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 p-5 rounded-2xl transition duration-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-2xl">👤</span>
                                            <p className="text-sm font-medium text-slate-500">
                                                Username
                                            </p>
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-800 break-words">
                                            {profile?.username}
                                        </h4>
                                    </div>

                                    {/* Email */}
                                    <div className="group bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 p-5 rounded-2xl transition duration-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-2xl">📧</span>
                                            <p className="text-sm font-medium text-slate-500">
                                                Email Address
                                            </p>
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-800 break-words">
                                            {profile?.email || "Not provided"}
                                        </h4>
                                    </div>

                                    {/* Phone */}
                                    <div className="group bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 p-5 rounded-2xl transition duration-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-2xl">📱</span>
                                            <p className="text-sm font-medium text-slate-500">
                                                Phone Number
                                            </p>
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-800 break-words">
                                            {profile?.phone || "Not added yet"}
                                        </h4>
                                    </div>

                                    {/* Address */}
                                    <div className="group bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 p-5 rounded-2xl transition duration-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-2xl">📍</span>
                                            <p className="text-sm font-medium text-slate-500">
                                                Delivery Address
                                            </p>
                                        </div>
                                        <h4 className="text-lg font-bold text-slate-800 break-words">
                                            {profile?.address || "Not added yet"}
                                        </h4>
                                    </div>

                                </div>

                                {/* Bottom Info */}
                                <div className="mt-8 bg-indigo-50 border border-indigo-100 rounded-2xl p-5 flex items-start gap-4">
                                    <span className="text-2xl">🔒</span>
                                    <div>
                                        <h4 className="font-bold text-indigo-900">
                                            Your Account is Protected
                                        </h4>
                                        <p className="text-sm text-indigo-700 mt-1">
                                            Keep your contact information updated to receive important order and delivery notifications.
                                        </p>
                                    </div>
                                </div>

                                {/* Edit Button */}
                                <div className="mt-8 flex justify-end">
                                    <button
                                        onClick={() => {
                                            setError("");
                                            setMessage("");
                                            setEditing(true);
                                        }}
                                        className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-indigo-700 transition duration-300 shadow-lg shadow-indigo-200"
                                    >
                                        ✏️ Update Information
                                    </button>
                                </div>
                            </>

                        ) : (

                            /* Edit Profile Form */
                            <form onSubmit={handleUpdate}>

                                <div className="mb-8">
                                    <h3 className="text-2xl font-bold text-slate-800">
                                        Edit Your Profile
                                    </h3>
                                    <p className="text-slate-500 mt-2">
                                        Update your contact information below.
                                    </p>
                                </div>

                                <div className="space-y-6">

                                    {/* Username */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Username
                                        </label>

                                        <input
                                            type="text"
                                            value={profile?.username || ""}
                                            disabled
                                            className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-100 text-slate-500 cursor-not-allowed"
                                        />

                                        <p className="text-xs text-slate-400 mt-2">
                                            Username cannot be changed here.
                                        </p>
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            value={profile?.email || ""}
                                            disabled
                                            className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-100 text-slate-500 cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Phone Number
                                        </label>

                                        <input
                                            type="tel"
                                            name="phone"
                                            value={form.phone}
                                            onChange={handleChange}
                                            maxLength={15}
                                            placeholder="Enter your phone number"
                                            className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                                        />
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                                            Delivery Address
                                        </label>

                                        <textarea
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            rows={4}
                                            placeholder="Enter your full delivery address"
                                            className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition resize-none"
                                        />
                                    </div>

                                </div>

                                {/* Form Buttons */}
                                <div className="flex flex-col sm:flex-row gap-4 mt-8">

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="flex-1 bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-indigo-200"
                                    >
                                        {saving ? "Saving Changes..." : "✓ Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        className="flex-1 border border-slate-300 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-100 transition disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </form>
                        )}

                    </div>
                </div>

                {/* Footer Note */}
                <p className="text-center text-sm text-slate-400 mt-7">
                    © BuyNesT | Your Trusted Online Shopping Platform
                </p>

            </div>
        </div>
    );
}

export default ProfilePage;
