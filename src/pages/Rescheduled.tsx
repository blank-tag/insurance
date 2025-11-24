/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { BASEURL } from "@/contexts/BankThemeContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@/components/ui/table";
import {
  Loader2,
  RefreshCcw,
  Search,
  CalendarDays,
  PhoneCall,
} from "lucide-react";
import { toast } from "sonner";

interface UserInfo {
  customer_name: string;
  phone_number: string;
  due_date: string;
}

interface CallRecord {
  id: string;
  callId: string;
  user: UserInfo;
  calledDate: string;
  newDueDate: string;
  rescheduleReason: string;
}

const Rescheduled: React.FC = () => {
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callingId, setCallingId] = useState<string | null>(null);

  /** 🔄 Fetch data */
  const fetchRescheduledCalls = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${BASEURL}/rescheduled-calls`);
      const formatted =
        Array.isArray(data) && data.length > 0
          ? data.map((call: any) => ({
              ...call,
              user:
                typeof call.user === "string"
                  ? JSON.parse(call.user)
                  : call.user ?? {},
            }))
          : [];
      console.log(formatted);
      setCalls(
        formatted.sort(
          (a: any, b: any) =>
            new Date(b.newDueDate).getTime() - new Date(a.newDueDate).getTime()
        )
      );
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to fetch rescheduled calls");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRescheduledCalls();
  }, [fetchRescheduledCalls]);

  /** ☎️ Handle calling API */
  const handleCallUser = async (call: CallRecord) => {
    setCallingId(call.id);
    try {
      const { user, ...rest } = call;
      const payload = { ...rest, ...user }; // flatten user fields

      await axios.post(`${BASEURL}/calls/initiate-call`, { data: [payload] });

      toast.success(`📞 Call initiated successfully to ${user.customer_name}`);
    } catch (err: any) {
      console.error("Failed to make call:", err);
      toast.error("❌ Failed to initiate the call. Please try again.");
    } finally {
      setCallingId(null);
    }
  };

  /** 🗓 Date filter */
  const isWithinFilter = useCallback(
    (date: string) => {
      if (!date) return false;
      const d = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      switch (filterType) {
        case "today":
          return d.toDateString() === today.toDateString();
        case "thisWeek": {
          const start = new Date(today);
          start.setDate(today.getDate() - today.getDay());
          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          return d >= start && d <= end;
        }
        case "thisMonth": {
          const start = new Date(today.getFullYear(), today.getMonth(), 1);
          const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          return d >= start && d <= end;
        }
        case "custom": {
          if (!startDate || !endDate) return true;
          const s = new Date(startDate);
          const e = new Date(endDate);
          return d >= s && d <= e;
        }
        default:
          return true;
      }
    },
    [filterType, startDate, endDate]
  );

  /** 🔍 Filtered results */
  const filteredCalls = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term && filterType === "all") return calls;

    return calls.filter(({ callId, user, newDueDate }) => {
      const matchesSearch =
        !term ||
        user.customer_name?.toLowerCase().includes(term) ||
        user.phone_number?.toLowerCase().includes(term) ||
        callId?.toLowerCase().includes(term);
      return matchesSearch && isWithinFilter(newDueDate);
    });
  }, [calls, searchTerm, filterType, startDate, endDate, isWithinFilter]);

  /** 🧩 UI */
  return (
    <Card className="max-w-7xl mx-auto mt-10 border border-gray-200 rounded-2xl shadow-sm">
      <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <CardTitle className="text-2xl font-semibold text-gray-800 flex items-center gap-2">
            <CalendarDays className="text-primary w-6 h-6" />
            Rescheduled Calls
          </CardTitle>
          <CardDescription className="text-gray-500">
            View, search, and filter all customer rescheduled calls
          </CardDescription>
        </div>

        <Button
          variant="outline"
          onClick={fetchRescheduledCalls}
          disabled={loading}
          className="flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin w-4 h-4" /> Refreshing
            </>
          ) : (
            <>
              <RefreshCcw className="w-4 h-4" /> Refresh
            </>
          )}
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 🔍 Search & Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-1/3">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by name, phone, or call ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-1/4">
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="thisWeek">This Week</SelectItem>
              <SelectItem value="thisMonth">This Month</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>

          {filterType === "custom" && (
            <div className="flex gap-2 w-full sm:w-auto">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* 📋 Table */}
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
          </div>
        ) : error ? (
          <div className="text-center text-red-600 font-medium">{error}</div>
        ) : filteredCalls.length === 0 ? (
          <div className="text-center text-gray-500 italic py-10">
            No rescheduled calls found.
          </div>
        ) : (
          <div className="overflow-x-auto border rounded-lg shadow-sm">
            <div className="min-w-[1050px] max-h-[70vh] overflow-y-auto">
              <Table className="w-full border-collapse">
                <TableHeader>
                  <TableRow className="bg-blue-50 sticky top-0 z-10 shadow-sm">
                    {[
                      "Customer Name",
                      "Phone Number",
                      "Actual Due Date",
                      "Reminder Call Date",
                      "Reschedule Reason",
                      "Action",
                    ].map((head) => (
                      <TableHead
                        key={head}
                        className="text-gray-700 font-semibold text-sm text-center px-4 py-3 whitespace-nowrap"
                      >
                        {head}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredCalls.map((call) => (
                    <TableRow
                      key={call.id}
                      className="hover:bg-blue-50 transition-colors border-b"
                    >
                      <TableCell className="px-4 py-3">
                        {call.user.customer_name || "-"}
                      </TableCell>
                      {/* <TableCell className="px-4 py-3 text-gray-700 font-medium">
                        {call.callId}
                      </TableCell> */}
                      <TableCell className="px-4 py-3 whitespace-nowrap">
                        {call.user.phone_number || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-3 whitespace-nowrap">
                        {new Date(call.user.due_date).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3 whitespace-nowrap">
                        {new Date(call.newDueDate).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </TableCell>
                      <TableCell className="px-4 py-3 whitespace-normal break-words text-sm leading-relaxed align-top">
                        {call.rescheduleReason || "-"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={callingId === call.id}
                          onClick={() => handleCallUser(call)}
                          className="flex items-center gap-2"
                        >
                          {callingId === call.id ? (
                            <>
                              <Loader2 className="animate-spin w-4 h-4" />
                              Calling...
                            </>
                          ) : (
                            <>
                              <PhoneCall className="w-4 h-4 text-primary" />
                              Call
                            </>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Rescheduled;
