// src/hooks/useModules.ts
import { useQuery } from "@tanstack/react-query";
import baseConfig from "../config/baseConfig";
import type { Module } from "../types/app";

const fetchModules = async (): Promise<Module[]> => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("No token");

  const res = await fetch(`${baseConfig.baseURL}/api/Menu/UserMenu`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch modules");

  return res.json();
};

export const useModules = () =>
  useQuery<Module[]>({
    queryKey: ["userMenuModules"],
    queryFn: fetchModules,
    refetchOnWindowFocus: true,
    refetchInterval: 10000,
  });
