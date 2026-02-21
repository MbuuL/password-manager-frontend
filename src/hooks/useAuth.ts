import { useMutation, useQuery } from "@tanstack/react-query";
import type { UseNavigateResult } from "@tanstack/react-router";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3002";

export function useMe() {
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const res = await fetch(`${BACKEND_URL}/api/v1/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        localStorage.removeItem("token");
        throw new Error("Unauthorized");
      }
      return res.json() as Promise<{ userId: string; username: string }>;
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  return { me: data, isLoadingMe: isLoading };
}

export function useRegister({
  navigate,
}: {
  navigate: UseNavigateResult<string>;
}) {
  const {
    mutate: register,
    status: registerStatus,
    error: registerError,
  } = useMutation({
    mutationFn: async (data: {
      username: string;
      password: string;
      confirmPassword: string;
    }) => {
      const response = await fetch(`${BACKEND_URL}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const responseData = await response.json();
      if (!response.ok) {
        throw new Error(responseData.message || "Registration failed");
      }
      return responseData;
    },
    onSuccess: () => {
      navigate({ to: "/auth/login" });
    },
    onError: (error) => {
      alert(
        `Registration failed: ${error instanceof Error ? error.message : error}`,
      );
    },
  });

  return {
    register,
    registerStatus,
    registerError,
  };
}

export function useLogin({
  navigate,
}: {
  navigate: UseNavigateResult<string>;
}) {
  const {
    mutate: login,
    data: loginData,
    status: loginStatus,
    error: loginError,
  } = useMutation({
    mutationFn: async (data: {
      username: string;
      password: string;
      rememberMe: boolean;
    }) => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const responseData = await response.json();
        if (!response.ok) {
          throw new Error(responseData.message || "Login failed");
        }
        return responseData;
      } catch (error) {}
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      navigate({ to: "/home" });
    },
    onError: (error) => {
      alert(`Login failed: ${error instanceof Error ? error.message : error}`);
    },
  });

  return {
    login,
    loginData,
    loginStatus,
    loginError,
  };
}
