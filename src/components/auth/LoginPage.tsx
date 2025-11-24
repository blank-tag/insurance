import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Shield, Users } from "lucide-react";
import { useBankTheme } from "@/contexts/BankThemeContext";
import { z } from "zod";

const loginSchema = z.object({
  // bankCode: z.string().min(1, "Please select a bank"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must be less than 50 characters"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password must be less than 100 characters"),
});

export const LoginPage: React.FC = () => {
  const { login, currentBank } = useBankTheme();
  const [formData, setFormData] = useState({
    // bankCode: '',
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validate form data
      const validatedData = loginSchema.parse(formData);

      setIsLoading(true);

      // Here you would integrate with your backend API
      // For demo purposes, we'll simulate a login
      await new Promise((resolve) => setTimeout(resolve, 1000));

      login({
        username: validatedData.username,
        password: validatedData.password,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          {/* <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-4">
            <Building2 className="w-6 h-6 text-primary-foreground" />
            {currentBank?.logo}
          </div> */}
          <div className="flex items-center justify-center">
            <img src={currentBank?.logo} alt="logo" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">
            Insurance Collection Portal
          </h2>
          {/* <p className="text-muted-foreground mt-2">
            Sign in to your bank's admin portal
          </p> */}
        </div>

        {/* Login Form */}
        <Card className="bg-card/95 backdrop-blur shadow-elevated">
          <CardHeader>
            <CardTitle className="text-center">Welcome Back</CardTitle>
            <CardDescription className="text-center">
              Enter your credentials to access the portal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Bank Selection */}
              {/* <div className="space-y-2">
                <Label htmlFor="bankCode">Bank</Label>
                <Select
                  value={formData.bankCode}
                  onValueChange={(value) =>
                    handleInputChange("bankCode", value)
                  }
                >
                  <SelectTrigger
                    className={errors.bankCode ? "border-destructive" : ""}
                  >
                    <SelectValue placeholder="Select your bank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aaa">AAA Bank</SelectItem>
                    <SelectItem value="bbb">BBB Bank</SelectItem>
                    <SelectItem value="ccc">CCC Bank</SelectItem>
                  </SelectContent>
                </Select>
                {errors.bankCode && (
                  <p className="text-sm text-destructive">{errors.bankCode}</p>
                )}
              </div> */}

              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="Enter your email"
                  value={formData.username}
                  onChange={(e) =>
                    handleInputChange("username", e.target.value)
                  }
                  className={errors.username ? "border-destructive" : ""}
                  maxLength={50}
                />
                {errors.username && (
                  <p className="text-sm text-destructive">{errors.username}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange("password", e.target.value)
                  }
                  className={errors.password ? "border-destructive" : ""}
                  maxLength={100}
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="space-y-2">
            <Shield className="w-6 h-6 mx-auto text-primary" />
            <p className="text-xs text-muted-foreground">Secure Access</p>
          </div>
          <div className="space-y-2">
            <Users className="w-6 h-6 mx-auto text-primary" />
            <p className="text-xs text-muted-foreground">User Management</p>
          </div>
          <div className="space-y-2">
            <Building2 className="w-6 h-6 mx-auto text-primary" />
            <p className="text-xs text-muted-foreground">Multi-Bank Support</p>
          </div>
        </div>
      </div>
    </div>
  );
};
