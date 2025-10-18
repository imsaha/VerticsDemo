// src/routes/erp/$moduleName/$menuName/$screenCode/add.tsx
import { createFileRoute, useParams } from "@tanstack/react-router";

import {
  inventoryconfigMap,
  inventoryScreenModule,
} from "../../../../../config/inventoryApiConfig";

import {
  purchaseconfigMap,
  purchaseScreenModule,
} from "../../../../../config/purchaseApiConfig";
import { lazy, Suspense, useMemo } from "react";

export const Route = createFileRoute(
  "/erp/$moduleName/$menuName/$screenCode/add"
)({
  component: AddRouteComponent,
});

const configMaps = {
  [inventoryScreenModule]: inventoryconfigMap,
  [purchaseScreenModule]: purchaseconfigMap,
} as const;

type ModuleName = keyof typeof configMaps;

function getConfig<M extends ModuleName>(
  moduleName: M,
  screenCode: string
): (typeof configMaps)[M][any] | undefined {
  const key = screenCode.toLowerCase();
  const map = configMaps[moduleName] as Record<
    string,
    (typeof configMaps)[M][any]
  >;
  return map[key];
}

function AddRouteComponent() {
  const storedModuleName = localStorage.getItem("currentModuleName");

  //const menuName = localStorage.getItem('currentMenuName');
  const { moduleName, screenCode } = useParams({
    from: "/erp/$moduleName/$menuName/$screenCode/add",
  });

  if (!storedModuleName || !(storedModuleName in configMaps)) {
    throw new Error(`Unsupported module "${storedModuleName}"`);
  }

  const normalizedModuleName = storedModuleName as ModuleName;
  const config = getConfig(normalizedModuleName, screenCode);

  const FormComponent = config?.formComponent;

  const Component = useMemo(() => {
    if (screenCode === "grn") {
      return lazy(
        () => import("../../../../../pages/Inventory/Master/GrnForm")
      );
    }

    return lazy(
      () => import("../../../../../pages/Inventory/Master/ItemMasterForm")
    );
  }, [screenCode]);

  return (
    <div className="p-4">
      {FormComponent ? (
        <>
          {/* <h2 className="text-lg font-semibold mb-4">Add {config.title}</h2> */}
          <FormComponent />
        </>
      ) : (
        <p>
          No form found for <strong>{screenCode}</strong>.
        </p>
      )}

      <Suspense fallback={<div>Loading...</div>}>
        <Component />
      </Suspense>
    </div>
  );
}
