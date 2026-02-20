import { useMutation } from "@tanstack/react-query";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3002";

export function useRegister() {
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
  });

  return {
    register,
    registerStatus,
    registerError,
  };
}

export function useLogin() {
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
  });

  return {
    login,
    loginData,
    loginStatus,
    loginError,
  };
}
