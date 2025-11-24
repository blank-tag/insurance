import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useBankTheme } from "@/contexts/BankThemeContext";
import { useEffect, useState } from "react";
import { nameToInitials } from "@/lib/utils";

interface UserData {
  sub?: number;
  name?: string;
  email?: string;
  bankName?: string;
}

export function Header() {
  const { logout } = useBankTheme();
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user from localStorage:", error);
      }
    }
  }, []);

  // Derive display info
  const bankName = user?.bankName || "Admin";
  const userName = user?.name || "Manager";
  const bankInitial = bankName.charAt(0).toUpperCase();
  const emailDomain =
    bankName?.toLowerCase().replace(/\s+/g, "").replace("bank", "") ||
    "company";
  const initials = nameToInitials(userName);

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 sm:px-6 gap-2 sm:gap-4">
        {/* Sidebar Trigger */}
        <SidebarTrigger />

        {/* Title */}
        <div className="flex items-center gap-3">
          <h1 className="text-lg sm:text-xl font-semibold text-foreground hidden sm:block">
            Insurance Collection Portal
          </h1>
          <h1 className="text-sm font-semibold text-foreground sm:hidden">
            {userName}
          </h1>
        </div>

        <div className="flex-1" />

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Bank Manager Info */}
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-sm font-medium text-primary-foreground">
                {initials}
              </span>
              {/* <h1 className="text-sm font-semibold text-foreground sm:hidden">
                {userName}
              </h1> */}
            </div>
            <div className="flex flex-col leading-tight">
              {/* <p className="text-sm font-medium text-foreground">
                {bankName} Manager
              </p> */}
              <h1 className="text-sm font-semibold text-foreground sm:hidden">
                {userName}
              </h1>
              <p className="text-xs text-muted-foreground truncate">
                {user?.email || `manager@${emailDomain}.com`}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            title="Logout"
            className="hover:bg-muted"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
