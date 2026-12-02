import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../../components/shared/Toast";
import AppIcon from "../../components/shared/AppIcon";
import { useSetBulkSuppliersMutation } from "../../redux/feature/api/supplierApi";

const DEMO_CSV = `\uFEFFbssName,empName,mobile,email,address,prodType,openingBalance,bssLogoUrl
ABM Auto Ltd,Rahim Uddin,01711000001,abm@example.com,"Cumilla, Bangladesh",MC|EBK,50000,
Prime Motors,Karim Mia,01812000002,prime@example.com,"Dhaka, Bangladesh",EBB|ABT|LBT,0,`;

const parseCsvLine = (line) => {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
};

const parseCsvText = (text) => {
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? "";
    });
    return {
      bssName: row.bssName || row.companyName || row.name || "",
      empName: row.empName || row.representative || "",
      mobile: row.mobile || row.phone || "",
      email: row.email || "",
      address: row.address || "",
      prodType: row.prodType
        ? String(row.prodType)
            .split(/[|,]/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [],
      openingBalance: Number(row.openingBalance) || 0,
      bssLogoUrl: row.bssLogoUrl || "",
    };
  });
};

export default function BulkSupplierUpload() {
  const toast = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [setBulkSuppliers, { isLoading, isSuccess, isError, error }] =
    useSetBulkSuppliersMutation();

  const validRows = rows.filter(
    (r) => r.bssName.trim().length > 0 && r.prodType.length > 0,
  );

  const handleDownloadDemo = () => {
    const blob = new Blob([DEMO_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "supplier-demo.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.current?.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "অনুগ্রহ করে একটি সঠিক .csv ফাইল নির্বাচন করুন",
        life: 3000,
      });
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const parsed = parseCsvText(String(evt.target?.result || ""));
      setRows(parsed);
      if (parsed.length === 0) {
        toast.current?.show({
          severity: "warn",
          summary: "খালি ফাইল",
          detail: "CSV ফাইলে কোনো বৈধ সারি পাওয়া যায়নি",
          life: 3000,
        });
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const handleUpload = () => {
    if (validRows.length === 0) {
      toast.current?.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "আপলোড করার জন্য কমপক্ষে একটি বৈধ সরবরাহকারী প্রয়োজন",
        life: 3000,
      });
      return;
    }
    setBulkSuppliers({ suppliers: validRows });
  };

  const handleReset = () => {
    setFileName("");
    setRows([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    if (isSuccess) {
      toast.current?.show({
        severity: "success",
        summary: "সফল",
        detail: `${validRows.length} জন সরবরাহকারী সফলভাবে যোগ করা হয়েছে`,
        life: 2000,
      });
      setTimeout(() => {
        navigate("/contact/supplier/view");
      }, 1400);
    }
  }, [isSuccess, navigate, validRows.length]);

  useEffect(() => {
    if (isError) {
      toast.current?.show({
        severity: "error",
        summary: "ত্রুটি",
        detail:
          error?.data?.message || "বাল্ক সরবরাহকারী আপলোড করতে সমস্যা হয়েছে",
        life: 3000,
      });
    }
  }, [isError, error]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 md:p-8 space-y-6">
      <Toast ref={toast} />

      {/* Top Instructions & Demo Download */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-blue-900 dark:text-blue-200">
            CSV ফাইল দিয়ে একসাথে একাধিক সরবরাহকারী যোগ করুন
          </h2>
          <p className="text-xs text-blue-700 dark:text-blue-300">
            কলামসমূহ:{" "}
            <code className="font-mono bg-white/70 dark:bg-gray-800 px-1.5 py-0.5 rounded">
              bssName, empName, mobile, email, address, prodType, openingBalance
            </code>{" "}
            (একাধিক prodType হলে{" "}
            <code className="font-mono">MC|EBK</code> ব্যবহার করুন)
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadDemo}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-blue-700 bg-white hover:bg-blue-50 border border-blue-300 rounded-lg shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <AppIcon className="download text-xs" />
          নমুনা CSV ডাউনলোড
        </button>
      </div>

      {/* File Picker */}
      <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center space-y-3 bg-gray-50/50 dark:bg-gray-800/30">
        <AppIcon className="upload text-3xl text-blue-500 mx-auto" />
        <div>
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            {fileName ? `নির্বাচিত ফাইল: ${fileName}` : "CSV ফাইল নির্বাচন করুন"}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            শুধুমাত্র .csv ফাইল সাপোর্টেড
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition-colors">
            <AppIcon className="file text-xs" />
            ফাইল বাছাই করুন
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {rows.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
            >
              রিসেট
            </button>
          )}
        </div>
      </div>

      {/* Preview Table */}
      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
              প্রিভিউ ({validRows.length} টি বৈধ / {rows.length} টি মোট)
            </h3>
          </div>

          <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">কোম্পানি (bssName)</th>
                  <th className="py-2.5 px-3 font-semibold">প্রতিনিধি</th>
                  <th className="py-2.5 px-3 font-semibold">মোবাইল</th>
                  <th className="py-2.5 px-3 font-semibold">ইমেইল</th>
                  <th className="py-2.5 px-3 font-semibold">ঠিকানা</th>
                  <th className="py-2.5 px-3 font-semibold">পণ্য</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    জের (Opening)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {rows.map((r, idx) => {
                  const isMissingName = !r.bssName.trim();
                  const isMissingType = r.prodType.length === 0;
                  const isInvalid = isMissingName || isMissingType;
                  return (
                    <tr
                      key={idx}
                      className={
                        isInvalid ? "bg-rose-50/70 dark:bg-rose-950/20" : ""
                      }
                    >
                      <td className="py-2.5 px-3 text-gray-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-gray-800 dark:text-gray-200">
                        {r.bssName || (
                          <span className="text-rose-600 text-xs">
                            নাম নেই (বাদ যাবে)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-300">
                        {r.empName || "—"}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-gray-700 dark:text-gray-300">
                        {r.mobile || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-400">
                        {r.email || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-300">
                        {r.address || "—"}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 dark:text-gray-300">
                        {r.prodType.length > 0 ? (
                          r.prodType.join(", ")
                        ) : (
                          <span className="text-rose-600 text-xs font-semibold">
                            ব্যবসার ধরণ নেই (বাদ যাবে)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-gray-800 dark:text-gray-200">
                        ৳ {r.openingBalance.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isLoading || validRows.length === 0}
              onClick={handleUpload}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-sm cursor-pointer"
            >
              <AppIcon className="check text-xs" />
              {isLoading
                ? "আপলোড হচ্ছে..."
                : `${validRows.length} জন সরবরাহকারী যোগ করুন`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
