"use client";

import { useState, useRef, Fragment } from "react";
import {
  useExpenseCategories,
  useCreateExpenseCategory,
  useDeleteExpenseCategory,
  useMonthlyExpenseLedger,
  useExpenses,
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
} from "@/lib/hooks/useFinance";
import type { Expense, DailyExpenseRow } from "@/lib/api/finance";
import { formatCurrency } from "@/lib/utils";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import {
  Plus,
  Search,
  Trash2,
  X,
  Loader2,
  Edit2,
  Check,
  Receipt,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Save,
  Download,
  Tags,
  Wallet,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Layers,
  ListFilter,
} from "lucide-react";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "card", label: "Card" },
];

export default function UniversalExpensesPage() {
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  // Month & Year state for Day 1–31 Spreadsheet Ledger
  const [year, setYear] = useState<number>(now.getFullYear());
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [activeTab, setActiveTab] = useState<"daily_ledger" | "all_entries">("daily_ledger");

  // Filter state
  const [search, setSearch] = useState("");
  const [filterCategoryId, setFilterCategoryId] = useState<string>("");
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [expandedDates, setExpandedDates] = useState<Record<string, boolean>>({});
  const [showExtraFields, setShowExtraFields] = useState(false);

  // Category Manager Modal state
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatInput, setNewCatInput] = useState("");

  // Quick Daily Entry Form State (Top of Page — modeled after Workers Daily Entry)
  const formRef = useRef<HTMLFormElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [entryDate, setEntryDate] = useState<string>(todayStr);
  const [categoryId, setCategoryId] = useState<string>("");
  const [isCustomCategory, setIsCustomCategory] = useState<boolean>(false);
  const [customCategoryName, setCustomCategoryName] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [unitRate, setUnitRate] = useState<string>("");
  const [totalAmount, setTotalAmount] = useState<string>("");
  const [paidAmount, setPaidAmount] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");
  const [vendorName, setVendorName] = useState<string>("");
  const [referenceNo, setReferenceNo] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [formFeedback, setFormFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Queries & Mutations
  const { data: categories = [] } = useExpenseCategories();
  const createCategoryMutation = useCreateExpenseCategory();
  const deleteCategoryMutation = useDeleteExpenseCategory();

  const { data: ledgerData, isLoading: ledgerLoading } = useMonthlyExpenseLedger({
    year,
    month,
    category_id: filterCategoryId ? Number(filterCategoryId) : undefined,
    payment_method: filterPaymentMethod || undefined,
    search: search.trim() || undefined,
  });

  const { data: flatExpensesData, isLoading: flatLoading } = useExpenses({
    category_id: filterCategoryId ? Number(filterCategoryId) : undefined,
    payment_method: filterPaymentMethod || undefined,
    status: filterStatus || undefined,
    search: search.trim() || undefined,
    per_page: 100,
  });

  const createExpenseMutation = useCreateExpense();
  const updateExpenseMutation = useUpdateExpense();
  const deleteExpenseMutation = useDeleteExpense();

  const summary = ledgerData?.summary;
  const dailyRows: DailyExpenseRow[] = ledgerData?.daily_breakdown || [];
  const flatExpenses: Expense[] = flatExpensesData?.data || [];

  // Live calculation for Daily Entry preview strip
  const parsedQty = Math.max(0, parseFloat(quantity) || 0);
  const parsedRate = parseFloat(unitRate);
  const effectiveTotal =
    totalAmount !== ""
      ? Math.max(0, parseFloat(totalAmount) || 0)
      : !isNaN(parsedRate) && parsedRate >= 0
      ? Math.round(parsedQty * parsedRate * 100) / 100
      : 0;
  const effectivePaid =
    paidAmount !== ""
      ? Math.min(effectiveTotal, Math.max(0, parseFloat(paidAmount) || 0))
      : effectiveTotal;
  const effectiveDue = Math.max(0, Math.round((effectiveTotal - effectivePaid) * 100) / 100);

  const handleQtyChange = (val: string) => {
    setQuantity(val);
    const q = parseFloat(val);
    const r = parseFloat(unitRate);
    if (!isNaN(q) && !isNaN(r) && q >= 0 && r >= 0) {
      setTotalAmount(String(Math.round(q * r * 100) / 100));
    }
  };

  const handleRateChange = (val: string) => {
    setUnitRate(val);
    const q = parseFloat(quantity) || 1;
    const r = parseFloat(val);
    if (!isNaN(r) && r >= 0) {
      setTotalAmount(String(Math.round(q * r * 100) / 100));
    } else if (val === "") {
      setTotalAmount("");
    }
  };

  const resetForm = (preserveDate = true) => {
    setEditingId(null);
    if (!preserveDate) setEntryDate(todayStr);
    setTitle("");
    setQuantity("1");
    setUnitRate("");
    setTotalAmount("");
    setPaidAmount("");
    setVendorName("");
    setReferenceNo("");
    setNotes("");
    setIsCustomCategory(false);
    setCustomCategoryName("");
  };

  const handleQuickLogForDate = (dateStr: string) => {
    resetForm(true);
    setEntryDate(dateStr);
    setFormFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => titleInputRef.current?.focus(), 200);
  };

  const handleStartEdit = (exp: Expense) => {
    setEditingId(exp.id);
    setEntryDate(exp.date ? exp.date.split("T")[0] : todayStr);
    setCategoryId(exp.expense_category_id ? String(exp.expense_category_id) : "");
    setIsCustomCategory(false);
    setCustomCategoryName("");
    setTitle(exp.title || "");
    setQuantity(String(exp.quantity ?? 1));
    setUnitRate(exp.unit_rate !== null && exp.unit_rate !== undefined ? String(exp.unit_rate) : "");
    setTotalAmount(String(exp.amount ?? 0));
    setPaidAmount(
      exp.paid_amount !== null && exp.paid_amount !== undefined
        ? String(exp.paid_amount)
        : String(exp.amount ?? 0)
    );
    setPaymentMethod(exp.payment_method || "cash");
    setVendorName(exp.vendor_name || "");
    setReferenceNo(exp.reference_no || "");
    setNotes(exp.notes || "");
    if (exp.vendor_name || exp.reference_no || exp.notes) {
      setShowExtraFields(true);
    }
    setFormFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => titleInputRef.current?.focus(), 200);
  };

  const handleSubmitDailyEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    if (effectiveTotal <= 0) {
      setFormFeedback({ type: "error", text: "Please enter a valid expense amount (or Qty × Rate)." });
      return;
    }

    if (isCustomCategory && !customCategoryName.trim()) {
      setFormFeedback({ type: "error", text: "Please type a custom category name or choose an existing one." });
      return;
    }

    const payload = {
      date: entryDate,
      expense_category_id: !isCustomCategory && categoryId ? Number(categoryId) : null,
      category_name: isCustomCategory ? customCategoryName.trim() : null,
      title: title.trim() || null,
      quantity: parsedQty > 0 ? parsedQty : 1,
      unit_rate: !isNaN(parsedRate) && parsedRate >= 0 ? parsedRate : null,
      amount: effectiveTotal,
      paid_amount: effectivePaid,
      payment_method: paymentMethod,
      vendor_name: vendorName.trim() || null,
      reference_no: referenceNo.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (editingId) {
        await updateExpenseMutation.mutateAsync({ id: editingId, payload });
        setFormFeedback({ type: "success", text: `Updated expense entry for ${entryDate}.` });
      } else {
        await createExpenseMutation.mutateAsync(payload);
        setFormFeedback({ type: "success", text: `Logged ${formatCurrency(effectiveTotal)} for ${entryDate}.` });
        // Auto-expand the logged date in the monthly spreadsheet
        setExpandedDates((prev) => ({ ...prev, [entryDate]: true }));
        // If user logged an entry for another month, switch view to that month
        const [yStr, mStr] = entryDate.split("-");
        if (Number(yStr) !== year || Number(mStr) !== month) {
          setYear(Number(yStr));
          setMonth(Number(mStr));
        }
      }
      resetForm(true);
    } catch (err: any) {
      setFormFeedback({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Failed to save daily expense.",
      });
    }
  };

  const handleMarkFullyPaid = async (exp: Expense) => {
    try {
      await updateExpenseMutation.mutateAsync({
        id: exp.id,
        payload: {
          date: exp.date ? exp.date.split("T")[0] : todayStr,
          expense_category_id: exp.expense_category_id,
          title: exp.title || null,
          quantity: exp.quantity ?? 1,
          unit_rate: exp.unit_rate ?? null,
          amount: exp.amount,
          paid_amount: exp.amount,
          payment_method: exp.payment_method || "cash",
          vendor_name: exp.vendor_name || null,
          reference_no: exp.reference_no || null,
          notes: exp.notes || null,
        },
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update payment status.");
    }
  };

  const handleDelete = async (exp: Expense) => {
    const label = exp.title || exp.category?.name || `#${exp.id}`;
    const ok = await confirmAction({
      title: "Delete Expense",
      message: `Delete expense "${label}" (${formatCurrency(exp.amount)})?`,
      confirmText: "Delete",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteExpenseMutation.mutateAsync(exp.id);
      if (editingId === exp.id) resetForm(true);
      toast.success("Expense deleted.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete expense.");
    }
  };

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth() + 1);
    setEntryDate(todayStr);
  };

  const handleExportCsv = () => {
    const rowsToExport: Expense[] =
      activeTab === "daily_ledger"
        ? dailyRows.flatMap((r) => r.entries)
        : flatExpenses;

    if (rowsToExport.length === 0) {
      toast.info("No expenses to export for the current view.");
      return;
    }

    const headers = ["Date", "Category", "Title", "Qty", "Unit Rate", "Total Amount", "Paid Amount", "Due Amount", "Payment Method", "Vendor", "Reference", "Notes"];
    const escapeCsv = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;

    const csvLines = [
      headers.join(","),
      ...rowsToExport.map((e) =>
        [
          e.date,
          e.category?.name || "",
          e.title || "",
          e.quantity ?? 1,
          e.unit_rate ?? "",
          e.amount,
          e.paid_amount ?? e.amount,
          e.due_amount ?? 0,
          e.payment_method || "cash",
          e.vendor_name || "",
          e.reference_no || "",
          e.notes || "",
        ]
          .map(escapeCsv)
          .join(",")
      ),
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stylishcase-expenses-${year}-${String(month).padStart(2, "0")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateCategoryModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatInput.trim()) return;
    try {
      await createCategoryMutation.mutateAsync({ name: newCatInput.trim() });
      setNewCatInput("");
      toast.success("Category added.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add category.");
    }
  };

  const isSaving = createExpenseMutation.isPending || updateExpenseMutation.isPending;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-20">
      {/* ── 1. Glass Header Bar with Month/Year Selector ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 border border-emerald-400/30 flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
            <Receipt className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2.5 flex-wrap">
              Universal Daily Expenses
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                P&amp;L Synced
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Fast daily expense entry &amp; Day 1–31 monthly spreadsheet ledger for all business costs
            </p>
          </div>
        </div>

        {/* Month Navigation + Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-card border border-border rounded-xl p-1 shadow-sm">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs sm:text-sm font-extrabold text-foreground min-w-[130px] text-center">
              {MONTH_NAMES[month - 1]} {year}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleJumpToday}
            className="admin-btn-secondary text-xs py-2 px-3"
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => setShowCatModal(true)}
            className="admin-btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
          >
            <Tags className="h-3.5 w-3.5 text-indigo-400" /> Categories
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="admin-btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5 text-emerald-500" /> Export CSV
          </button>
        </div>
      </div>

      {/* ── 2. Four Monthly & Today KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-glass-card p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Today&apos;s Expenses</p>
            <p className="text-xl sm:text-2xl font-black font-mono text-rose-500 mt-1">
              {formatCurrency(summary?.today_total ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {summary?.today_count ?? 0} entry(s) today
            </p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        <div className="admin-glass-card p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {MONTH_NAMES[month - 1]} Total
            </p>
            <p className="text-xl sm:text-2xl font-black font-mono text-foreground mt-1">
              {formatCurrency(summary?.month_total ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {summary?.entry_count ?? 0} total records
            </p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 flex items-center justify-center shrink-0">
            <Receipt className="h-5 w-5" />
          </div>
        </div>

        <div className="admin-glass-card p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total Paid Out</p>
            <p className="text-xl sm:text-2xl font-black font-mono text-emerald-500 mt-1">
              {formatCurrency(summary?.month_paid ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">Cash, bKash, Nagad &amp; Bank</p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>

        <div className="admin-glass-card p-4 sm:p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Due / Payable</p>
            <p
              className={`text-xl sm:text-2xl font-black font-mono mt-1 ${
                (summary?.month_due ?? 0) > 0 ? "text-amber-500" : "text-muted-foreground"
              }`}
            >
              {formatCurrency(summary?.month_due ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {(summary?.month_due ?? 0) > 0 ? "Pending balance to pay" : "All entries settled"}
            </p>
          </div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* ── 3. UNIVERSAL DAILY ENTRY FORM (Always Visible at Top — Like Workers Daily Entry!) ── */}
      <form
        ref={formRef}
        onSubmit={handleSubmitDailyEntry}
        className={`admin-glass-card p-5 sm:p-6 border-t-4 space-y-4 transition-all ${
          editingId ? "border-t-amber-500" : "border-t-emerald-500"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className={`h-5 w-5 ${editingId ? "text-amber-500" : "text-emerald-500"}`} />
            <h2 className="text-base sm:text-lg font-black text-foreground">
              {editingId ? `Edit Daily Expense #${editingId}` : "Universal Daily Expense Entry"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowExtraFields((v) => !v)}
              className="text-xs font-bold text-indigo-500 hover:underline cursor-pointer"
            >
              {showExtraFields ? "Hide Vendor / Ref / Notes" : "+ Vendor / Ref # / Notes"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(true)}
                className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </div>

        {/* Feedback Banner */}
        {formFeedback && (
          <div
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between ${
              formFeedback.type === "success"
                ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/25"
                : "bg-rose-500/10 text-rose-500 border border-rose-500/25"
            }`}
          >
            <span className="flex items-center gap-2">
              {formFeedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              {formFeedback.text}
            </span>
            <button type="button" onClick={() => setFormFeedback(null)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Row 1: Core Fast Entry Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          {/* Date */}
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Date *
            </label>
            <input
              type="date"
              required
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="admin-input w-full font-mono text-xs"
            />
          </div>

          {/* Category (Universal Select or Instant Custom Write-in) */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold text-muted-foreground uppercase">Category *</label>
              <button
                type="button"
                onClick={() => setIsCustomCategory((v) => !v)}
                className="text-[10px] font-bold text-emerald-500 hover:underline cursor-pointer"
              >
                {isCustomCategory ? "Pick Existing" : "+ Custom"}
              </button>
            </div>
            {isCustomCategory ? (
              <input
                type="text"
                required
                placeholder="Type any new category..."
                value={customCategoryName}
                onChange={(e) => setCustomCategoryName(e.target.value)}
                className="admin-input w-full text-xs"
              />
            ) : (
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="admin-input w-full text-xs"
              >
                <option value="">-- General / Auto --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Item / Title */}
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Description / Item *
            </label>
            <input
              ref={titleInputRef}
              type="text"
              required
              placeholder="e.g. Facebook Boost, Poly Bags, Shop Rent..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="admin-input w-full text-xs"
            />
          </div>

          {/* Qty */}
          <div className="lg:col-span-1">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Qty
            </label>
            <input
              type="number"
              min="0.01"
              step="any"
              value={quantity}
              onChange={(e) => handleQtyChange(e.target.value)}
              placeholder="1"
              className="admin-input w-full font-mono text-xs text-center"
            />
          </div>

          {/* Unit Rate */}
          <div className="lg:col-span-1">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Rate (৳)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={unitRate}
              onChange={(e) => handleRateChange(e.target.value)}
              placeholder="Opt."
              className="admin-input w-full font-mono text-xs"
            />
          </div>

          {/* Total Amount */}
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Total Amount (৳) *
            </label>
            <input
              type="number"
              min="0.01"
              step="any"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              className="admin-input w-full font-mono font-bold text-xs text-rose-500"
            />
          </div>
        </div>

        {/* Row 2: Paid Amount, Payment Method + Live Summary & Submit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Paid Now (৳) <span className="font-normal lowercase">(blank = full)</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder={effectiveTotal > 0 ? String(effectiveTotal) : "Full"}
              className="admin-input w-full font-mono font-bold text-xs text-emerald-500"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="admin-input w-full text-xs"
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm.value} value={pm.value}>
                  {pm.label}
                </option>
              ))}
            </select>
          </div>

          {showExtraFields && (
            <>
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
                  Vendor / Payee
                </label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="admin-input w-full text-xs"
                />
              </div>
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
                  Ref / TrxID
                </label>
                <input
                  type="text"
                  placeholder="e.g. INV-101"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  className="admin-input w-full text-xs"
                />
              </div>
              <div className="lg:col-span-4">
                <label className="block text-[11px] font-bold text-muted-foreground mb-1 uppercase">
                  Notes
                </label>
                <input
                  type="text"
                  placeholder="Optional memo..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="admin-input w-full text-xs"
                />
              </div>
            </>
          )}

          {/* Live Calculation Strip + Submit CTA */}
          <div className={`${showExtraFields ? "lg:col-span-12" : "lg:col-span-8"} flex flex-wrap items-center justify-end gap-3 pt-1`}>
            {effectiveTotal > 0 && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold font-mono flex items-center gap-3 flex-wrap">
                <span className="text-foreground">Total: {formatCurrency(effectiveTotal)}</span>
                <span className="text-emerald-500">Paid: {formatCurrency(effectivePaid)}</span>
                {effectiveDue > 0 ? (
                  <span className="text-amber-500 border-l border-border pl-3">
                    Due: {formatCurrency(effectiveDue)}
                  </span>
                ) : (
                  <span className="text-emerald-500 border-l border-border pl-3">Settled ✓</span>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className={`flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold text-white transition-all shadow-lg cursor-pointer disabled:opacity-60 ${
                editingId
                  ? "bg-amber-500 hover:bg-amber-600 shadow-amber-500/25"
                  : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25"
              }`}
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {editingId ? "Update Daily Expense" : "+ Log Daily Expense"}
            </button>
          </div>
        </div>
      </form>

      {/* ── 4. Monthly Category Breakdown Chips (Click to Filter) ── */}
      {summary?.category_breakdown && summary.category_breakdown.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground shrink-0 mr-1">
            {MONTH_NAMES[month - 1]} Breakdown:
          </span>
          {summary.category_breakdown.map((cb) => {
            const matchedCat = categories.find((c) => c.name === cb.name);
            const isActive = matchedCat && String(matchedCat.id) === filterCategoryId;
            return (
              <button
                key={cb.name}
                type="button"
                onClick={() => {
                  if (!matchedCat) return;
                  setFilterCategoryId(isActive ? "" : String(matchedCat.id));
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? "bg-emerald-600 text-white border-emerald-500"
                    : "bg-card text-foreground border-border hover:border-emerald-500/50"
                }`}
              >
                <span>{cb.name}</span>
                <span className={`font-mono font-bold ${isActive ? "text-white" : "text-rose-500"}`}>
                  {formatCurrency(cb.total)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── 5. View Mode Tabs + Universal Filter Toolbar ── */}
      <div className="admin-glass-card p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setActiveTab("daily_ledger")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "daily_ledger"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                : "bg-accent/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" /> Daily Ledger (1–{ledgerData?.days_in_month || 31})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("all_entries")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "all_entries"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                : "bg-accent/50 text-muted-foreground hover:text-foreground"
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> All Entries ({flatExpenses.length})
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] sm:w-56">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, vendor, notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input w-full pl-8 pr-3 py-1.5 text-xs"
            />
          </div>

          <select
            value={filterCategoryId}
            onChange={(e) => setFilterCategoryId(e.target.value)}
            className="admin-input py-1.5 text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filterPaymentMethod}
            onChange={(e) => setFilterPaymentMethod(e.target.value)}
            className="admin-input py-1.5 text-xs"
          >
            <option value="">All Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm.value} value={pm.value}>
                {pm.label}
              </option>
            ))}
          </select>

          {activeTab === "all_entries" && (
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="admin-input py-1.5 text-xs"
            >
              <option value="">All Status</option>
              <option value="paid">Fully Paid</option>
              <option value="due">Has Due</option>
            </select>
          )}

          {(search || filterCategoryId || filterPaymentMethod || filterStatus) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilterCategoryId("");
                setFilterPaymentMethod("");
                setFilterStatus("");
              }}
              className="text-xs font-bold text-rose-500 hover:underline px-2 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── 6A. TAB 1: DAY 1 TO DAY 31 MONTHLY DAILY SPREADSHEET LEDGER ── */}
      {activeTab === "daily_ledger" && (
        <div className="admin-glass-card overflow-hidden">
          <div className="p-4 border-b border-border/60 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-500" />
                {MONTH_NAMES[month - 1]} {year} — Day-by-Day Expense Ledger
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Click any active day to inspect, edit, settle dues, or delete individual entries — or click &ldquo;+ Log&rdquo; on any date.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-muted-foreground bg-accent/50 px-2.5 py-1 rounded-lg border border-border">
              {ledgerData?.days_in_month || 30} Days
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Expense Summary / Categories</th>
                  <th className="px-4 py-3 text-center">Entries</th>
                  <th className="px-4 py-3 text-right">Daily Total (৳)</th>
                  <th className="px-4 py-3 text-right">Paid (৳)</th>
                  <th className="px-4 py-3 text-right">Due (৳)</th>
                  <th className="px-4 py-3 text-right">Running Total (৳)</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {ledgerLoading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={9} className="px-4 py-3">
                        <div className="h-6 rounded bg-muted/40 animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : (
                  dailyRows.map((row) => {
                    const hasActivity = row.entry_count > 0;
                    const isExpanded = Boolean(expandedDates[row.date]);
                    return (
                      <Fragment key={row.date}>
                        <tr
                          onClick={() => {
                            if (hasActivity) {
                              setExpandedDates((prev) => ({ ...prev, [row.date]: !prev[row.date] }));
                            }
                          }}
                          className={`transition-colors ${
                            row.is_today
                              ? "bg-emerald-500/[0.08] border-l-2 border-l-emerald-500"
                              : hasActivity
                              ? "bg-indigo-500/[0.03] hover:bg-indigo-500/[0.08] cursor-pointer"
                              : "hover:bg-accent/20"
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono font-bold text-muted-foreground whitespace-nowrap">
                            Day {row.day_number}
                            {row.is_today && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9px] font-black uppercase">
                                Today
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-2.5 font-mono text-foreground whitespace-nowrap">
                            {row.date}{" "}
                            <span className="text-[10px] text-muted-foreground">({row.day_name})</span>
                          </td>

                          <td className="px-4 py-2.5">
                            {hasActivity ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {row.entries.slice(0, 3).map((e) => (
                                  <span
                                    key={e.id}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent border border-border text-[11px] font-medium text-foreground"
                                  >
                                    <span className="text-emerald-500 font-bold">{e.category?.name || "Expense"}</span>
                                    {e.title ? <span className="text-muted-foreground">· {e.title}</span> : null}
                                  </span>
                                ))}
                                {row.entries.length > 3 && (
                                  <span className="text-[10px] font-bold text-indigo-400">
                                    +{row.entries.length - 3} more
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground/50 italic text-[11px]">No expenses logged</span>
                            )}
                          </td>

                          <td className="px-4 py-2.5 text-center font-mono font-bold">
                            {hasActivity ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[11px]">
                                {row.entry_count}
                                {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/40">0</span>
                            )}
                          </td>

                          <td className="px-4 py-2.5 text-right font-mono font-bold text-rose-500">
                            {hasActivity ? formatCurrency(row.total_amount) : <span className="text-muted-foreground/40">৳0</span>}
                          </td>

                          <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-500">
                            {hasActivity ? formatCurrency(row.paid_amount) : <span className="text-muted-foreground/40">৳0</span>}
                          </td>

                          <td className="px-4 py-2.5 text-right font-mono font-bold">
                            {row.due_amount > 0 ? (
                              <span className="text-amber-500">{formatCurrency(row.due_amount)}</span>
                            ) : (
                              <span className="text-muted-foreground/40">৳0</span>
                            )}
                          </td>

                          <td className="px-4 py-2.5 text-right font-mono font-black text-foreground">
                            {formatCurrency(row.running_total)}
                          </td>

                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(ev) => {
                                ev.stopPropagation();
                                handleQuickLogForDate(row.date);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/25 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus className="h-3 w-3" /> Log
                            </button>
                          </td>
                        </tr>

                        {/* Expandable Individual Daily Entries */}
                        {hasActivity && isExpanded && (
                          <tr className="bg-accent/25">
                            <td colSpan={9} className="px-4 sm:px-8 py-3">
                              <div className="rounded-xl border border-border bg-card overflow-hidden">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-border/60 bg-accent/40 text-[10px] font-bold uppercase text-muted-foreground">
                                      <th className="px-3 py-2">Category</th>
                                      <th className="px-3 py-2">Title / Details</th>
                                      <th className="px-3 py-2 text-center">Qty × Rate</th>
                                      <th className="px-3 py-2 text-center">Method</th>
                                      <th className="px-3 py-2 text-right">Total</th>
                                      <th className="px-3 py-2 text-right">Paid</th>
                                      <th className="px-3 py-2 text-right">Due</th>
                                      <th className="px-3 py-2 text-right">Actions</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border/40">
                                    {row.entries.map((entry) => {
                                      const entryDue = entry.due_amount ?? Math.max(0, entry.amount - (entry.paid_amount ?? entry.amount));
                                      return (
                                        <tr key={entry.id} className="hover:bg-accent/20">
                                          <td className="px-3 py-2">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                              {entry.category?.name || "General"}
                                            </span>
                                          </td>
                                          <td className="px-3 py-2">
                                            <p className="font-bold text-foreground">{entry.title || "Daily Expense"}</p>
                                            {(entry.vendor_name || entry.reference_no || entry.notes) && (
                                              <p className="text-[11px] text-muted-foreground">
                                                {[
                                                  entry.vendor_name ? `Vendor: ${entry.vendor_name}` : "",
                                                  entry.reference_no ? `Ref: ${entry.reference_no}` : "",
                                                  entry.notes || "",
                                                ]
                                                  .filter(Boolean)
                                                  .join(" · ")}
                                              </p>
                                            )}
                                          </td>
                                          <td className="px-3 py-2 text-center font-mono text-muted-foreground">
                                            {entry.quantity ?? 1} × {formatCurrency(entry.unit_rate ?? entry.amount)}
                                          </td>
                                          <td className="px-3 py-2 text-center uppercase text-[10px] font-bold text-muted-foreground">
                                            {entry.payment_method || "cash"}
                                          </td>
                                          <td className="px-3 py-2 text-right font-mono font-bold text-rose-500">
                                            {formatCurrency(entry.amount)}
                                          </td>
                                          <td className="px-3 py-2 text-right font-mono font-bold text-emerald-500">
                                            {formatCurrency(entry.paid_amount ?? entry.amount)}
                                          </td>
                                          <td className="px-3 py-2 text-right font-mono font-bold">
                                            {entryDue > 0 ? (
                                              <span className="text-amber-500">{formatCurrency(entryDue)}</span>
                                            ) : (
                                              <span className="text-emerald-500 text-[10px]">Paid</span>
                                            )}
                                          </td>
                                          <td className="px-3 py-2 text-right whitespace-nowrap space-x-1.5">
                                            {entryDue > 0 && (
                                              <button
                                                type="button"
                                                onClick={() => handleMarkFullyPaid(entry)}
                                                className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                                title="Mark Fully Paid"
                                              >
                                                <Check className="h-3 w-3" /> Settle
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              onClick={() => handleStartEdit(entry)}
                                              className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <Edit2 className="h-3 w-3" /> Edit
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleDelete(entry)}
                                              className="p-1 rounded text-rose-500 hover:bg-rose-500/10 inline-flex items-center cursor-pointer"
                                              title="Delete entry"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── 6B. TAB 2: ALL ENTRIES FLAT SEARCHABLE TABLE ── */}
      {activeTab === "all_entries" && (
        <div className="admin-glass-card overflow-hidden">
          <div className="p-4 border-b border-border/60 flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <ListFilter className="h-4 w-4 text-emerald-500" /> All Recorded Expenses
            </h3>
            <span className="text-xs font-mono text-muted-foreground">{flatExpenses.length} Records</span>
          </div>

          {flatLoading ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
              <p className="text-xs">Loading expenses...</p>
            </div>
          ) : flatExpenses.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground space-y-2">
              <Receipt className="h-10 w-10 mx-auto opacity-40" />
              <p className="text-xs font-medium">No expense records match your current filters.</p>
            </div>
          ) : (
            <>
              {/* Mobile Expense Cards (< md) */}
              <div className="md:hidden divide-y divide-border/50">
                {flatExpenses.map((exp) => {
                  const due = exp.due_amount ?? Math.max(0, exp.amount - (exp.paid_amount ?? exp.amount));
                  return (
                    <div key={exp.id} className="p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="inline-block px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-[9.5px] font-bold">
                            {exp.category?.name || "General"}
                          </span>
                          <p className="font-bold text-[13px] text-foreground mt-0.5 truncate">
                            {exp.title || exp.vendor_name || "Expense Entry"}
                          </p>
                          <p className="text-[10.5px] text-muted-foreground font-mono">
                            {exp.date} · {(exp.payment_method || "cash").toUpperCase()}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono font-black text-[13px] text-rose-500">{formatCurrency(exp.amount)}</p>
                          {due > 0 ? (
                            <span className="text-[10px] font-bold text-amber-500">Due: {formatCurrency(due)}</span>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-500">Paid</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {due > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMarkFullyPaid(exp)}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-[11px] font-bold"
                          >
                            Settle Due
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(exp)}
                          className="flex-1 py-1.5 rounded-lg bg-amber-500/15 text-amber-500 border border-amber-500/25 text-[11px] font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(exp)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Description / Vendor</th>
                    <th className="px-4 py-3 text-center">Method</th>
                    <th className="px-4 py-3 text-right">Total (৳)</th>
                    <th className="px-4 py-3 text-right">Paid (৳)</th>
                    <th className="px-4 py-3 text-right">Due (৳)</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {flatExpenses.map((exp) => {
                    const due = exp.due_amount ?? Math.max(0, exp.amount - (exp.paid_amount ?? exp.amount));
                    return (
                      <tr key={exp.id} className="hover:bg-accent/20 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-foreground whitespace-nowrap">
                          {exp.date ? exp.date.split("T")[0] : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            {exp.category?.name || "General"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold text-foreground">{exp.title || exp.notes || "Expense"}</p>
                          {(exp.vendor_name || exp.reference_no || (exp.title && exp.notes)) && (
                            <p className="text-[11px] text-muted-foreground">
                              {[
                                exp.vendor_name ? `Vendor: ${exp.vendor_name}` : "",
                                exp.reference_no ? `Ref: ${exp.reference_no}` : "",
                                exp.title && exp.notes ? exp.notes : "",
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center uppercase text-[10px] font-bold text-muted-foreground">
                          {exp.payment_method || "cash"}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-rose-500">
                          {formatCurrency(exp.amount)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-emerald-500">
                          {formatCurrency(exp.paid_amount ?? exp.amount)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold">
                          {due > 0 ? (
                            <span className="text-amber-500">{formatCurrency(due)}</span>
                          ) : (
                            <span className="text-emerald-500 text-[10px]">Settled</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          {due > 0 && (
                            <button
                              type="button"
                              onClick={() => handleMarkFullyPaid(exp)}
                              className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="h-3 w-3" /> Settle
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleStartEdit(exp)}
                            className="px-2 py-1 rounded bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit2 className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(exp)}
                            className="p-1 rounded text-rose-500 hover:bg-rose-500/10 inline-flex items-center cursor-pointer"
                            title="Delete expense"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      )}

      {/* ── 7. Manage Expense Categories Modal ── */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                <Tags className="h-4 w-4 text-emerald-500" /> Manage Expense Categories
              </h3>
              <button
                type="button"
                onClick={() => setShowCatModal(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <form onSubmit={handleCreateCategoryModalSubmit} className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="New category name (e.g. Packaging, Ads)..."
                  value={newCatInput}
                  onChange={(e) => setNewCatInput(e.target.value)}
                  className="admin-input flex-1 text-xs"
                />
                <button
                  type="submit"
                  disabled={createCategoryMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  Add
                </button>
              </form>

              <div className="max-h-72 overflow-y-auto divide-y divide-border/50 border border-border rounded-xl">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-foreground">{cat.name}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await confirmAction({
                          title: "Delete Category",
                          message: `Delete category "${cat.name}"?`,
                          confirmText: "Delete",
                          destructive: true,
                        });
                        if (!ok) return;
                        try {
                          await deleteCategoryMutation.mutateAsync(cat.id);
                          toast.success(`Category "${cat.name}" deleted.`);
                        } catch (err: any) {
                          toast.error(err?.response?.data?.message || "Cannot delete category that is linked to existing expenses.");
                        }
                      }}
                      className="p-1 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title="Delete category"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
