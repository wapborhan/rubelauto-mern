import DatePick from "../../../components/shared/DatePick";
import SearchAbleDropDown from "../../../components/shared/SearchAbleDropDown";

const SaleCustomerSection = ({
  saledate,
  setSaleDate,
  proCond,
  setProCond,
  showroom,
  onShowroomChange,
  allShowroom,
  cardno,
  setCardno,
  customerInfo,
  setCustomerInfo,
  leads,
  formattedAddress,
}) => {
  return (
    <div>
      <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
          ১
        </span>
        <h3 className="text-base font-semibold text-gray-800">
          বিক্রয় ও গ্রাহকের তথ্য (Sale & Customer Information)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            বিক্রয় তারিখ <span className="text-red-500">*</span>
          </label>
          <DatePick
            dateValue={saledate}
            setDateValue={setSaleDate}
            iconShow={false}
            endDate={9999}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            গাড়ির অবস্থা (Condition) <span className="text-red-500">*</span>
          </label>
          <select
            value={proCond?.cond || "New"}
            onChange={(e) => setProCond({ cond: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
            required
          >
            <option value="New">New</option>
            <option value="Resale">Resale</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            শোরুম <span className="text-red-500">*</span>
          </label>
          <SearchAbleDropDown
            state={showroom}
            setState={onShowroomChange}
            data={allShowroom}
            requir={true}
            config={{
              optLabel: "name",
              placeHolder: "শোরুম নির্বাচন করুন",
            }}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            কার্ড নম্বর (Card No) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="cardno"
            value={cardno}
            onChange={(e) => setCardno(e.target.value.toUpperCase())}
            placeholder="কার্ড নং লিখুন"
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono font-semibold text-blue-700"
            required
          />
        </div>
      </div>

      <div className="p-4 bg-gray-50/60 dark:bg-gray-900 rounded-xl border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              গ্রাহক নির্বাচন করুন <span className="text-red-500">*</span>
            </label>
            <SearchAbleDropDown
              state={customerInfo}
              setState={setCustomerInfo}
              data={leads}
              requir={true}
              config={{
                optLabel: "name",
                placeHolder: "গ্রাহক খুঁজুন",
              }}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              মোবাইল নম্বর
            </label>
            <input
              type="text"
              value={customerInfo?.number || ""}
              disabled
              placeholder="স্বয়ংক্রিয় পূরণ হবে"
              className="w-full px-3 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              পিতা / স্বামীর নাম
            </label>
            <input
              type="text"
              value={customerInfo?.coname || ""}
              disabled
              placeholder="স্বয়ংক্রিয় পূরণ হবে"
              className="w-full px-3 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              ঠিকানা
            </label>
            <input
              type="text"
              value={formattedAddress}
              disabled
              placeholder="স্বয়ংক্রিয় পূরণ হবে"
              className="w-full px-3 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaleCustomerSection;
