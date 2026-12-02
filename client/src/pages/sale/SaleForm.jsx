import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useProdType from "../../hooks/data/useProdType";
import Toast from "../../components/shared/Toast";
import AppIcon from "../../components/shared/AppIcon";
import { useGetLeadQuery } from "../../redux/feature/api/leadApi";
import { useGetproductQuery } from "../../redux/feature/api/productApi";
import { useGetPurchaseQuery } from "../../redux/feature/api/purchaseApi";
import { useGetShowroomQuery } from "../../redux/feature/api/showroomApi";
import SaleCustomerSection from "./components/SaleCustomerSection";
import SaleVehicleSection from "./components/SaleVehicleSection";
import SalePricingSection from "./components/SalePricingSection";
import SaleReviewSection from "./components/SaleReviewSection";

const STEPS = [
  { id: 1, title: "গ্রাহক ও শোরুম" },
  { id: 2, title: "গাড়ি ও স্টক" },
  { id: 3, title: "মূল্য ও কিস্তি" },
  { id: 4, title: "যাচাই ও সাবমিট" },
];

const addDaysToDate = (baseDate, days) => {
  const date = baseDate ? new Date(baseDate) : new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const parseDraftDate = (val, fallback = null) => {
  if (!val) return fallback;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d;
};

const loadDraft = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatCustomerAddress = (address) => {
  if (!address) return "";
  if (typeof address !== "object") return address;
  return [address.village, address.union, address.upazila, address.district]
    .filter(Boolean)
    .join(", ");
};

const SaleForm = ({ status, postData, isSubmitting, isSuccess }) => {
  const draftKey = `sale_form_draft_${status || "credit"}`;
  const initialDraft = useMemo(() => loadDraft(draftKey), [draftKey]);

  const toast = useRef(null);
  const isFirstMount = useRef(true);

  const [step, setStep] = useState(() => initialDraft?.step || 1);
  const [showroom, setShowroom] = useState(
    () => initialDraft?.showroom || null,
  );
  const [cardno, setCardno] = useState(() => initialDraft?.cardno || "");
  const [customerInfo, setCustomerInfo] = useState(
    () => initialDraft?.customerInfo || null,
  );
  const [saledate, setSaleDate] = useState(() =>
    parseDraftDate(initialDraft?.saledate, new Date()),
  );
  const [proCond, setProCond] = useState(
    () => initialDraft?.proCond || { cond: "New" },
  );

  const [productType, setProductType] = useState(
    () => initialDraft?.productType || null,
  );
  const [model, setModel] = useState(() => initialDraft?.model || null);
  const [selectedEnCn, setSelectedEnCn] = useState(
    () => initialDraft?.selectedEnCn || null,
  );
  const [ebbModel, setEbbModel] = useState(
    () => initialDraft?.ebbModel || null,
  );
  const [selectedEbbStock, setSelectedEbbStock] = useState(
    () => initialDraft?.selectedEbbStock || null,
  );
  const [selectedBatteryStock, setSelectedBatteryStock] = useState(
    () => initialDraft?.selectedBatteryStock || null,
  );

  const [saleprice, setSaleprice] = useState(
    () => initialDraft?.saleprice ?? "",
  );
  const [dpamount, setDpamount] = useState(() => initialDraft?.dpamount ?? "");
  const [agrefee, setAgrefee] = useState(() => initialDraft?.agrefee ?? "");
  const [percentage, setPercentage] = useState(
    () => initialDraft?.percentage ?? "",
  );
  const [term, setTerm] = useState(() => initialDraft?.term ?? "");
  const [hireprice, setHireprice] = useState(
    () => initialDraft?.hireprice ?? "",
  );
  const [insamount, setInsamount] = useState(
    () => initialDraft?.insamount ?? "",
  );
  const [condamount, setCondamount] = useState(
    () => initialDraft?.condamount ?? "",
  );
  const [insdate, setInsdate] = useState(() =>
    parseDraftDate(
      initialDraft?.insdate,
      addDaysToDate(
        parseDraftDate(initialDraft?.saledate, new Date()),
        29,
      ),
    ),
  );
  const [conddate, setConddate] = useState(() =>
    parseDraftDate(initialDraft?.conddate, null),
  );

  const { data: leads } = useGetLeadQuery();
  const { data: allShowroom } = useGetShowroomQuery();
  const [proTypeList] = useProdType();
  const { data: product } = useGetproductQuery();
  const { data: stock } = useGetPurchaseQuery();

  const typeCode = (productType?.sku || "").toUpperCase();
  const isEbk = typeCode === "EBK";

  // Keep installment start date defaulted to sale date + 29 days when sale date changes
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (saledate) {
      setInsdate(addDaysToDate(saledate, 29));
    }
  }, [saledate]);

  // Auto-calculate combined Sale Price (EBB + ABT/LBT) when EBK is selected
  useEffect(() => {
    if (!isEbk) return;
    const priceKey = status === "cash" ? "cashPrice" : "creditPrice";
    const ebbPrice = Number(ebbModel?.[priceKey]) || 0;
    const batteryProduct = selectedBatteryStock?.modelCode
      ? product?.data?.find((p) => p.sku === selectedBatteryStock.modelCode)
      : null;
    const batteryPrice = Number(batteryProduct?.[priceKey]) || 0;
    const combinedPrice = ebbPrice + batteryPrice;
    if (combinedPrice > 0) {
      setSaleprice(combinedPrice);
    }
  }, [isEbk, ebbModel, selectedBatteryStock, product?.data, status]);

  // Persist draft to localStorage on every change
  useEffect(() => {
    try {
      const payload = {
        step,
        showroom,
        cardno,
        customerInfo,
        saledate: saledate ? new Date(saledate).toISOString() : null,
        proCond,
        productType,
        model,
        selectedEnCn,
        ebbModel,
        selectedEbbStock,
        selectedBatteryStock,
        saleprice,
        dpamount,
        agrefee,
        percentage,
        term,
        hireprice,
        insamount,
        condamount,
        insdate: insdate ? new Date(insdate).toISOString() : null,
        conddate: conddate ? new Date(conddate).toISOString() : null,
      };
      localStorage.setItem(draftKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    draftKey,
    step,
    showroom,
    cardno,
    customerInfo,
    saledate,
    proCond,
    productType,
    model,
    selectedEnCn,
    ebbModel,
    selectedEbbStock,
    selectedBatteryStock,
    saleprice,
    dpamount,
    agrefee,
    percentage,
    term,
    hireprice,
    insamount,
    condamount,
    insdate,
    conddate,
  ]);

  // Clear localStorage draft only after API submission succeeds
  useEffect(() => {
    if (isSuccess) {
      localStorage.removeItem(draftKey);
    }
  }, [isSuccess, draftKey]);

  const handleShowroomChange = (sr) => {
    setShowroom(sr);
    if (sr?.code) {
      setCardno(`${sr.code.toUpperCase()}-`);
    } else {
      setCardno("");
    }
  };

  const handleClearDraft = () => {
    localStorage.removeItem(draftKey);
    const today = new Date();
    setStep(1);
    setShowroom(null);
    setCardno("");
    setCustomerInfo(null);
    setSaleDate(today);
    setProCond({ cond: "New" });
    setProductType(null);
    setModel(null);
    setSelectedEnCn(null);
    setEbbModel(null);
    setSelectedEbbStock(null);
    setSelectedBatteryStock(null);
    setSaleprice("");
    setDpamount("");
    setAgrefee("");
    setPercentage("");
    setTerm("");
    setHireprice("");
    setInsamount("");
    setCondamount("");
    setInsdate(addDaysToDate(today, 29));
    setConddate(null);
    toast.current?.show({
      severity: "info",
      summary: "রিসেট",
      detail: "সংরক্ষিত ড্রাফট মুছে ফেলা হয়েছে",
      life: 2000,
    });
  };

  const showWarn = (detail) => {
    toast.current?.show({
      severity: "warn",
      summary: "সতর্কতা",
      detail,
      life: 3000,
    });
  };

  const validateStep = (targetStep) => {
    if (targetStep === 1) {
      if (!showroom) {
        showWarn("অনুগ্রহ করে শোরুম নির্বাচন করুন");
        return false;
      }
      if (!cardno.trim()) {
        showWarn("অনুগ্রহ করে কার্ড নম্বর লিখুন");
        return false;
      }
      if (!customerInfo) {
        showWarn("অনুগ্রহ করে গ্রাহক নির্বাচন করুন");
        return false;
      }
    }

    if (targetStep === 2) {
      if (isEbk) {
        if (!ebbModel || !selectedEbbStock || !selectedBatteryStock) {
          showWarn(
            "অনুগ্রহ করে ইজিবাইক বডি (EBB) এবং ব্যাটারি (ABT/LBT) উভয়ই নির্বাচন করুন",
          );
          return false;
        }
      } else if (!productType || !model || !selectedEnCn) {
        showWarn("অনুগ্রহ করে গাড়ির ধরন, মডেল এবং স্টক তথ্য নির্বাচন করুন");
        return false;
      }
    }

    if (targetStep === 3) {
      if (!saleprice || Number(saleprice) <= 0) {
        showWarn("অনুগ্রহ করে সঠিক বিক্রয় মূল্য লিখুন");
        return false;
      }
      if (dpamount === "" || Number(dpamount) < 0) {
        showWarn("অনুগ্রহ করে ডাউন পেমেন্টের পরিমাণ লিখুন");
        return false;
      }
      const totalAdvance =
        (Number(dpamount) || 0) +
        (status !== "cash" ? Number(condamount) || 0 : 0);
      if (totalAdvance > Number(saleprice)) {
        showWarn(
          "ডাউন পেমেন্ট এবং কন্ডিশন পরিমাণের যোগফল বিক্রয় মূল্যের চেয়ে বেশি হতে পারবে না",
        );
        return false;
      }
      if (status !== "cash") {
        if (percentage === "" || Number(percentage) < 0) {
          showWarn("অনুগ্রহ করে লাভের হার (%) লিখুন");
          return false;
        }
        if (!term || Number(term) <= 0) {
          showWarn("অনুগ্রহ করে কিস্তির সংখ্যা (Terms/Months) লিখুন");
          return false;
        }
        if (!insdate) {
          showWarn("অনুগ্রহ করে কিস্তি শুরুর তারিখ নির্বাচন করুন");
          return false;
        }
        if (!insamount || Number(insamount) <= 0) {
          showWarn("অনুগ্রহ করে মাসিক কিস্তির পরিমাণ লিখুন");
          return false;
        }
      }
    }

    return true;
  };

  const handleNextStep = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleStepClick = (targetId) => {
    if (targetId <= step) {
      setStep(targetId);
      return;
    }
    for (let s = step; s < targetId; s++) {
      if (!validateStep(s)) return;
    }
    setStep(targetId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step !== 4) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    const productCond = proCond?.cond || "New";
    const showRoom = showroom?._id || null;
    const models = isEbk
      ? `${ebbModel?.modelName || selectedEbbStock?.modelName || "Easybike"} + ${selectedBatteryStock?.modelName || ""}`
      : model?.modelName || "";
    const type = productType?.name || "";
    const engine = isEbk ? "" : selectedEnCn?.engine || "";
    const motorNumber = isEbk ? "" : selectedEnCn?.motorNumber || "";
    const color = isEbk
      ? selectedEbbStock?.color || ""
      : selectedEnCn?.color || "";
    const chassis = isEbk
      ? selectedEbbStock?.chassis || ""
      : selectedEnCn?.chassis || "";
    const btyCode = isEbk
      ? selectedBatteryStock?.btyCode || ""
      : selectedEnCn?.btyCode || "";
    const ampereAh = isEbk
      ? selectedBatteryStock?.ampereAh || ""
      : selectedEnCn?.ampereAh || "";
    const voltage = isEbk
      ? selectedBatteryStock?.voltage || ""
      : selectedEnCn?.voltage || "";
    const stockId = isEbk
      ? selectedEbbStock?._id || ""
      : selectedEnCn?._id || "";
    const batteryStockId = isEbk ? selectedBatteryStock?._id || "" : "";
    const batteryType = isEbk ? selectedBatteryStock?.categories || "" : "";
    const batteryModel = isEbk ? selectedBatteryStock?.modelName || "" : "";

    const finalDp = Number(dpamount) || 0;
    const finalSalePrice = Number(saleprice) || 0;
    const finalAgrefee = Number(agrefee) || 0;

    const finalTerm = status === "cash" ? null : Number(term) || 0;
    const finalPercentage = status === "cash" ? null : Number(percentage) || 0;
    const finalHireprice = status === "cash" ? null : Number(hireprice) || 0;
    const finalInsamount = status === "cash" ? null : Number(insamount) || 0;
    const finalCondamount = status === "cash" ? null : Number(condamount) || 0;

    const inputData = {
      saleStatus: status,
      saledate,
      productCond,
      cardno: cardno.trim(),
      showRoom,
      cardStatus: {
        type: status === "cash" ? "paid" : "running",
        staff: null,
        paidDate: status === "cash" ? new Date() : null,
        paidDiscount: null,
        seizedDate: null,
        seizedCost: 0,
        docStatus: null,
        docDate: null,
        coments: null,
      },
      customerInfo,
      leadsId: customerInfo?._id,
      productInfo: {
        type,
        typeCode: productType?.sku || "",
        models,
        engine,
        motorNumber,
        chassis,
        color,
        btyCode,
        ampereAh,
        voltage,
        stockId,
        ...(batteryStockId
          ? { batteryStockId, batteryType, batteryModel }
          : {}),
      },
      accountInfo: {
        saleprice: finalSalePrice,
        dpamount: finalDp,
        term: finalTerm,
        percentage: finalPercentage,
        insdate,
        hireprice: finalHireprice || 0,
        insamount: finalInsamount,
        conddate,
        condamount: finalCondamount,
        agrefee: finalAgrefee,
      },
      installment: {},
    };

    postData(inputData);
  };

  // Filtered product & stock lists
  const filteredModel = productType
    ? product?.data?.filter((prod) => {
        const pt = (prod?.typeCode || prod?.prodType || "").toLowerCase();
        return (
          pt === typeCode.toLowerCase() ||
          pt === (productType?.name || "").toLowerCase()
        );
      }) || []
    : [];

  const matchesModelStock = (st, targetModel) => {
    if (!st || !targetModel) return false;
    const qty = st.quantity === undefined ? 1 : Number(st.quantity);
    if (qty <= 0) return false;
    const codeMatch =
      st.modelCode &&
      targetModel.sku &&
      st.modelCode.toLowerCase() === targetModel.sku.toLowerCase();
    const nameMatch =
      !st.modelCode &&
      st.modelName &&
      targetModel.modelName &&
      st.modelName.toLowerCase() === targetModel.modelName.toLowerCase();
    return Boolean(codeMatch || nameMatch);
  };

  const formatStockItem = (st) => ({
    ...st,
    abtLabel: `${st.ampereAh || ""} / ${st.voltage || ""} - ${st.modelName || ""} (মজুদ: ${st.quantity ?? 1})`,
    batteryLabel: `${st.categories || ""} | ${st.modelName || ""} | ${st.ampereAh || ""}/${st.voltage || ""}${st.btyCode ? ` | ${st.btyCode}` : ""} (মজুদ: ${st.quantity ?? 1})`,
  });

  const filteredStock = model
    ? (stock?.data || [])
        .filter((st) => matchesModelStock(st, model))
        .map(formatStockItem)
    : [];

  const ebbModels =
    product?.data?.filter(
      (prod) => (prod?.typeCode || prod?.prodType || "").toUpperCase() === "EBB",
    ) || [];

  const filteredEbbStock = ebbModel
    ? (stock?.data || []).filter((st) => matchesModelStock(st, ebbModel))
    : [];

  const combinedBatteryStock = (stock?.data || [])
    .filter((st) => {
      const qty = st.quantity === undefined ? 1 : Number(st.quantity);
      const cat = (st.categories || st.stock || "").toUpperCase();
      return ["ABT", "LBT"].includes(cat) && qty > 0;
    })
    .map(formatStockItem);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <Toast ref={toast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <AppIcon
              className={`${status === "cash" ? "shopping-cart text-emerald-600" : "percentage text-blue-600"} text-xl`}
            />
            {status === "cash"
              ? "নতুন নগদ বিক্রয় (Cash Sale)"
              : "কিস্তিতে বিক্রয় (Hire Purchase / Credit Sale)"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            ধাপে ধাপে তথ্য পূরণ করুন — আপনার তথ্য স্বয়ংক্রিয়ভাবে ড্রাফট হিসেবে সংরক্ষিত থাকে
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearDraft}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer"
          >
            <AppIcon className="refresh text-xs" />
            ড্রাফট মুছুন
          </button>
          <Link
            to={`/customer/${status === "cash" ? "paid" : "running"}`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <AppIcon className="arrow-left text-xs" />
            বিক্রয় তালিকা
          </Link>
        </div>
      </div>

      {/* Stepper */}
      <div className="bg-white dark:bg-gray-900/95 rounded-xl border border-gray-200 dark:border-gray-800 p-4 mb-5 shadow-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map((s) => {
            const isActive = step === s.id;
            const isDone = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStepClick(s.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isActive
                    ? "border-blue-500 bg-blue-50/70 text-blue-700"
                    : isDone
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-700"
                      : "border-gray-200 bg-gray-50/40 text-gray-500 hover:bg-gray-50"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {isDone ? "✓" : s.id}
                </span>
                <span className="text-xs sm:text-sm font-semibold truncate">
                  {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white dark:bg-gray-900/95 rounded-xl shadow-sm border border-gray-200 dark:border-gray-900/95 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
          {step === 1 && (
            <SaleCustomerSection
              saledate={saledate}
              setSaleDate={setSaleDate}
              proCond={proCond}
              setProCond={setProCond}
              showroom={showroom}
              onShowroomChange={handleShowroomChange}
              allShowroom={allShowroom}
              cardno={cardno}
              setCardno={setCardno}
              customerInfo={customerInfo}
              setCustomerInfo={setCustomerInfo}
              leads={leads?.data || []}
              formattedAddress={formatCustomerAddress(customerInfo?.address)}
            />
          )}

          {step === 2 && (
            <SaleVehicleSection
              status={status}
              proTypeList={proTypeList}
              productType={productType}
              setProductType={setProductType}
              model={model}
              setModel={setModel}
              selectedEnCn={selectedEnCn}
              setSelectedEnCn={setSelectedEnCn}
              ebbModel={ebbModel}
              setEbbModel={setEbbModel}
              selectedEbbStock={selectedEbbStock}
              setSelectedEbbStock={setSelectedEbbStock}
              selectedBatteryStock={selectedBatteryStock}
              setSelectedBatteryStock={setSelectedBatteryStock}
              setSaleprice={setSaleprice}
              filteredModel={filteredModel}
              filteredStock={filteredStock}
              ebbModels={ebbModels}
              filteredEbbStock={filteredEbbStock}
              combinedBatteryStock={combinedBatteryStock}
            />
          )}

          {step === 3 && (
            <SalePricingSection
              status={status}
              saleprice={saleprice}
              setSaleprice={setSaleprice}
              dpamount={dpamount}
              setDpamount={setDpamount}
              agrefee={agrefee}
              setAgrefee={setAgrefee}
              term={term}
              setTerm={setTerm}
              percentage={percentage}
              setPercentage={setPercentage}
              hireprice={hireprice}
              setHireprice={setHireprice}
              insamount={insamount}
              setInsamount={setInsamount}
              condamount={condamount}
              setCondamount={setCondamount}
              saledate={saledate}
              insdate={insdate}
              setInsdate={setInsdate}
              conddate={conddate}
              setConddate={setConddate}
              maxInsDate={addDaysToDate(saledate, 29)}
            />
          )}

          {step === 4 && (
            <SaleReviewSection
              status={status}
              saledate={saledate}
              proCond={proCond}
              showroom={showroom}
              cardno={cardno}
              customerInfo={customerInfo}
              formattedAddress={formatCustomerAddress(customerInfo?.address)}
              productType={productType}
              isEbk={isEbk}
              model={model}
              selectedEnCn={selectedEnCn}
              ebbModel={ebbModel}
              selectedEbbStock={selectedEbbStock}
              selectedBatteryStock={selectedBatteryStock}
              saleprice={saleprice}
              dpamount={dpamount}
              condamount={condamount}
              agrefee={agrefee}
              percentage={percentage}
              term={term}
              hireprice={hireprice}
              insamount={insamount}
              insdate={insdate}
              conddate={conddate}
              onEditStep={(target) => setStep(target)}
            />
          )}

          {/* Wizard Navigation Actions */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-gray-100">
            <div>
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <AppIcon className="arrow-left text-xs" />
                  পূর্ববর্তী ধাপ
                </button>
              ) : (
                <Link
                  to={`/customer/${status === "cash" ? "paid" : "running"}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  বাতিল
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3">
              {step < 4 ? (
                <button
                  key="next-step-btn"
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all cursor-pointer"
                >
                  {step === 3 ? "তথ্য যাচাই করুন" : "পরবর্তী ধাপ"}
                  <AppIcon className="arrow-right text-xs" />
                </button>
              ) : (
                <button
                  key="submit-sale-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className={`inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white ${
                    status === "cash"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  } rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
                >
                  {isSubmitting ? (
                    <>
                      <AppIcon className="animate-spin spinner text-sm" />
                      বিক্রয় সম্পন্ন হচ্ছে...
                    </>
                  ) : (
                    <>
                      <AppIcon className="check text-sm" />
                      বিক্রয় সম্পন্ন করুন
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SaleForm;
