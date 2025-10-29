import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BottomNav from "@/components/BottomNav";
import { useToast } from "@/hooks/use-toast";
import { ThumbsUp, MessageCircle, Calendar, AlertCircle } from "lucide-react";

interface Report {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string | null;
  status: string;
  created_at: string;
  same_issue_count: number;
  profiles: {
    name: string;
  };
  likes: { id: string; user_id: string }[];
  comments: { id: string }[];
}

const Community = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState<{ [key: string]: string }>({});
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchReports();
    getUserId();

    const channel = supabase
      .channel("reports-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reports",
        },
        () => {
          fetchReports();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getUserId = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id || null);
  };

  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from("reports")
        .select(`
          *,
          profiles!reports_created_by_fkey (name),
          likes (id, user_id),
          comments (id)
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async (reportId: string) => {
    if (!userId) return;

    const report = reports.find((r) => r.id === reportId);
    const hasLiked = report?.likes.some((like) => like.user_id === userId);

    try {
      if (hasLiked) {
        const like = report?.likes.find((l) => l.user_id === userId);
        await supabase.from("likes").delete().eq("id", like?.id);
      } else {
        await supabase.from("likes").insert({
          report_id: reportId,
          user_id: userId,
        });
      }
      fetchReports();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const addComment = async (reportId: string) => {
    if (!userId || !commentText[reportId]?.trim()) return;

    try {
      await supabase.from("comments").insert({
        report_id: reportId,
        user_id: userId,
        comment: commentText[reportId],
      });

      setCommentText({ ...commentText, [reportId]: "" });
      toast({
        title: "Comment added",
        description: "Your comment has been posted.",
      });
      fetchReports();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  const handleSameIssue = async (reportId: string) => {
    if (!userId) return;

    try {
      const report = reports.find((r) => r.id === reportId);
      if (!report) return;

      await supabase
        .from("reports")
        .update({ same_issue_count: report.same_issue_count + 1 })
        .eq("id", reportId);

      toast({
        title: "Marked as same issue",
        description: "Thank you for confirming this issue!",
      });

      fetchReports();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <p className="text-muted-foreground">Loading community reports...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6">Community Feed</h1>

        <div className="space-y-4">
          {reports.map((report) => {
            const hasLiked = report.likes.some((like) => like.user_id === userId);
            return (
              <Card key={report.id} className="shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        Reported by {report.profiles.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(report.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <Badge variant="outline">{report.category}</Badge>
                  </div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.image_url && (
                    <img
                      src={report.image_url}
                      alt={report.title}
                      className="rounded-lg w-full h-56 object-cover"
                    />
                  )}
                  <p className="text-sm text-foreground">{report.description}</p>
                  
                  <div className="flex items-center gap-4 pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleLike(report.id)}
                      className={hasLiked ? "text-primary" : ""}
                    >
                      <ThumbsUp className={`h-4 w-4 mr-1 ${hasLiked ? "fill-current" : ""}`} />
                      {report.likes.length}
                    </Button>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      {report.comments.length}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSameIssue(report.id)}
                      className="text-orange-600"
                    >
                      <AlertCircle className="h-4 w-4 mr-1" />
                      Same Issue ({report.same_issue_count})
                    </Button>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Input
                      placeholder="Add a comment..."
                      value={commentText[report.id] || ""}
                      onChange={(e) =>
                        setCommentText({ ...commentText, [report.id]: e.target.value })
                      }
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          addComment(report.id);
                        }
                      }}
                    />
                    <Button onClick={() => addComment(report.id)} size="sm">
                      Post
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default Community;