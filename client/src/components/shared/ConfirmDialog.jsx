import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import AppIcon from "./AppIcon";

const listeners = new Set();

/**
 * Imperative helper matching PrimeReact's `confirmDialog(options)` API.
 */
export const confirmDialog = (options) => {
  listeners.forEach((listener) => listener(options));
};

/**
 * Custom Tailwind ConfirmDialog component.
 */
export const ConfirmDialog = () => {
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    const handler = (options) => setDialog(options);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  if (!dialog) return null;

  const isDanger = String(dialog.acceptClassName || "").includes("danger");

  const handleAccept = () => {
    const fn = dialog.accept;
    setDialog(null);
    if (typeof fn === "function") fn();
  };

  const handleReject = () => {
    const fn = dialog.reject;
    setDialog(null);
    if (typeof fn === "function") fn();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">
            {dialog.header || "Confirm"}
          </h3>
          <button
            type="button"
            onClick={handleReject}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
            aria-label="Close"
          >
            <AppIcon className="times text-xs" />
          </button>
        </div>

        <div className="p-5 flex items-start gap-3">
          {dialog.icon && (
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                isDanger
                  ? "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400"
                  : "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
              }`}
            >
              <i className={`${dialog.icon} text-base`}></i>
            </div>
          )}
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed pt-1">
            {dialog.message || "Are you sure you want to proceed?"}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
          <button
            type="button"
            onClick={handleReject}
            className="px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
          >
            {dialog.rejectLabel || "No"}
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg shadow-sm cursor-pointer transition-colors ${
              isDanger
                ? "bg-red-600 hover:bg-red-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {dialog.acceptLabel || dialog.acceptButton || "Yes"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ConfirmDialog;
