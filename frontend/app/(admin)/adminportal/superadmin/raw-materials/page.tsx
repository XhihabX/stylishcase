"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useMaterials,
  useCreateMaterial,
  useUpdateMaterial,
  useDeleteMaterial,
  useMaterialCategories,
  useCreateCategory,
  useAdjustStock,
} from "@/lib/hooks/useMaterials";
import { useAuth } from "@/lib/hooks/useAuth";
import type { Material } from "@/lib/api/materials";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { adminClient } from "@/lib/api/adminClient";
import {
  Plus, Search, Package, AlertTriangle, Trash2, X, Loader2,
  Boxes, Tags, Truck, Edit2, Check, Receipt, DollarSign, Calendar,
  ArrowUpRight, FileText, Layers, Wallet, Users, Sparkles, Filter, CreditCard
} from "lucide-react";

const DEFAULT_LOCATION_ID = 1;

const UOM_OPTIONS = [
  { value: "m",     label: "Metre (m)" },
  { value: "yard",  label: "Yard" },
  { value: "kg",    label: "Kilogram (kg)" },
  { value: "g",     label: "Gram (g)" },
  { value: "pcs",   label: "Pieces (pcs)" },
  { value: "roll",  label: "Roll" },
  { value: "litre", label: "Litre" },
  { value: "pack",  label: "Pack" },
];

