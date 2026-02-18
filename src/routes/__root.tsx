import { useEffect } from "react";
import { Outlet, createRootRoute, useNavigate } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate({ to: "/auth/login" });
  }, [navigate]);
  return (
    <>
      <Outlet />
    </>
  );
}
