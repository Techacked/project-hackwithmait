import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import BottomNav from "@/components/BottomNav";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardUser {
  name: string;
  resolvedCount: number;
  user_id: string;
}

const Leaderboard = () => {
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const { data: reports } = await supabase
        .from("reports")
        .select("created_by, status, profiles!reports_created_by_fkey(name)")
        .eq("status", "Resolved");

      if (reports) {
        const userStats: { [key: string]: { name: string; count: number } } = {};

        reports.forEach((report: any) => {
          const userId = report.created_by;
          const userName = report.profiles?.name || "Unknown";

          if (!userStats[userId]) {
            userStats[userId] = { name: userName, count: 0 };
          }
          userStats[userId].count++;
        });

        const leaderboardData = Object.entries(userStats)
          .map(([user_id, data]) => ({
            user_id,
            name: data.name,
            resolvedCount: data.count,
          }))
          .sort((a, b) => b.resolvedCount - a.resolvedCount)
          .slice(0, 20);

        setLeaders(leaderboardData);
      }
    } catch (error: any) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const getBadge = (rank: number) => {
    if (rank === 1) return { icon: Trophy, label: "Top Reporter", color: "text-yellow-500" };
    if (rank === 2) return { icon: Medal, label: "City Helper", color: "text-gray-400" };
    if (rank === 3) return { icon: Award, label: "Active Citizen", color: "text-amber-600" };
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <p className="text-muted-foreground">Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Leaderboard 🏆</h1>
          <p className="text-muted-foreground">Top contributors making our city better</p>
        </div>

        <div className="space-y-3">
          {leaders.map((user, index) => {
            const rank = index + 1;
            const badge = getBadge(rank);

            return (
              <Card key={user.user_id} className="shadow-md">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                        <span className="text-lg font-bold text-primary">#{rank}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{user.name}</p>
                        {badge && (
                          <div className="flex items-center gap-1 mt-1">
                            <badge.icon className={`h-4 w-4 ${badge.color}`} />
                            <span className="text-xs text-muted-foreground">{badge.label}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge variant="default" className="text-sm">
                      {user.resolvedCount} Resolved
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {leaders.length === 0 && (
            <Card className="shadow-md">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No resolved reports yet. Be the first!</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Leaderboard;
