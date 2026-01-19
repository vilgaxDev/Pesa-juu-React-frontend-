import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

const Login = () => {
    const { login } = usePlayerAuth();
    const navigate = useNavigate();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone || !password) {
            toast.error("Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            await login(phone, password);
            navigate("/");
        } catch (error) {
            // Error is handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a192f] p-4 font-sans">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden p-8 text-center relative z-10">
                {/* Tabs */}
                <div className="flex w-full mb-8 bg-gray-100 p-1 rounded-lg">
                    <div className="flex-1 bg-white text-[#1E40AF] shadow-sm rounded-md py-2 text-sm font-bold flex items-center justify-center cursor-default">
                        Sign In
                    </div>
                    <Link to="/register" className="flex-1 text-gray-500 hover:text-gray-700 py-2 text-sm font-bold flex items-center justify-center rounded-md hover:bg-gray-200/50 transition-colors">
                        Register
                    </Link>
                </div>

                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-[#0f172a] mb-1">Welcome Back</h2>
                    <p className="text-sm text-gray-500">Please sign in to your account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 text-left">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Phone Number</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 border-r border-gray-200 pr-2">
                                {/* Kenya Flag Placeholder - Using Unicode or simple div */}
                                <span className="text-lg">🇰🇪</span>
                            </div>
                            <Input
                                type="tel"
                                placeholder="07XXXXXXXX or 01XXXXXXXX"
                                className="pl-[4.5rem] bg-white border border-gray-200 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-12 rounded-lg shadow-sm"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Password</label>
                        <div className="relative">
                            {/* Lock Icon Placeholder */}
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                            </div>
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                className="pl-10 pr-10 bg-[#F8FAFC] border border-gray-100 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-12 rounded-lg shadow-sm"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold h-12 rounded-lg text-sm tracking-wide shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98]"
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "SIGN IN"}
                    </Button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100">
                    <p className="text-sm text-gray-500 mb-4">Don't have an account?</p>
                    <Link to="/register">
                        <Button variant="outline" className="w-full border-blue-100 text-[#1E40AF] hover:bg-blue-50 font-semibold h-11 rounded-lg">
                            CREATE NEW ACCOUNT
                        </Button>
                    </Link>
                </div>

                <div className="mt-8 text-[10px] text-gray-400">
                    ©2026 PESAJUU. All rights reserved.
                </div>
            </div>
        </div>
    );
};

export default Login;
