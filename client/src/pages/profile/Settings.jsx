import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { Toast } from "primereact/toast";
import { sendPasswordResetEmail } from "firebase/auth";
import auth from "../../provider/firebase.config";
import useBloodGroupList from "../../hooks/data/useBloodGroupList";
import {
  useGetUserByEmailQuery,
  useSetUpdateUserMutation,
} from "../../redux/feature/api/userApi";
import { setUser } from "../../redux/feature/user/userSlice";

const Settings = () => {
  const toast = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [bloodGroupList] = useBloodGroupList();

  const storeUser = useSelector((state) => state.userStore);
  const { data: dbUserData, isLoading: isUserLoading } = useGetUserByEmailQuery(
    storeUser?.email,
    { skip: !storeUser?.email }
  );

  const [updateUserMutation, { isLoading: isUpdating }] =
    useSetUpdateUserMutation();

  const user = dbUserData?.data || storeUser;
  const [previewPhoto, setPreviewPhoto] = useState(user?.photo || "");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState(
    user?.bloodGroup || ""
  );
  const [isSendingReset, setIsSendingReset] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      mobile: user?.mobile || "",
      photoURL: user?.photo || "",
      address: user?.address || "",
    },
  });

  const photoInput = watch("photoURL");

  // Keep form fields synced when DB data loads
  useEffect(() => {
    if (user) {
      setValue("name", user.name || "");
      setValue("mobile", user.mobile || "");
      setValue("photoURL", user.photo || "");
      setValue("address", user.address || "");
      setSelectedBloodGroup(user.bloodGroup || "");
      setPreviewPhoto(user.photo || "");
    }
  }, [user, setValue]);

  // Live preview photoURL updates
  useEffect(() => {
    if (photoInput !== undefined) {
      setPreviewPhoto(photoInput || user?.photo || "");
    }
  }, [photoInput, user?.photo]);

  // Form Submission
  const onSubmit = async (formData) => {
    try {
      const updatedInfo = {
        name: formData.name.trim(),
        mobile: formData.mobile.trim(),
        photo: formData.photoURL?.trim() || user?.photo || "",
        address: formData.address.trim(),
        bloodGroup: selectedBloodGroup,
      };

      const res = await updateUserMutation({
        email: user.email,
        userInfo: updatedInfo,
      }).unwrap();

      dispatch(setUser({ ...user, ...updatedInfo }));

      toast.current.show({
        severity: "success",
        summary: "সফল",
        detail: "আপনার প্রোফাইল তথ্য সফলভাবে সংরক্ষণ করা হয়েছে",
        life: 2500,
      });

      setTimeout(() => {
        navigate("/profile/view");
      }, 1000);
    } catch (err) {
      console.error("Profile update failed:", err);
      toast.current.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: err?.data?.message || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে",
        life: 3000,
      });
    }
  };

  // Direct Password Reset Link via Firebase
  const handlePasswordReset = async () => {
    if (!user?.email) return;

    try {
      setIsSendingReset(true);
      await sendPasswordResetEmail(auth, user.email);

      toast.current.show({
        severity: "info",
        summary: "পাসওয়ার্ড রিসেট লিংক প্রেরিত",
        detail: `${user.email} ঠিকানায় পাসওয়ার্ড পরিবর্তনের একটি ইমেইল পাঠানো হয়েছে`,
        life: 4000,
      });
    } catch (err) {
      console.error("Password reset error:", err);
      toast.current.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: err?.message || "পাসওয়ার্ড রিসেট ইমেইল পাঠাতে ব্যর্থ হয়েছে",
        life: 3000,
      });
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
            <Link to="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <Link to="/profile/view" className="hover:text-blue-600 dark:hover:text-blue-400">
              প্রোফাইল
            </Link>
            <span>/</span>
            <span className="text-gray-700 dark:text-gray-300 font-semibold">সেটিংস ও এডিট</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            প্রোফাইল সেটিংস ও সম্পাদনা
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            আপনার ব্যক্তিগত তথ্য, ছবি ও অ্যাকাউন্ট নিরাপত্তা পরিচালনা করুন
          </p>
        </div>

        <Link
          to="/profile/view"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          <span>প্রোফাইলে ফিরুন</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Avatar & Basic Information */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-6 space-y-6 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold text-xs">
              ১
            </span>
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
              ব্যক্তিগত তথ্য (Personal Information)
            </h2>
          </div>

          {/* Photo Preview & URL */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-4 rounded-xl bg-gray-50/70 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
            <div className="relative shrink-0">
              {previewPhoto ? (
                <img
                  src={previewPhoto}
                  alt={user?.name || "Preview"}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-white dark:border-gray-700 shadow-md bg-white dark:bg-gray-800"
                  onError={() => setPreviewPhoto("")}
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl border-2 border-white dark:border-gray-700 shadow-md bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold text-2xl flex items-center justify-center">
                  {(user?.name || "U")[0].toUpperCase()}
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-1.5">
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
                প্রোফাইল ছবি URL (Photo Image Link)
              </label>
              <input
                type="url"
                placeholder="https://example.com/photo.jpg"
                {...register("photoURL")}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none"
              />
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                সরাসরি কোনো ছবির ওয়েব লিংক (URL) দিন। পরিবর্তন সাথে সাথে প্রিভিউ হবে।
              </p>
            </div>
          </div>

          {/* Name & Mobile & Blood Group Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                পূর্ণ নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="আপনার নাম"
                {...register("name", { required: "নাম আবশ্যক" })}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none"
              />
              {errors.name && (
                <span className="text-[11px] text-red-500 mt-1 block">
                  {errors.name.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                মোবাইল নম্বর <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                placeholder="017XXXXXXXX"
                {...register("mobile", { required: "মোবাইল নম্বর আবশ্যক" })}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none"
              />
              {errors.mobile && (
                <span className="text-[11px] text-red-500 mt-1 block">
                  {errors.mobile.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                রক্তের গ্রুপ (Blood Group)
              </label>
              <select
                value={selectedBloodGroup}
                onChange={(e) => setSelectedBloodGroup(e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none"
              >
                <option value="">রক্তের গ্রুপ নির্বাচন করুন</option>
                {(bloodGroupList || []).map((bg) => (
                  <option key={bg.code} value={bg.code}>
                    {bg.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              বর্তমান বা স্থায়ী ঠিকানা
            </label>
            <textarea
              rows={2}
              placeholder="আপনার ঠিকানা লিখুন..."
              {...register("address")}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none resize-none"
            />
          </div>
        </div>

        {/* Section 2: Read-only Official Info */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
              ২
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
                প্রাতিষ্ঠানিক পদবী ও শোরুম (অপরিবর্তনীয়)
              </h2>
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                এই তথ্য শুধুমাত্র সিস্টেম অ্যাডমিন পরিবর্তন করতে পারেন
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
              <span className="text-[11px] text-gray-400 dark:text-gray-500 block mb-0.5">ইমেইল ঠিকানা</span>
              <span className="font-mono text-gray-800 dark:text-gray-200 text-xs sm:text-sm block truncate">
                {user?.email || "—"}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
              <span className="text-[11px] text-gray-400 dark:text-gray-500 block mb-0.5">নিযুক্ত শোরুম</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200 block truncate">
                {user?.showRoom || "সকল শোরুম"}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
              <span className="text-[11px] text-gray-400 dark:text-gray-500 block mb-0.5">নির্ধারিত পদবী</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200 block truncate">
                {user?.designation || "স্টাফ"}
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Password & Security */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
            <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
              ৩
            </span>
            <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
              অ্যাকাউন্ট নিরাপত্তা (Account Security)
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100">
                পাসওয়ার্ড পরিবর্তন ও রিসেট লিংক
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                আপনার ইমেইলে সরাসরি নিরাপদ পাসওয়ার্ড পরিবর্তন করার লিংক পাঠানো হবে
              </p>
            </div>

            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={isSendingReset}
              className="px-4 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-gray-700 border border-indigo-200 dark:border-indigo-800 rounded-lg shadow-2xs transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              {isSendingReset ? "ইমেইল পাঠানো হচ্ছে..." : "রিসেট ইমেইল পাঠান"}
            </button>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            to="/profile/view"
            className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm hover:shadow transition-all disabled:opacity-50 cursor-pointer"
          >
            {isUpdating ? (
              <>
                <svg
                  className="animate-spin w-4 h-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                <span>সংরক্ষণ করা হচ্ছে...</span>
              </>
            ) : (
              <span>প্রোফাইল পরিবর্তন সংরক্ষণ করুন</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
