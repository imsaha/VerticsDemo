import React from "react";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { Provider } from "react-redux";
import { store } from "./store";
import { routeTree } from "./routeTree.gen";
import "./i18n";
import "./utils/axiosInterceptor";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "./contexts/ConfigProvider";

const queryClient = new QueryClient();

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function App() {
  const {} = useAuth();
  return (
    <ConfigProvider
      client={queryClient}
      config={{
        inventory: {
          title: "Inventory",
          path: "/inventory",
          screens: {
            list: {
              title: "Item Master",
              path: "/item-master",
            },
            add: {
              title: "Add Item",
              path: "/item-master/add",
              isPopup: true,
            },
            edit: {
              title: "Edit Item",
              path: "/item-master/:id/edit",
              isPopup: true,
            },
          },
        },
      }}
    >
      <Provider store={store}>
        <RouterProvider router={router} context={{}} />
      </Provider>
    </ConfigProvider>
  );
}

export default App;
