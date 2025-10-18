import { createFileRoute, useParams } from '@tanstack/react-router'
import {inventoryconfigMap,inventoryScreenModule}  from '../../../../../config/inventoryApiConfig';
export const Route = createFileRoute(
  '/erp/$moduleName/$menuName/$screenCode/grnlist',
)({
  component: RouteComponent,
})

const configMaps = {
  [inventoryScreenModule]: inventoryconfigMap,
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

function RouteComponent() {
//   return <div>Hello "/erp/$moduleName/$menuName/$screenCode/invoice"!</div>
const storedModuleName = localStorage.getItem('currentModuleName');

    //const menuName = localStorage.getItem('currentMenuName');
   const { moduleName,screenCode } = useParams({ from: '/erp/$moduleName/$menuName/$screenCode/grnlist' });
    if (!storedModuleName || !(storedModuleName in configMaps)) {
      throw new Error(`Unsupported module "${storedModuleName}"`);
    }

    const normalizedModuleName = storedModuleName as ModuleName;
    const config = getConfig(normalizedModuleName, screenCode);


    const GRNListComponent = config?.reflistComponent;
    const refpurchaseScreenCode = config?.refScreenCode ?? screenCode;
    return (
    <div className="p-4">
      {GRNListComponent ? (
        <GRNListComponent refScreenCode={refpurchaseScreenCode} />
      ) : (
        <p>No form found for <strong>{screenCode}</strong>.</p>
      )}
    </div>
  );
}