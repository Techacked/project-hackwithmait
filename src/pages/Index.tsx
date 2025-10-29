import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background to-secondary p-4">
      <div className="text-center max-w-2xl">
        <div className="text-8xl mb-6 animate-bounce">🏙️</div>
        <h1 className="text-5xl font-bold mb-4 text-foreground">
          Civics Connect
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Connecting Citizens with Their City
        </p>
        <p className="text-lg text-foreground mb-8">
          Report civic issues, track progress, and join your community in building better cities together.
        </p>
        <Button
          onClick={() => navigate("/auth")}
          size="lg"
          className="text-lg px-8 py-6"
        >
          Get Started
        </Button>
      </div>
    </div>
  );
};

export default Index;
