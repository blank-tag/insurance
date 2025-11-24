import { UserTable } from "@/components/users/UserTable";

export function UserManagement() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          User Management
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Manage Insurance collection accounts and user data
        </p>
      </div>

      <UserTable />
    </div>
  );
}
