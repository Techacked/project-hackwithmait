import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import BottomNav from "@/components/BottomNav";
import { FileText, CheckCircle2, Clock, TrendingUp } from "lucide-react";

interface Stats {
  total: number;
  pending: number;
  resolved: number;
  myReports: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    resolved: 0,
    myReports: 0,
  });
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetchStats();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("name")
        .eq("id", user.id)
        .single();
      
      if (profile) {
        setUserName(profile.name);
      }
    }
  };

  const fetchStats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data: allReports } = await supabase
      .from("reports")
      .select("status, created_by");

    if (allReports) {
      setStats({
        total: allReports.length,
        pending: allReports.filter((r) => r.status === "Pending").length,
        resolved: allReports.filter((r) => r.status === "Resolved").length,
        myReports: allReports.filter((r) => r.created_by === user?.id).length,
      });
    }
  };

  const statCards = [
    {
      title: "Total Reports",
      value: stats.total,
      icon: FileText,
      color: "text-primary",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-status-pending",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      color: "text-status-resolved",
    },
    {
      title: "My Reports",
      value: stats.myReports,
      icon: TrendingUp,
      color: "text-accent",
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome{userName && `, ${userName}`}! 👋
          </h1>
          <p className="text-muted-foreground text-lg">
            Together we build better cities
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {statCards.map((stat) => (
            <Card key={stat.title} className="shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div 
              className="flex items-center justify-between p-3 bg-secondary rounded-lg cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => navigate("/create-report")}
            >
              <span className="font-medium">Report a new issue</span>
              <Badge variant="default">Start</Badge>
            </div>
            <div 
              className="flex items-center justify-between p-3 bg-secondary rounded-lg cursor-pointer hover:bg-secondary/80 transition-colors"
              onClick={() => navigate("/community")}
            >
              <span className="font-medium">View community reports</span>
              <Badge variant="outline">Explore</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
      <BottomNav />
    </div>
  );
};

export default Dashboard;