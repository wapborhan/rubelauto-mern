const INCOME_CAT_LIST = [
  { name: "Name Change", bn_name: "নাম পরিবর্তন", code: "name-change" },
  { name: "Registation", bn_name: "রেজিস্ট্রেশন", code: "registation" },
  { name: "File Deposite", bn_name: "ফাইল জমা", code: "file-deposite" },
  { name: "File Online", bn_name: "ফাইল অনলাইন", code: "online" },
  { name: "Driving Licence", bn_name: "ড্রাইভিং লাইসেন্স", code: "driving" },
  { name: "Learner", bn_name: "লার্নার", code: "learner" },
  { name: "Others", bn_name: "অন্যান্য", code: "others" },
];

const useIncomeCatList = () => [INCOME_CAT_LIST];

export default useIncomeCatList;
