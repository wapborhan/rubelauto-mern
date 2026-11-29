import { useMemo, useState } from "react";
import useDivision from "../../hooks/data/useDivision";
import districts from "../../hooks/data/useDistrict";
import upazilas from "../../hooks/data/useUpazila";
import postcodes from "../../hooks/data/usePostCodes";

const normalizeGeoName = (str) =>
  String(str || "")
    .toLowerCase()
    .replace(/\b(u\.?p\.?o|sadar|ps|thana)\b/g, "")
    .replace(/[^a-z]/g, "")
    .replace(/sh/g, "s")
    .replace(/jh/g, "j")
    .replace(/z/g, "j")
    .replace(/oo/g, "u")
    .replace(/ou/g, "u")
    .replace(/o/g, "a");

const levenshtein = (a, b) => {
  if (!a) return b.length;
  if (!b) return a.length;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
};

/**
 * Cascading Bangladeshi address picker:
 * Division -> District -> Upazila -> Post Office (with Bangla name + custom option) -> Village/Road.
 * Outputs a formatted address string via `onChange` (and optional hidden input `name`).
 */
const AddressPicker = ({
  name,
  value = "",
  onChange,
  required = false,
  label = "ঠিকানা (Address Details)",
}) => {
  const [divisions] = useDivision();

  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const [postOfficeKey, setPostOfficeKey] = useState("");
  const [customPostOffice, setCustomPostOffice] = useState("");
  const [village, setVillage] = useState("");

  const filteredDistricts = useMemo(() => {
    if (!divisionId) return [];
    return districts.filter((d) => d.division_id === divisionId);
  }, [divisionId]);

  const filteredUpazilas = useMemo(() => {
    if (!districtId) return [];
    return upazilas.filter((u) => u.district_id === districtId);
  }, [districtId]);

  const filteredPostOffices = useMemo(() => {
    if (!districtId) return [];
    const byDistrict = postcodes.filter((p) => p.district_id === districtId);
    if (!upazilaId) return byDistrict;

    const selectedUpazila = filteredUpazilas.find((u) => u.id === upazilaId);
    if (!selectedUpazila) return byDistrict;

    const rawTarget = selectedUpazila.name.toLowerCase().trim();
    const normTarget = normalizeGeoName(selectedUpazila.name);

    const exact = byDistrict.filter(
      (p) => (p.upazila || "").toLowerCase().trim() === rawTarget,
    );
    if (exact.length > 0) return exact;

    const fuzzy = byDistrict.filter((p) => {
      const normPoUpz = normalizeGeoName(p.upazila);
      return (
        normPoUpz === normTarget ||
        normPoUpz.includes(normTarget) ||
        normTarget.includes(normPoUpz) ||
        levenshtein(normPoUpz, normTarget) <= 2
      );
    });
    return fuzzy.length > 0 ? fuzzy : byDistrict;
  }, [districtId, upazilaId, filteredUpazilas]);

  const emitAddress = (
    nextDivId,
    nextDistId,
    nextUpzId,
    nextPoKey,
    nextCustomPo,
    nextVillage,
  ) => {
    const divObj = divisions.find((d) => d.id === nextDivId);
    const distObj = districts.find((d) => d.id === nextDistId);
    const upzObj = upazilas.find((u) => u.id === nextUpzId);

    let poLabel = "";
    if (nextPoKey === "__custom__") {
      poLabel = nextCustomPo.trim();
    } else if (nextPoKey) {
      const poObj = postcodes.find(
        (p) => `${p.postOffice}-${p.postCode}` === nextPoKey,
      );
      if (poObj) {
        poLabel = `${poObj.bn_name || poObj.postOffice} (${poObj.postCode})`;
      }
    }

    const parts = [
      nextVillage.trim(),
      poLabel,
      upzObj ? upzObj.bn_name || upzObj.name : "",
      distObj ? distObj.bn_name || distObj.name : "",
      divObj ? divObj.bn_name || divObj.name : "",
    ].filter(Boolean);

    if (onChange) {
      onChange(parts.join(", "));
    }
  };

  const handleDivisionChange = (e) => {
    const nextDivId = e.target.value;
    setDivisionId(nextDivId);
    setDistrictId("");
    setUpazilaId("");
    setPostOfficeKey("");
    setCustomPostOffice("");
    emitAddress(nextDivId, "", "", "", "", village);
  };

  const handleDistrictChange = (e) => {
    const nextDistId = e.target.value;
    setDistrictId(nextDistId);
    setUpazilaId("");
    setPostOfficeKey("");
    setCustomPostOffice("");
    emitAddress(divisionId, nextDistId, "", "", "", village);
  };

  const handleUpazilaChange = (e) => {
    const nextUpzId = e.target.value;
    setUpazilaId(nextUpzId);
    setPostOfficeKey("");
    setCustomPostOffice("");
    emitAddress(divisionId, districtId, nextUpzId, "", "", village);
  };

  const handlePostOfficeChange = (e) => {
    const nextPoKey = e.target.value;
    setPostOfficeKey(nextPoKey);
    if (nextPoKey !== "__custom__") {
      setCustomPostOffice("");
    }
    emitAddress(
      divisionId,
      districtId,
      upazilaId,
      nextPoKey,
      nextPoKey === "__custom__" ? customPostOffice : "",
      village,
    );
  };

  const handleCustomPostOfficeChange = (e) => {
    const nextCustomPo = e.target.value;
    setCustomPostOffice(nextCustomPo);
    emitAddress(
      divisionId,
      districtId,
      upazilaId,
      "__custom__",
      nextCustomPo,
      village,
    );
  };

  const handleVillageChange = (e) => {
    const nextVillage = e.target.value;
    setVillage(nextVillage);
    emitAddress(
      divisionId,
      districtId,
      upazilaId,
      postOfficeKey,
      customPostOffice,
      nextVillage,
    );
  };

  const selectClass =
    "w-full px-3 py-2 text-xs sm:text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900/40 transition-all outline-none disabled:opacity-60 disabled:cursor-not-allowed";

  return (
    <div className="space-y-3">
      {name && <input type="hidden" name={name} value={value || ""} />}

      {label && (
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Division */}
        <div>
          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            বিভাগ (Division)
          </label>
          <select
            value={divisionId}
            onChange={handleDivisionChange}
            required={required && !value}
            className={selectClass}
          >
            <option value="">বিভাগ নির্বাচন করুন</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.bn_name} ({div.name})
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div>
          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            জেলা (District)
          </label>
          <select
            value={districtId}
            onChange={handleDistrictChange}
            disabled={!divisionId}
            className={selectClass}
          >
            <option value="">জেলা নির্বাচন করুন</option>
            {filteredDistricts.map((dist) => (
              <option key={dist.id} value={dist.id}>
                {dist.bn_name} ({dist.name})
              </option>
            ))}
          </select>
        </div>

        {/* Upazila */}
        <div>
          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            উপজেলা / থানা (Upazila)
          </label>
          <select
            value={upazilaId}
            onChange={handleUpazilaChange}
            disabled={!districtId}
            className={selectClass}
          >
            <option value="">উপজেলা নির্বাচন করুন</option>
            {filteredUpazilas.map((upz) => (
              <option key={upz.id} value={upz.id}>
                {upz.bn_name} ({upz.name})
              </option>
            ))}
          </select>
        </div>

        {/* Post Office */}
        <div>
          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            ডাকঘর (Post Office)
          </label>
          <select
            value={postOfficeKey}
            onChange={handlePostOfficeChange}
            disabled={!districtId}
            className={selectClass}
          >
            <option value="">ডাকঘর নির্বাচন করুন</option>
            {filteredPostOffices.map((po, idx) => {
              const key = `${po.postOffice}-${po.postCode}`;
              return (
                <option key={`${key}-${idx}`} value={key}>
                  {po.bn_name
                    ? `${po.bn_name} (${po.postOffice} - ${po.postCode})`
                    : `${po.postOffice} (${po.postCode})`}
                </option>
              );
            })}
            {districtId && (
              <option value="__custom__">অন্যান্য (নিজে লিখুন)</option>
            )}
          </select>
        </div>

        {postOfficeKey === "__custom__" && (
          <div>
            <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
              ডাকঘরের নাম লিখুন
            </label>
            <input
              type="text"
              value={customPostOffice}
              onChange={handleCustomPostOfficeChange}
              placeholder="ডাকঘরের নাম ও কোড লিখুন"
              className={selectClass}
            />
          </div>
        )}

        {/* Village / Road */}
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            গ্রাম / মহল্লা / রোড (Village / Road)
          </label>
          <input
            type="text"
            value={village}
            onChange={handleVillageChange}
            placeholder="গ্রাম, বাড়ি নং বা রোডের নাম লিখুন"
            className={selectClass}
          />
        </div>
      </div>

      {value && (
        <div className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2">
          <span className="font-semibold text-gray-700 dark:text-gray-200">
            নির্বাচিত ঠিকানা:{" "}
          </span>
          <span>{value}</span>
        </div>
      )}
    </div>
  );
};

export default AddressPicker;
