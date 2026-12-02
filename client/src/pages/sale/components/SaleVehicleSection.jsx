import SearchAbleDropDown from "../../../components/shared/SearchAbleDropDown";

const getStockPickerConfig = (typeCode, selectedEnCn) => {
  switch (typeCode) {
    case "MCE":
      return {
        label: "মোটর নম্বর (স্টক থেকে)",
        optLabel: "motorNumber",
        placeHolder: "মোটর নং নির্বাচন করুন",
        previewLabel: "চেসিস নম্বর ও রং",
        previewValue: selectedEnCn
          ? `${selectedEnCn.chassis || ""} (${selectedEnCn.color || ""})`
          : "",
      };
    case "EBB":
      return {
        label: "চেসিস নম্বর (স্টক থেকে)",
        optLabel: "chassis",
        placeHolder: "চেসিস নং নির্বাচন করুন",
        previewLabel: "রং (Color)",
        previewValue: selectedEnCn?.color || "",
      };
    case "ABT":
      return {
        label: "ব্যাটারি স্টক (Ah / Voltage)",
        optLabel: "abtLabel",
        placeHolder: "ব্যাটারি নির্বাচন করুন",
        previewLabel: "মডেল ও মজুদ পরিমাণ",
        previewValue: selectedEnCn
          ? `${selectedEnCn.modelName || ""} (মজুদ: ${selectedEnCn.quantity ?? 1})`
          : "",
      };
    case "LBT":
      return {
        label: "ব্যাটারি কোড (BTY Code)",
        optLabel: "btyCode",
        placeHolder: "BTY Code নির্বাচন করুন",
        previewLabel: "অ্যাম্পিয়ার, ভোল্টেজ ও মডেল",
        previewValue: selectedEnCn
          ? `${selectedEnCn.ampereAh || ""} / ${selectedEnCn.voltage || ""} (${selectedEnCn.modelName || ""})`
          : "",
      };
    default:
      return {
        label: "ইঞ্জিন নম্বর (স্টক থেকে)",
        optLabel: "engine",
        placeHolder: "ইঞ্জিন নং নির্বাচন করুন",
        previewLabel: "চেসিস নম্বর ও রং",
        previewValue: selectedEnCn
          ? `${selectedEnCn.chassis || ""} (${selectedEnCn.color || ""})`
          : "",
      };
  }
};

