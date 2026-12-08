"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

interface AdminFeedbackContextValue {
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
  };
  confirm: (options: string | ConfirmOptions) => Promise<boolean>;
}

const AdminFeedbackContext = createContext<AdminFeedbackContextValue | null>(null);

export function AdminFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<(ConfirmOptions & { open: boolean }) | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);
  const idRef = useRef(1);

  const pushToast = useCallback((type: ToastType, message: string) => {
    const id = idRef.current++;
    setToasts((prev) => [...prev.slice(-4), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const confirm = useCallback((options: string | ConfirmOptions): Promise<boolean> => {
    const opts: ConfirmOptions = typeof options === "string" ? { message: options } : options;
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setConfirmState({ ...opts, open: true });
    });
  }, []);

  const resolveConfirm = (result: boolean) => {
    setConfirmState(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  const value: AdminFeedbackContextValue = {
    toast: {
      success: (m) => pushToast("success", m),
      error: (m) => pushToast("error", m),
      info: (m) => pushToast("info", m),
    },
    confirm,
  };

  return (
    <AdminFeedbackContext.Provider value={value}>
      {children}

      {/* Non-blocking Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl text-xs font-semibold animate-in slide-in-from-right duration-200 ${
              t.type === "success"
                ? "bg-card border-emerald-500/40 text-foreground"
                : t.type === "error"
                ? "bg-card border-rose-500/40 text-foreground"
                : "bg-card border-indigo-500/40 text-foreground"
            }`}
          >
            {t.type === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />}
            {t.type === "error" && <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />}
            {t.type === "info" && <Info className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />}
            <span className="flex-1 leading-relaxed break-words">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-muted-foreground hover:text-foreground p-0.5 cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Theme-Safe Confirm Modal */}
      {confirmState?.open && (
        <div
          className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 modal-backdrop no-print"
          onClick={() => resolveConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmState.destructive
                    ? "bg-rose-500/15 text-rose-500"
                    : "bg-indigo-500/15 text-indigo-500"
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h3 className="text-sm font-bold text-foreground">
                  {confirmState.title || "Confirm Action"}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {confirmState.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="px-4 py-2 rounded-xl border border-border bg-muted/50 hover:bg-accent text-xs font-semibold text-foreground cursor-pointer transition-colors"
              >
                {confirmState.cancelText || "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer transition-colors shadow-sm ${
                  confirmState.destructive
                    ? "bg-rose-600 hover:bg-rose-500"
                    : "bg-indigo-600 hover:bg-indigo-500"
                }`}
              >
                {confirmState.confirmText || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminFeedbackContext.Provider>
  );
}

export function useAdminFeedback(): AdminFeedbackContextValue {
  const ctx = useContext(AdminFeedbackContext);
  if (!ctx) {
    // Graceful fallback if rendered outside AdminFeedbackProvider
    return {
      toast: {
        success: (m) => console.info(m),
        error: (m) => console.error(m),
        info: (m) => console.info(m),
      },
      confirm: async (opts) => {
        const msg = typeof opts === "string" ? opts : opts.message;
        return typeof window !== "undefined" ? window.confirm(msg) : false;
      },
    };
  }
  return ctx;
}
