import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const showroomApi = createApi({
  reducerPath: "showroomApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_BASE_URL}/api`,
  }),
  tagTypes: ["Showroom"],
  endpoints: (builder) => ({
    setShowroom: builder.mutation({
      query: (post) => ({
        url: `/showroom`,
        method: "POST",
        body: post,
      }),
      invalidatesTags: ["Showroom"],
    }),
    setUpdateShowroom: builder.mutation({
      query: ({ id, inputData }) => ({
        url: `/showroom/${id}`,
        method: "PATCH",
        body: inputData,
      }),
      invalidatesTags: ["Showroom"],
    }),
    getSingleShowroom: builder.query({
      query: (id) => `/showroom/${id}`,
      providesTags: ["Showroom"],
    }),
    getShowroom: builder.query({
      query: () => `/showroom`,
      transformResponse: (response) => {
        if (!response || !response.data) {
          return [];
        }
        return response.data;
      },
      providesTags: ["Showroom"],
    }),
  }),
});

export const {
  useSetShowroomMutation,
  useSetUpdateShowroomMutation,
  useGetSingleShowroomQuery,
  useGetShowroomQuery,
} = showroomApi;

export default showroomApi;
