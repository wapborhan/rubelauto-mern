import moment from "moment";
import AppIcon from "../../../components/shared/AppIcon";

const SaleReviewSection = ({
  status,
  saledate,
  proCond,
  showroom,
  cardno,
  customerInfo,
  formattedAddress,
  productType,
  isEbk,
  model,
  selectedEnCn,
  ebbModel,
  selectedEbbStock,
  selectedBatteryStock,
  saleprice,
  dpamount,
  condamount,
  agrefee,
  percentage,
  term,
  hireprice,
  insamount,
  insdate,
  conddate,
  onEditStep,
}) => {
  const saleNum = Number(saleprice) || 0;
  const dpNum = Number(dpamount) || 0;
  const condNum = status !== "cash" ? Number(condamount) || 0 : 0;
  const dueAmount = Math.max(0, saleNum - (dpNum + condNum));
  const pctNum = Number(percentage) || 0;
  const monthlyInterest = dueAmount * (pctNum / 100);
  const hireNum = Number(hireprice) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 font-bold text-xs">
          ৪
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            সকল তথ্য যাচাই করুন (Review & Confirm Sale)
          </h2>
          <p className="text-xs text-gray-500">
            চূড়ান্ত সাবমিট করার আগে সকল তথ্য মিলিয়ে নিন; কোনো পরিবর্তনের প্রয়োজন হলে সংশ্লিষ্ট অংশে &ldquo;এডিট&rdquo; বাটনে ক্লিক করুন।
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Step 1 Summary: Customer & Showroom */}
        <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h3 className="text-sm font-bold text-gray-800">
              ১. বিক্রয় ও গ্রাহকের তথ্য
            </h3>
            <button
              type="button"
              onClick={() => onEditStep(1)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              <AppIcon className="pencil text-[11px]" />
              এডিট
            </button>
          </div>
          <div className="space-y-1.5 text-xs sm:text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">বিক্রয় তারিখ:</span>
              <span className="font-medium text-gray-800">
                {saledate ? moment(saledate).format("DD-MMM-YYYY") : "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">গাড়ির অবস্থা:</span>
              <span className="font-medium text-gray-800">
                {proCond?.cond || "New"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">শোরুম:</span>
              <span className="font-semibold text-gray-800">
                {showroom?.bn_name || showroom?.name || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">কার্ড নম্বর:</span>
              <span className="font-mono font-bold text-blue-700">
                {cardno || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">গ্রাহকের নাম:</span>
              <span className="font-semibold text-gray-800">
                {customerInfo?.name || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">মোবাইল:</span>
              <span className="font-mono text-gray-800">
                {customerInfo?.number || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">পিতা / স্বামী:</span>
              <span className="text-gray-800">{customerInfo?.coname || "—"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">ঠিকানা:</span>
              <span className="text-gray-800 text-right">
                {formattedAddress || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Step 2 Summary: Vehicle & Stock */}
        <div className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-gray-200 pb-2">
            <h3 className="text-sm font-bold text-gray-800">
              ২. গাড়ি ও স্টক তথ্য
            </h3>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              <AppIcon className="pencil text-[11px]" />
              এডিট
            </button>
          </div>
          <div className="space-y-1.5 text-xs sm:text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-gray-500">গাড়ির ধরন:</span>
              <span className="font-semibold text-gray-800">
                {productType?.name || "—"}
              </span>
            </div>
            {isEbk ? (
              <>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ইজিবাইক বডি (EBB):</span>
                  <span className="font-semibold text-gray-800">
                    {ebbModel?.modelName || selectedEbbStock?.modelName || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">বডি চেসিস নং:</span>
                  <span className="font-mono text-gray-800">
                    {selectedEbbStock?.chassis || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">রঙ:</span>
                  <span className="text-gray-800">
                    {selectedEbbStock?.color || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ব্যাটারি:</span>
                  <span className="font-semibold text-gray-800">
                    {selectedBatteryStock?.modelName || "—"} (
                    {selectedBatteryStock?.btyCode || "—"})
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">মডেল:</span>
                  <span className="font-semibold text-gray-800">
                    {model?.modelName || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">ইঞ্জিন / মোটর নং:</span>
                  <span className="font-mono text-gray-800">
                    {selectedEnCn?.engine || selectedEnCn?.motorNumber || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">চেসিস নং:</span>
                  <span className="font-mono text-gray-800">
                    {selectedEnCn?.chassis || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">রঙ:</span>
                  <span className="text-gray-800">
                    {selectedEnCn?.color || "—"}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Step 3 Summary: Pricing & Installments */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-blue-200 pb-2">
          <h3 className="text-sm font-bold text-blue-900">
            ৩. মূল্য, কিস্তি ও আর্থিক হিসাব
          </h3>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <AppIcon className="pencil text-[11px]" />
            এডিট
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div>
            <span className="text-gray-500 block">বিক্রয় মূল্য:</span>
            <span className="font-bold text-gray-900">
              ৳ {saleNum.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-500 block">ডাউন পেমেন্ট:</span>
            <span className="font-bold text-emerald-700">
              ৳ {dpNum.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-500 block">বকেয়া (Due):</span>
            <span className="font-bold text-rose-700">
              ৳ {dueAmount.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-500 block">এগ্রিমেন্ট ফি:</span>
            <span className="font-semibold text-gray-800">
              ৳ {(Number(agrefee) || 0).toLocaleString()}
            </span>
          </div>

          {status !== "cash" && (
            <>
              <div>
                <span className="text-gray-500 block">লাভের হার:</span>
                <span className="font-semibold text-gray-800">
                  {pctNum}% (মাসিক সুদ: ৳ {monthlyInterest.toFixed(2)})
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">কিস্তির সংখ্যা:</span>
                <span className="font-semibold text-gray-800">
                  {term || 0} মাস
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">মোট হায়ার প্রাইস:</span>
                <span className="font-bold text-blue-700">
                  ৳ {hireNum.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">মাসিক কিস্তির পরিমাণ:</span>
                <span className="font-bold text-indigo-700">
                  ৳ {(Number(insamount) || 0).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">কিস্তি শুরুর তারিখ:</span>
                <span className="font-medium text-gray-800">
                  {insdate ? moment(insdate).format("DD-MMM-YYYY") : "—"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">কন্ডিশন পরিমাণ:</span>
                <span className="font-semibold text-gray-800">
                  ৳ {condNum.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">কন্ডিশন তারিখ:</span>
                <span className="font-medium text-gray-800">
                  {conddate ? moment(conddate).format("DD-MMM-YYYY") : "—"}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaleReviewSection;
