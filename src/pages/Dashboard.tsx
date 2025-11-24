import { StatsCard } from "@/components/dashboard/StatsCard";
import { UserTable } from "@/components/users/UserTable";
import { BASEURL } from "@/contexts/BankThemeContext";
import { convertSeconds, formatDuration } from "@/lib/utils";
import axios from "axios";
import {
  Phone,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  PhoneCall,
} from "lucide-react";
import { useEffect, useState } from "react";

export type Stats = {
  totalCount: number;
  duration: number;
  joinedCount: number;
  billedMinutes: number;
};
export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalCount: 0,
    duration: 0,
    joinedCount: 0,
    billedMinutes: 0,
  });
  useEffect(() => {
    const getStats = async () => {
      try {
        const res = await axios.get(`${BASEURL}/calls/dashboard`);
        console.log(res.data);
        setStats(res.data);
      } catch (error) {
        console.log(error);
      }
    };
    getStats();
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Overview of Insurance collection activities
        </p>
      </div>

      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title="Total Calls"
          value={stats.totalCount.toString()}
          icon={Phone}
          description="All-time outbound calls made"
        />
        <StatsCard
          title="Total completed Calls"
          value={stats.joinedCount.toString()}
          icon={PhoneCall}
          // trend="+8%"
          description="All-time successfully connected calls"
        />
        <StatsCard
          title="Total Call Duration"
          value={convertSeconds(stats.duration)}
          icon={Clock}
          // trend="+23%"
          description="All-time cumulative time spent on calls"
        />
        {/* <StatsCard
          title="Total Billed Minutes"
          value={formatDuration(stats.billedMinutes)}
          icon={DollarSign}
          description="All-time billable call minutes"
        /> */}
      </div>

      {/* <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-foreground">
          Recent Users
        </h2>
        <UserTable />
      </div> */}
    </div>
  );
}
