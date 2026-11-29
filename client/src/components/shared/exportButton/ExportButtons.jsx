import { useState } from "react";
import AppIcon from "../AppIcon";
import {
  exportToCSV,
  exportToExcel,
  exportToPDF,
} from "./exportHelper";

const ExportButtons = ({
  data,
  state,
  product,
  fileName = "export-data",
  title = "Report",
  columns = null,
}) => {
  // Support data, state, or product prop
  const exportData = data || state || product || [];
  const [isExporting, setIsExporting] = useState(false);

  const handleCSV = () => {
    try {
      exportToCSV(exportData, fileName);
    } catch (err) {
      console.error("CSV export error:", err);
    }
  };

  const handleExcel = async () => {
    try {
      setIsExporting(true);
      await exportToExcel(exportData, fileName);
    } catch (err) {
      console.error("Excel export error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePDF = async () => {
    try {
      setIsExporting(true);
      await exportToPDF(exportData, fileName, title, columns);
    } catch (err) {
      console.error("PDF export error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const isDisabled = isExporting || !exportData || exportData.length === 0;

  return (
    <div className="inline-flex items-center gap-1.5 p-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors">
      {/* CSV Button */}
      <button
        type="button"
        onClick={handleCSV}
        disabled={isDisabled}
        title="CSV ফাইল ডাউনলোড করুন"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-slate-100 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded-md shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
      >
        <AppIcon className="file text-xs text-slate-500 dark:text-slate-400" />
        <span>CSV</span>
      </button>

      {/* Excel (XLS) Button */}
      <button
        type="button"
        onClick={handleExcel}
        disabled={isDisabled}
        title="Excel (.xlsx) ফাইল ডাউনলোড করুন"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-white dark:bg-gray-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 rounded-md shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
      >
        <AppIcon className="file-excel text-xs text-emerald-600 dark:text-emerald-400" />
        <span>XLS</span>
      </button>

      {/* PDF Button */}
      <button
        type="button"
        onClick={handlePDF}
        disabled={isDisabled}
        title="PDF ডকুমেন্ট ডাউনলোড করুন"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 bg-white dark:bg-gray-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-300 dark:border-rose-700 rounded-md shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
      >
        <AppIcon className="file-pdf text-xs text-rose-600 dark:text-rose-400" />
        <span>PDF</span>
      </button>
    </div>
  );
};

export default ExportButtons;
