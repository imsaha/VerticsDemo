import {
  createFileRoute,

  useParams,

} from "@tanstack/react-router";

import CommonTable from "../../../../../components/Master/MasterList";
import TransactionList from "../../../../../components/Master/TransactionList";

import {
  purchaseconfigMap,
  purchaseScreenModule,
} from "../../../../../config/purchaseApiConfig";

import {
  inventoryconfigMap,
  inventoryScreenModule,
} from "../../../../../config/inventoryApiConfig";

//import { purchaseconfigMap,purchaseScreenModule } from "../../../../../config/purchaseApiConfig";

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
  const map = configMaps[moduleName] as Record<string, (typeof configMaps)[M][any]>;
  return map[key];
}

// import usePermissions from "../../../../../hooks/usePermissions";

export const Route = createFileRoute("/erp/$moduleName/$menuName/$screenCode/")(
  {
    component: RouteComponent,
  }
);

function RouteComponent() {
  
  const { screenCode } = useParams({
    from: "/erp/$moduleName/$menuName/$screenCode/",
  });
  // const screenType = localStorage.getItem("screenType");
  const storedModuleName = localStorage.getItem("currentModuleName") ?? "";


  const normalizedModuleName = storedModuleName as ModuleName;
  const config = getConfig(normalizedModuleName, screenCode);

  

  const code = screenCode.toLowerCase();
  
  
  const screenId = localStorage.getItem("screenId");
  

  switch (code) {
   
    default:
      if (config?.isCustomList==true) {
        
        const ListForm = config?.listComponent

        return <ListForm />;

      }
      else if (config?.isTransaction==true) {
        return <TransactionList screenCode={code} />;
      }
      else{
         return <CommonTable screenCode={code} />;
      }


  }
}
