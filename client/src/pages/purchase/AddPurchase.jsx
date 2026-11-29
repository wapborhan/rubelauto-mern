import { useEffect, useRef, useState } from "react";
import DatePick from "../../components/shared/DatePick";
import Toast from "../../components/shared/Toast";
import { useGetproductQuery } from "../../redux/feature/api/productApi";
import { useGetShowroomQuery } from "../../redux/feature/api/showroomApi";
import { useSetPurchaseMutation } from "../../redux/feature/api/purchaseApi";
import { useNavigate, Link } from "react-router-dom";
import AppIcon from "../../components/shared/AppIcon";

const AddPurchase = () => {
  const toast = useRef(null);
  const { data: product, isLoading: isProductLoading } = useGetproductQuery();
  const { data: allShowroom, isLoading: isShowroomLoading } =
    useGetShowroomQuery();
  const [setPurchase, { isLoading, isSuccess, isError, error }] =
    useSetPurchaseMutation();
  const navigate = useNavigate();

  const [receivedDate, setReceivedDate] = useState(new Date());
  const [productInfo, setProductInfo] = useState(null);
  const [showroom, setShowroom] = useState(null);
  const [stockStat, setStockStat] = useState({ name: "New" });

  // Dynamic identification fields per product type
  const [color, setColor] = useState("");
  const [engine, setEngine] = useState("");
  const [motorNumber, setMotorNumber] = useState("");
  const [chassis, setChassis] = useState("");
  const [quantity, setQuantity] = useState("");
  const [ampereAh, setAmpereAh] = useState("");
  const [voltage, setVoltage] = useState("");
  const [batteryModel, setBatteryModel] = useState("");
  const [btyCode, setBtyCode] = useState("");

  const productType = (
    productInfo?.typeCode ||
    productInfo?.type ||
    ""
  ).toUpperCase();

  const handleProductChange = (e) => {
    const found = product?.data?.find((p) => p.sku === e.target.value) || null;
    setProductInfo(found);
    setColor("");
    setEngine("");
    setMotorNumber("");
    setChassis("");
    setQuantity("");
    setAmpereAh("");
    setVoltage("");
    setBatteryModel(found?.modelName || "");
    setBtyCode("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!productInfo) {
      toast.current.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "অনুগ্রহ করে গাড়ির মডেল নির্বাচন করুন",
        life: 3000,
      });
      return;
    }

    if (!showroom) {
      toast.current.show({
        severity: "warn",
        summary: "সতর্কতা",
        detail: "অনুগ্রহ করে শোরুম নির্বাচন করুন",
        life: 3000,
      });
      return;
    }

    const isBattery = productType === "ABT" || productType === "LBT";

    const inputData = {
      stockStatus: stockStat?.name || "New",
      receivedDate,
      categories: productInfo?.typeCode || productInfo?.type || "",
      modelCode: productInfo?.sku || "",
      brandName: productInfo?.brandName || "",
      modelName: isBattery
        ? batteryModel.trim() || productInfo?.modelName || ""
        : productInfo?.modelName || "",
      color: color.trim(),
      engine: engine.trim(),
      motorNumber: motorNumber.trim(),
      chassis: chassis.trim(),
      quantity: productType === "ABT" ? Number(quantity) || 1 : 1,
      ampereAh: ampereAh.trim(),
      voltage: voltage.trim(),
      btyCode: btyCode.trim(),
      stock: productType === "ABT" ? String(Number(quantity) || 1) : "RA",
      showroomName: showroom?.name || "",
      showroomCode: showroom?.code || "",
    };

    setPurchase(inputData);
  };

  useEffect(() => {
    if (isSuccess) {
      toast.current.show({
        severity: "success",
        summary: "সফল",
        detail: "নতুন গাড়ির স্টক সফলভাবে যোগ করা হয়েছে",
        life: 2000,
      });
      setTimeout(() => {
        navigate("/purchase/view");
      }, 1500);
    }
  }, [isSuccess, navigate]);

  useEffect(() => {
    if (isError) {
      const errorMsg =
        error?.data?.message || error?.error || "স্টক যোগ করতে ব্যর্থ হয়েছে";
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
            <AppIcon className="box text-blue-600 text-xl" />
            স্টক ক্রয় / এন্ট্রি (Add Stock Purchase)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            নতুন মোটরসাইকেল/যানবাহন ক্রয় ও শোরুম স্টকে যুক্ত করুন
          </p>
        </div>
        <Link
          to="/purchase/view"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <AppIcon className="arrow-left text-xs" />
          স্টক তালিকা দেখুন
        </Link>
      </div>

      {/* Form Card */}
      <div className="bg-white dark:bg-gray-900/95 rounded-xl shadow-sm border border-gray-200 dark:border-gray-900/95 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
          {/* Section 1: স্টকের সাধারণ বিবরণ */}
          <div>
            <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
                ১
              </span>
              <h2 className="text-base font-semibold text-gray-800">
                স্টক ও শোরুমের তথ্য (Stock & Showroom)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  গ্রহণের তারিখ <span className="text-red-500">*</span>
                </label>
                <DatePick
                  dateValue={receivedDate}
                  setDateValue={setReceivedDate}
                  iconShow={false}
                  endDate={9999}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  স্টক অবস্থা (Stock Status){" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={stockStat?.name || "New"}
                  onChange={(e) => setStockStat({ name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  required
                >
                  <option value="New">New</option>
                  <option value="Old">Old</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  শোরুম <span className="text-red-500">*</span>
                </label>
                <select
                  value={showroom?.code || ""}
                  onChange={(e) => {
                    const found = allShowroom?.find(
                      (s) => s.code === e.target.value,
                    );
                    setShowroom(found || null);
                  }}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  required
                >
                  <option value="">শোরুম নির্বাচন করুন</option>
                  {(allShowroom || []).map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: গাড়ির নির্দিষ্ট বিবরণ */}
          <div>
            <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
                ২
              </span>
              <h2 className="text-base font-semibold text-gray-800">
                গাড়ির বিবরণ ও শনাক্তকরণ (Vehicle Identification)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="md:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  পণ্য / গাড়ির মডেল <span className="text-red-500">*</span>
                </label>
                <select
                  value={productInfo?.sku || ""}
                  onChange={handleProductChange}
                  className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                  required
                >
                  <option value="">মডেল নির্বাচন করুন</option>
                  {(product?.data || []).map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.modelName} ({p.brandName}) - {p.typeCode || ""} - {p.sku}
                    </option>
                  ))}
                </select>
              </div>

              {/* MCP & LPG (and default vehicle fallback): Color, Engine No, Chassis No */}
              {(!productType ||
                productType === "MCP" ||
                productType === "LPG" ||
                !["MCE", "EBB", "ABT", "LBT"].includes(productType)) && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      রং (Color) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="যেমন: Red, Glossy Black"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      ইঞ্জিন নম্বর (Engine No){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={engine}
                      onChange={(e) => setEngine(e.target.value)}
                      placeholder="ইঞ্জিন নম্বর লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      চেসিস নম্বর (Chassis No){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={chassis}
                      onChange={(e) => setChassis(e.target.value)}
                      placeholder="চেসিস নম্বর লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>
                </>
              )}

              {/* MCE: Motor Number, Chassis Number, Color */}
              {productType === "MCE" && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      মোটর নম্বর (Motor Number){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={motorNumber}
                      onChange={(e) => setMotorNumber(e.target.value)}
                      placeholder="মোটর নম্বর লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      চেসিস নম্বর (Chassis Number){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={chassis}
                      onChange={(e) => setChassis(e.target.value)}
                      placeholder="চেসিস নম্বর লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      রং (Color) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="যেমন: Red, Glossy Black"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>
                </>
              )}

              {/* EBB: Color, Chassis Number */}
              {productType === "EBB" && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      রং (Color) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="যেমন: Red, Blue, Green"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      চেসিস নম্বর (Chassis Number){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={chassis}
                      onChange={(e) => setChassis(e.target.value)}
                      placeholder="চেসিস নম্বর লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>
                </>
              )}

              {/* ABT: Quantity, Ampere Ah, Voltage, Model */}
              {productType === "ABT" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      পরিমাণ (Quantity) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="যেমন: 10"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      অ্যাম্পিয়ার (Ampere Ah){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={ampereAh}
                      onChange={(e) => setAmpereAh(e.target.value)}
                      placeholder="যেমন: 120Ah"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      ভোল্টেজ (Voltage) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={voltage}
                      onChange={(e) => setVoltage(e.target.value)}
                      placeholder="যেমন: 12V"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      মডেল (Model) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={batteryModel}
                      onChange={(e) => setBatteryModel(e.target.value)}
                      placeholder="মডেল লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>
                </>
              )}

              {/* LBT: Ampere Ah, Voltage, Model, BTY Code */}
              {productType === "LBT" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      অ্যাম্পিয়ার (Ampere Ah){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={ampereAh}
                      onChange={(e) => setAmpereAh(e.target.value)}
                      placeholder="যেমন: 60Ah"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      ভোল্টেজ (Voltage) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={voltage}
                      onChange={(e) => setVoltage(e.target.value)}
                      placeholder="যেমন: 48V"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      মডেল (Model) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={batteryModel}
                      onChange={(e) => setBatteryModel(e.target.value)}
                      placeholder="মডেল লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      ব্যাটারি কোড (BTY Code){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={btyCode}
                      onChange={(e) => setBtyCode(e.target.value)}
                      placeholder="BTY Code লিখুন"
                      className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-mono uppercase"
                      required
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <Link
              to="/purchase/view"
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
                  স্টকে যুক্ত করুন
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPurchase;
