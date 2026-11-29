import { useState, useMemo, useEffect, useRef } from "react";
import Toast from "../../components/shared/Toast";
import {
  useGetAccountQuery,
  useSetAccountMutation,
} from "../../redux/feature/api/accountApi";
import TableHeader from "../../components/shared/table/TableHeader";
import TablePagination from "../../components/shared/table/TablePagination";
import ExportButtons from "../../components/shared/exportButton/ExportButtons";
import { validateBdMobileOrToast } from "../../utils/validateBdMobile";
import AppIcon from "../../components/shared/AppIcon";

const MFS_PROVIDERS = [
  { name: "bKash", bn_name: "বিকাশ (bKash)" },
  { name: "Nagad", bn_name: "নগদ (Nagad)" },
  { name: "Rocket", bn_name: "রকেট (Rocket)" },
  { name: "Upay", bn_name: "উপায় (Upay)" },
];

const MFS_ACCOUNT_TYPES = [
  { value: "Personal", label: "পার্সোনাল (Personal)" },
  { value: "Merchant", label: "মার্চেন্ট (Merchant)" },
  { value: "Agent", label: "এজেন্ট (Agent)" },
];

const INITIAL_FORM = {
  accountType: "Bank",
  name: "",
  bankName: "",
  branchName: "",
  mfsProvider: "bKash",
  mfsType: "Merchant",
  acNumber: "",
  code: "",
  remainingBalance: "",
};

