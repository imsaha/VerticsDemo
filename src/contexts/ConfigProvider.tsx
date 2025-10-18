import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import axios from "axios";
import { get } from "lodash";
import { createContext, PropsWithChildren, useContext } from "react";

export type BaseScreenConfig<TMeta = unknown> = {
  title: string;
  path?: string;
  isPopup?: boolean;
  meta?: TMeta;
};

export type BaseModuleConfig = BaseScreenConfig & {
  screens: {
    list?: BaseScreenConfig;
    add?: BaseScreenConfig;
    edit?: BaseScreenConfig;
    delete?: BaseScreenConfig;
    [key: string]: BaseScreenConfig | undefined;
  };
};

type ConfigProviderProps<TConfig extends Record<string, BaseModuleConfig>> =
  PropsWithChildren<{
    config: TConfig;
    client: QueryClient;
  }>;

type Module<T extends ConfigProviderProps<Record<string, BaseModuleConfig>>> =
  keyof T["config"];

type ConfigContextState = {
  getModuleConfig: (moduleId: Module) => {
    useGetListQuery: <T>(
      params?: Record<string, unknown>
    ) => ReturnType<typeof useQuery<T>>;
    useGetByIdQuery: <T>(id: string | number) => ReturnType<typeof useQuery<T>>;
  };
};

const ConfigContext = createContext<ConfigContextState>(
  {} as ConfigContextState
);

export type ModuleScreen = "list" | "add" | "edit" | "delete" | string;

export function ConfigProvider<
  TConfig extends Record<string, BaseModuleConfig>,
>(props: ConfigProviderProps<TConfig>) {
  const { config, children, client } = props;

  const getModuleConfig = (moduleId: Module<ConfigProviderProps<TConfig>>) => {
    const module = config[moduleId];

    function useGetListQuery<T>(params?: Record<string, unknown>) {
      return useQuery<T>({
        queryKey: [moduleId, "list", params],
        queryFn: async () => {
          const response = await axios.get(module.screens.list?.path || "", {
            params,
          });
          return response.data;
        },
        enabled: !!module.screens.list,
      });
    }

    function useGetByIdQuery<T>(id: string | number) {
      return useQuery<T>({
        queryKey: [moduleId, "getById", id],
        queryFn: async () => {
          const response = await axios.get(
            module.screens.edit?.path ? `${module.screens.edit.path}/${id}` : ""
          );
          return get(response, "data", null);
        },
        enabled: !!(module.screens.edit && id),
      });
    }

    return {
      useGetListQuery,
      useGetByIdQuery,
    };
  };

  return (
    <QueryClientProvider client={client}>
      <ConfigContext.Provider
        value={{
          getModuleConfig,
        }}
      >
        {children}
      </ConfigContext.Provider>
    </QueryClientProvider>
  );
}

export function useConfig(module: Module<ConfigProviderProps<any>>) {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within a ConfigProvider");
  }
  const moduleConfig = context.getModuleConfig(module);
  if (!moduleConfig) {
    throw new Error(`No config found for module: ${module}`);
  }
  return moduleConfig;
}
