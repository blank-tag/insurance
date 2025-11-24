import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  icon?: LucideIcon;
  trend?: string;
  description?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  description,
}: StatsCardProps) {
  return (
    <Card className="bg-card shadow-card">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-muted-foreground">
              {title}
            </p>
            <p className="text-xl sm:text-2xl font-bold text-foreground truncate">
              {value}
            </p>
            {trend && <p className="text-xs text-success">{trend}</p>}
            {description && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                {description}
              </p>
            )}
          </div>
          {Icon && (
            <div className="bg-gradient-primary p-2 sm:p-3 rounded-lg flex-shrink-0 ml-3">
              <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
