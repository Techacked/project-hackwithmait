import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import BottomNav from "@/components/BottomNav";
import { Camera, Loader2, MapPin, Check, Image as ImageIcon } from "lucide-react";

const CreateReport = () => {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Expanded Categories List
  const categories = [
    "Pothole / Road Damage",
    "Street Light Outage",
    "Missing / Damaged Signage",
    "Illegal Dumping / Garbage",
    "Water Leak / Burst Pipe",
    "Traffic Signal Malfunction",
    "Public Transport Issue",
    "Park & Playground Maintenance",
    "Graffiti / Vandalism",
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit check
        toast({
          variant: "destructive",
          title: "File Too Large",
          description: "Please upload an image smaller than 5MB.",
        });
        setImage(null);
        setImagePreview("");
        e.target.value = '';
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          toast({
            title: "Location captured",
            description: "Your current location has been recorded.",
          });
        },
        (error) => {
          toast({
            variant: "destructive",
            title: "Location error",
            description: "Unable to get your location. Please ensure location services are enabled.",
          });
        }
      );
    } else {
       toast({
            variant: "destructive",
            title: "Geolocation Not Supported",
            description: "Your browser does not support geolocation. Please enter the location manually if possible.",
          });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!category) throw new Error("Please select a category.");
      if (!location) throw new Error("Please capture your location.");

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = null;

      if (image) {
        const fileExt = image.name.split(".").pop();
        // Use a more robust filename: report_user-id_timestamp.ext
        const fileName = `report_${user.id}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("report-images")
          .upload(fileName, image);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("report-images")
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      const { error: insertError } = await supabase.from("reports").insert({
        title,
        category,
        description,
        image_url: imageUrl,
        location_lat: location?.lat,
        location_lng: location?.lng,
        created_by: user.id,
        status: "Pending", // Set initial status
      });

      if (insertError) throw insertError;

      toast({
        title: "Report submitted!",
        description: "Your civic issue has been reported successfully. Thank you!",
      });
      navigate("/dashboard"); // Navigate to dashboard or a success page
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: error.message || "An unknown error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold mb-2">Create New Report 📝</h1>
        <p className="text-muted-foreground mb-6">Help us improve the community by reporting an issue.</p>

        <Card className="shadow-xl border-t-4 border-primary">
          <CardHeader>
            <CardTitle className="text-xl">Issue Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* 1. Category and Title (Prioritized) */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={category} onValueChange={setCategory} required>
                    <SelectTrigger className="font-medium">
                      <SelectValue placeholder="Select issue category (e.g., Pothole)" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="Brief summary (e.g., Large pothole near Main St)"
                  />
                </div>
              </div>

              {/* 2. Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Detailed Description *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Provide precise details: location specifics, severity, etc."
                  rows={4}
                />
              </div>

              {/* 3. Image Upload */}
              <div className="space-y-2 pt-2">
                <Label htmlFor="image" className="flex items-center gap-1">
                  <ImageIcon className="h-4 w-4" /> Upload Photo (Optional)
                </Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="p-1"
                />
                {imagePreview && (
                  <div className="relative mt-2">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="rounded-lg max-h-52 w-full object-cover border"
                    />
                    <span className="absolute top-2 right-2 bg-primary text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                        <Check className="h-3 w-3" /> Image Ready
                    </span>
                  </div>
                )}
              </div>
              
              {/* 4. Location Capture */}
              <div className="space-y-2 pt-2">
                <Label>Location *</Label>
                <Button
                  type="button"
                  variant={location ? "default" : "outline"}
                  onClick={getLocation}
                  className="w-full text-left justify-start transition-colors"
                >
                  {location ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Location Captured: **{location.lat.toFixed(4)}, {location.lng.toFixed(4)}**
                    </>
                  ) : (
                    <>
                      <MapPin className="mr-2 h-4 w-4" />
                      Capture Current Location
                    </>
                  )}
                </Button>
                {!location && <p className="text-sm text-red-500">Location is required for submission.</p>}
              </div>

              {/* 5. Submit Button */}
              <Button type="submit" className="w-full h-10 mt-6 text-lg" disabled={loading || !location || !category}>
                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Submit Report Now
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <BottomNav />
    </div>
  );
};

export default CreateReport;