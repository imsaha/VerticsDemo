import { createFileRoute, redirect } from "@tanstack/react-router";
import { store } from "../store";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    const state = store.getState();
    // if (state.auth.isAuthenticated) {
    //   throw redirect({ to: "/dashboard" });
    // } else {
    throw redirect({ to: "/login" });
    //}
  },
});