export default function UniversalExpensesPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"all" | "materials" | "operating" | "payroll">("all");
  const [search, setSearch] = useState("");
  const { hasPermission } = useAuth();
  
  // Material hooks
  const { data: categories, refetch: refetchCategories } = useMaterialCategories();
  const { data, isLoading, refetch } = useMaterials({ search: search || undefined });
  const createMaterial = useCreateMaterial();
  const updateMaterial = useUpdateMaterial();
  const deleteMaterial = useDeleteMaterial();
  const createCategory = useCreateCategory();
  const adjustStockMutation = useAdjustStock();

  // Operating Expenses state
  const [expenses, setExpenses] = useState<any[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<any[]>([]);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);

  // Master Universal Expense Modal State
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryName, setCustomCategoryName] = useState("");
  
  const [expenseForm, setExpenseForm] = useState({
    title: "",
    expense_category_id: "",
    amount: "",
    date: new Date().toISOString().split("T")[0], // Default to Today
    payment_method: "cash",
    reference_no: "",
    notes: "",
  });

  // Material Inline Add & Edit State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newMat, setNewMat] = useState({
    sku: "",
    name: "",
    unit_of_measure: "m",
    category_id: "",
    quantity: "0",
    standard_cost: "0",
  });
  const [addErr, setAddErr] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    sku: "", name: "", unit_of_measure: "m", category_id: "", quantity: "0", standard_cost: "0",
  });

  const [adjustingId, setAdjustingId] = useState<number | null>(null);
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustReason, setAdjustReason] = useState("stocktaking");

  // Fetch operating expenses & categories
  const fetchExpensesAndCategories = async () => {
    setIsLoadingExpenses(true);
    try {
      const [expRes, catRes] = await Promise.all([
        adminClient.get("/finance/expenses"),
        adminClient.get("/finance/expense-categories"),
      ]);
      if (expRes.data?.data) setExpenses(expRes.data.data);
      if (catRes.data?.data) setExpenseCategories(catRes.data.data);
    } catch (e) {
      console.error("Failed to load expenses data:", e);
    } finally {
      setIsLoadingExpenses(false);
    }
  };

  useEffect(() => {
    fetchExpensesAndCategories();
  }, []);

  const handleCreateExpenseCategory = async (catName: string) => {
    try {
      const res = await adminClient.post("/finance/expense-categories", { name: catName });
      if (res.data?.data?.id) {
        setExpenseCategories(prev => [...prev, res.data.data]);
        return res.data.data.id;
      }
    } catch (e) {
      console.error("Failed to create expense category:", e);
    }
    return null;
  };

  const handleRecordUniversalExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) {
      alert("Please enter a valid expense amount.");
      return;
    }

    setIsSubmittingExpense(true);
    try {
      let categoryId = expenseForm.expense_category_id;

      if (isCustomCategory && customCategoryName.trim()) {
        const createdId = await handleCreateExpenseCategory(customCategoryName.trim());
        if (createdId) categoryId = String(createdId);
      }

      if (!categoryId && expenseCategories.length > 0) {
        categoryId = String(expenseCategories[0].id);
      }

      const payload = {
        expense_category_id: categoryId,
        amount: Number(expenseForm.amount),
        date: expenseForm.date,
        notes: [
          expenseForm.title ? `[${expenseForm.title}]` : "",
          expenseForm.reference_no ? `Ref: ${expenseForm.reference_no}` : "",
          expenseForm.notes,
          `Paid via ${expenseForm.payment_method.toUpperCase()}`
        ].filter(Boolean).join(" - "),
      };

      await adminClient.post("/finance/expenses", payload);
      alert("Expense recorded successfully!");
      setIsExpenseModalOpen(false);
      setExpenseForm({
        title: "",
        expense_category_id: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        payment_method: "cash",
        reference_no: "",
        notes: "",
      });
      setIsCustomCategory(false);
      setCustomCategoryName("");
      fetchExpensesAndCategories();
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      queryClient.invalidateQueries({ queryKey: ["finance_summary"] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["daily_ledger"] });
    } catch (err: any) {
      alert("Failed to record expense: " + (err.response?.data?.message || err.message));
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  const handleDeleteExpense = async (id: number) => {
    if (confirm("Are you sure you want to delete this expense record?")) {
      try {
        await adminClient.delete(`/finance/expenses/${id}`);
        fetchExpensesAndCategories();
        queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
        queryClient.invalidateQueries({ queryKey: ["finance_summary"] });
        queryClient.invalidateQueries({ queryKey: ["expenses"] });
        queryClient.invalidateQueries({ queryKey: ["daily_ledger"] });
      } catch (e: any) {
        alert("Failed to delete expense: " + (e?.response?.data?.message || e.message));
      }
    }
  };

  const handleCreateCategoryInline = async () => {
    if (!newCatName.trim()) return;
    setIsCreatingCategory(true);
    try {
      const created = await createCategory.mutateAsync({ name: newCatName.trim() });
      if (created?.id) {
        setNewMat(prev => ({ ...prev, category_id: String(created.id) }));
        setEditForm(prev => ({ ...prev, category_id: String(created.id) }));
      }
      setNewCatName("");
      setIsAddingCategory(false);
      refetchCategories();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to create category");
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const materials = data?.data || [];
  const lowStockCount = materials.filter(m => (m.total_stock || 0) < 10).length;
  const totalMaterialValuation = materials.reduce((acc, m) => acc + ((m.total_stock || 0) * (m.standard_cost || 0)), 0);
  const totalOperatingExpenses = expenses.reduce((acc, item) => acc + Number(item.amount || 0), 0);

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto pb-24">
      {/* ── Top Header Section ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 text-white p-6 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            <Receipt className="w-4 h-4" /> Universal Cost &amp; Expense Tracker
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
            Universal Expenses <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Live Ledger</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Manage operating bills, raw material purchases, worker wages, and custom business costs in one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={() => setIsExpenseModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-extrabold shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" /> ➕ Record New Expense
          </button>
          
          <Link
            href="/adminportal/superadmin/raw-materials/purchase-orders"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center gap-2 transition-all"
          >
            <Truck className="w-4 h-4" /> Material Purchase Orders
          </Link>
        </div>
      </div>

      {/* ── Metric Summary Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#152238] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Operating Expenses</span>
            <div className="text-2xl font-black font-mono text-rose-600 dark:text-rose-400 mt-1">{formatCurrency(totalOperatingExpenses)}</div>
            <p className="text-[11px] text-slate-500 mt-1">Recorded Bills &amp; Operating Costs</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#152238] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Material Stock Valuation</span>
            <div className="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1">{formatCurrency(totalMaterialValuation)}</div>
            <p className="text-[11px] text-slate-500 mt-1">{materials.length} Raw Materials in Inventory</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#152238] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Stock Alerts</span>
            <div className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400 mt-1">{lowStockCount} Items</div>
            <p className="text-[11px] text-slate-500 mt-1">Below Reorder Point (&lt; 10 Units)</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-[#152238] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Finance Ledger Sync</span>
            <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">100% Synced</div>
            <p className="text-[11px] text-slate-500 mt-1">Dashboard &amp; Finance Unified</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ── Master Sub-Navigation Tabs ── */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "all"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Layers className="w-4 h-4" /> All Costs (Master View)
          </button>
          
          <button
            onClick={() => setActiveTab("operating")}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "operating"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Receipt className="w-4 h-4" /> Operating Expenses
          </button>

          <button
            onClick={() => setActiveTab("materials")}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "materials"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Boxes className="w-4 h-4" /> Material Expenses &amp; Inventory
          </button>

          <button
            onClick={() => setActiveTab("payroll")}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === "payroll"
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            }`}
          >
            <Users className="w-4 h-4" /> Payroll Disbursements
          </button>
        </div>

        {/* Search input for active tab */}
        <div className="relative shrink-0 w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search expense, SKU, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>
      </div>

      {/* ── TAB 1 & TAB 3: Operating Expenses & Unified All Costs Table ── */}
      {(activeTab === "all" || activeTab === "operating") && (
        <div className="bg-white dark:bg-[#152238] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-500" />
              {activeTab === "all" ? "Master Business Expense Ledger" : "Recorded Operating Expenses"}
            </h3>
            <span className="text-xs font-medium text-slate-500">{expenses.length} Records</span>
          </div>

          {isLoadingExpenses ? (
            <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              <p className="text-xs font-medium">Loading Expenses Ledger...</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <Receipt className="w-10 h-10 mx-auto text-slate-500 opacity-40" />
              <p className="text-xs font-medium">No operating expenses recorded yet.</p>
              <button
                onClick={() => setIsExpenseModalOpen(true)}
                className="px-4 py-2 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-500 transition-all inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Record First Expense
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-extrabold text-[10px] bg-slate-50 dark:bg-slate-900/50">
                    <th className="p-3">Date</th>
                    <th className="p-3">Category / Title</th>
                    <th className="p-3">Notes &amp; Details</th>
                    <th className="p-3 text-right">Amount (BDT ৳)</th>
                    <th className="p-3 text-center">Recorded By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {expenses
                    .filter(item => {
                      if (!search) return true;
                      const q = search.toLowerCase();
                      return (
                        (item.category?.name || "").toLowerCase().includes(q) ||
                        (item.notes || "").toLowerCase().includes(q) ||
                        (item.date || "").includes(q)
                      );
                    })
                    .map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {item.date}
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {item.category?.name || "General Operating"}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 max-w-md truncate">
                          {item.notes || "No notes provided"}
                        </td>
                        <td className="p-3 text-right font-mono font-black text-rose-600 dark:text-rose-400 text-sm">
                          {formatCurrency(Number(item.amount))}
                        </td>
                        <td className="p-3 text-center text-slate-400 font-medium">
                          {item.user?.name || "System Staff"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: Material Expenses & Raw Materials Inventory ── */}
      {(activeTab === "all" || activeTab === "materials") && (
        <div className="bg-white dark:bg-[#152238] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Boxes className="w-4 h-4 text-indigo-500" />
              Raw Materials &amp; Fabrics Inventory Catalog
            </h3>
            <div className="flex items-center gap-2">
              <Link
                href="/adminportal/superadmin/raw-materials/categories"
                className="text-xs font-semibold text-slate-500 hover:text-white flex items-center gap-1"
              >
                <Tags className="w-3.5 h-3.5" /> Manage Categories
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase tracking-wider font-extrabold text-[10px] bg-slate-50 dark:bg-slate-900/50">
                  <th className="p-3">SKU</th>
                  <th className="p-3">Material Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-right">Unit Cost</th>
                  <th className="p-3 text-center">Stock Level</th>
                  <th className="p-3 text-right">Total Valuation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {materials.map((m: Material) => (
                  <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{m.sku}</td>
                    <td className="p-3 font-bold text-slate-800 dark:text-white">{m.name}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {m.category?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-bold">{formatCurrency(m.standard_cost)}</td>
                    <td className="p-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${
                        (m.total_stock || 0) < 10
                          ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                          : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                      }`}>
                        {m.total_stock || 0} {m.unit_of_measure}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono font-black text-slate-900 dark:text-white">
                      {formatCurrency((m.total_stock || 0) * (m.standard_cost || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 4: Payroll Disbursements View ── */}
      {(activeTab === "payroll") && (
        <div className="bg-white dark:bg-[#152238] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 text-center space-y-4">
          <Users className="w-12 h-12 mx-auto text-emerald-500 opacity-80" />
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Worker Payroll &amp; Wage Disbursements</h3>
            <p className="text-xs text-slate-500">
              Worker piece-rate salaries and attendance wages are generated via the dedicated Workers &amp; Payroll module.
            </p>
          </div>
          <Link
            href="/adminportal/superadmin/workers/salary"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 inline-flex items-center gap-2 transition-all"
          >
            Open Payroll &amp; Salary Module <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* ── TRULY UNIVERSAL LOG EXPENSE MODAL ── */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white dark:bg-[#152238] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Record New Expense</h3>
              </div>
              <button
                onClick={() => setIsExpenseModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleRecordUniversalExpense} className="p-6 space-y-4">
              {/* Expense Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Expense Title / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Shop Rent Oct 2026, Electricity Bill, Fabric Roll..."
                  value={expenseForm.title}
                  onChange={e => setExpenseForm({ ...expenseForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  required
                />
              </div>

              {/* Expense Category Select / Write-in */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Expense Category</label>
                  <button
                    type="button"
                    onClick={() => setIsCustomCategory(!isCustomCategory)}
                    className="text-[11px] font-bold text-emerald-500 hover:underline"
                  >
                    {isCustomCategory ? "Select Existing Category" : "＋ Type Custom Category"}
                  </button>
                </div>

                {isCustomCategory ? (
                  <input
                    type="text"
                    placeholder="Type custom category name (e.g. Marketing, Packaging)..."
                    value={customCategoryName}
                    onChange={e => setCustomCategoryName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    required
                  />
                ) : (
                  <select
                    value={expenseForm.expense_category_id}
                    onChange={e => setExpenseForm({ ...expenseForm, expense_category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  >
                    <option value="">Select Category...</option>
                    {expenseCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Grid: Amount & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Amount (BDT ৳)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={expenseForm.amount}
                    onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono font-bold text-rose-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Date (Default Today)</label>
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={e => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
                    required
                  />
                </div>
              </div>

              {/* Grid: Payment Method & Reference No */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Payment Method</label>
                  <select
                    value={expenseForm.payment_method}
                    onChange={e => setExpenseForm({ ...expenseForm, payment_method: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  >
                    <option value="cash">Cash on Hand</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="bkash">bKash Mobile Banking</option>
                    <option value="nagad">Nagad Mobile Banking</option>
                    <option value="rocket">Rocket</option>
                    <option value="card">Debit / Credit Card</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Reference / Invoice # (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. INV-9012"
                    value={expenseForm.reference_no}
                    onChange={e => setExpenseForm({ ...expenseForm, reference_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Additional Notes / Memo</label>
                <textarea
                  rows={2}
                  placeholder="Optional details, vendor name, bill receipt notes..."
                  value={expenseForm.notes}
                  onChange={e => setExpenseForm({ ...expenseForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingExpense}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all"
                >
                  {isSubmittingExpense ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Save Expense Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
