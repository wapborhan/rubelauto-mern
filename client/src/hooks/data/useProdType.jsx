const PRO_TYPE_LIST = [
  { name: "Motorcycle Petrol", bn_name: "মোটরসাইকেল পেট্রোল", sku: "MCP" },
  { name: "Motorcycle Electric", bn_name: "মোটরসাইকেল ইলেকট্রিক", sku: "MCE" },
  { name: "Easybike", bn_name: "ইজিবাইক", sku: "EBK" },
  { name: "Easybike Body", bn_name: "ইজিবাইক বডি", sku: "EBB" },
  { name: "Acid Battery", bn_name: "এসিড ব্যাটারি", sku: "ABT" },
  { name: "Lithium Battery", bn_name: "লিথিয়াম ব্যাটারি", sku: "LBT" },
  { name: "LPG", bn_name: "এলপিজি", sku: "LPG" },
  { name: "Parts", bn_name: "পার্টস", sku: "PRT" },
  { name: "Gas", bn_name: "গ্যাস", sku: "GAS" },
];

const useProdType = () => [PRO_TYPE_LIST];

export default useProdType;
