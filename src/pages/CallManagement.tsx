/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Phone,
  PhoneCall,
  Clock,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react";
import axios from "axios";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { convertSeconds, formatDuration } from "@/lib/utils";

export function CallManagement() {
  const [calls, setCalls] = useState<any[]>([]); // raw logs from API
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "custom">("all");
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const [stats, setStats] = useState({
    successfulCallTrend: "",
    successfulCalls: 0,
    totalCallDuration: 0,
    totalCallsToday: 0,
    totalCallsTodayTrend: "",
  });
  console.log(calls);
  const [openLogs, setOpenLogs] = useState<Record<string, boolean>>({});
  const toggleOpen = (callId: string) => {
    setOpenLogs((prev) => ({ ...prev, [callId]: !prev[callId] }));
  };

  // Fetch logs once
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BASEURL}/calls/call-logs`
        );

        const sorted = (response.data.logs || []).sort(
          (a: any, b: any) =>
            new Date(b.created).getTime() - new Date(a.created).getTime()
        );

        setCalls(sorted);
        setStats(response.data.stats || {});
      } catch (err) {
        console.error("Failed to fetch call logs:", err);
      }
    };

    fetchData();
  }, []);

  // Helper: check if a date is within the selected filter
  const isWithinFilter = useMemo(() => {
    return (createdDateString?: string | null) => {
      if (filterType === "all") return true;

      if (!createdDateString) return false;
      const created = new Date(createdDateString);

      if (filterType === "custom") {
        if (!startDate || !endDate) return true; // if custom chosen but dates not set, show everything
        const start = new Date(startDate);
        const end = new Date(endDate);

        // normalize times to include entire end day
        end.setHours(23, 59, 59, 999);
        return created >= start && created <= end;
      }

      return true;
    };
  }, [filterType, startDate, endDate]);

  // useMemo filter using the pattern you provided (fast & stable)
  const filteredLogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term && filterType === "all") return calls;

    return calls.filter(
      ({ callId, user, created, mood, intent, summary }: any) => {
        const name = String(
          user?.customer_name || user?.full_name || ""
        ).toLowerCase();
        const phone = String(
          user?.phone_number || user?.phone || ""
        ).toLowerCase();
        const id = String(callId || "").toLowerCase();
        const _mood = String(mood || "").toLowerCase();
        const _intent = String(intent || "").toLowerCase();
        const _summary = String(summary || "").toLowerCase();

        const matchesSearch =
          !term ||
          name.includes(term) ||
          phone.includes(term) ||
          id.includes(term) ||
          _mood.includes(term) ||
          _intent.includes(term) ||
          _summary.includes(term);

        return matchesSearch && isWithinFilter(created);
      }
    );
  }, [calls, searchTerm, filterType, startDate, endDate, isWithinFilter]);

  // UI helpers (status icon / badge / mood/intent color classes)
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "missed":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "busy":
        return <Phone className="h-4 w-4 text-yellow-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-blue-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      completed: "bg-green-100 text-green-800",
      missed: "bg-red-100 text-red-800",
      busy: "bg-yellow-100 text-yellow-800",
      pending: "bg-blue-100 text-blue-800",
    };

    return (
      <Badge className={variants[status] || "bg-gray-100 text-gray-800"}>
        {String(status || "")
          .charAt(0)
          .toUpperCase() + String(status || "").slice(1)}
      </Badge>
    );
  };

  const getMoodColorClass = (mood?: string) => {
    switch (mood?.toLowerCase()) {
      case "satisfied":
        return "bg-green-500 text-white";
      case "neutral":
        return "bg-gray-400 text-black";
      case "apologetic":
        return "bg-yellow-400 text-black";
      case "frustrated":
        return "bg-orange-500 text-white";
      case "angry":
        return "bg-red-600 text-white";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  const getIntentColorClass = (intent?: string) => {
    switch (intent?.toLowerCase()) {
      case "agreed to pay":
        return "bg-green-600 text-white";
      case "partial settlement":
        return "bg-teal-500 text-white";
      case "pay next month":
        return "bg-blue-500 text-white";
      case "pay next week":
        return "bg-indigo-500 text-white";
      case "pay tomorrow":
        return "bg-purple-600 text-white";
      case "schedule reschedule":
        return "bg-yellow-500 text-black";
      case "denied to pay":
        return "bg-red-700 text-white";
      default:
        return "bg-gray-300 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Call History
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Track collection call activities
          </p>
        </div>
        {/* Optionally you can re-enable this button */}
        {/* <Button className="gap-2 w-full sm:w-auto">
          <PhoneCall className="h-4 w-4" />
          Start New Call
        </Button> */}
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title={"Calls Today"}
          value={String(stats?.totalCallsToday ?? 0)}
          description={`${stats?.totalCallsTodayTrend ?? ""} from yesterday`}
        />
        <StatsCard
          title={"Total Successful Calls"}
          value={String(stats.successfulCalls ?? 0)}
          description={`+${stats.successfulCallTrend ?? ""} from yesterday`}
        />
        <StatsCard
          title={"Total Calls Duration"}
          value={convertSeconds(stats.totalCallDuration ?? 0)}
          description={""}
        />
      </div>
      {/* Search + Date Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 max-w-md w-full">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, phone, callId, mood, intent, summary..."
              className="w-full pl-8 pr-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm">Filter:</label>
          <select
            value={filterType}
            onChange={(e) =>
              setFilterType(e.target.value === "custom" ? "custom" : "all")
            }
            className="border rounded-md px-2 py-1 text-sm"
          >
            <option value="all">All</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        {filterType === "custom" && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate ?? ""}
              onChange={(e) => setStartDate(e.target.value || null)}
              className="border rounded-md px-2 py-1 text-sm"
            />
            <span className="text-sm">—</span>
            <input
              type="date"
              value={endDate ?? ""}
              onChange={(e) => setEndDate(e.target.value || null)}
              className="border rounded-md px-2 py-1 text-sm"
            />
            <button
              className="ml-2 text-sm underline"
              onClick={() => {
                setStartDate(null);
                setEndDate(null);
                setFilterType("all");
              }}
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Calls List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Call History</CardTitle>
          <CardDescription>
            Latest collection call activities and outcomes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredLogs.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No calls found.
              </div>
            ) : (
              filteredLogs.map((call: any) => {
                // determine status from endReason (same logic you used earlier)
                const status =
                  call.endReason === "hangup"
                    ? "completed"
                    : call.endReason === ""
                    ? "busy"
                    : "missed";

                const isOpen = openLogs[call.callId] || false;

                return (
                  <div
                    key={call.callId || call.id}
                    className="border rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
                  >
                    {/* Header / Trigger */}
                    <button
                      onClick={() => toggleOpen(call.callId)}
                      className="flex justify-between items-center w-full p-4 bg-white rounded-t-lg"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        {getStatusIcon(status)}
                        <div className="min-w-0">
                          <h4 className="font-medium truncate">
                            {call?.user?.customer_name ||
                              call?.user?.full_name ||
                              "-"}
                          </h4>
                          <p className="text-sm text-muted-foreground truncate">
                            {call?.user?.phone_number ??
                              call?.user?.phone ??
                              "-"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground hidden sm:block">
                          {call?.created
                            ? new Date(call.created).toLocaleString()
                            : "-"}
                        </span>
                        {getStatusBadge(status)}
                      </div>
                    </button>

                    {/* Dropdown / Call Summary */}
                    {isOpen && (
                      <div className="p-4 bg-gray-50 border-t space-y-2 text-sm">
                        {call.duration > 0 && call.duration <= 3600 && (
                          <div className="flex justify-between">
                            <span className="font-medium">Duration:</span>
                            <span>
                              {call.duration > 0 && call.duration <= 3600
                                ? formatDuration(call.duration)
                                : "-"}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between">
                          <span className="font-medium">Amount Due:</span>
                          <span>
                            {call?.user?.amount_due != null
                              ? `${call.user.amount_due} OMR`
                              : "-"}
                          </span>
                        </div>

                        {call.mood && (
                          <div className="flex justify-between">
                            <span className="font-medium">Mood:</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getMoodColorClass(
                                call.mood
                              )}`}
                            >
                              {call.mood || "-"}
                            </span>
                          </div>
                        )}

                        {call.intent && (
                          <div className="flex justify-between">
                            <span className="font-medium">Intent:</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getIntentColorClass(
                                call.intent
                              )}`}
                            >
                              {call.intent || "-"}
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between">
                          <span className="font-medium">
                            Last Contact Date:
                          </span>
                          <span>
                            {call?.user?.last_contact_date
                              ? new Date(
                                  call.user.last_contact_date
                                ).toLocaleDateString("en-OM")
                              : "-"}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="font-medium">Summary:</span>
                          <span className="ml-4">{call?.summary || "-"}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
