import {
  createRootRoute,
  createRootRouteWithContext,
  Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import AdminLayout from "../layouts/AdminLayout";

type RootState = {
  isAuthenticated: boolean;
};

export const Route = createRootRouteWithContext<RootState>()({
  component: () => (
    <>
      <AdminLayout>
        <Outlet />
      </AdminLayout>
      <TanStackRouterDevtools />
    </>
  ),
});
