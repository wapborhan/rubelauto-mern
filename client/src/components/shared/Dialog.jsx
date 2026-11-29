import { createPortal } from "react-dom";
import AppIcon from "./AppIcon";

/**
 * Custom Tailwind modal Dialog component.
 */
export const Dialog = ({
  visible,
  onHide,
  header,
  children,
  className = "w-full max-w-md mx-4",
}) => {
  if (!visible) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onHide}
    >
      <div
        className={`bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex-1">{header}</div>
          <button
            type="button"
            onClick={onHide}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer p-1"
            aria-label="Close"
          >
            <AppIcon className="times text-xs" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

export default Dialog;
