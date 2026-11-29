import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import AppIcon from "./AppIcon";

const SEVERITY_STYLES = {
  success: {
    container:
      "bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100",
    iconWrap: "bg-emerald-100 dark:bg-emerald-900/80 text-emerald-600 dark:text-emerald-300",
    icon: "pi-check-circle",
  },
  error: {
    container:
      "bg-red-50 dark:bg-red-950/90 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100",
    iconWrap: "bg-red-100 dark:bg-red-900/80 text-red-600 dark:text-red-300",
    icon: "pi-times-circle",
  },
  warn: {
    container:
      "bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100",
    iconWrap: "bg-amber-100 dark:bg-amber-900/80 text-amber-600 dark:text-amber-300",
    icon: "pi-exclamation-triangle",
  },
  info: {
    container:
      "bg-blue-50 dark:bg-blue-950/90 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100",
    iconWrap: "bg-blue-100 dark:bg-blue-900/80 text-blue-600 dark:text-blue-300",
    icon: "pi-info-circle",
  },
};

/**
 * Custom lightweight Toast notification component with PrimeReact-compatible `.show()` API.
 */
const Toast = forwardRef((_, ref) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      show: (payload) => {
        const items = Array.isArray(payload) ? payload : [payload];
        items.forEach((opt) => {
          if (!opt) return;
          const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          const life = typeof opt.life === "number" ? opt.life : 3000;
          const nextToast = {
            id,
            severity: opt.severity || "info",
            summary: opt.summary || "",
            detail: opt.detail || "",
          };

          setToasts((prev) => [...prev, nextToast]);

          if (life > 0) {
            const timer = setTimeout(() => {
              removeToast(id);
            }, life);
            timersRef.current.set(id, timer);
          }
        });
      },
      clear: () => {
        timersRef.current.forEach((timer) => clearTimeout(timer));
        timersRef.current.clear();
        setToasts([]);
      },
    }),
    [removeToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return createPortal(
    <div
      className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((item) => {
        const style = SEVERITY_STYLES[item.severity] || SEVERITY_STYLES.info;
        return (
          <div
            key={item.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg backdrop-blur-sm transition-all ${style.container}`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.iconWrap}`}
            >
              <AppIcon className={`${style.icon} text-sm`} />
            </div>
            <div className="flex-1 min-w-0">
              {item.summary && (
                <div className="text-sm font-bold leading-snug">
                  {item.summary}
                </div>
              )}
              {item.detail && (
                <div className="text-xs opacity-90 mt-0.5 break-words leading-relaxed">
                  {item.detail}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              className="text-current opacity-60 hover:opacity-100 p-0.5 cursor-pointer leading-none"
              aria-label="Close"
            >
              <AppIcon className="times text-xs" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
});

Toast.displayName = "Toast";

export default Toast;
export { Toast };
