import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import baseConfig from "../config/baseConfig";

interface Permission {
  screenCode: string;
  canView: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  [key: string]: any; // for any additional fields
}

const fetchPermissions = async (): Promise<Permission[]> => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.warn("No token found for permissions fetch");
    return [];
  }

  const res = await axios.get(`${baseConfig.baseURL}/api/Menu/Screenpermissions`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return Array.isArray(res.data) ? res.data : [];
};

const usePermissions = () => {
  const { data: permissions = [], isLoading } = useQuery({
    queryKey: ["permissions"],
    queryFn: fetchPermissions,
    staleTime: 5 * 60 * 1000, // 5 min cache
    retry: 1, // retry once on error
  });

  const getScreenPermission = (screenCode = ""): Permission | undefined => {
    return permissions.find(
      (perm) => perm.screenCode?.toLowerCase() === screenCode.toLowerCase()
    );
  };

  return { permissions, getScreenPermission, loading: isLoading };
};

export default usePermissions;
