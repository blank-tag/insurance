import {
  Home,
  Users,
  Phone,
  BarChart3,
  Settings,
  CreditCard,
  FileText,
  Building2,
  Upload,
  PhoneCall,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useBankTheme } from "@/contexts/BankThemeContext";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const mainItems = [
  { title: "Dashboard", url: "/", icon: Home },
  // { title: "User Management", url: "/users", icon: Users },
  { title: "Call History", url: "/calls", icon: Phone },
  { title: "Rescheduled calls", url: "/rescheduled-calls", icon: PhoneCall },
  { title: "Customers", url: "/clients", icon: Users },
  { title: "File Upload", url: "/file-upload", icon: Upload },
  // { title: "Analytics", url: "/analytics", icon: BarChart3 },
];

// const administrationItems = [
//   { title: "Payment Gateway", url: "/payment-gateway", icon: CreditCard },
//   { title: "Reports", url: "/reports", icon: FileText },
//   { title: "Settings", url: "/settings", icon: Settings },
// ];

export function AppSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const { currentBank } = useBankTheme();

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };

  const getNavClassName = (path: string) => {
    return isActive(path)
      ? "bg-primary/10 text-primary font-medium border-r-2 border-primary"
      : "text-muted-foreground hover:bg-muted hover:text-foreground";
  };

  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="border-b border-border">
        <div className="flex items-center justify-center gap-3 px-3 py-4">
          {/* <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">
              {currentBank?.logo || "DB"}
            </span>
          </div> */}
          <div>
            <div className=" flex items-center justify-center">
              <img src={currentBank?.logo || "DB"} alt="" className=" h-10" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              {currentBank?.name || "Insurance Collection"}
            </h2>
            <p className="text-xs text-muted-foreground capitalize">
              Insurance Collection Portal
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className={getNavClassName(item.url)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* <SidebarGroup>
          <SidebarGroupLabel>Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {administrationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url}
                      className={getNavClassName(item.url)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup> */}
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <div className="px-3 py-2">
          {/* <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-sm font-medium text-primary-foreground">
                {currentBank?.name
                  ? currentBank.name.charAt(0).toUpperCase()
                  : "A"}
                M
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">
                {currentBank?.name || "Admin"} Manager
              </p>
              <p className="text-xs text-muted-foreground truncate">
                manager@
                {currentBank?.name
                  ?.toLowerCase()
                  .replace(" ", "")
                  .replace("bank", "") || "company"}
                .com
              </p>
            </div>
          </div> */}
          <div className="text-right">
            <p className="flex text-nowrap items-center justify-end px-6 opacity-50 text-md">
              Powered by{" "}
              <span className="ml-2 font-semibold opacity-50 text-accent">
                <img src="/Avoi_logo.svg" alt="avio logo" />
              </span>
            </p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
