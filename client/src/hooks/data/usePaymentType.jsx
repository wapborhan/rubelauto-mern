const PAYMENT_TYPE_LIST = [
  { name: "Cash", bn_name: "নগদ (Cash)", code: "cash" },
  { name: "Bkash", bn_name: "বিকাশ (bKash)", code: "bkash" },
  { name: "Nagad", bn_name: "নগদ অ্যাপ (Nagad)", code: "nagad" },
  { name: "Bank", bn_name: "ব্যাংক (Bank)", code: "bank" },
];

const usePaymentType = () => [PAYMENT_TYPE_LIST];

export default usePaymentType;
