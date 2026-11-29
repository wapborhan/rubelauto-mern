/**
 * Bangladeshi mobile number validation helpers.
 * Accepts 11-digit local numbers (013-019) with optional +88 or 88 prefix.
 */

export const BD_MOBILE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export const BD_MOBILE_ERROR_MSG =
  "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)";

export const normalizeBdMobile = (value) =>
  String(value || "").replace(/[\s-]/g, "");

export const isValidBdMobile = (value) =>
  BD_MOBILE_REGEX.test(normalizeBdMobile(value));

/**
 * React Hook Form validation rule for Bangladeshi mobile numbers.
 */
export const bdMobileRegisterRule = (required = true) => ({
  ...(required ? { required: "মোবাইল নম্বর আবশ্যক" } : {}),
  validate: (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed && !required) return true;
    return isValidBdMobile(trimmed) || BD_MOBILE_ERROR_MSG;
  },
});

/**
 * Validate mobile field in native form submit handlers and show a Toast warning on failure.
 * Returns true if valid, false otherwise.
 */
export const validateBdMobileOrToast = (
  toastRef,
  value,
  { required = true, label = "মোবাইল নম্বর" } = {},
) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) {
    if (!required) return true;
    toastRef.current?.show({
      severity: "warn",
      summary: "সতর্কতা",
      detail: `${label} আবশ্যক`,
      life: 3000,
    });
    return false;
  }
  if (!isValidBdMobile(trimmed)) {
    toastRef.current?.show({
      severity: "warn",
      summary: "সতর্কতা",
      detail: `${label}: ${BD_MOBILE_ERROR_MSG}`,
      life: 3000,
    });
    return false;
  }
  return true;
};
