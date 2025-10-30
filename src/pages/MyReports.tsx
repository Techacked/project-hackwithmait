import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BottomNav from "@/components/BottomNav";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Calendar, FileDown, MapPin, Tag, Hash } from "lucide-react"; // Added FileDown and other icons
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Report {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string | null;
  status: string;
  created_at: string;
  // Added location fields for acknowledgment
  location_lat: number | null;
  location_lng: number | null;
}

const MyReports = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Ensure we select the new fields (location_lat, location_lng)
      const { data, error } = await supabase
        .from("reports")
        .select("*, location_lat, location_lng") 
        .eq("created_by", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred";
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (id: string) => {
    // ... (existing deleteReport logic remains the same)
    try {
      const { error } = await supabase.from("reports").delete().eq("id", id);
      
      if (error) throw error;
      
      // OPTIONAL: Add logic to delete image from storage if needed
      
      setReports(reports.filter((r) => r.id !== id));
      toast({
        title: "Report deleted",
        description: "Your report has been removed.",
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An unexpected error occurred";
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        // Ensure "Pending" and other statuses have defined colors in your CSS (tailwind config)
        return "bg-orange-500 text-white hover:bg-orange-600";
      case "In Progress":
        return "bg-blue-500 text-white hover:bg-blue-600";
      case "Resolved":
        return "bg-green-600 text-white hover:bg-green-700";
      default:
        return "bg-gray-400 text-white";
    }
  };

  // --- NEW: Acknowledgment Download Logic ---
  const handleDownloadAcknowledgment = (report: Report) => {
    const reportDate = new Date(report.created_at).toLocaleDateString("en-US", {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const acknowledgmentContent = `
      <div style="font-family: Arial, sans-serif; padding: 30px; max-width: 700px; margin: auto; border: 1px solid #ccc;">
        <h1 style="border-bottom: 2px solid #333; padding-bottom: 10px;">Civic Report Acknowledgment</h1>
        
        <p style="margin-top: 20px;">
            Thank you for submitting a report to help improve our community.
            Please keep this document for your records.
        </p>
        
        <table style="width: 100%; margin-top: 30px; border-collapse: collapse;">
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Report ID:</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${report.id}</td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Submitted On:</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${reportDate}</td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Status:</td><td style="padding: 10px; border-bottom: 1px solid #eee;"><span style="font-weight: bold; color: ${report.status === 'Resolved' ? '#10B981' : '#F97316'};">${report.status}</span></td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Category:</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${report.category}</td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Title:</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${report.title}</td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; vertical-align: top;">Description:</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${report.description}</td></tr>
            <tr><td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Location (Lat/Lng):</td><td style="padding: 10px; border-bottom: 1px solid #eee;">${report.location_lat}, ${report.location_lng}</td></tr>
        </table>
        
        ${report.image_url ? 
          `<h3 style="margin-top: 30px;">Submitted Image</h3><img src="${report.image_url}" style="max-width: 100%; height: auto; border: 1px solid #ccc; margin-top: 10px;" />` 
          : ''}

        <p style="margin-top: 40px; font-size: 12px; text-align: center; color: #666;">
            This acknowledgment is generated automatically. 
            For updates, please check the 'My Reports' section in the application.
        </p>
      </div>
    `;

    // Open a new window and write the structured HTML content
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
        printWindow.document.write('<html><head><title>Report Acknowledgment - ' + report.id + '</title></head><body>');
        printWindow.document.write(acknowledgmentContent);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print(); // Trigger the browser's Print dialog (which allows saving as PDF)
    }
  };
  // -----------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <p className="text-muted-foreground">Loading your reports... 🔄</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-6">My Reports ({reports.length})</h1>

        {reports.length === 0 ? (
          <Card className="shadow-md">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4 font-semibold">
                You haven't created any reports yet. 😔
              </p>
              <p className="text-sm text-muted-foreground">
                Start reporting civic issues to make your city better!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <Card key={report.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 pr-4">
                      <CardTitle className="text-lg mb-1">{report.title}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline" className="flex items-center gap-1">
                            <Tag className="h-3 w-3" /> {report.category}
                        </Badge>
                        <Badge className={`${getStatusColor(report.status)} font-semibold`}>
                          {report.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {/* Report Content */}
                    <div className="flex flex-col md:flex-row md:space-x-4">
                        {report.image_url && (
                            <img
                                src={report.image_url}
                                alt={report.title}
                                className="rounded-lg w-full md:w-1/3 h-48 object-cover mb-3 md:mb-0"
                            />
                        )}
                        <div className="flex-1">
                            <p className="text-sm text-foreground italic line-clamp-3 mb-2">{report.description}</p>
                            
                            <div className="flex flex-col space-y-1 text-xs text-muted-foreground mt-3 border-t pt-2">
                                <span className="flex items-center">
                                    <Hash className="h-3 w-3 mr-1" /> ID: {report.id.substring(0, 8)}...
                                </span>
                                <span className="flex items-center">
                                    <MapPin className="h-3 w-3 mr-1" /> Location: {report.location_lat}, {report.location_lng}
                                </span>
                                <span className="flex items-center">
                                    <Calendar className="h-3 w-3 mr-1" /> Date: {new Date(report.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-2 pt-2 border-t mt-4">
                        {/* Download Acknowledgment Button */}
                        <Button 
                            variant="secondary" 
                            size="sm" 
                            onClick={() => handleDownloadAcknowledgment(report)}
                            className="flex items-center"
                        >
                            <FileDown className="h-4 w-4 mr-1" /> Acknowledge
                        </Button>
                        
                        {/* Delete Button with AlertDialog */}
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm" className="flex items-center">
                                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete your report: **{report.title}**.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteReport(report.id)}>
                                        Yes, Delete Report
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default MyReports;