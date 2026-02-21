import { useEffect } from "react";
import { Outlet, createRootRoute, useNavigate } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundRedirect,
});

function NotFoundRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const to = localStorage.getItem("token") ? "/home" : "/auth/login";
    navigate({ to });
  }, [navigate]);

  return null;
}

function RootComponent() {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate({ to: "/home" });
      return;
    }
    navigate({ to: "/auth/login" });
  }, [navigate, localStorage]);
  return (
    <>
      <Outlet />
    </>
  );
}
