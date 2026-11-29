import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import moment from "moment";
import { useGetUserByEmailQuery } from "../../redux/feature/api/userApi";

const Profile = () => {
  const storeUser = useSelector((state) => state.userStore);
  const { data: dbUserData } = useGetUserByEmailQuery(storeUser?.email, {
    skip: !storeUser?.email,
  });

  const user = dbUserData?.data || storeUser;

  const {
    photo,
    name,
    email,
    mobile,
    showRoom,
    designation,
    bloodGroup,
    address,
    joinDate,
    userType,
    isUpdated,
    createdAt,
  } = user;

  const formattedJoinDate = joinDate
    ? moment(joinDate).format("DD MMMM, YYYY")
    : createdAt
      ? moment(createdAt).format("DD MMMM, YYYY")
      : "উপলব্ধ নয়";

  return (
    <div className="mx-auto space-y-6 pb-10">
      {/* Breadcrumb Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            আমার প্রোফাইল
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            আপনার ব্যক্তিগত ও প্রাতিষ্ঠানিক প্রোফাইল বিবরণী
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/profile/edit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            <span>প্রোফাইল এডিট করুন</span>
          </Link>
        </div>
      </div>

      {/* Hero Profile Banner Card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm overflow-hidden transition-colors">
        {/* Cover Background */}
        <div className="h-36 sm:h-44 bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-600 relative">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]"></div>
          {/* Subtle decorative pattern */}
          <div className="absolute right-6 -bottom-6 opacity-10 pointer-events-none text-white">
            <svg
              width="180"
              height="180"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
            </svg>
          </div>
        </div>

        {/* Profile Avatar and Details Bar */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              {/* Avatar */}
              <div className="relative">
                {photo ? (
                  <img
                    src={photo}
                    alt={name || "User"}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-white dark:border-gray-800 shadow-lg bg-white dark:bg-gray-800"
                  />
                ) : (
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-4 border-white dark:border-gray-800 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-4xl flex items-center justify-center">
                    {(name || "U")[0].toUpperCase()}
                  </div>
                )}
                <span
                  className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-gray-800 shadow-sm"
                  title="সক্রিয় একাউন্ট"
                ></span>
              </div>

              {/* Title & Roles */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {name || "অজ্ঞাত ব্যবহারকারী"}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 capitalize">
                    {userType || "Staff"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {designation || "পদবী নির্ধারিত হয়নি"} •{" "}
                  {showRoom || "শোরুম বরাদ্দ নেই"}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {email}
                </p>
              </div>
            </div>

            {/* Quick Status Pill */}
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                {isUpdated ? "ভেরিফাইড প্রোফাইল" : "সক্রিয় একাউন্ট"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Overview Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200/80 dark:border-gray-800 shadow-sm flex items-center gap-3 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
              পদবী
            </p>
            <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
              {designation || "স্টাফ"}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200/80 dark:border-gray-800 shadow-sm flex items-center gap-3 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
              শোরুম শাখা
            </p>
            <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
              {showRoom || "বরাদ্দ নেই"}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200/80 dark:border-gray-800 shadow-sm flex items-center gap-3 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
              রক্তের গ্রুপ
            </p>
            <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
              {bloodGroup || "অজানা"}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200/80 dark:border-gray-800 shadow-sm flex items-center gap-3 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
              যোগদানের তারিখ
            </p>
            <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
              {formattedJoinDate}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Info Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Contact Details */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
              ব্যক্তিগত ও যোগাযোগের তথ্য
            </h3>
          </div>

          <div className="space-y-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                পূর্ণ নাম:
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {name || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                ইমেইল ঠিকানা:
              </span>
              <span className="font-mono text-gray-800 dark:text-gray-200 text-xs sm:text-sm">
                {email || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                মোবাইল নম্বর:
              </span>
              <span className="font-mono font-semibold text-gray-900 dark:text-gray-100">
                {mobile || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                রক্তের গ্রুপ:
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded">
                {bloodGroup || "—"}
              </span>
            </div>

            <div className="py-1.5">
              <span className="text-gray-500 dark:text-gray-400 block mb-1">
                ঠিকানা:
              </span>
              <p className="text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-gray-800/60 p-3 rounded-xl border border-gray-100 dark:border-gray-800 text-xs leading-relaxed">
                {address || "কোনো ঠিকানা যুক্ত করা হয়নি"}
              </p>
            </div>
          </div>
        </div>

        {/* Official Designation & Showroom */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
              অফিসিয়াল দায়িত্ব ও পদবী
            </h3>
          </div>

          <div className="space-y-3.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                দায়িত্বশীল শোরুম:
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                {showRoom || "সকল শোরুম"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                বর্তমান পদবী:
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {designation || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                সিস্টেম ভূমিকা (Role):
              </span>
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 uppercase text-xs">
                {userType || "Staff"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5 border-b border-gray-50 dark:border-gray-800/80">
              <span className="text-gray-500 dark:text-gray-400">
                যোগদানের তারিখ:
              </span>
              <span className="text-gray-800 dark:text-gray-200">
                {formattedJoinDate}
              </span>
            </div>

            <div className="flex items-center justify-between py-1.5">
              <span className="text-gray-500 dark:text-gray-400">
                অ্যাকাউন্ট ভেরিফিকেশন:
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                অনুমোদিত
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
