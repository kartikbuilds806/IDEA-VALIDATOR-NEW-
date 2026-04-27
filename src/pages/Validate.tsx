import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Sparkles, Loader2 } from "lucide-react";

const MIN_LEN = 50;
const MAX_LEN = 500;

const Validate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split("T")[0];
    supabase
      .from("profiles")
      .select("daily_count, last_validated")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const used = data?.last_validated === today ? data.daily_count : 0;
        setRemaining(Math.max(0, 3 - used));
      });
  }, [user]);

  const onSubmit = async () => {
    const trimmed = idea.trim();
    if (trimmed.length < MIN_LEN) {
      toast.error(`Please write at least ${MIN_LEN} characters.`);
      return;
    }
    if (trimmed.length > MAX_LEN) {
      toast.error(`Please keep it under ${MAX_LEN} characters.`);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.functions.invoke("validate-idea", {
      body: { ideaText: trimmed },
    });
    setLoading(false);

    if (error) {
      // Try to surface a useful message
      const msg = (error as { message?: string }).message || "Something went wrong.";
      toast.error(msg);
      return;
    }
    if (data?.error) {
      toast.error(data.error);
      return;
    }
    if (data?.reportId) {
      toast.success("Validation complete!");
      navigate(`/results/${data.reportId}`);
    }
  };

  const len = idea.length;
  const valid = len >= MIN_LEN && len <= MAX_LEN;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-12 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Validate idea</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Describe your startup idea</h1>
          <p className="text-muted-foreground mb-6">
            The clearer and more specific you are, the better the analysis.
          </p>

          <div className="glass rounded-2xl p-6">
            <Textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value.slice(0, MAX_LEN + 50))}
              placeholder="e.g. I want to build a food delivery app for hostel students that lets them group orders to save on delivery fees and unlock bulk discounts from nearby restaurants..."
              className="min-h-[200px] bg-background-elevated/60 border-border resize-none text-base"
              disabled={loading}
            />
            <div className="flex items-center justify-between mt-3">
              <span className={`text-xs ${valid ? "text-success" : len > 0 ? "text-muted-foreground" : "text-muted-foreground"}`}>
                {len} / {MAX_LEN}
                {len < MIN_LEN && len > 0 && <span className="text-warning"> · minimum {MIN_LEN}</span>}
              </span>
              {remaining !== null && (
                <span className="text-xs text-muted-foreground">
                  <span className="text-foreground font-medium">{remaining}</span> of 3 validations remaining today
                </span>
              )}
            </div>
          </div>

          <Button
            onClick={onSubmit}
            disabled={loading || !valid || remaining === 0}
            size="lg"
            className="w-full mt-5 bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing your idea...
              </>
            ) : remaining === 0 ? (
              "Daily limit reached — try again tomorrow"
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Validate Idea
              </>
            )}
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default Validate;
