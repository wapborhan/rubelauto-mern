import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const incomeApi = createApi({
  reducerPath: "incomeApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_BASE_URL}/api`,
  }),
  endpoints: (builder) => ({
    setIncome: builder.mutation({
      query: (post) => ({
        url: `/income`,
        method: "POST",
        body: post,
      }),
    }),
    getIncome: builder.query({
      query: (arg) => {
        const rawShowRoom = typeof arg === "object" ? arg?.showRoom : arg;
        const showRoom = rawShowRoom?._id || rawShowRoom || "";
        const userType = typeof arg === "object" ? arg?.userType : undefined;
        return `/income?showroom=${showRoom}${
          userType ? `&userType=${userType}` : ""
        }`;
      },
    }),
  }),
});

export const { useGetIncomeQuery, useSetIncomeMutation } = incomeApi;

export default incomeApi;
