import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";
// import LoginForm from "../pages/Auth/LoginForm";

const LoginForm = async () => {
  return lazy(() => import("../pages/Auth/LoginForm"));
};

export const Route = createFileRoute("/login")({
  component: LoginForm,
  validateSearch: (param) => {
    if (Number(param.clientId) > 0) {
      return { clientId: Number(param.clientId) };
    }

    return { clientId: undefined };
  },
});
