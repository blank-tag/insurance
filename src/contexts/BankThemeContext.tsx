/* eslint-disable react-refresh/only-export-components */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { toast } from "@/hooks/use-toast";
import axios from "axios";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export interface BankConfig {
  name: string;
  logo: string;
  theme: "blue" | "orange";
  primaryColor: string;
  accentColor: string;
}

export const BASEURL = import.meta.env.VITE_BASEURL || "http://localhost:3000";

const defaultBank: BankConfig = {
  name: "Liva Insurance",
  logo: "https://livainsurance.om/sites/default/files/2025-08/Logo.png",
  theme: "orange",
  primaryColor: "33 100% 50%",
  accentColor: "210 100% 70%",
};

interface BankThemeContextType {
  currentBank: BankConfig;
  isAuthenticated: boolean;
  login: (credentials: any) => void;
  logout: () => void;
}

const BankThemeContext = createContext<BankThemeContextType | undefined>(
  undefined
);

export const useBankTheme = () => {
  const context = useContext(BankThemeContext);
  if (!context) {
    throw new Error("useBankTheme must be used within a BankThemeProvider");
  }
  return context;
};

export const BankThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const navigate = useNavigate();
  const [currentBank, setCurrentBank] = useState<BankConfig>(defaultBank);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const applyTheme = (bank: BankConfig) => {
    const root = document.documentElement;
    root.style.setProperty("--primary", bank.primaryColor);
    root.style.setProperty("--accent", bank.accentColor);
    root.style.setProperty("--secondary", bank.accentColor);
    root.style.setProperty("--ring", bank.primaryColor);
    root.style.setProperty(
      "--gradient-primary",
      "linear-gradient(135deg, hsl(210 100% 80%), hsl(210 100% 90%))"
    );
    root.style.setProperty(
      "--gradient-hero",
      "linear-gradient(135deg, hsl(210 100% 50%), hsl(210 100% 60%))"
    );
    root.style.setProperty("--primary-foreground", "0 0% 100%");
  };

  const login = async (credentials: any) => {
    try {
      const res = await axios.post(`${BASEURL}/auth/login`, {
        email: credentials.username,
        password: credentials.password,
      });
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setIsAuthenticated(true);
      toast({
        title: "Logged in successfully!",
        description: `Welcome  ${res?.data?.user?.name}`,
        variant: "default",
      });
    } catch (error: any) {
      if (error.response) {
        toast({
          title: error.response.data.message || "Invalid credentials",
          description: "Please check your username and password",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Something went wrong. Please try again later.",
          description: "",
          variant: "destructive",
        });
      }
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    navigate("/");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("isAuthenticated");
  };

  useEffect(() => {
    applyTheme(defaultBank);
    const savedAuth = localStorage.getItem("isAuthenticated");
    if (savedAuth === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("isAuthenticated", isAuthenticated.toString());
  }, [isAuthenticated]);

  return (
    <BankThemeContext.Provider
      value={{
        currentBank,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </BankThemeContext.Provider>
  );
};
