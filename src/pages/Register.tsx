import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, Loader2, User } from "lucide-react";
import { toast } from "sonner";

const Register = () => {
    const { register } = usePlayerAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        phone: "",
        username: "",
        password: "",
        confirmPassword: "",
        referral: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.phone || !formData.username || !formData.password || !formData.confirmPassword) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (!acceptedTerms) {
            toast.error("Please accept the Terms & Conditions");
            return;
        }

        setLoading(true);
        try {
            await register({
                name: formData.username,
                phone_number: formData.phone,
                password: formData.password
            });
            navigate("/login");
        } catch (error) {
            // Error handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a192f] p-4 font-sans">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden p-8 text-center relative z-10">
                {/* Tabs */}
                <div className="flex w-full mb-8 bg-gray-100 p-1 rounded-lg">
                    <Link to="/login" className="flex-1 text-gray-500 hover:text-gray-700 py-2 text-sm font-bold flex items-center justify-center rounded-md hover:bg-gray-200/50 transition-colors">
                        Sign In
                    </Link>
                    <div className="flex-1 bg-white text-[#1E40AF] shadow-sm rounded-md py-2 text-sm font-bold flex items-center justify-center cursor-default">
                        Register
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-[#1E40AF] mb-1">Create Account</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                    {/* Phone Number */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Phone Number</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 border-r border-gray-200 pr-2">
                                <span className="text-lg">🇰🇪</span>
                            </div>
                            <Input
                                name="phone"
                                type="tel"
                                placeholder="07XXXXXXXX or 01XXXXXXXX"
                                className="pl-[4.5rem] bg-white border border-gray-200 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-11 rounded-lg shadow-sm"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* User Name */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">User Name</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <User className="w-4 h-4" />
                            </div>
                            <Input
                                name="username"
                                type="text"
                                placeholder="Enter your user name"
                                className="pl-10 bg-[#F8FAFC] border border-gray-100 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-11 rounded-lg shadow-sm"
                                value={formData.username}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Password & Confirm */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Password</label>
                            <div className="relative">
                                <Input
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="password"
                                    className="pr-8 bg-[#F8FAFC] border border-gray-100 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-11 rounded-lg text-sm shadow-sm"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Confirm Password</label>
                            <div className="relative">
                                <Input
                                    name="confirmPassword"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="confirm"
                                    className="pr-8 bg-[#F8FAFC] border border-gray-100 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-11 rounded-lg text-sm shadow-sm"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                >
                                    {showConfirmPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Referral ID */}
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1.5 ml-1">Referral ID (optional)</label>
                        <div className="relative">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 opacity-50">
                                <User className="w-4 h-4" />
                            </div>
                            <Input
                                name="referral"
                                type="text"
                                placeholder="Enter your Referral Code"
                                className="pl-10 bg-[#F8FAFC] border border-gray-100 text-gray-900 focus-visible:ring-0 focus-visible:border-[#1E3A8A] focus:outline-none h-11 rounded-lg shadow-sm"
                                value={formData.referral}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Terms */}
                    <div className="flex items-start gap-2 pt-2">
                        <Checkbox
                            id="terms"
                            className="mt-0.5"
                            checked={acceptedTerms}
                            onCheckedChange={(checked) => setAcceptedTerms(checked as boolean)}
                        />
                        <label htmlFor="terms" className="text-[10px] text-gray-500 leading-tight">
                            By clicking Register you confirm that you have read, understood and agree to the <a href="#" className="underline text-[#1E40AF]">Terms & Conditions</a> and also that you are over 18 years of age.
                        </label>
                    </div>

                    <Button
                        type="submit"
                        className="w-full bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold h-12 rounded-lg text-sm tracking-wide shadow-lg shadow-blue-900/20 transition-all active:scale-[0.98] mt-4"
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "CREATE ACCOUNT"}
                    </Button>
                </form>

                <div className="mt-6 text-center">
                    <Link to="/login" className="text-xs text-blue-600 hover:underline font-semibold">
                        Already have an account? Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
