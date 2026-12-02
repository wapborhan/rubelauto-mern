export const menuData = [
  {
    label: "ড্যাশবোর্ড",
    icon: "pi-chart-bar",
    path: "/dashboard",
  },
  {
    label: "কন্টাক্ট",
    icon: "pi-users",
    subMenu: [
      {
        label: "লিড যোগ করুন",
        path: "/contact/lead/add",
      },
      {
        label: "সাপ্লায়ার যোগ করুন",
        path: "/contact/supplier/add",
      },
      {
        label: "লিড দেখুন",
        path: "/contact/lead/view",
      },
      {
        label: "সাপ্লায়ার দেখুন",
        path: "/contact/supplier/view",
      },
    ],
  },

  {
    label: "প্রোডাক্টস",
    icon: "pi-box",
    subMenu: [
      {
        label: "প্রোডাক্ট যোগ করুন",
        path: "/products/add",
      },
      {
        label: "প্রোডাক্ট দেখুন",
        path: "/products/view",
      },
    ],
  },
  {
    label: "ক্রয়",
    icon: "pi-arrow-circle-up",
    subMenu: [
      {
        label: "ক্রয় করুন",
        path: "/purchase/add",
      },
      {
        label: "সকল ক্রয় দেখুন",
        path: "/purchase/view",
      },
    ],
  },
  {
    label: "বিক্রয়",
    icon: "pi-arrow-circle-down",
    subMenu: [
      {
        label: "বাকিতে বিক্রয়",
        path: "/sale/credit",
      },
      {
        label: "নগদ বিক্রয়",
        path: "/sale/cash",
      },
      {
        label: "বিক্রয় ফেরত",
        path: "/sale/return",
      },
    ],
  },

  {
    label: "কাস্টমার",
    icon: "pi-user",
    subMenu: [
      {
        label: "চলতি",
        path: "/customer/running",
      },

      {
        label: "জব্দকৃত",
        path: "/customer/seized",
      },
      {
        label: "পরিশোধিত",
        path: "/customer/paid",
      },
      {
        label: "ডকুমেন্টস ",
        path: "/documents",
      },
    ],
  },

  {
    label: "পার্টস",
    icon: "pi-wrench",
    subMenu: [
      {
        label: "পার্টস সাপ্লায়ার",
        path: "/contact/supplier/parts/view",
      },
      {
        label: "পার্টস কাস্টমার",
        path: "/parts/customer",
      },
      {
        label: "পার্টস কেনা",
        path: "/purchase/parts/add",
      },
      {
        label: "কেনা পার্টসের তালিকা",
        path: "/purchase/parts/view",
      },
    ],
  },
  {
    label: "অ্যাকাউন্টস",
    icon: "pi-user",
    subMenu: [
      {
        label: "আয় যোগ করুন",
        path: "/account/income/add",
      },
      {
        label: "খরচ যোগ করুন",
        path: "/account/cost/add",
      },
      {
        label: "আয়ের তালিকা",
        path: "/account/income/view",
      },

      {
        label: "খরচের তালিকা",
        path: "/account/cost/view",
      },
      {
        label: "অ্যাকাউন্টের তালিকা",
        path: "/account/list",
      },
      {
        label: "ব্যালেন্স ট্রান্সফার",
        path: "/account/transfer",
      },
    ],
  },

  {
    label: "রিপোর্ট",
    icon: "pi-database",
    subMenu: [
      {
        label: "গ্রাহকের বকেয়া",
        path: "/customer/due/cardno",
      },
    ],
  },
  {
    label: "অ্যাপ সেটিংস",
    icon: "pi-cog",
    subMenu: [
      {
        label: "শোরুম যোগ করুন",
        path: "/showroom/add",
      },
      {
        label: "শোরুমের তালিকা",
        path: "/showroom/list",
      },
      {
        label: "কর্মচারিবৃন্দ",
        path: "/staff",
      },
    ],
  },
];
