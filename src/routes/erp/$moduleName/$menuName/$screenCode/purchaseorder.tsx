import { createFileRoute, useParams } from '@tanstack/react-router'
import { purchaseconfigMap, purchaseScreenModule } from '../../../../../config/purchaseApiConfig';

export const Route = createFileRoute(
  '/erp/$moduleName/$menuName/$screenCode/purchaseorder',
)({
  component: RouteComponent,
})

const configMaps = {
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

function RouteComponent() {
//   return <div>Hello "/erp/$moduleName/$menuName/$screenCode/invoice"!</div>
const storedModuleName = localStorage.getItem('currentModuleName');

    //const menuName = localStorage.getItem('currentMenuName');
   const { moduleName,screenCode } = useParams({ from: '/erp/$moduleName/$menuName/$screenCode/purchaseorder' });
    if (!storedModuleName || !(storedModuleName in configMaps)) {
      throw new Error(`Unsupported module "${storedModuleName}"`);
    }

    const normalizedModuleName = storedModuleName as ModuleName;
    const config = getConfig(normalizedModuleName, screenCode);


    const PurchaseFormComponent = config?.refpurchaseFormComponent;
    const refpurchaseScreenCode = config?.refpurchaseScreenCode ?? screenCode;
    return (
    <div className="p-4">
      {PurchaseFormComponent ? (
        <PurchaseFormComponent refpurchaseScreenCode={refpurchaseScreenCode} />
      ) : (
        <p>No form found for <strong>{screenCode}</strong>.</p>
      )}
    </div>
  );
}