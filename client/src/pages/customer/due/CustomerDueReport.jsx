import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import moment from "moment";
import { useLazySearchCustomerDueQuery } from "../../../redux/feature/api/customerApi";
import AppIcon from "../../../components/shared/AppIcon";

export default function CustomerDueReport() {
  const { cardno } = useParams();
  const initialQuery =
    cardno && cardno.toLowerCase() !== "cardno" ? cardno : "";

  const { showRoom, userType } = useSelector((state) => state.userStore);
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [hasSearched, setHasSearched] = useState(false);

  const [triggerSearch, { data: searchRes, isFetching, isError, error }] =
    useLazySearchCustomerDueQuery();

  const runSearch = async (searchText) => {
    const trimmed = (searchText || "").trim();
    if (!trimmed) return;
    setHasSearched(true);
    await triggerSearch({ q: trimmed, showRoom, userType });
  };

  useEffect(() => {
    if (initialQuery) {
      setQueryInput(initialQuery);
      runSearch(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(queryInput);
  };

  const handleReset = () => {
    setQueryInput("");
    setHasSearched(false);
  };

  const results = hasSearched ? searchRes?.data || [] : [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <AppIcon className="wallet text-lg" />
            </span>
            গ্রাহকের বকেয়া হিসাব (Customer Due Check)
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            কার্ড নং, মোবাইল নং, ইঞ্জিন নং অথবা চেসিস নং দিয়ে খুঁজুন
          </p>
        </div>

        {results.length > 0 && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            <AppIcon className="print text-xs" />
            প্রিন্ট
          </button>
        )}
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xs p-5 print:hidden"
      >
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
          কার্ড নং / মোবাইল নং / ইঞ্জিন নং / চেসিস নং
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <AppIcon className="search absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="যেমন: 101, 017..., Engine No, বা Chassis No"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 text-gray-800 dark:text-gray-100"
              required
            />
            {queryInput && (
              <button
                type="button"
                onClick={handleReset}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isFetching || !queryInput.trim()}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            <AppIcon className="search text-xs" />
            {isFetching ? "খোঁজা হচ্ছে..." : "হিসাব দেখুন"}
          </button>
        </div>
      </form>

      {/* States */}
      {!hasSearched ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
          <AppIcon className="search text-3xl text-gray-300 mb-2 mx-auto" />
          <p className="text-sm font-medium">
            বকেয়া হিসাব দেখতে উপরে কার্ড নং, মোবাইল, ইঞ্জিন অথবা চেসিস নং লিখে
            সার্চ করুন।
          </p>
        </div>
      ) : isFetching ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-10 text-center text-gray-500">
          তথ্য লোড হচ্ছে...
        </div>
      ) : isError ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 text-sm text-rose-700">
          {error?.data?.message || "তথ্য খুঁজতে সমস্যা হয়েছে"}
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-10 text-center text-gray-500">
          &ldquo;{queryInput}&rdquo; দিয়ে কোনো কাস্টমার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-6">
          {results.map((c) => {
            const purchaseAmount = Number(c.accountInfo?.saleprice) || 0;
            const hireAmount = Number(c.accountInfo?.hireprice) || 0;
            const totalAmount = purchaseAmount + hireAmount;
            const downPayment = Number(c.accountInfo?.dpamount) || 0;
            const installmentPaid =
              Number(c.accountInfo?.totalInstallmentAmount) || 0;
            const payeeAmount = downPayment + installmentPaid;
            const dueAmount = Math.max(
              0,
              purchaseAmount + hireAmount - downPayment - installmentPaid,
            );
            const showroomName = c.showRoom?.bn_name || c.showRoom || "—";

            return (
              <div
                key={c._id}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
              >
                {/* Card Header */}
                <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/30 border border-blue-400/40">
                        কার্ড নং: #{c.cardno}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/15 uppercase">
                        {c.cardStatus?.type || "running"}
                      </span>
                      <span className="text-xs text-blue-200">
                        শোরুম: {showroomName}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold mt-2">
                      {c.customerInfo?.name || "—"}
                    </h2>
                    <p className="text-xs text-slate-300 mt-0.5">
                      মোবাইল: {c.customerInfo?.number || "—"} • বিক্রয়ের তারিখ:{" "}
                      {c.saledate
                        ? moment(c.saledate).format("DD-MMM-YYYY")
                        : "—"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 print:hidden">
                    <Link
                      to={`/customer/payment/${c.cardno}`}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                    >
                      কিস্তি জমা নিন
                    </Link>
                    <Link
                      to={`/customer/view/${c.cardno}`}
                      className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 text-white transition-colors"
                    >
                      বিস্তারিত
                    </Link>
                  </div>
                </div>

                {/* Product & Calculation Grid */}
                <div className="p-5">
                  {/* Right: Due Calculation */}
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700 space-y-2.5 text-xs sm:text-sm">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700 pb-2">
                      বকেয়া হিসাব (Due Calculation)
                    </h3>

                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        বিক্রয় মূল্য (Purchase Amount):
                      </span>
                      <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
                        ৳ {purchaseAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        (+) হায়ার (Hire Amount):
                      </span>
                      <span className="font-mono font-semibold text-gray-800 dark:text-gray-200">
                        ৳ {hireAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between pt-1.5 border-t border-gray-200 dark:border-gray-700 font-semibold">
                      <span className="text-gray-800 dark:text-gray-200">
                        মোট চুক্তি মূল্য (Purchase + Hire):
                      </span>
                      <span className="font-mono text-blue-600 dark:text-blue-400">
                        ৳ {totalAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        (−) ডাউন পেমেন্ট (Downpayment):
                      </span>
                      <span className="font-mono font-medium text-gray-800 dark:text-gray-200">
                        ৳ {downPayment.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        (−) কিস্তি জমা ({c.paidInstallmentCount || 0} টি):
                      </span>
                      <span className="font-mono font-medium text-gray-800 dark:text-gray-200">
                        ৳ {installmentPaid.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between pt-2 border-t border-dashed border-gray-300 dark:border-gray-600">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        মোট আদায় (Payee Amount):
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ৳ {payeeAmount.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t-2 border-gray-300 dark:border-gray-600">
                      <span className="text-sm font-bold text-rose-700 dark:text-rose-400">
                        বর্তমান বকেয়া (Due Amount):
                      </span>
                      <span className="text-lg font-mono font-extrabold text-rose-600 dark:text-rose-400">
                        ৳ {dueAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
