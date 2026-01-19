import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Loader2 } from "lucide-react";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { toast } from "sonner";

interface DepositModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

const AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

export const DepositModal = ({ open, onOpenChange }: DepositModalProps) => {
    const { player, token } = usePlayerAuth();
    const [amount, setAmount] = useState<string>("100");
    const [phone, setPhone] = useState(player?.phone_number || "");
    const [loading, setLoading] = useState(false);

    const handleDeposit = async () => {
        if (!amount || parseInt(amount) < 100) {
            toast.error("Minimum deposit is KES 100");
            return;
        }
        if (!phone) {
            toast.error("Phone number is required");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/deposit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    amount: parseInt(amount),
                    phone_number: phone
                })
            });

            const data = await response.json();

            if (response.ok) {
                toast.success("STK Push initiated! Check your phone.");
                onOpenChange(false);
            } else {
                toast.error(data.error || "Failed to initiate deposit");
            }
        } catch (error) {
            console.error(error);
            toast.error("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#1a1a1a] border-none text-white sm:max-w-md p-0 overflow-hidden shadow-2xl rounded-2xl">
                <DialogHeader className="p-6 pb-2 relative">
                    <DialogTitle className="text-2xl font-bold">DEPOSIT SDK</DialogTitle>
                    <DialogDescription className="text-gray-400 text-sm">
                        Send money into your Betting account
                    </DialogDescription>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="absolute right-4 top-4 p-2 rounded-full bg-[#2a2a2a] hover:bg-[#333] transition-colors"
                    >
                        <X className="w-4 h-4 text-gray-400" />
                    </button>
                </DialogHeader>

                <div className="p-6 pt-2 space-y-6">


                    {/* Quick Amounts */}
                    <div className="grid grid-cols-3 gap-3">
                        {AMOUNTS.map((val) => (
                            <button
                                key={val}
                                onClick={() => setAmount(val.toString())}
                                className={`py-2 px-3 rounded text-sm font-bold border transition-all ${amount === val.toString()
                                    ? "bg-green-500/20 border-green-500 text-green-500"
                                    : "bg-transparent border-gray-700 text-green-500 hover:border-green-500/50"
                                    }`}
                            >
                                +{val}
                            </button>
                        ))}
                    </div>

                    {/* Manual Amount */}
                    <div className="space-y-2">
                        <Input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="bg-[#0a0a0a] border-gray-700 text-white h-12 text-lg font-bold pl-4 focus:border-green-500 focus:ring-green-500/20"
                        />
                        <p className="text-[10px] text-gray-400">
                            Minimum Deposit KES 100 & Maximum Deposit KES 150,000
                        </p>
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-300">M-Pesa phone number</label>
                        <Input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="07XXXXXXXX"
                            className="bg-[#2a2a2a] border-gray-600 text-white h-12"
                        />
                    </div>

                    <Button
                        onClick={handleDeposit}
                        disabled={loading}
                        className="w-full h-12 bg-[#5d9b15] hover:bg-[#4d8212] text-white font-bold uppercase tracking-wide text-sm rounded transition-all shadow-lg shadow-green-900/20"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                                Sending Request...
                            </>
                        ) : (
                            "DEPOSIT FUNDS"
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
