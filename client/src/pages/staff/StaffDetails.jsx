import { useEffect } from "react";
import moment from "moment";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGetUserByEmailQuery } from "../../redux/feature/api/userApi";
import Loading from "../../components/shared/Loading";

const StaffDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const paramEmail = queryParams.get("email");

  const storeUser = useSelector((state) => state.userStore);
  const targetEmail = paramEmail || storeUser?.email;

  const {
    data: staffData,
    refetch,
    isLoading,
  } = useGetUserByEmailQuery(targetEmail, {
    skip: !targetEmail,
  });

  useEffect(() => {
    if (targetEmail) {
      refetch();
    }
  }, [targetEmail, refetch]);

  const staff = staffData?.data || (targetEmail === storeUser?.email ? storeUser : null);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loading />
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/50 text-red-500 mx-auto flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">কর্মকর্তার তথ্য পাওয়া যায়নি</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          প্রদত্ত ইমেইল বা অ্যাকাউন্টের কোনো রেকর্ড ডাটাবেজে সংরক্ষিত নেই
        </p>
        <button
          onClick={() => navigate("/staff")}
          className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all"
        >
          স্টাফ তালিকায় ফিরে যান
        </button>
      </div>
    );
  }

  const {
    name,
    photo,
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
  } = staff;

  const formattedJoinDate = joinDate
    ? moment(joinDate).format("DD MMMM, YYYY")
    : createdAt
    ? moment(createdAt).format("DD MMMM, YYYY")
    : "উপলব্ধ নয়";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Controls: Back, Print & Edit Buttons (Hidden during print) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
            <Link to="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">
              ড্যাশবোর্ড
            </Link>
            <span>/</span>
            <Link to="/staff" className="hover:text-blue-600 dark:hover:text-blue-400">
              স্টাফ তালিকা
            </Link>
            <span>/</span>
            <span className="text-gray-700 dark:text-gray-300 font-semibold">বিবরণী</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight flex items-center gap-2">
            <span>কর্মকর্তার অফিশিয়াল বিবরণী</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-700 rounded-lg shadow-sm transition-all cursor-pointer"
            title="আইডি কার্ড ও বিবরণী প্রিন্ট করুন"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-4 h-4 text-gray-500 dark:text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            <span>প্রিন্ট করুন</span>
          </button>

          {storeUser?.userType === "admin" && (
            <Link
              to={`/staff/edit/${email}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all"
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
              <span>তথ্য সম্পাদনা</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Staff ID Sheet (Designed for display and print) */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden transition-colors">
        {/* Organization Brand Header */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <img
              src="/images/logo/logo-squire.png"
              alt="Rubel Auto"
              className="h-12 w-auto bg-white p-1 rounded-lg shadow-sm"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                রূবেল অটো (RUBEL AUTO)
              </h2>
              <p className="text-xs text-blue-200 font-medium">
                Authorized Dealer • Runner Automobiles PLC
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-xs border border-white/30 text-white">
              {showRoom?.bn_name || showRoom || "প্রধান কার্যালয়"}
            </span>
            <p className="text-[11px] text-blue-200 mt-1">কর্মকর্তা পরিচিতি পত্র</p>
          </div>
        </div>

        {/* Staff Identity Card Section */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            {/* Photo with Frame */}
            <div className="relative shrink-0">
              {photo ? (
                <img
                  src={photo}
                  alt={name || "Staff"}
                  className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 border-gray-100 dark:border-gray-800 shadow-md bg-white dark:bg-gray-800"
                />
              ) : (
                <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl border-4 border-gray-100 dark:border-gray-800 shadow-md bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold text-4xl flex items-center justify-center">
                  {(name || "U")[0].toUpperCase()}
                </div>
              )}
            </div>

            {/* Core Info */}
            <div className="flex-1 text-center sm:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {name || "অজ্ঞাত কর্মকর্তা"}
                </h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 uppercase">
                  {userType || "Staff"}
                </span>
                {isUpdated && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    ✓ অনুমোদিত
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {designation || "পদবী নির্ধারিত হয়নি"}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-300 pt-1">
                <div>
                  <span className="text-gray-400 dark:text-gray-500">ইমেইল: </span>
                  <span className="font-mono text-gray-800 dark:text-gray-200">{email || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 dark:text-gray-500">মোবাইল: </span>
                  <span className="font-mono font-bold text-gray-900 dark:text-gray-100">{mobile || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 dark:text-gray-500">রক্তের গ্রুপ: </span>
                  <span className="font-bold text-red-600 dark:text-red-400">{bloodGroup || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 dark:text-gray-500">যোগদান: </span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">{formattedJoinDate}</span>
                </div>
              </div>

              {/* Direct Quick Contact Buttons (Hidden during print) */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-3 no-print">
                {mobile && (
                  <a
                    href={`tel:${mobile}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    <span>কল করুন</span>
                  </a>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-lg transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span>ইমেইল পাঠান</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Detailed Verification & Assignment Table */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600"></span>
              <span>প্রাতিষ্ঠানিক ও স্থায়ী তথ্যাবলী</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 space-y-1">
                <span className="text-gray-400 dark:text-gray-500 font-medium block">নিযুক্ত শোরুম শাখা:</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100 block">
                  {showRoom?.bn_name || showRoom || "প্রধান কার্যালয়"}
                </span>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                  শোরুমের দৈনন্দিন লেনদেন, বিক্রয় ও কাস্টমার সেবা দায়িত্বপ্রাপ্ত
                </span>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 space-y-1">
                <span className="text-gray-400 dark:text-gray-500 font-medium block">অফিসিয়াল পদবী:</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100 block">
                  {designation || "অ্যাসাইন করা হয়নি"}
                </span>
                <span className="text-[11px] text-gray-500 dark:text-gray-400 block">
                  প্রতিষ্ঠান কর্তৃক অনুমোদিত পদবী ও দায়িত্ব
                </span>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 sm:col-span-2 space-y-1">
                <span className="text-gray-400 dark:text-gray-500 font-medium block">স্থায়ী ও বর্তমান ঠিকানা:</span>
                <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed">
                  {address || "কোনো ঠিকানা নথিবদ্ধ নেই"}
                </p>
              </div>
            </div>
          </div>

          {/* Official Signatures (Prints clearly at bottom) */}
          <div className="pt-8 sm:pt-12 grid grid-cols-2 gap-6 border-t border-gray-200 dark:border-gray-800 text-center">
            <div>
              <div className="w-36 sm:w-44 border-b border-gray-400 dark:border-gray-600 mx-auto mb-1.5 h-8"></div>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">কর্মকর্তার স্বাক্ষর</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Employee Signature</p>
            </div>

            <div>
              <div className="w-36 sm:w-44 border-b border-gray-400 dark:border-gray-600 mx-auto mb-1.5 h-8"></div>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">কর্তৃপক্ষের স্বাক্ষর ও সিল</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDetails;
