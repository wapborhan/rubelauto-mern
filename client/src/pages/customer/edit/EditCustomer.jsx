import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams, Link } from "react-router-dom";
import Toast from "../../../components/shared/Toast";
import DatePick from "../../../components/shared/DatePick";
import AppIcon from "../../../components/shared/AppIcon";
import {
  useGetSingleCustomerQuery,
  useUpdateCustomerMutation,
} from "../../../redux/feature/api/customerApi";

export default function EditCustomer() {
  const { cardNo } = useParams();
  const navigate = useNavigate();
  const toast = useRef(null);
  const { userType } = useSelector((state) => state.userStore);

  const { data: customerRes, isLoading } = useGetSingleCustomerQuery(cardNo);
  const [updateCustomer, { isLoading: isSaving }] = useUpdateCustomerMutation();

  const customer = customerRes?.data;
  const isRunning = customer?.cardStatus?.type === "running";

  const [saledate, setSaleDate] = useState(null);
  const [productCond, setProductCond] = useState("New");
  const [name, setName] = useState("");
  const [coname, setConame] = useState("");
  const [nid, setNid] = useState("");
  const [number, setNumber] = useState("");
  const [location, setLocation] = useState("");
  const [media, setMedia] = useState("");
  const [addressObj, setAddressObj] = useState({
    village: "",
    union: "",
    upazila: "",
    district: "",
  });
  const [addressText, setAddressText] = useState("");
  const [isAddressObject, setIsAddressObject] = useState(true);

  const [saleprice, setSaleprice] = useState("");
  const [dpamount, setDpamount] = useState("");
  const [condamount, setCondamount] = useState("");
  const [agrefee, setAgrefee] = useState("");
  const [percentage, setPercentage] = useState("");
  const [term, setTerm] = useState("");
  const [hireprice, setHireprice] = useState("");
  const [insamount, setInsamount] = useState("");
  const [insdate, setInsdate] = useState(null);
  const [conddate, setConddate] = useState(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!customer || initialized) return;
    setSaleDate(customer.saledate ? new Date(customer.saledate) : new Date());
    setProductCond(customer.productCond || "New");
    setName(customer.customerInfo?.name || "");
    setConame(customer.customerInfo?.coname || "");
    setNid(customer.customerInfo?.nid || "");
    setNumber(customer.customerInfo?.number || "");
    setLocation(customer.customerInfo?.location || "");
    setMedia(customer.customerInfo?.media || "");

    const addr = customer.customerInfo?.address;
    if (addr && typeof addr === "object") {
      setIsAddressObject(true);
      setAddressObj({
        village: addr.village || "",
        union: addr.union || "",
        upazila: addr.upazila || "",
        district: addr.district || "",
      });
    } else {
      setIsAddressObject(false);
      setAddressText(addr || "");
    }

    const acc = customer.accountInfo || {};
    setSaleprice(acc.saleprice ?? "");
    setDpamount(acc.dpamount ?? "");
    setCondamount(acc.condamount ?? "");
    setAgrefee(acc.agrefee ?? "");
    setPercentage(acc.percentage ?? "");
    setTerm(acc.term ?? "");
    setHireprice(acc.hireprice ?? "");
    setInsamount(acc.insamount ?? "");
    setInsdate(acc.insdate ? new Date(acc.insdate) : null);
    setConddate(acc.conddate ? new Date(acc.conddate) : null);
    setInitialized(true);
  }, [customer, initialized]);

  const saleNum = Number(saleprice) || 0;
  const dpNum = (Number(dpamount) || 0) + (Number(condamount) || 0);
  const dueAmount = Math.max(0, saleNum - dpNum);
  const pctNum = Number(percentage) || 0;
  const termNum = Number(term) || 0;
  const monthlyInterest = dueAmount * (pctNum / 100);

  const handleRecalculate = (nextSale, nextDp, nextCond, nextPct, nextTerm) => {
    const s = Number(nextSale) || 0;
    const d = (Number(nextDp) || 0) + (Number(nextCond) || 0);
    const due = Math.max(0, s - d);
    const p = Number(nextPct) || 0;
    const t = Number(nextTerm) || 0;
    if (s > 0 && t > 0 && nextPct !== "") {
      const mInt = due * (p / 100);
      const calcHire = Math.round(mInt * t);
      setHireprice(String(calcHire));
      setInsamount(String(Math.ceil((due + calcHire) / t / 100) * 100));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isRunning) return;

    if (dpNum > saleNum) {
      toast.current?.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail:
          "ডাউন পেমেন্ট এবং কন্ডিশন পরিমাণের যোগফল বিক্রয় মূল্যের চেয়ে বেশি হতে পারবে না",
        life: 3000,
      });
      return;
    }

    const payload = {
      saledate,
      productCond,
      customerInfo: {
        name: name.trim(),
        coname: coname.trim(),
        nid: nid.trim(),
        number: number.trim(),
        location: location.trim(),
        media: media.trim(),
        address: isAddressObject ? addressObj : addressText.trim(),
      },
      accountInfo: {
        saleprice: saleNum,
        dpamount: Number(dpamount) || 0,
        condamount: Number(condamount) || 0,
        agrefee: Number(agrefee) || 0,
        percentage: pctNum,
        term: termNum,
        hireprice: Number(hireprice) || 0,
        insamount: Number(insamount) || 0,
        insdate,
        conddate,
      },
    };

    try {
      await updateCustomer({
        cardNo,
        data: { ...payload, userType },
      }).unwrap();
      toast.current?.show({
        severity: "success",
        summary: "সফল",
        detail: "কাস্টমারের তথ্য সফলভাবে আপডেট করা হয়েছে",
        life: 2000,
      });
      setTimeout(() => {
        navigate(`/customer/view/${cardNo}`);
      }, 1200);
    } catch (err) {
      toast.current?.show({
        severity: "error",
        summary: "ত্রুটি",
        detail: err?.data?.message || "আপডেট করতে সমস্যা হয়েছে",
        life: 3000,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-gray-500">
        লোড হচ্ছে...
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center space-y-3">
        <p className="text-gray-600">কাস্টমার পাওয়া যায়নি।</p>
        <Link
          to="/customer/running"
          className="inline-block px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg"
        >
          ফিরে যান
        </Link>
      </div>
    );
  }

  if (userType !== "admin") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-center space-y-3">
          <h2 className="text-lg font-bold text-rose-800">
            অনুমতি নেই (Admin Only)
          </h2>
          <p className="text-sm text-rose-700">
            শুধুমাত্র অ্যাডমিন কাস্টমারের তথ্য এডিট করতে পারবেন।
          </p>
          <Link
            to={`/customer/view/${customer.cardno}`}
            className="inline-block px-4 py-2 text-sm font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700"
          >
            কাস্টমার বিবরণে ফিরুন
          </Link>
        </div>
      </div>
    );
  }

  if (!isRunning) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center space-y-3">
          <h2 className="text-lg font-bold text-amber-800">
            এডিট অনুমোদিত নয়
          </h2>
          <p className="text-sm text-amber-700">
            কার্ড নং #{customer.cardno} এর বর্তমান স্ট্যাটাস &ldquo;
            {customer.cardStatus?.type}&rdquo;। শুধুমাত্র চলতি (running)
            কাস্টমারের তথ্য এডিট করা যাবে।
          </p>
          <Link
            to={`/customer/view/${customer.cardno}`}
            className="inline-block px-4 py-2 text-sm font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            কাস্টমার বিবরণে ফিরুন
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <AppIcon className="pencil text-blue-600 text-xl" />
            কাস্টমার তথ্য এডিট (কার্ড #{customer.cardno})
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            শোরুম: {customer.showRoom?.bn_name || customer.showRoom || "—"} •
            গাড়ি: {customer.productInfo?.models || "—"}
          </p>
        </div>
        <Link
          to={`/customer/view/${customer.cardno}`}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <AppIcon className="arrow-left text-xs" />
          ফিরে যান
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-8"
      >
        {/* Customer Info */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2">
            ১. বিক্রয় ও গ্রাহকের তথ্য
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                বিক্রয়ের তারিখ
              </label>
              <DatePick dateValue={saledate} setDateValue={setSaleDate} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                গাড়ির অবস্থা
              </label>
              <select
                value={productCond}
                onChange={(e) => setProductCond(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              >
                <option value="New">New</option>
                <option value="Resale">Resale</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                গ্রাহকের নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                পিতা / স্বামীর নাম
              </label>
              <input
                type="text"
                value={coname}
                onChange={(e) => setConame(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                মোবাইল নম্বর <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                এনআইডি (NID)
              </label>
              <input
                type="text"
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                লোকেশন / এলাকা
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                মিডিয়া / রেফারেন্স
              </label>
              <input
                type="text"
                value={media}
                onChange={(e) => setMedia(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {isAddressObject ? (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  গ্রাম / মহল্লা
                </label>
                <input
                  type="text"
                  value={addressObj.village}
                  onChange={(e) =>
                    setAddressObj({ ...addressObj, village: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  ইউনিয়ন / ডাকঘর
                </label>
                <input
                  type="text"
                  value={addressObj.union}
                  onChange={(e) =>
                    setAddressObj({ ...addressObj, union: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  উপজেলা / থানা
                </label>
                <input
                  type="text"
                  value={addressObj.upazila}
                  onChange={(e) =>
                    setAddressObj({ ...addressObj, upazila: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  জেলা
                </label>
                <input
                  type="text"
                  value={addressObj.district}
                  onChange={(e) =>
                    setAddressObj({ ...addressObj, district: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                ঠিকানা
              </label>
              <input
                type="text"
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Account & Installment Info */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-gray-800 border-b border-gray-100 pb-2">
            ২. মূল্য, কিস্তি ও আর্থিক হিসাব
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                বিক্রয় মূল্য (Sale Price ৳)
              </label>
              <input
                type="number"
                value={saleprice}
                onChange={(e) => {
                  setSaleprice(e.target.value);
                  handleRecalculate(
                    e.target.value,
                    dpamount,
                    condamount,
                    percentage,
                    term,
                  );
                }}
                required
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                ডাউন পেমেন্ট (Down Payment ৳)
              </label>
              <input
                type="number"
                value={dpamount}
                onChange={(e) => {
                  setDpamount(e.target.value);
                  handleRecalculate(
                    saleprice,
                    e.target.value,
                    condamount,
                    percentage,
                    term,
                  );
                }}
                required
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-semibold text-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                বকেয়া (Due = Sale − (DP + Condition) ৳)
              </label>
              <input
                type="text"
                value={dueAmount.toLocaleString()}
                readOnly
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-300 rounded-lg outline-none font-semibold text-gray-700 cursor-not-allowed"
              />
              {saleNum > 0 && dpNum > saleNum && (
                <p className="text-[11px] text-red-600 font-medium mt-1">
                  ডাউন পেমেন্ট ও কন্ডিশনের যোগফল বিক্রয় মূল্যের চেয়ে বেশি হতে পারবে না
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                এগ্রিমেন্ট ফি (৳)
              </label>
              <input
                type="number"
                value={agrefee}
                onChange={(e) => setAgrefee(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                লাভের হার (Percentage %)
              </label>
              <input
                type="number"
                step="any"
                value={percentage}
                onChange={(e) => {
                  setPercentage(e.target.value);
                  handleRecalculate(
                    saleprice,
                    dpamount,
                    condamount,
                    e.target.value,
                    term,
                  );
                }}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                মাসিক সুদ (Monthly Interest ৳)
              </label>
              <input
                type="text"
                value={monthlyInterest.toFixed(2)}
                readOnly
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-300 rounded-lg outline-none font-semibold text-amber-700 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                কিস্তির সংখ্যা (Terms/Months)
              </label>
              <input
                type="number"
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  handleRecalculate(
                    saleprice,
                    dpamount,
                    condamount,
                    percentage,
                    e.target.value,
                  );
                }}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                হায়ার প্রাইস (Total Hire Price ৳)
              </label>
              <input
                type="number"
                value={hireprice}
                readOnly
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-300 rounded-lg outline-none font-semibold text-blue-700 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                কিস্তি শুরুর তারিখ
              </label>
              <DatePick dateValue={insdate} setDateValue={setInsdate} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                মাসিক কিস্তির পরিমাণ (৳)
              </label>
              <input
                type="number"
                value={insamount}
                onChange={(e) => setInsamount(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500 font-semibold text-indigo-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                কন্ডিশন তারিখ
              </label>
              <DatePick dateValue={conddate} setDateValue={setConddate} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                কন্ডিশন পরিমাণ (৳)
              </label>
              <input
                type="number"
                value={condamount}
                onChange={(e) => {
                  setCondamount(e.target.value);
                  handleRecalculate(
                    saleprice,
                    dpamount,
                    e.target.value,
                    percentage,
                    term,
                  );
                }}
                className="w-full px-3.5 py-2 text-sm bg-gray-50 border border-gray-300 rounded-lg outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Link
            to={`/customer/view/${customer.cardno}`}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <AppIcon className="check text-xs" />
            {isSaving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
          </button>
        </div>
      </form>
    </div>
  );
}