const SaleVehicleSection = ({
  status,
  proTypeList,
  productType,
  setProductType,
  model,
  setModel,
  selectedEnCn,
  setSelectedEnCn,
  ebbModel,
  setEbbModel,
  selectedEbbStock,
  setSelectedEbbStock,
  selectedBatteryStock,
  setSelectedBatteryStock,
  setSaleprice,
  filteredModel,
  filteredStock,
  ebbModels,
  filteredEbbStock,
  combinedBatteryStock,
}) => {
  const typeCode = (productType?.sku || "").toUpperCase();
  const isEbk = typeCode === "EBK";
  const stockPickerConfig = getStockPickerConfig(typeCode, selectedEnCn);

  return (
    <div>
      <div className="flex items-center gap-2 pb-3 mb-5 border-b border-gray-100">
        <span className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs">
          ২
        </span>
        <h3 className="text-base font-semibold text-gray-800">
          গাড়ির মডেল ও স্টক নির্বাচন (Vehicle & Inventory Selection)
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            পণ্যের ক্যাটাগরি / টাইপ <span className="text-red-500">*</span>
          </label>
          <select
            value={productType?.sku || ""}
            onChange={(e) => {
              const found = proTypeList?.find(
                (item) => item.sku === e.target.value,
              );
              setProductType(found || null);
              setModel(null);
              setSelectedEnCn(null);
              setEbbModel(null);
              setSelectedEbbStock(null);
              setSelectedBatteryStock(null);
              setSaleprice("");
            }}
            className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
            required
          >
            <option value="">ক্যাটাগরি নির্বাচন করুন</option>
            {(proTypeList || []).map((t) => (
              <option key={t.sku || t.name} value={t.sku}>
                {t.bn_name || t.name}
              </option>
            ))}
          </select>
        </div>

        {isEbk ? (
          <>
            {/* 1. Easybike Body (EBB) Model */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                ইজিবাইক বডি মডেল (EBB) <span className="text-red-500">*</span>
              </label>
              <select
                value={ebbModel?.sku || ""}
                onChange={(e) => {
                  const found = ebbModels.find((m) => m.sku === e.target.value);
                  setEbbModel(found || null);
                  setSelectedEbbStock(null);
                }}
                className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                required
              >
                <option value="">বডি মডেল নির্বাচন করুন</option>
                {ebbModels.map((m) => (
                  <option key={m.sku} value={m.sku}>
                    {m.modelName} ({m.sku})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Easybike Body (EBB) Stock by Chassis */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                বডি চেসিস নম্বর (EBB স্টক){" "}
                <span className="text-red-500">*</span>
              </label>
              <SearchAbleDropDown
                state={selectedEbbStock}
                setState={setSelectedEbbStock}
                data={filteredEbbStock}
                requir={true}
                config={{
                  optLabel: "chassis",
                  placeHolder: "চেসিস নং নির্বাচন করুন",
                }}
                disable={!ebbModel}
              />
            </div>

            {/* EBB Color preview */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                বডির রং (Color)
              </label>
              <input
                type="text"
                value={selectedEbbStock?.color || ""}
                disabled
                placeholder="স্বয়ংক্রিয় নির্বাচন হবে"
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed"
              />
            </div>

            {/* 3. Combined Battery (ABT or LBT) Stock */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                ব্যাটারি নির্বাচন (ABT বা LBT স্টক থেকে){" "}
                <span className="text-red-500">*</span>
              </label>
              <SearchAbleDropDown
                state={selectedBatteryStock}
                setState={setSelectedBatteryStock}
                data={combinedBatteryStock}
                requir={true}
                config={{
                  optLabel: "batteryLabel",
                  placeHolder: "ব্যাটারি (ABT / LBT) নির্বাচন করুন",
                }}
              />
            </div>

            {/* Battery details preview */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                নির্বাচিত ব্যাটারির বিবরণ
              </label>
              <input
                type="text"
                value={
                  selectedBatteryStock
                    ? `${selectedBatteryStock.categories || ""} | ${selectedBatteryStock.modelName || ""} | ${selectedBatteryStock.ampereAh || ""}/${selectedBatteryStock.voltage || ""}${selectedBatteryStock.btyCode ? ` | BTY: ${selectedBatteryStock.btyCode}` : ""}`
                    : ""
                }
                disabled
                placeholder="স্বয়ংক্রিয় নির্বাচন হবে"
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed font-mono"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                গাড়ির মডেল <span className="text-red-500">*</span>
              </label>
              <select
                value={model?.sku || ""}
                onChange={(e) => {
                  const found = filteredModel?.find(
                    (m) => m.sku === e.target.value,
                  );
                  setModel(found || null);
                  setSelectedEnCn(null);
                  const defaultP =
                    status === "cash" ? found?.cashPrice : found?.creditPrice;
                  setSaleprice(defaultP || "");
                }}
                disabled={!productType}
                className="w-full px-3.5 py-2 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                required
              >
                <option value="">মডেল নির্বাচন করুন</option>
                {(filteredModel || []).map((m) => (
                  <option key={m.sku} value={m.sku}>
                    {m.modelName} ({m.sku})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {stockPickerConfig.label}{" "}
                <span className="text-red-500">*</span>
              </label>
              <SearchAbleDropDown
                state={selectedEnCn}
                setState={setSelectedEnCn}
                data={filteredStock}
                requir={true}
                config={{
                  optLabel: stockPickerConfig.optLabel,
                  placeHolder: stockPickerConfig.placeHolder,
                }}
                disable={!model}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {stockPickerConfig.previewLabel}
              </label>
              <input
                type="text"
                value={stockPickerConfig.previewValue}
                disabled
                placeholder="স্বয়ংক্রিয় নির্বাচন হবে"
                className="w-full px-3.5 py-2 text-sm bg-gray-100 border border-gray-200 rounded-lg text-gray-600 outline-none cursor-not-allowed font-mono"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SaleVehicleSection;
