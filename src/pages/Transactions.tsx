import { useEffect, useState } from "react";
import { usePlayerAuth } from "@/context/PlayerAuthContext";
import { Header } from "@/components/Header";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Transaction {
    id: number;
    reference: string;
    type: string;
    amount: string;
    status: string;
    created_at: string;
}

const Transactions = () => {
    const { token } = usePlayerAuth();
    const [trans, setTrans] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        // Mock data for now if API isn't populated, or fetch real data
        const fetchTransactions = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'https://api.pesamkononi.com'}/api/player/transactions`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setTrans(data.transactions);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchTransactions();
        else setLoading(false);
    }, [token]);

    return (
        <div className="min-h-screen bg-[#0f172a] text-white font-sans flex flex-col">
            <Header />

            <div className="max-w-6xl mx-auto w-full p-4 md:p-8 flex-1">
                <div className="flex items-center gap-2 mb-6">
                    <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={() => window.history.back()}>
                        <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <h1 className="text-xl font-bold">My Transactions</h1>
                </div>

                <div className="bg-[#1e293b] border border-[#334155] rounded-xl overflow-hidden shadow-2xl">
                    {/* Filters */}
                    <div className="p-4 border-b border-[#334155] flex flex-col md:flex-row gap-4 justify-between bg-[#1e293b]">
                        <div className="relative w-full md:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <Input
                                placeholder="Search transactions..."
                                className="pl-9 bg-[#0f172a] border-gray-700 text-gray-200 placeholder:text-gray-600 focus:border-blue-500 h-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-[140px] bg-[#0f172a] border-gray-700 text-gray-300 h-10">
                                    <SelectValue placeholder="Filter by Status" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1e293b] border-gray-700 text-gray-300">
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger className="w-[140px] bg-[#0f172a] border-gray-700 text-gray-300 h-10">
                                    <SelectValue placeholder="Filter by Type" />
                                </SelectTrigger>
                                <SelectContent className="bg-[#1e293b] border-gray-700 text-gray-300">
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="deposit">Deposit</SelectItem>
                                    <SelectItem value="withdrawal">Withdrawal</SelectItem>
                                    <SelectItem value="bet">Bet</SelectItem>
                                    <SelectItem value="win">Win</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-[#1e293b] border-b border-[#334155]">
                                <TableRow className="hover:bg-transparent border-none">
                                    <TableHead className="text-xs font-bold text-gray-400 uppercase tracking-wider py-4">REFERENCE</TableHead>
                                    <TableHead className="text-xs font-bold text-gray-400 uppercase tracking-wider py-4">TYPE</TableHead>
                                    <TableHead className="text-xs font-bold text-gray-400 uppercase tracking-wider py-4">AMOUNT</TableHead>
                                    <TableHead className="text-xs font-bold text-gray-400 uppercase tracking-wider py-4">STATUS</TableHead>
                                    <TableHead className="text-xs font-bold text-gray-400 uppercase tracking-wider py-4 text-right">DATE</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {trans.length === 0 ? (
                                    <TableRow className="hover:bg-transparent border-none">
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center text-gray-500 gap-2">
                                                <Inbox className="w-10 h-10 opacity-20" />
                                                <p className="text-sm">No transactions found</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    trans.map((t) => (
                                        <TableRow key={t.id} className="border-b border-[#334155] hover:bg-[#334155]/30">
                                            <TableCell className="font-bold text-xs text-blue-400">{t.reference || `#${t.id}`}</TableCell>
                                            <TableCell className="text-sm text-gray-300">
                                                {t.type === 'bet' ? 'Place Bet' :
                                                    t.type === 'win' ? 'Win Bet' :
                                                        t.type === 'refund' ? 'Bet Cancelled' :
                                                            t.type === 'deposit' ? 'Deposit' :
                                                                t.type === 'withdrawal' ? 'Withdrawal' : t.type}
                                            </TableCell>
                                            <TableCell className="text-sm font-bold text-white">
                                                {parseFloat(t.amount).toFixed(2)}
                                                <span className="ml-1 text-[10px] text-gray-500 font-normal">
                                                    ({t.type === 'bet' ? 'n/a' : 'wallet'})
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`text-[10px] lowercase font-bold px-2 py-0.5 rounded-full ${t.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                                                    t.status === 'failed' ? 'bg-red-500/10 text-red-500' :
                                                        'bg-yellow-500/10 text-yellow-500'
                                                    }`}>
                                                    {t.status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right text-[11px] text-gray-400">
                                                {new Date(t.created_at).toLocaleString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    hour12: true
                                                })}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination Placeholder */}
                    <div className="p-4 bg-[#1e293b] border-t border-[#334155] flex items-center justify-end gap-2">
                        <span className="text-xs text-gray-500 mr-2">1 - 0 of 0</span>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-[#334155] bg-[#0f172a] hover:bg-[#334155]" disabled>
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button variant="default" size="sm" className="h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700">1</Button>
                        <Button variant="outline" size="sm" className="h-8 w-8 p-0 border-[#334155] bg-[#0f172a] hover:bg-[#334155]" disabled>
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Transactions;
