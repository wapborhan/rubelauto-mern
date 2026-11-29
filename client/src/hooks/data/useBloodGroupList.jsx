const BLOOD_GROUP_LIST = [
  { name: "A+", bn_name: "এ পজিটিভ (A+)", code: "A+" },
  { name: "A-", bn_name: "এ নেগেটিভ (A-)", code: "A-" },
  { name: "B+", bn_name: "বি পজিটিভ (B+)", code: "B+" },
  { name: "B-", bn_name: "বি নেগেটিভ (B-)", code: "B-" },
  { name: "O+", bn_name: "ও পজিটিভ (O+)", code: "O+" },
  { name: "O-", bn_name: "ও নেগেটিভ (O-)", code: "O-" },
  { name: "AB+", bn_name: "এবি পজিটিভ (AB+)", code: "AB+" },
  { name: "AB-", bn_name: "এবি নেগেটিভ (AB-)", code: "AB-" },
];

const useBloodGroupList = () => [BLOOD_GROUP_LIST];

export default useBloodGroupList;
