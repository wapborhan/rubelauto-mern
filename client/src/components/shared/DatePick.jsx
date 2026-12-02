import { useMemo } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import AppIcon from "./AppIcon";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DatePick = ({
  dateValue,
  setDateValue,
  placeHolder = "তারিখ নির্বাচন করুন (dd-mm-yyyy)",
  iconShow = true,
  requir = false,
  required = false,
  isClearable = false,
  minDate,
  maxDate,
  className = "",
}) => {
  const selectedDate = useMemo(() => {
    if (!dateValue) return null;
    if (dateValue instanceof Date) {
      return Number.isNaN(dateValue.getTime()) ? null : dateValue;
    }
    const parsed = new Date(dateValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }, [dateValue]);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const list = [];
    for (let y = 2010; y <= currentYear + 10; y++) {
      list.push(y);
    }
    return list;
  }, []);

  return (
    <div className="relative w-full">
      {iconShow && (
        <AppIcon className="calendar absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none z-10" />
      )}
      <DatePicker
        wrapperClassName="w-full"
        className={`w-full ${iconShow ? "pl-8 pr-3.5" : "px-3.5"} py-2 text-sm bg-gray-50/50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:bg-white dark:focus:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900/40 transition-all outline-none ${className}`}
        placeholderText={placeHolder}
        selected={selectedDate}
        onChange={(date) => setDateValue(date)}
        dateFormat="dd-MM-yyyy"
        required={Boolean(required || requir)}
        isClearable={isClearable}
        minDate={minDate}
        maxDate={maxDate}
        todayButton="আজ (Today)"
        autoComplete="off"
        popperClassName="z-50"
        renderCustomHeader={({
          date,
          changeYear,
          changeMonth,
          decreaseMonth,
          increaseMonth,
          prevMonthButtonDisabled,
          nextMonthButtonDisabled,
        }) => (
          <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-gray-50 border-b border-gray-200">
            <button
              type="button"
              onClick={decreaseMonth}
              disabled={prevMonthButtonDisabled}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 cursor-pointer transition-colors"
              aria-label="Previous Month"
            >
              <AppIcon className="chevron-left text-[11px]" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                className="px-2 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-md text-gray-700 outline-none focus:border-blue-500 cursor-pointer"
                value={MONTHS[date.getMonth()]}
                onChange={({ target: { value } }) =>
                  changeMonth(MONTHS.indexOf(value))
                }
              >
                {MONTHS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <select
                className="px-2 py-1 text-xs font-semibold bg-white border border-gray-300 rounded-md text-gray-700 outline-none focus:border-blue-500 cursor-pointer"
                value={date.getFullYear()}
                onChange={({ target: { value } }) => changeYear(Number(value))}
              >
                {years.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={increaseMonth}
              disabled={nextMonthButtonDisabled}
              className="w-7 h-7 flex items-center justify-center rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-40 cursor-pointer transition-colors"
              aria-label="Next Month"
            >
              <AppIcon className="chevron-right text-[11px]" />
            </button>
          </div>
        )}
      />
    </div>
  );
};

export default DatePick;
