// --- CommonApi.ts ---
//Changed by sujith add QueryKey,UseQueryOptions
import {
  useQuery,
  useMutation,
  QueryKey,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";

import axios from "axios";
import baseConfig from "../config/baseConfig";

type Filters = Record<string, any>;

export const createAPI = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: `${baseConfig.baseURL}/api`,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
};

export const useEntityData = (endpoint: string, page = 1, pageSize = 10) => {
  // Debug
  return useQuery({
    queryKey: [endpoint, page, pageSize],
    queryFn: async () => {
      const res = await createAPI().get(`/${endpoint}`, {
        params: { page, pageSize },
      });

      return res.data;
    },
  });
};

export const useDeleteEntity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      entity,
      id,
    }: {
      entity: string;
      id: string | number;
    }) => {
      const res = await createAPI().delete(`/${entity}/${id}`);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      // Invalidate all queries with entity prefix to catch [entity, page, pageSize]
      queryClient.invalidateQueries({
        queryKey: [variables.entity],
        exact: false,
      });
    },
  });
};

// CommonApi.ts
export const useSaveEntity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ addpoint, data }: { addpoint: string; data: any }) => {
      const api = createAPI();
      const res = await api.post(`/${addpoint}`, data);
      return res.data;
    },
    onSuccess: (_data, variables) => {
      // Invalidate all queries that start with [addpoint]
      queryClient.invalidateQueries({
        queryKey: [variables.addpoint],
        exact: false,
      });
    },
  });
};



type EditEntityParams<T> =
  {
    entity: string;
    id: string | number;
    data: T;
  }


// Edit/update entity
export const useEditEntity = <TData, T>(props: {
  onSuccess?: (data: TData) => void;
}) => {
  const queryClient = useQueryClient();
  return useMutation<TData, Error, EditEntityParams<T>>({
    mutationFn: async ({
      entity,
      id,
      data,
    }: EditEntityParams<T>) => {
      const res = await createAPI().put<TData>(`/${entity}/${id}`, data);
      return res.data;
    },
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: [variables.entity] });
      props.onSuccess?.(_data);
    },
  });
};

export const useGetEntityById = (
  entity: string,
  id: string | number,
  enabled = false
) => {
  return useQuery({
    queryKey: [entity, "getById", id],
    queryFn: async () => {
      const res = await createAPI().get(`/${entity}/${id}`);
      return res.data;
    },
    enabled, // Only run manually
  });
};

export const fetchEntityById = async (
  allpaged: string,
  id: string | number
) => {
  const res = await createAPI().get(`/${allpaged}/${id}`);
  return res.data;
};
//changed by sujith add options?: UseQueryOptions<any, Error, any, QueryKey> and add return return useQuery({
export const useAllPagedData = (
  allpaged: string,
  page: number = 1,
  pageSize: number = 30,
  searchText: string = "",
  filters: Filters = {},
  fromDate?: string | null,
  toDate?: string | null,
  sortBy: string = "",
  sortDir: "asc" | "desc" = "asc",
  pageType: number = 0,        //  pass 0 (old useAllPagedData) or 1 (old useAllPagedDatas)
  loadPageType: number = 0,

  options?: UseQueryOptions<any, Error, any, QueryKey>
) => {
  const queryKey: QueryKey = [
    allpaged,
    page,
    pageSize,
    searchText,
    filters,
    fromDate,
    toDate,
    sortBy,
    sortDir,
    pageType,
    loadPageType,
  ];

  const queryFn = async () => {
    const res = await createAPI().post(`/${allpaged}`, {
      page,
      pageSize,
      searchText,
      filters,
      fromDate: fromDate || null,
      toDate: toDate || null,
      sortBy,
      sortDir,
      pageType,
      loadPageType,
    });
    return res.data;
  };

  return useQuery({
    queryKey,
    queryFn,
    staleTime: 5000,
    placeholderData: (previousData) => previousData, // keep previous page data
    ...options,
  });
};
