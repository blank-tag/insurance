import { useState } from "react";
import {
  Phone,
  Filter,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  debtAmount: number;
  lastContact: string;
  status: "active" | "contacted" | "paid";
  location: string;
}

const mockUsers: User[] = [
  {
    id: "1",
    name: "John Smith",
    phone: "+1 (555) 123-4567",
    email: "john.smith@email.com",
    debtAmount: 2850.5,
    lastContact: "2024-01-15",
    status: "active",
    location: "New York, NY",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    phone: "+1 (555) 987-6543",
    email: "sarah.johnson@email.com",
    debtAmount: 1200.0,
    lastContact: "2024-01-12",
    status: "contacted",
    location: "Los Angeles, CA",
  },
  {
    id: "3",
    name: "Michael Brown",
    phone: "+1 (555) 456-7890",
    email: "michael.brown@email.com",
    debtAmount: 750.25,
    lastContact: "2024-01-10",
    status: "paid",
    location: "Chicago, IL",
  },
  {
    id: "4",
    name: "Emily Davis",
    phone: "+1 (555) 321-0987",
    email: "emily.davis@email.com",
    debtAmount: 3420.75,
    lastContact: "2024-01-14",
    status: "active",
    location: "Houston, TX",
  },
  {
    id: "5",
    name: "David Wilson",
    phone: "+1 (555) 654-3210",
    email: "david.wilson@email.com",
    debtAmount: 890.3,
    lastContact: "2024-01-11",
    status: "contacted",
    location: "Phoenix, AZ",
  },
];

interface UserTableProps {
  onCallUser?: (userId: string) => void;
  onMassCall?: (userIds: string[]) => void;
}

export function UserTable({ onCallUser, onMassCall }: UserTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredUsers = mockUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map((user) => user.id));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Active
          </Badge>
        );
      case "contacted":
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Contacted
          </Badge>
        );
      case "paid":
        return (
          <Badge
            variant="default"
            className="bg-success text-success-foreground gap-1"
          >
            <CheckCircle2 className="h-3 w-3" />
            Paid
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="text-lg sm:text-xl text-foreground">
            User Management
          </CardTitle>
          <div className="flex items-center gap-2 flex-wrap">
            {selectedUsers.length > 0 && (
              <Button
                onClick={() => onMassCall?.(selectedUsers)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                size="sm"
              >
                <Phone className="h-4 w-4 mr-2" />
                Call Selected ({selectedUsers.length})
              </Button>
            )}
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:max-w-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground min-w-0"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="contacted">Contacted</option>
            <option value="paid">Paid</option>
          </select>
        </div>
      </CardHeader>

      <CardContent className="p-0 sm:p-6">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={
                      selectedUsers.length === filteredUsers.length &&
                      filteredUsers.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="min-w-[120px]">Name</TableHead>
                <TableHead className="min-w-[140px]">Contact</TableHead>
                <TableHead className="min-w-[100px]">Debt Amount</TableHead>
                <TableHead className="min-w-[100px]">Status</TableHead>
                <TableHead className="min-w-[100px] hidden sm:table-cell">
                  Last Contact
                </TableHead>
                <TableHead className="min-w-[120px] hidden md:table-cell">
                  Location
                </TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedUsers.includes(user.id)}
                      onCheckedChange={() => handleSelectUser(user.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">{user.phone}</div>
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    {user.debtAmount.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </TableCell>
                  <TableCell>{getStatusBadge(user.status)}</TableCell>
                  <TableCell className="text-muted-foreground hidden sm:table-cell">
                    {user.lastContact}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden md:table-cell">
                    {user.location}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onCallUser?.(user.id)}>
                          <Phone className="h-4 w-4 mr-2" />
                          Call User
                        </DropdownMenuItem>
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit Information</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
