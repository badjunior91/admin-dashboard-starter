import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";

type ToastType = "success" | "error" | "info";
type Toast = { id: string; type: ToastType; message: string };
type ToastContextValue = {
  showToast: (type: ToastType, message: string) => void;
};

const TOAST_VISIBLE_MS = 2600;
const TOAST_EXIT_MS = 220;

const toastStyles: Record<
  ToastType,
  {
    icon: typeof CheckCircle2;
    iconClassName: string;
    accentClassName: string;
    label: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    iconClassName: "bg-mint/10 text-mint ring-mint/20",
    accentClassName: "bg-mint",
    label: "Επιτυχία"
  },
  error: {
    icon: XCircle,
    iconClassName: "bg-coral/10 text-coral ring-coral/20",
    accentClassName: "bg-coral",
    label: "Σφάλμα"
  },
  info: {
    icon: Info,
    iconClassName: "bg-graphite/10 text-graphite ring-graphite/20",
    accentClassName: "bg-graphite",
    label: "Ενημέρωση"
  }
};

function ToastItem({
  toast,
  exiting,
  onClose
}: {
  toast: Toast;
  exiting: boolean;
  onClose: () => void;
}) {
  const styles = toastStyles[toast.type];
  const Icon = styles.icon;

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
      className={`relative isolate overflow-hidden rounded-lg border border-white/70 bg-white/95 px-4 py-3 shadow-[0_18px_55px_rgba(21,32,43,0.16)] ring-1 ring-black/5 backdrop-blur ${
        exiting ? "animate-toast-out" : "animate-toast-in"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_0%,rgba(255,255,255,0.95),transparent_34%)]" />
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md ring-1 ${styles.iconClassName}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-graphite/70">{styles.label}</p>
          <p className="mt-0.5 text-sm font-semibold leading-5 text-ink">{toast.message}</p>
        </div>
        <button
          type="button"
          aria-label="Κλείσιμο ειδοποίησης"
          onClick={onClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-graphite/70 transition hover:bg-graphite/10 hover:text-ink focus:outline-none focus:ring-2 focus:ring-graphite/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-0 h-1 animate-toast-progress ${styles.accentClassName}`}
      />
    </div>
  );
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [exitingToastId, setExitingToastId] = useState<string | null>(null);
  const toastRef = useRef<Toast | null>(null);
  const pendingToastRef = useRef<Toast | null>(null);
  const autoDismissRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const clearAutoDismiss = useCallback(() => {
    if (autoDismissRef.current !== null) {
      window.clearTimeout(autoDismissRef.current);
      autoDismissRef.current = null;
    }
  }, []);

  const clearExit = useCallback(() => {
    if (exitRef.current !== null) {
      window.clearTimeout(exitRef.current);
      exitRef.current = null;
    }
  }, []);

  const closeActiveToast = useCallback(
    (replacement: Toast | null = null) => {
      const current = toastRef.current;
      if (!current) {
        if (replacement) {
          setToast(replacement);
        }
        return;
      }

      pendingToastRef.current = replacement;
      clearAutoDismiss();
      clearExit();
      setExitingToastId(current.id);

      exitRef.current = window.setTimeout(() => {
        const nextToast = pendingToastRef.current;
        pendingToastRef.current = null;
        setExitingToastId(null);
        setToast(nextToast);
      }, TOAST_EXIT_MS);
    },
    [clearAutoDismiss, clearExit]
  );

  useEffect(() => {
    clearAutoDismiss();

    if (!toast || exitingToastId === toast.id) {
      return undefined;
    }

    autoDismissRef.current = window.setTimeout(() => closeActiveToast(), TOAST_VISIBLE_MS);
    return clearAutoDismiss;
  }, [clearAutoDismiss, closeActiveToast, exitingToastId, toast]);

  useEffect(() => {
    return () => {
      clearAutoDismiss();
      clearExit();
    };
  }, [clearAutoDismiss, clearExit]);

  const showToast = useCallback(
    (type: ToastType, message: string) => {
      const nextToast = { id: crypto.randomUUID(), type, message };
      if (!toastRef.current) {
        pendingToastRef.current = null;
        setExitingToastId(null);
        setToast(nextToast);
        return;
      }

      closeActiveToast(nextToast);
    },
    [closeActiveToast]
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed left-1/2 top-4 z-50 flex w-[min(420px,calc(100vw-1.5rem))] -translate-x-1/2 flex-col gap-3 sm:left-auto sm:right-4 sm:translate-x-0">
        {toast ? (
          <ToastItem
            key={toast.id}
            toast={toast}
            exiting={exitingToastId === toast.id}
            onClose={() => closeActiveToast()}
          />
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
