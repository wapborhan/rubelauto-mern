import Toast from "../../components/shared/Toast";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSetSupplierMutation } from "../../redux/feature/api/supplierApi";
import useProdType from "../../hooks/data/useProdType";
import ProdTypeMultiSelect from "./ProdTypeMultiSelect";
import { validateBdMobileOrToast } from "../../utils/validateBdMobile";
import AddressPicker from "../../components/shared/AddressPicker";
import AppIcon from "../../components/shared/AppIcon";
import BulkSupplierUpload from "./BulkSupplierUpload";

const AddSuplier = () => {
  const toast = useRef(null);
  const [setSupplier, { isLoading, isSuccess, isError, error }] =
    useSetSupplierMutation();
  const [proTypeList] = useProdType();
  const [prodTypes, setProdTypes] = useState([]);
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState("single");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const mobile = form.mobile.value.trim();

    if (!validateBdMobileOrToast(toast, mobile)) {
      return;
    }

    if (!prodTypes || prodTypes.length === 0) {
      toast.current.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "অনুগ্রহ করে ব্যবসার ধরণ নির্বাচন করুন",
        life: 3000,
      });
      return;
    }

    const inputData = {
      bssName: form.bssName.value.trim(),
      empName: form.empName.value.trim(),
      prodType: prodTypes,
      email: form.email.value.trim(),
      mobile,
      address: form.address.value.trim(),
      bssLogoUrl: form.bssLogoUrl.value.trim(),
      openingBalance: Number(form.openingBalance.value) || 0,
      addedDate: new Date(),
    };

    setSupplier(inputData);
  };

  useEffect(() => {
    if (isSuccess) {
      toast.current.show({
        severity: "success",
        summary: "সফল",
        detail: "নতুন সরবরাহকারী সফলভাবে যোগ করা হয়েছে",
        life: 2000,
      });
      setTimeout(() => {
        navigate("/contact/supplier/view");
      }, 1500);
    }
  }, [isSuccess, navigate]);

  useEffect(() => {
    if (isError) {
      const errorMsg =
        error?.data?.message ||
        error?.error ||
        "সরবরাহকারী যোগ করতে সমস্যা হয়েছে";
      toast.current.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: errorMsg,
        life: 3000,
      });
    }
  }, [isError, error]);

  return (
    <div className="mx-auto">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <AppIcon className="users text-blue-600 text-xl" />
            সরবরাহকারী যোগ করুন (Add Supplier)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            কোম্পানির তথ্য, প্রতিনিধির নাম এবং যোগাযোগের বিবরণ পূরণ করুন
          </p>
        </div>
        {/* Tab Switcher & List Link */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setMode("single")}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === "single"
                  ? "bg-white dark:bg-gray-900 text-blue-600 shadow-xs"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              একক এন্ট্রি
            </button>
            <button
              type="button"
              onClick={() => setMode("bulk")}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                mode === "bulk"
                  ? "bg-white dark:bg-gray-900 text-blue-600 shadow-xs"
                  : "text-gray-600 dark:text-gray-400"
              }`}
            >
              বাল্ক CSV আপলোড
            </button>
          </div>
          <Link
            to="/contact/supplier/view"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <AppIcon className="arrow-left text-xs" />
            সরবরাহকারী তালিকা দেখুন
          </Link>
        </div>
      </div>

      {mode === "bulk" ? (
        <BulkSupplierUpload />
      ) : (
        <div className="bg-white dark:bg-gray-900/95 rounded-xl shadow-sm border border-gray-200 dark:border-gray-900/95 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
            {/* Section 1: প্রতিষ্ঠানের তথ্য */}
            <div>
              <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
                  ১
                </span>
                <h3 className="text-base font-semibold text-gray-800">
                  প্রতিষ্ঠানের বিবরণ (Business Information)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    প্রতিষ্ঠানের নাম <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="bssName"
                    placeholder="যেমন: ইউনিক মোটরস"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    ব্যবসার ধরণ <span className="text-red-500">*</span>
                  </label>
                  <ProdTypeMultiSelect
                    options={proTypeList}
                    value={prodTypes}
                    onChange={setProdTypes}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    ওপেনিং ব্যালেন্স (৳)
                  </label>
                  <input
                    type="number"
                    name="openingBalance"
                    placeholder="0.00"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    প্রতিষ্ঠানের লোগো URL
                  </label>
                  <input
                    type="url"
                    name="bssLogoUrl"
                    placeholder="https://example.com/logo.png"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: প্রতিনিধি ও যোগাযোগের তথ্য */}
            <div>
              <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
                  ২
                </span>
                <h3 className="text-base font-semibold text-gray-800">
                  প্রতিনিধি ও যোগাযোগ (Representative & Contact)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    প্রতিনিধি / কর্মচারীর নাম{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="empName"
                    placeholder="প্রতিনিধির নাম"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    মোবাইল নম্বর <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    ইমেইল অ্যাড্রেস
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="example@mail.com"
                    className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <AddressPicker
                    name="address"
                    value={address}
                    onChange={setAddress}
                    label="ঠিকানা"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <Link
                to="/contact/supplier/view"
                className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                বাতিল
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <AppIcon className="animate-spin spinner text-sm" />
                    সংরক্ষণ করা হচ্ছে...
                  </>
                ) : (
                  <>
                    <AppIcon className="check text-sm" />
                    সরবরাহকারী সংরক্ষণ করুন
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AddSuplier;
