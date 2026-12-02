import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const customerApi = createApi({
  reducerPath: "customerApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_BASE_URL}/api`,
  }),
  tagTypes: ["Customer"],
  endpoints: (builder) => ({
    setCustomer: builder.mutation({
      query: ({ leadsId, status, data }) => ({
        url: `/customer?leadId=${leadsId}&status=${status}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    setInstallment: builder.mutation({
      query: (data) => ({
        url: `/installment`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    setPaidCustomer: builder.mutation({
      query: ({ cardNo, data }) => ({
        url: `/customer/paid/${cardNo}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    setSeizedCustomer: builder.mutation({
      query: ({ cardNo, data }) => ({
        url: `/customer/seized/${cardNo}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    setReturnCustomer: builder.mutation({
      query: ({ cardNo, data }) => ({
        url: `/customer/return/${cardNo}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    updateCustomer: builder.mutation({
      query: ({ cardNo, data }) => ({
        url: `/customer/update/${cardNo}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    approveDocuments: builder.mutation({
      query: ({ cardNo, data }) => ({
        url: `/customer/approve-documents/${cardNo}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Customer"],
    }),

    setSeizedBack: builder.mutation({
      query: ({ cardno, backData }) => ({
        url: `/customer/seized/${cardno}`,
        method: "PATCH",
        body: backData,
      }),
      invalidatesTags: ["Customer"],
    }),

    setUpdateDocument: builder.mutation({
      query: ({ card, backData }) => ({
        url: `/document/update/${card}`,
        method: "PATCH",
        body: backData,
      }),
      invalidatesTags: ["Customer"],
    }),

    getCustomer: builder.query({
      query: ({ path, showRoom, userType }) => {
        const showRoomId = showRoom?._id || showRoom || "";
        return `/customer/all/${path}?showroom=${showRoomId}${
          userType ? `&userType=${userType}` : ""
        }`;
      },
      providesTags: ["Customer"],
    }),

    getSingleCustomer: builder.query({
      query: (cardNo) => `/customer/${cardNo}`,
      providesTags: ["Customer"],
    }),

    searchCustomerDue: builder.query({
      query: ({ q, showRoom, userType }) => {
        const showRoomId = showRoom?._id || showRoom || "";
        return `/customer/search/due?q=${encodeURIComponent(q || "")}&showroom=${showRoomId}${
          userType ? `&userType=${userType}` : ""
        }`;
      },
      providesTags: ["Customer"],
    }),

    getSingleInstallment: builder.query({
      query: (cardNo) => `/installment/${cardNo}`,
      providesTags: ["Customer"],
    }),
  }),
});

export const {
  useSetCustomerMutation,
  useGetCustomerQuery,
  useSetInstallmentMutation,
  useSetUpdateDocumentMutation,
  useSetSeizedBackMutation,
  useSetSeizedCustomerMutation,
  useSetReturnCustomerMutation,
  useUpdateCustomerMutation,
  useApproveDocumentsMutation,
  useSetPaidCustomerMutation,
  useGetSingleCustomerQuery,
  useLazyGetSingleCustomerQuery,
  useLazySearchCustomerDueQuery,
  useGetSingleInstallmentQuery,
} = customerApi;

export default customerApi;
