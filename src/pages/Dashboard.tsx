import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button"; // Added Button for better action styling
import BottomNav from "@/components/BottomNav";
import { FileText, CheckCircle2, Clock, Map, TrendingUp, Zap } from "lucide-react";

interface Stats {
  total: number;
  pending: number;
  resolved: number;
  // Renamed myReports to communityReports to make the dashboard more useful
  // Assuming 'communityReports' fetches ALL reports, not just the user's.
  // For simplicity, I'll fetch total reports globally in a new function.
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [userStats, setUserStats] = useState({
    total: 0,
    pending: 0,
    resolved: 0,
  });
  const [communityTotal, setCommunityTotal] = useState(0); // State for all community reports
  const [userName, setUserName] = useState("");

  useEffect(() => {
    fetchStats();
    fetchUserProfile();
    fetchCommunityTotalReports(); // Fetch the total number of reports across the community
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

  // NEW: Function to fetch total reports across the entire community
  const fetchCommunityTotalReports = async () => {
    const { count } = await supabase
      .from("reports")
      .select("*", { count: "exact", head: true });

    setCommunityTotal(count || 0);
  };

  const fetchStats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch only the user's reports
    const { data: userReports } = await supabase
      .from("reports")
      .select("status")
      .eq("created_by", user.id);

    if (userReports) {
      setUserStats({
        total: userReports.length,
        pending: userReports.filter((r) => r.status === "Pending").length,
        resolved: userReports.filter((r) => r.status === "Resolved").length,
      });
    }
  };

  // NEW: Calculate Resolution Rate using useMemo
  const resolutionRate = useMemo(() => {
    if (userStats.total === 0) return "0%";
    const rate = (userStats.resolved / userStats.total) * 100;
    return `${rate.toFixed(0)}%`;
  }, [userStats.resolved, userStats.total]);

  // Updated statCards to use the new communityTotal and structure
  const statCards = [
    {
      title: "Your Total Reports",
      value: userStats.total,
      icon: FileText,
      color: "text-primary",
      description: "Reports you've submitted.",
    },
    {
      title: "Community Reports",
      value: communityTotal,
      icon: Map, // Changed icon to Map for community scope
      color: "text-accent",
      description: "Total reports across the city.",
    },
    {
      title: "Your Pending",
      value: userStats.pending,
      icon: Clock,
      color: "text-orange-500", // Using a specific color for Pending
      description: "Awaiting review or action.",
    },
    {
      title: "Your Resolved",
      value: userStats.resolved,
      icon: CheckCircle2,
      color: "text-green-600", // Using a specific color for Resolved
      description: "Issues that have been fixed.",
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        {/* --- Welcome Section --- */}
        <div className="mb-8 p-4 border-l-4 border-primary rounded-r-md">
          <h1 className="text-3xl font-extrabold text-foreground mb-1">
            Welcome{userName && `, ${userName.split(' ')[0]}`}! <span className="text-4xl">👋</span>
          </h1>
          <p className="text-muted-foreground text-sm">
            Keep track of your impact and quick actions.
          </p>
        </div>

        {/* --- Stats Grid --- */}
        <h2 className="text-xl font-semibold mb-4">Your Report Statistics</h2>
        <div className="grid grid-cols-2 gap-4 mb-8">
          {statCards.map((stat) => (
            <Card key={stat.title} className="shadow-md hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* --- NEW: Resolution Rate Card --- */}
        <Card className="shadow-lg mb-8 bg-card border-2 border-primary">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-6 w-6 text-primary" />
              <div className="flex flex-col">
                <p className="text-lg font-bold">Your Resolution Rate</p>
                <p className="text-sm text-muted-foreground">Of your submitted reports.</p>
              </div>
            </div>
            <Badge variant="default" className="text-2xl font-extrabold py-1 px-3">
              {resolutionRate}
            </Badge>
          </CardContent>
        </Card>

        {/* --- Quick Actions --- */}
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="space-y-4">
          <Button
            className="w-full h-auto p-4 flex items-center justify-between shadow-lg"
            variant="default"
            onClick={() => navigate("/create-report")}
          >
            <div className="flex items-center gap-3">
              <Zap className="h-6 w-6" />
              <span className="text-lg font-semibold">Report a new issue</span>
            </div>
            <span className="text-xl font-bold">{">"}</span>
          </Button>

          <Button
            className="w-full h-auto p-4 flex items-center justify-between shadow-lg"
            variant="outline"
            onClick={() => navigate("/community")}
          >
            <div className="flex items-center gap-3">
              <Map className="h-6 w-6 text-primary" />
              <span className="text-lg font-semibold">View community reports</span>
            </div>
            <span className="text-xl font-bold text-primary">{">"}</span>
          </Button>

          <Button
            className="w-full h-auto p-4 flex items-center justify-between shadow-lg"
            variant="secondary"
            onClick={() => navigate("/my-reports")}
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-muted-foreground" />
              <span className="text-lg font-semibold">Show My Submissions</span>
            </div>
            <span className="text-xl font-bold text-muted-foreground">{">"}</span>
          </Button>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Dashboard;