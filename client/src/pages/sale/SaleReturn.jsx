import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import moment from "moment";
import Toast from "../../components/shared/Toast";
import DatePick from "../../components/shared/DatePick";
import AppIcon from "../../components/shared/AppIcon";
import {
  useGetCustomerQuery,
  useGetSingleInstallmentQuery,
  useLazyGetSingleCustomerQuery,
  useSetReturnCustomerMutation,
} from "../../redux/feature/api/customerApi";

export default function SaleReturn() {
  const toast = useRef(null);
  const { showRoom, userType, name: staffName } = useSelector(
    (state) => state.userStore,
  );

  const [activeTab, setActiveTab] = useState("process");
  const [cardInput, setCardInput] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [returnDate, setReturnDate] = useState(new Date());
  const [refundAmount, setRefundAmount] = useState("");
  const [deductionAmount, setDeductionAmount] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [restockProduct, setRestockProduct] = useState(true);
  const [historySearch, setHistorySearch] = useState("");

  const { data: runningCustomers } = useGetCustomerQuery({
    path: "running",
    showRoom,
    userType,
  });
  const {
    data: returnedCustomers,
    isLoading: isHistoryLoading,
    refetch: refetchReturned,
  } = useGetCustomerQuery({
    path: "return",
    showRoom,
    userType,
  });

  const [fetchCustomer, { isFetching: isSearching }] =
    useLazyGetSingleCustomerQuery();
  const [setReturnCustomer, { isLoading: isSubmitting }] =
    useSetReturnCustomerMutation();

  const selectedCardNo = selectedCustomer?.cardno || "";
  const { data: installmentRes } = useGetSingleInstallmentQuery(
    selectedCardNo,
    { skip: !selectedCardNo },
  );

  const totalInstallmentPaid = useMemo(() => {
    const list = installmentRes?.data || [];
    return list.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }, [installmentRes]);

  const activeList = runningCustomers?.data || [];
  const returnedList = returnedCustomers?.data || [];

  const filteredReturned = useMemo(() => {
    const q = historySearch.toLowerCase().trim();
    if (!q) return returnedList;
    return returnedList.filter((item) => {
      const card = String(item.cardno || "").toLowerCase();
      const name = (item.customerInfo?.name || "").toLowerCase();
      const phone = String(item.customerInfo?.number || "").toLowerCase();
      const model = (item.productInfo?.models || "").toLowerCase();
      const sr = (
        item.showRoom?.bn_name ||
        item.showRoom ||
        ""
      ).toLowerCase();
      return (
        card.includes(q) ||
        name.includes(q) ||
        phone.includes(q) ||
        model.includes(q) ||
        sr.includes(q)
      );
    });
  }, [returnedList, historySearch]);

  const handleSearchCard = async (e) => {
    e?.preventDefault();
    const trimmed = cardInput.trim();
    if (!trimmed) return;

    try {
      const res = await fetchCustomer(trimmed).unwrap();
      if (!res?.data) {
        toast.current?.show({
          severity: "warn",
          summary: "পাওয়া যায়নি",
          detail: `কার্ড নং "${trimmed}" দিয়ে কোনো কাস্টমার পাওয়া যায়নি`,
          life: 3000,
        });
        setSelectedCustomer(null);
        return;
      }
      if (res.data.cardStatus?.type === "return") {
        toast.current?.show({
          severity: "info",
          summary: "ইতিমধ্যে ফেরত",
          detail: "এই বিক্রি ইতিমধ্যে ফেরত নেওয়া হয়েছে",
          life: 3000,
        });
      }
      setSelectedCustomer(res.data);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: err?.data?.message || "কাস্টমার খুঁজতে সমস্যা হয়েছে",
        life: 3000,
      });
    }
  };

  const handleSelectFromList = (cardNo) => {
    if (!cardNo) {
      setSelectedCustomer(null);
      setCardInput("");
      return;
    }
    const found = activeList.find((c) => String(c.cardno) === String(cardNo));
    if (found) {
      setCardInput(String(found.cardno));
      setSelectedCustomer(found);
    }
  };

  useEffect(() => {
    if (!selectedCustomer) {
      setRefundAmount("");
      setDeductionAmount("");
      setReturnReason("");
      setRestockProduct(true);
    }
  }, [selectedCustomer]);

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer?.cardno) return;

    if (selectedCustomer.cardStatus?.type === "return") {
      toast.current?.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "এই বিক্রি ইতিমধ্যে ফেরত নেওয়া হয়েছে",
        life: 3000,
      });
      return;
    }

    if (!returnReason.trim()) {
      toast.current?.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "অনুগ্রহ করে বিক্রয় ফেরতের কারণ উল্লেখ করুন",
        life: 3000,
      });
      return;
    }

    try {
      await setReturnCustomer({
        cardNo: selectedCustomer.cardno,
        data: {
          returnDate: returnDate || new Date(),
          returnReason: returnReason.trim(),
          refundAmount: Number(refundAmount) || 0,
          deductionAmount: Number(deductionAmount) || 0,
          restockProduct,
          staff: staffName || "Admin",
        },
      }).unwrap();

      toast.current?.show({
        severity: "success",
        summary: "সফল",
        detail: `কার্ড নং ${selectedCustomer.cardno} এর বিক্রয় ফেরত সম্পন্ন হয়েছে`,
        life: 3000,
      });

      setSelectedCustomer(null);
      setCardInput("");
      setReturnReason("");
      setRefundAmount("");
      setDeductionAmount("");
      refetchReturned();
      setActiveTab("history");
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: err?.data?.message || "বিক্রয় ফেরত সম্পন্ন করতে সমস্যা হয়েছে",
        life: 3500,
      });
    }
  };

  const salePrice = Number(selectedCustomer?.accountInfo?.saleprice) || 0;
  const dpAmount = Number(selectedCustomer?.accountInfo?.dpamount) || 0;
  const totalPaid = dpAmount + totalInstallmentPaid;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AppIcon className="refresh text-lg" />
            </span>
            বিক্রয় ফেরত (Sale Return)
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            বিক্রিত গাড়ি ফেরত গ্রহণ, বকেয়া সমন্বয়, স্টক পুনরুদ্ধার ও ফেরতের তালিকা
          </p>
        </div>

        {/* Tabs */}
        <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setActiveTab("process")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === "process"
                ? "bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
            }`}
          >
            নতুন বিক্রয় ফেরত
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "history"
                ? "bg-white dark:bg-gray-900 text-blue-600 dark:text-blue-400 shadow-xs"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900"
            }`}
          >
            ফেরত তালিকা
            <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-rose-100 dark:bg-rose-900/50 text-rose-700 dark:text-rose-300">
              {returnedList.length}
            </span>
          </button>
        </div>
      </div>

      {activeTab === "process" ? (
        <div className="space-y-6">
          {/* Card Search & Quick Select */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xs p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
              <form onSubmit={handleSearchCard} className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  কার্ড নং দিয়ে খুঁজুন
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cardInput}
                    onChange={(e) => setCardInput(e.target.value)}
                    placeholder="যেমন: 101"
                    className="flex-1 px-3.5 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                  />
                  <button
                    type="submit"
                    disabled={isSearching || !cardInput.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <AppIcon className="search text-xs" />
                    {isSearching ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
                  </button>
                </div>
              </form>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                  অথবা চলতি কাস্টমার থেকে নির্বাচন করুন
                </label>
                <select
                  value={selectedCustomer?.cardno || ""}
                  onChange={(e) => handleSelectFromList(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                >
                  <option value="">-- কাস্টমার নির্বাচন করুন --</option>
                  {activeList.map((c) => (
                    <option key={c._id} value={c.cardno}>
                      কার্ড #{c.cardno} — {c.customerInfo?.name} (
                      {c.productInfo?.models || "গাড়ি"})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Selected Customer Details + Return Form */}
          {selectedCustomer ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Customer & Product Summary */}
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xs p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
                  <div>
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      কার্ড নং: {selectedCustomer.cardno}
                    </span>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                      {selectedCustomer.customerInfo?.name || "—"}
                    </h2>
                    <p className="text-xs text-gray-500">
                      {selectedCustomer.customerInfo?.number || "—"}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      selectedCustomer.cardStatus?.type === "return"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {selectedCustomer.cardStatus?.type || "running"}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">শোরুম:</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {selectedCustomer.showRoom?.bn_name ||
                        selectedCustomer.showRoom ||
                        "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">বিক্রয়ের তারিখ:</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {selectedCustomer.saledate
                        ? moment(selectedCustomer.saledate).format("DD-MMM-YYYY")
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">গাড়ির মডেল:</span>
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {selectedCustomer.productInfo?.models || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">ইঞ্জিন / মোটর:</span>
                    <span className="font-mono text-gray-700 dark:text-gray-300">
                      {selectedCustomer.productInfo?.engine ||
                        selectedCustomer.productInfo?.motorNumber ||
                        "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">চেসিস নং:</span>
                    <span className="font-mono text-gray-700 dark:text-gray-300">
                      {selectedCustomer.productInfo?.chassis || "—"}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">বিক্রয় মূল্য:</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200">
                      ৳ {salePrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">জমা (ডাউন পেমেন্ট):</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      ৳ {dpAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">মোট কিস্তি জমা:</span>
                    <span className="font-semibold text-emerald-600">
                      ৳ {totalInstallmentPaid.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-dashed border-gray-200 dark:border-gray-700">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      সর্বমোট আদায়কৃত:
                    </span>
                    <span className="font-bold text-blue-600">
                      ৳ {totalPaid.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Return Form */}
              <form
                onSubmit={handleReturnSubmit}
                className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xs p-5 space-y-5"
              >
                <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 border-b border-gray-100 dark:border-gray-800 pb-3">
                  বিক্রয় ফেরত তথ্য (Return Details)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      ফেরতের তারিখ <span className="text-red-500">*</span>
                    </label>
                    <DatePick
                      dateValue={returnDate}
                      setDateValue={setReturnDate}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      গ্রাহককে ফেরতকৃত টাকা (Refund Amount)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      placeholder="0"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      কর্তন / ব্যবহার চার্জ (Deduction)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={deductionAmount}
                      onChange={(e) => setDeductionAmount(e.target.value)}
                      placeholder="0"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                    />
                  </div>

                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={restockProduct}
                        onChange={(e) => setRestockProduct(e.target.checked)}
                        className="w-4 h-4 accent-blue-600 rounded"
                      />
                      <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                        গাড়ি পুনরায় শোরুম স্টকে যুক্ত করুন
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    বিক্রয় ফেরতের কারণ <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    placeholder="গাড়ি ফেরতের বিস্তারিত কারণ লিখুন..."
                    required
                    className="w-full px-3.5 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(null);
                      setCardInput("");
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      selectedCustomer.cardStatus?.type === "return"
                    }
                    className="px-6 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 rounded-lg shadow-xs transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <AppIcon className="check text-xs" />
                    {isSubmitting
                      ? "সংরক্ষণ হচ্ছে..."
                      : "বিক্রয় ফেরত নিশ্চিত করুন"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-10 text-center text-gray-500 dark:text-gray-400">
              <AppIcon className="search text-3xl text-gray-300 mb-2 mx-auto" />
              <p className="text-sm font-medium">
                বিক্রয় ফেরত প্রক্রিয়া শুরু করতে উপরে কার্ড নং দিয়ে খুঁজুন অথবা তালিকা থেকে কাস্টমার নির্বাচন করুন।
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Returned Sales History Table */
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
              ফেরতকৃত বিক্রয়ের তালিকা ({filteredReturned.length})
            </h2>
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="কার্ড, নাম, ফোন বা মডেল খুঁজুন..."
              className="w-full sm:w-72 px-3.5 py-2 text-xs sm:text-sm bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg outline-none focus:border-blue-500 text-gray-800 dark:text-gray-200"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/70 text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-800">
                  <th className="py-3 px-4 font-semibold">কার্ড নং</th>
                  <th className="py-3 px-4 font-semibold">কাস্টমার</th>
                  <th className="py-3 px-4 font-semibold">শোরুম</th>
                  <th className="py-3 px-4 font-semibold">গাড়ির মডেল</th>
                  <th className="py-3 px-4 font-semibold">ফেরতের তারিখ</th>
                  <th className="py-3 px-4 font-semibold text-right">
                    ফেরতকৃত টাকা
                  </th>
                  <th className="py-3 px-4 font-semibold">কারণ</th>
                  <th className="py-3 px-4 font-semibold text-center">বিস্তারিত</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {isHistoryLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-400">
                      লোড হচ্ছে...
                    </td>
                  </tr>
                ) : filteredReturned.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-400">
                      কোনো বিক্রয় ফেরতের তথ্য পাওয়া যায়নি
                    </td>
                  </tr>
                ) : (
                  filteredReturned.map((row) => (
                    <tr
                      key={row._id}
                      className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-bold text-blue-600 whitespace-nowrap">
                        #{row.cardno}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-gray-800 dark:text-gray-200">
                          {row.customerInfo?.name || "—"}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {row.customerInfo?.number || "—"}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        {row.showRoom?.bn_name || row.showRoom || "—"}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-medium text-gray-800 dark:text-gray-200">
                          {row.productInfo?.models || "—"}
                        </div>
                        <div className="text-[11px] text-gray-500 font-mono">
                          {row.productInfo?.engine ||
                            row.productInfo?.chassis ||
                            ""}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        {row.cardStatus?.returnDate
                          ? moment(row.cardStatus.returnDate).format(
                              "DD-MMM-YYYY",
                            )
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-rose-600 whitespace-nowrap">
                        ৳{" "}
                        {(
                          Number(row.cardStatus?.refundAmount) || 0
                        ).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 max-w-xs truncate">
                        {row.cardStatus?.returnReason ||
                          row.cardStatus?.coments ||
                          "—"}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <Link
                          to={`/customer/view/${row.cardno}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100"
                        >
                          <AppIcon className="eye text-xs" />
                          দেখুন
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