const AccountLists = () => {
  const toast = useRef(null);
  const { data: allAccounts, refetch, isLoading } = useGetAccountQuery();
  const [setAccount, { isLoading: isCreating }] = useSetAccountMutation();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [showAddModal, setShowAddModal] = useState(false);
  const [formState, setFormState] = useState(INITIAL_FORM);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const rawList = allAccounts || [];

  const filteredData = useMemo(() => {
    return rawList.filter((item) => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase().trim();
        const name = (item.name || "").toLowerCase();
        const code = (item.code || "").toLowerCase();
        const bank = (item.bankName || "").toLowerCase();
        const acNo = String(item.acNumber || "").toLowerCase();
        const type = (item.accountType || "").toLowerCase();
        const balance = String(item.remainingBalance || "");

        if (
          !name.includes(q) &&
          !code.includes(q) &&
          !bank.includes(q) &&
          !acNo.includes(q) &&
          !type.includes(q) &&
          !balance.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rawList, searchTerm]);

  const summaryTotals = useMemo(() => {
    const totalBalance = filteredData.reduce(
      (sum, item) => sum + (Number(item.remainingBalance) || 0),
      0,
    );
    return {
      count: filteredData.length,
      totalBalance,
    };
  }, [filteredData]);

  const hasActiveFilters = Boolean(searchTerm);

  const handleReset = () => {
    setSearchTerm("");
    setCurrentPage(1);
  };

  const totalItems = filteredData.length;
  const paginatedData = useMemo(() => {
    if (pageSize === "all") return filteredData;
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const handleOpenModal = () => {
    setFormState(INITIAL_FORM);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setFormState(INITIAL_FORM);
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    const isMfs = formState.accountType === "MFS";
    const acNumber = formState.acNumber.trim();

    if (
      isMfs &&
      !validateBdMobileOrToast(toast, acNumber, {
        label: "MFS মোবাইল নম্বর",
      })
    ) {
      return;
    }

    const payload = {
      accountType: formState.accountType,
      name: formState.name.trim(),
      bankName: isMfs ? formState.mfsProvider : formState.bankName.trim(),
      branchName: isMfs ? "" : formState.branchName.trim(),
      mfsType: isMfs ? formState.mfsType : "",
      acNumber,
      code: formState.code.trim(),
      remainingBalance: Number(formState.remainingBalance) || 0,
    };

    try {
      await setAccount(payload).unwrap();
      toast.current?.show({
        severity: "success",
        summary: "সফল",
        detail: "নতুন অ্যাকাউন্ট সফলভাবে যোগ করা হয়েছে",
        life: 2500,
      });
      handleCloseModal();
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "ত্রুটি",
        detail:
          err?.data?.message || err?.error || "অ্যাকাউন্ট যোগ করতে সমস্যা হয়েছে",
        life: 3000,
      });
    }
  };

  return (
    <div className="w-full mx-auto space-y-0">
      <Toast ref={toast} />

      {/* Header */}
      <TableHeader
        title="ব্যাংক ও আর্থিক অ্যাকাউন্ট তালিকা (Account List)"
        subtitle="শোরুমের ব্যাংক ও মোবাইল ব্যাংকিং (MFS) অ্যাকাউন্ট বিবরণী"
        searchTerm={searchTerm}
        setSearchTerm={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="অ্যাকাউন্ট নাম, ব্যাংক, নম্বর বা কোড দিয়ে খুঁজুন..."
        totalCount={rawList.length}
        filteredCount={filteredData.length}
        hasActiveFilters={hasActiveFilters}
        onReset={handleReset}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <AppIcon className="plus text-xs" />
              নতুন অ্যাকাউন্ট যোগ করুন
            </button>
            <ExportButtons
              data={filteredData}
              fileName="accounts-list"
              title="Accounts List"
            />
          </div>
        }
      />

      {/* Table Container */}
      <div className="bg-white border border-gray-200 border-t-0 rounded-b-xl shadow-sm overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="p-12 text-center">
            <AppIcon className="animate-spin spinner text-3xl text-blue-600 mb-3 block" />
            <p className="text-sm font-medium text-gray-500">
              অ্যাকাউন্টের তথ্য লোড হচ্ছে...
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs md:text-sm">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-800/80 border-b border-gray-200 text-gray-600 font-semibold uppercase text-xs tracking-wider">
                  <th className="py-3 px-3.5 text-center w-12">ক্রঃ</th>
                  <th className="py-3 px-3.5">ধরণ (Type)</th>
                  <th className="py-3 px-3.5">অ্যাকাউন্ট নাম (Account Name)</th>
                  <th className="py-3 px-3.5">ব্যাংক / MFS</th>
                  <th className="py-3 px-3.5">অ্যাকাউন্ট নম্বর</th>
                  <th className="py-3 px-3.5">কোড (Code)</th>
                  <th className="py-3 px-3.5 text-right">
                    বর্তমান ব্যালান্স (৳)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-400">
                      <AppIcon className="inbox text-3xl mb-2 block" />
                      কোনো অ্যাকাউন্টের তথ্য পাওয়া যায়নি
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row, index) => {
                    const absoluteIndex =
                      pageSize === "all"
                        ? index + 1
                        : (currentPage - 1) * pageSize + index + 1;
                    const accType = row.accountType || "Bank";
                    const isMfs = accType === "MFS";

                    return (
                      <tr
                        key={row._id || index}
                        className="hover:bg-blue-50/40 odd:bg-white even:bg-gray-50/30 transition-colors"
                      >
                        <td className="py-3 px-3.5 text-center text-gray-500 font-mono text-xs">
                          {absoluteIndex}
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                              isMfs
                                ? "bg-pink-50 text-pink-700 border-pink-200"
                                : "bg-indigo-50 text-indigo-700 border-indigo-200"
                            }`}
                          >
                            {isMfs ? "MFS" : accType}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 font-bold text-gray-900 whitespace-nowrap">
                          {row.name}
                        </td>
                        <td className="py-3 px-3.5 text-gray-700 whitespace-nowrap">
                          <div>{row.bankName || "—"}</div>
                          {(row.branchName || row.mfsType) && (
                            <div className="text-[11px] text-gray-500">
                              {row.branchName || row.mfsType}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-gray-700 whitespace-nowrap">
                          {row.acNumber || "—"}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-blue-700 whitespace-nowrap">
                          <span className="bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-xs">
                            {row.code}
                          </span>
                        </td>
                        <td className="py-3 px-3.5 text-right font-bold text-emerald-600 whitespace-nowrap">
                          ৳ {Number(row.remainingBalance || 0).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

              {/* Table Footer */}
              {filteredData.length > 0 && (
                <tfoot className="bg-gray-100/90 border-t-2 border-gray-300 font-bold text-gray-800 text-xs md:text-sm">
                  <tr>
                    <td className="py-3 px-3.5 text-center">
                      {summaryTotals.count}
                    </td>
                    <td
                      colSpan={5}
                      className="py-3 px-3.5 text-right font-semibold text-gray-600"
                    >
                      মোট তহবিল ব্যালান্স (Total Balance):
                    </td>
                    <td className="py-3 px-3.5 text-right text-emerald-600 font-extrabold whitespace-nowrap">
                      ৳ {summaryTotals.totalBalance.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        {/* Pagination */}
        <TablePagination
          totalItems={totalItems}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <AppIcon className="wallet text-blue-600" />
                নতুন অ্যাকাউন্ট যোগ করুন (Add Account)
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <AppIcon className="times" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="p-6 space-y-4">
              {/* Account Type Switcher */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  অ্যাকাউন্টের ধরণ <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({
                        ...prev,
                        accountType: "Bank",
                      }))
                    }
                    className={`py-2.5 px-3 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      formState.accountType === "Bank"
                        ? "bg-blue-50 border-blue-500 text-blue-700"
                        : "bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AppIcon className="building-columns" />
                    ব্যাংক অ্যাকাউন্ট (Bank)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({
                        ...prev,
                        accountType: "MFS",
                      }))
                    }
                    className={`py-2.5 px-3 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      formState.accountType === "MFS"
                        ? "bg-pink-50 border-pink-500 text-pink-700"
                        : "bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <AppIcon className="mobile" />
                    মোবাইল ব্যাংকিং (MFS)
                  </button>
                </div>
              </div>

              {formState.accountType === "Bank" ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      ব্যাংকের নাম (Bank Name){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.bankName}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          bankName: e.target.value,
                        }))
                      }
                      placeholder="যেমন: Islami Bank Bangladesh PLC"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        অ্যাকাউন্ট নাম (Account Name){" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formState.name}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="যেমন: Rubel Automobiles"
                        className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        শাখা (Branch Name)
                      </label>
                      <input
                        type="text"
                        value={formState.branchName}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            branchName: e.target.value,
                          }))
                        }
                        placeholder="যেমন: জামালপুর শাখা"
                        className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        MFS সার্ভিস <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formState.mfsProvider}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            mfsProvider: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                        required
                      >
                        {MFS_PROVIDERS.map((p) => (
                          <option key={p.name} value={p.name}>
                            {p.bn_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        MFS অ্যাকাউন্ট ধরণ
                      </label>
                      <select
                        value={formState.mfsType}
                        onChange={(e) =>
                          setFormState((prev) => ({
                            ...prev,
                            mfsType: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                      >
                        {MFS_ACCOUNT_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      অ্যাকাউন্ট নাম (Account Name){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="যেমন: রুবেল অটো বিকাশ মার্চেন্ট"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                      required
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    {formState.accountType === "MFS"
                      ? "MFS মোবাইল নম্বর"
                      : "অ্যাকাউন্ট নম্বর (Account Number)"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type={formState.accountType === "MFS" ? "tel" : "text"}
                    value={formState.acNumber}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        acNumber: e.target.value,
                      }))
                    }
                    placeholder={
                      formState.accountType === "MFS"
                        ? "017XXXXXXXX"
                        : "যেমন: 2050123456789"
                    }
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    প্রারম্ভিক ব্যালান্স (৳)
                  </label>
                  <input
                    type="number"
                    value={formState.remainingBalance}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        remainingBalance: e.target.value,
                      }))
                    }
                    placeholder="0"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  শর্ট কোড (ঐচ্ছিক - খালি রাখলে অটো তৈরি হবে)
                </label>
                <input
                  type="text"
                  value={formState.code}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      code: e.target.value,
                    }))
                  }
                  placeholder="যেমন: IBBL-01 বা BKASH-01"
                  className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isCreating ? (
                    <>
                      <AppIcon className="animate-spin spinner text-xs" />
                      সংরক্ষণ হচ্ছে...
                    </>
                  ) : (
                    <>
                      <AppIcon className="check text-xs" />
                      অ্যাকাউন্ট সংরক্ষণ করুন
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountLists;
