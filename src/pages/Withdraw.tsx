import { useState, useEffect } from "react";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, History, LineChart, LogOut, Loader2, Info, ArrowLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const PRESET_AMOUNTS = [100, 500, 1000, 5000];

const Withdraw = () => {
    const { player, token, logout } = usePlayerAuth();
    const navigate = useNavigate();
    const [amount, setAmount] = useState<string>("");
    const [phone, setPhone] = useState(player?.phone_number || "");
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'form' | 'success'>('form');

    // Redirect if not logged in
    useEffect(() => {
        if (!token) navigate("/login");
    }, [token, navigate]);

    useEffect(() => {
        if (player) setPhone(player.phone_number);
    }, [player]);

    const handleWithdraw = async () => {
        const val = parseInt(amount);
        if (!amount || val < 100 || val > 300000) {
            toast.error("Minimum withdrawal: 100 • Maximum: 300,000");
            return;
        }
        if (val > parseFloat(player?.balance || "0")) {
            toast.error("Insufficient balance");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/withdraw`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    amount: val,
                    phone_number: phone
                })
            });

            const data = await response.json();

            if (response.ok) {
                setStep('success');
                setAmount("");
                toast.success("Withdrawal initiated successfully!");
            } else {
                toast.error(data.error || "Withdrawal failed");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to process withdrawal");
        } finally {
            setLoading(false);
        }
    };

    if (!player) return null;

    if (step === 'success') {
        return (
            <div className="min-h-screen bg-[#0b1624] text-white flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center p-4">
                    <Card className="max-w-md w-full bg-[#162130] border-white/5 shadow-2xl overflow-hidden">
                        <CardContent className="p-8 text-center space-y-6">
                            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20">
                                <CheckCircle2 className="w-10 h-10 text-green-500" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-black uppercase tracking-tight text-white">Request Received!</h2>
                                <p className="text-gray-400 text-sm">Your withdrawal is being processed. Funds will be sent to your M-Pesa shortly.</p>
                            </div>
                            <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                                <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Estimated Arrival</p>
                                <p className="text-white font-bold">Within 5-10 Minutes</p>
                            </div>
                            <div className="pt-4 space-y-3">
                                <Button
                                    onClick={() => navigate("/")}
                                    className="w-full bg-[#28adfa] hover:bg-[#208dd0] text-white font-black py-6 rounded-xl text-sm tracking-widest"
                                >
                                    BACK TO GAME
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => setStep('form')}
                                    className="w-full text-gray-400 hover:text-white"
                                >
                                    MAKE ANOTHER WITHDRAWAL
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0b1624] text-white flex flex-col font-sans select-none">
            <Header />

            <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-8 space-y-8 pb-12">

                {/* Back Link */}
                <div className="flex items-center gap-4">
                    <Link to="/" className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all border border-white/5">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tighter sm:text-3xl text-white leading-none">Withdraw Funds</h1>
                        <p className="text-[11px] text-gray-500 font-bold uppercase tracking-widest mt-1">CASH OUT TO M-PESA</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Main Form Section */}
                    <div className="lg:col-span-7 space-y-6">

                        {/* Balance Card */}
                        <div className="bg-gradient-to-br from-[#162130] to-[#0d1520] border border-white/5 rounded-2xl p-6 relative overflow-hidden group shadow-xl">
                            <div className="relative z-10 flex justify-between items-center">
                                <div className="space-y-1">
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Your Wallet Balance</p>
                                    <h3 className="text-3xl font-black text-[#3ff21d] flex items-baseline gap-1">
                                        <span className="text-base text-gray-400 mr-1">KES</span>
                                        {parseFloat(player.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </h3>
                                </div>
                                <div className="w-12 h-12 rounded-xl bg-[#3ff21d]/10 flex items-center justify-center border border-[#3ff21d]/20">
                                    <Wallet className="w-6 h-6 text-[#3ff21d]" />
                                </div>
                            </div>
                            {/* Decorative background circle */}
                            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-[#3ff21d]/5 rounded-full blur-3xl group-hover:bg-[#3ff21d]/10 transition-all"></div>
                        </div>

                        {/* Form Card */}
                        <div className="bg-[#162130] border border-white/5 rounded-2xl shadow-xl overflow-hidden">
                            <div className="bg-black/20 px-6 py-4 border-b border-white/5">
                                <h3 className="text-xs font-black uppercase tracking-widest text-gray-300">Withdrawal Details</h3>
                            </div>

                            <div className="p-6 space-y-8">
                                {/* Amount Input */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Amount to Withdraw</label>
                                        <span className="text-[10px] text-[#28adfa] font-bold">MIN: 100 • MAX: 300K</span>
                                    </div>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 h-8 flex items-center border-r border-white/10 pr-3 pointer-events-none">
                                            <span className="text-xs font-black text-gray-500">KES</span>
                                        </div>
                                        <Input
                                            type="number"
                                            placeholder="0.00"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            className="bg-black/30 border-white/5 h-16 text-3xl font-black pl-16 focus-visible:ring-[#28adfa] focus-visible:ring-offset-0 focus-visible:border-[#28adfa] transition-all rounded-xl"
                                        />
                                    </div>

                                    {/* Presets */}
                                    <div className="grid grid-cols-4 gap-3">
                                        {PRESET_AMOUNTS.map(val => (
                                            <button
                                                key={val}
                                                onClick={() => setAmount(val.toString())}
                                                className={`py-3 rounded-xl text-xs font-black border transition-all ${amount === val.toString()
                                                    ? 'bg-[#28adfa] border-[#28adfa] text-white shadow-lg shadow-blue-500/20 scale-[1.02]'
                                                    : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                                                    }`}
                                            >
                                                {val.toLocaleString()}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Phone Input */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest">M-Pesa Number</label>
                                        <span className="text-[10px] text-orange-400 font-bold flex items-center gap-1">
                                            <Info className="w-3 h-3" /> REGISTERED
                                        </span>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 h-8 flex items-center gap-2 border-r border-white/10 pr-3 pointer-events-none">
                                            <span className="text-base">🇰🇪</span>
                                            <span className="text-xs font-black text-gray-500">+254</span>
                                        </div>
                                        <Input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="712345678"
                                            className="bg-black/30 border-white/5 h-16 text-xl font-black pl-24 focus-visible:ring-[#28adfa] rounded-xl font-mono tracking-tighter"
                                        />
                                    </div>
                                </div>

                                {/* Summary */}
                                <div className="bg-black/20 rounded-2xl p-6 border border-white/5 space-y-4">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Payout Amount</span>
                                        <span className="text-white font-black">KES {amount ? parseInt(amount).toLocaleString() : '0.00'}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest">Transaction Fee</span>
                                        <span className="text-[#3ff21d] font-black uppercase tracking-tighter">Instant & Free</span>
                                    </div>
                                    <div className="h-px bg-white/5"></div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-black uppercase tracking-[0.1em] text-gray-300">Total Receiving</span>
                                        <span className="text-3xl font-black text-white">
                                            <span className="text-[10px] text-gray-500 mr-2">KES</span>
                                            {amount ? parseInt(amount).toLocaleString() : '0.00'}
                                        </span>
                                    </div>
                                </div>

                                <Button
                                    onClick={handleWithdraw}
                                    disabled={loading || !amount}
                                    className="w-full text-base font-black bg-[#cf1f1f] hover:bg-[#b01a1a] h-16 text-white rounded-2xl shadow-xl shadow-red-900/10 transition-all disabled:opacity-30 disabled:grayscale uppercase tracking-[0.2em]"
                                >
                                    {loading ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        "WITHDRAW NOW"
                                    )}
                                </Button>

                                <p className="text-[9px] text-center text-gray-500 font-bold uppercase tracking-widest leading-relaxed">
                                    By clicking THE BUTTON, you agree to the payment processing terms. <br />
                                    Funds will be sent to the registered MPESA number.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar/Info Section */}
                    <div className="lg:col-span-5 space-y-6">

                        {/* Secondary Nav */}
                        <div className="bg-[#162130] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
                            <div className="p-4 bg-black/20 border-b border-white/5">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Account History</h3>
                            </div>
                            <div className="p-2 space-y-1">
                                <Link to="/transactions" className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover:bg-blue-500/20 transition-all">
                                            <History className="w-5 h-5 text-blue-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tighter text-white leading-none">Transactions</p>
                                            <p className="text-[10px] text-gray-500 font-bold mt-1">RECENT PAYMENTS</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-all" />
                                </Link>

                                <Link to="/transactions" className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center border border-green-500/20 group-hover:bg-green-500/20 transition-all">
                                            <LineChart className="w-5 h-5 text-green-400" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black uppercase tracking-tighter text-white leading-none">Betting Logs</p>
                                            <p className="text-[10px] text-gray-500 font-bold mt-1">VIEW GAME HISTORY</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-all" />
                                </Link>
                            </div>
                        </div>

                        {/* Gaming Guidelines */}
                        <div className="bg-gradient-to-br from-indigo-900/20 to-blue-900/10 border border-blue-500/20 rounded-2xl p-6 space-y-4">
                            <h4 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-blue-400">
                                <Info className="w-4 h-4" /> Gaming Rules
                            </h4>
                            <div className="space-y-3">
                                <div className="flex gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                                    <p className="text-[11px] text-indigo-100/70 font-medium leading-relaxed">
                                        Withdrawals are processed instantly through our M-Pesa automated gateway.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                                    <p className="text-[11px] text-indigo-100/70 font-medium leading-relaxed">
                                        Please ensure your phone is active and capable of receiving B2C transactions.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                                    <p className="text-[11px] text-indigo-100/70 font-medium leading-relaxed">
                                        Daily limit applies based on your account verification status.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="ghost"
                            className="w-full h-14 rounded-2xl border border-white/5 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 text-gray-500 font-black uppercase tracking-widest text-xs transition-all gap-3"
                            onClick={logout}
                        >
                            <LogOut className="w-4 h-4" />
                            Secure Logout
                        </Button>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default Withdraw;
