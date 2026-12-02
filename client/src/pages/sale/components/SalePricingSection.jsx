import { useEffect } from "react";
import DatePick from "../../../components/shared/DatePick";

const SalePricingSection = ({
  status,
  saleprice,
  setSaleprice,
  dpamount,
  setDpamount,
  agrefee,
  setAgrefee,
  term,
  setTerm,
  percentage,
  setPercentage,
  hireprice,
  setHireprice,
  insamount,
  setInsamount,
  condamount,
  setCondamount,
  saledate,
  insdate,
  setInsdate,
  conddate,
  setConddate,
  maxInsDate,
}) => {
  const saleNum = Number(saleprice) || 0;
  const dpNum =
    (Number(dpamount) || 0) + (status !== "cash" ? Number(condamount) || 0 : 0);
  const dueAmount = Math.max(0, saleNum - dpNum);
  const pctNum = Number(percentage) || 0;
  const termNum = Number(term) || 0;
  const monthlyInterest = dueAmount * (pctNum / 100);

  useEffect(() => {
    if (status === "cash") return;
    if (saleNum > 0 && pctNum >= 0 && termNum > 0 && percentage !== "") {
      setHireprice(String(Math.round(monthlyInterest * termNum)));
    } else {
      setHireprice("");
    }
  }, [
    status,
    saleNum,
    dpNum,
    pctNum,
    termNum,
    percentage,
    monthlyInterest,
    setHireprice,
  ]);

  useEffect(() => {
    if (status === "cash") return;
    if (termNum > 0 && (dueAmount > 0 || Number(hireprice) > 0)) {
      const totalPayable = dueAmount + (Number(hireprice) || 0);
      setInsamount(String(Math.ceil(totalPayable / termNum / 100) * 100));
    } else {
      setInsamount("");
    }
  }, [status, dueAmount, hireprice, termNum, setInsamount]);

  return (
    <div>
      <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
          ৩
        </span>
        <h3 className="text-base font-semibold text-gray-800">
          মূল্য, কিস্তি ও আর্থিক হিসাব (Pricing & Installment Terms)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            বিক্রয় মূল্য (Sale Price ৳) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="saleprice"
            value={saleprice}
            onChange={(e) => setSaleprice(e.target.value)}
            placeholder="0.00"
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-semibold text-gray-900"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            ডাউন পেমেন্ট (Down Payment ৳){" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            name="dpamount"
            value={dpamount}
            onChange={(e) => setDpamount(e.target.value)}
            placeholder="0.00"
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-semibold text-emerald-600"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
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
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            এগ্রিমেন্ট ফি (Agreement Fee ৳)
          </label>
          <input
            type="number"
            name="agrefee"
            value={agrefee}
            onChange={(e) => setAgrefee(e.target.value)}
            placeholder="0.00"
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
          />
        </div>
      </div>

      {status !== "cash" && (
        <div className="p-5 bg-blue-50/40 dark:bg-gray-900 rounded-xl border border-blue-100 dark:border-gray-800/80 space-y-4">
          <h3 className="text-xs font-bold text-blue-800 uppercase tracking-wider">
            কিস্তি ও ভাড়াক্রয় শর্তাবলী (Hire Purchase Details)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                লাভের হার (Percentage %) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="any"
                name="percentage"
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                placeholder="যেমন: ১৫"
                className="w-full px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                মাসিক সুদ (Monthly Interest = Due × % ৳)
              </label>
              <input
                type="text"
                value={monthlyInterest.toFixed(2)}
                readOnly
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-300 rounded-lg outline-none font-semibold text-amber-700 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                কিস্তির সংখ্যা (Terms/Months){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="term"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="যেমন: ১২, ১৮ বা ২৪"
                className="w-full px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                হায়ার প্রাইস (Total Hire Price ৳){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="hireprice"
                value={hireprice}
                readOnly
                placeholder="মোট কিস্তিমূল্য"
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-300 rounded-lg outline-none font-semibold text-blue-700 cursor-not-allowed"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                কিস্তি শুরুর তারিখ <span className="text-red-500">*</span>
              </label>
              <DatePick
                dateValue={insdate}
                setDateValue={setInsdate}
                iconShow={true}
                minDate={saledate || new Date()}
                maxDate={maxInsDate}
                requir={true}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                মাসিক কিস্তির পরিমাণ (৳) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="insamount"
                value={insamount}
                onChange={(e) => setInsamount(e.target.value)}
                placeholder="প্রতি মাসের কিস্তির টাকা"
                className="w-full px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-semibold text-indigo-700"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                কন্ডিশন তারিখ
              </label>
              <DatePick
                dateValue={conddate}
                setDateValue={setConddate}
                iconShow={true}
                endDate={15}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                কন্ডিশন পরিমাণ (৳)
              </label>
              <input
                type="number"
                name="condamount"
                value={condamount}
                onChange={(e) => setCondamount(e.target.value)}
                placeholder="কন্ডিশন টাকা"
                className="w-full px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalePricingSection;
