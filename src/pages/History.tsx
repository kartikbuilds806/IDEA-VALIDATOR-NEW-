import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { DomainBadge } from "@/components/DomainBadge";
import { Sparkles, ArrowRight, Inbox } from "lucide-react";

interface HistoryItem {
  id: string;
  score: number | null;
  created_at: string;
  ideas: { idea_text: string; domain: string | null } | null;
}

const truncate = (s: string, n: number) => (s.length > n ? s.slice(0, n).trim() + "…" : s);

const HistoryPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("reports")
      .select("id, score, created_at, ideas (idea_text, domain)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setItems((data as unknown as HistoryItem[]) || []);
        setLoading(false);
      });
  }, [user]);

  const scoreColor = (s: number | null) => {
    if (s === null) return "text-muted-foreground border-border";
    if (s >= 70) return "text-success border-success/40";
    if (s >= 40) return "text-warning border-warning/40";
    return "text-destructive border-destructive/40";
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-10">
        <h1 className="font-display text-3xl md:text-4xl font-bold">Your Idea History</h1>
        <p className="text-muted-foreground mt-1 mb-8">All your past validations, in one place.</p>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="glass rounded-2xl h-52 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="glass rounded-2xl p-14 text-center max-w-xl mx-auto">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50">
                <Inbox className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">No ideas yet</h3>
            <p className="text-muted-foreground mb-6">Validate your first idea to see it here.</p>
            <Link to="/validate">
              <Button className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold">
                <Sparkles className="mr-2 h-4 w-4" /> Validate first idea
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((it, i) => (
              <motion.div
                key={it.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.4) }}
                className="glass rounded-2xl p-5 flex flex-col hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <DomainBadge domain={it.ideas?.domain} />
                  <div className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-display font-bold ${scoreColor(it.score)}`}>
                    {it.score ?? "—"}
                  </div>
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed mb-4 flex-1">
                  {truncate(it.ideas?.idea_text || "", 120)}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {new Date(it.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                  <Link to={`/results/${it.id}`}>
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10">
                      View Report <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HistoryPage;
