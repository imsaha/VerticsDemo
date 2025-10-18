import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import baseConfig from "../config/baseConfig";

export interface DefaultCode {
  screenId: string;
  screenCode: string;
  autoDocumentNo: string;
  [key: string]: any;
}

const fetchDefaultData = async (screenId: string): Promise<DefaultCode> => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No token found");

  const res = await axios.get(
    `${baseConfig.baseURL}/api/General/LoadDefaultValues`,
    {
      headers: { Authorization: `Bearer ${token}` },
      params: { screenID: screenId },
    }
  );

  return res.data;
};

export const useLoadDefaultData = (
  screenId: string | null,
  refreshKey: number = 0
) => {
  const enabled = !!screenId;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["defaultData", screenId, refreshKey],
    queryFn: () => fetchDefaultData(screenId!),
    enabled,
    staleTime: 0, // disable stale cache
   // refetchInterval: 50000, // 🔁 auto refetch every 1 minute
    refetchOnWindowFocus: false,
  });

  return {
    loadData: data ?? null,
    loading: isLoading,
    error: isError,
    refetch,
  };
};
