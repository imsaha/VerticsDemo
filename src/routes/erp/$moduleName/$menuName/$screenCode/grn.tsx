import { createFileRoute, useParams } from '@tanstack/react-router'
import {
  inventoryconfigMap,
  inventoryScreenModule
  ,
} from "../../../../../config/inventoryApiConfig";

export const Route = createFileRoute(
  '/erp/$moduleName/$menuName/$screenCode/grn',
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
  const storedModuleName = localStorage.getItem('currentModuleName');

      //const menuName = localStorage.getItem('currentMenuName');
     const { moduleName,screenCode } = useParams({ from: '/erp/$moduleName/$menuName/$screenCode/grn' });
      if (!storedModuleName || !(storedModuleName in configMaps)) {
        throw new Error(`Unsupported module "${storedModuleName}"`);
      }

      const normalizedModuleName = storedModuleName as ModuleName;
      const config = getConfig(normalizedModuleName, screenCode);


      const FormComponent = config?.refFormComponent;
      const refScreenCode = config?.refScreenCode ?? screenCode;

      const ListComponent =config?.listComponent;
     // const refScreenCode = config?.refScreenCode ?? screenCode;

      return (
      <div className="p-4 space-y-6">
    {FormComponent ? (
      <div>
        {/* <h2 className="text-lg font-semibold mb-4">Add {config.title}</h2> */}
        <FormComponent refScreenCode={refScreenCode} />
      </div>
    ) : (
      <p>No form found for <strong>{screenCode}</strong>.</p>
    )}


  </div>
    );
  }
