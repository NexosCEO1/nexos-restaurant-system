import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, Brain, ArrowUp, Clock } from "lucide-react";

interface StatusCardsProps {
  data?: any;
}

export function StatusCards({ data }: StatusCardsProps) {
  const cards = [
    {
      title: "Toast POS",
      value: data?.toast?.accuracy ? `${data.toast.accuracy.toFixed(1)}%` : "99.7%",
      subtitle: "Sync Accuracy",
      status: data?.toast?.status || "online",
      trend: data?.toast?.improvement || "+2.3% vs manual",
      trendUp: true,
      testId: "card-toast-pos"
    },
    {
      title: "Rosnet",
      value: data?.rosnet?.pending || "247",
      subtitle: "Records Pending",
      status: data?.rosnet?.status || "syncing",
      trend: data?.rosnet?.eta || "ETA: 3 mins",
      icon: Clock,
      testId: "card-rosnet"
    },
    {
      title: "Today's Sales",
      value: data?.sales?.total ? `$${data.sales.total.toLocaleString()}` : "$18,437",
      subtitle: data?.sales?.yesterday ? `vs $${data.sales.yesterday.toLocaleString()} yesterday` : "vs $16,294 yesterday",
      status: "online",
      trend: data?.sales?.growth || "+13.1%",
      icon: DollarSign,
      trendUp: true,
      testId: "card-daily-sales"
    },
    {
      title: "AI Prep Lists",
      value: data?.prep?.accuracy ? `${Math.round(data.prep.accuracy)}%` : "127%",
      subtitle: "vs Manual Forecasting",
      status: "online",
      trend: data?.prep?.improvement || "+27% efficiency",
      icon: Brain,
      trendUp: true,
      testId: "card-prep-accuracy"
    }
  ];

  const getStatusClass = (status: string) => {
    switch (status) {
      case "online":
        return "status-online";
      case "syncing":
        return "status-syncing pulse-animation";
      case "error":
        return "status-error";
      default:
        return "status-online";
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="status-cards">
      {cards.map((card, index) => (
        <Card key={index} className="bg-card border-border" data-testid={card.testId}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">{card.title}</h3>
              <div className={`w-3 h-3 rounded-full ${getStatusClass(card.status)}`} />
            </div>
            <div className="space-y-2">
              <p className="text-2xl font-bold text-foreground" data-testid={`${card.testId}-value`}>
                {card.value}
              </p>
              <p className="text-sm text-muted-foreground">{card.subtitle}</p>
              <div className="flex items-center text-xs text-green-600">
                {card.trendUp ? (
                  <ArrowUp className="mr-1 h-3 w-3" />
                ) : card.icon ? (
                  <card.icon className="mr-1 h-3 w-3" />
                ) : (
                  <Clock className="mr-1 h-3 w-3" />
                )}
                <span data-testid={`${card.testId}-trend`}>{card.trend}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
