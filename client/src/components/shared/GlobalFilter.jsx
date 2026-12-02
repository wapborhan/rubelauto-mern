import { useState } from "react";
import AppIcon from "./AppIcon";

const GlobalFilter = ({ filters, setFilters }) => {
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    const _filters = { ...filters };
    if (_filters.global) {
      _filters.global.value = value;
    }
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  return (
    <div className="relative flex w-full max-w-xs">
      <AppIcon className="search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none" />
      <input
        type="text"
        value={globalFilterValue}
        onChange={onGlobalFilterChange}
        placeholder="Keyword Search"
        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
      />
    </div>
  );
};

export default GlobalFilter;
