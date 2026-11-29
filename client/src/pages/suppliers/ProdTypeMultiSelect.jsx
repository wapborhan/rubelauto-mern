import { useEffect, useRef, useState } from "react";
import AppIcon from "../../components/shared/AppIcon";

/**
 * Normalize legacy single-string or array prodType values into a string array.
 */
export const normalizeProdTypes = (prodType) => {
  if (Array.isArray(prodType)) {
    return prodType.filter(Boolean);
  }
  if (typeof prodType === "string" && prodType.trim()) {
    return prodType
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * Check if a supplier's prodType (array or legacy string) includes a given type.
 */
export const hasProdType = (prodType, target) => {
  return normalizeProdTypes(prodType).includes(target);
};

/**
 * Reusable Tailwind multi-select dropdown for supplier product/business types.
 */
const ProdTypeMultiSelect = ({ options = [], value = [], onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (name) => {
    if (value.includes(name)) {
      onChange(value.filter((item) => item !== name));
    } else {
      onChange([...value, name]);
    }
  };

  const removeOption = (e, name) => {
    e.stopPropagation();
    onChange(value.filter((item) => item !== name));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full min-h-[38px] px-3 py-1.5 text-sm bg-gray-50/50 border border-gray-300 rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none flex items-center justify-between gap-2 text-left"
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          {value.length === 0 ? (
            <span className="text-gray-400">ব্যবসার ধরণ নির্বাচন করুন</span>
          ) : (
            value.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-md"
              >
                {item}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => removeOption(e, item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      removeOption(e, item);
                    }
                  }}
                  className="hover:text-blue-900 cursor-pointer leading-none"
                  aria-label={`Remove ${item}`}
                >
                  ×
                </span>
              </span>
            ))
          )}
        </div>
        <AppIcon className={`-chevron-down text-xs text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`} />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-1 max-h-56 overflow-y-auto">
          {options.length === 0 ? (
            <div className="px-3 py-2 text-xs text-gray-400">
              কোনো অপশন পাওয়া যায়নি
            </div>
          ) : (
            options.map((type) => {
              const checked = value.includes(type.name);
              return (
                <label
                  key={type.name || type.sku}
                  className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-700 hover:bg-blue-50/60 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOption(type.name)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="flex-1">{type.bn_name || type.name}</span>
                </label>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ProdTypeMultiSelect;
