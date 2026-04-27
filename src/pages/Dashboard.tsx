import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { DomainBadge } from "@/components/DomainBadge";
import { Sparkles, Plus, TrendingUp, Calendar, Zap, ArrowRight } from "lucide-react";

interface RecentReport {
  id: string;
  score: number | null;
  created_at: string;
  ideas: { idea_text: string; domain: string | null } | null;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [memberSince, setMemberSince] = useState("");
  const [dailyCount, setDailyCount] = useState(0);
  const [totalIdeas, setTotalIdeas] = useState(0);
  const [recent, setRecent] = useState<RecentReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const today = new Date().toISOString().split("T")[0];

      const { data: profile } = await supabase
        .from("profiles")
        .select("name, daily_count, last_validated, created_at")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        setName(profile.name || user.email?.split("@")[0] || "there");
        setDailyCount(profile.last_validated === today ? profile.daily_count : 0);
        setMemberSince(new Date(profile.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" }));
      }

      const { count } = await supabase
        .from("ideas")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);
      setTotalIdeas(count || 0);

      const { data: reports } = await supabase
        .from("reports")
        .select("id, score, created_at, ideas (idea_text, domain)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3);
      setRecent((reports as unknown as RecentReport[]) || []);

      setLoading(false);
    };
    load();
  }, [user]);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  const scoreColor = (s: number | null) => {
    if (s === null) return "text-muted-foreground";
    if (s >= 70) return "text-success";
    if (s >= 40) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-1">
            {greeting}, {name} <span className="inline-block">👋</span>
          </h1>
          <p className="text-muted-foreground">Ready to validate your next idea?</p>
        </motion.div>

        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {[
            { icon: TrendingUp, label: "Total Ideas Validated", value: totalIdeas },
            { icon: Zap, label: "Today's Validations", value: `${dailyCount} / 3` },
            { icon: Calendar, label: "Member Since", value: memberSince || "—" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              className="glass rounded-2xl p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</p>
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold mt-2">{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick action */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="mt-6 relative overflow-hidden rounded-2xl glass-strong p-8"
        >
          <div className="absolute inset-0 bg-gradient-brand opacity-[0.08]" />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-xs font-semibold uppercase tracking-wide text-primary">New validation</span>
              </div>
              <h2 className="font-display text-2xl font-bold">Validate a new startup idea</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {3 - dailyCount} of 3 validations remaining today.
              </p>
            </div>
            <Link to="/validate">
              <Button size="lg" className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold whitespace-nowrap">
                <Plus className="mr-2 h-4 w-4" /> Start Validation
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Recent */}
        <div className="mt-10 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Recent ideas</h2>
          <Link to="/history" className="text-sm text-primary hover:underline">View all →</Link>
        </div>

        {loading ? (
          <div className="mt-4 grid sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass rounded-2xl h-40 animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="glass rounded-2xl p-10 mt-4 text-center">
            <p className="text-muted-foreground mb-4">No validations yet. Make your first one count.</p>
            <Link to="/validate">
              <Button className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0">
                <Plus className="mr-2 h-4 w-4" /> Validate first idea
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-3 gap-4 mt-4">
            {recent.map((r, i) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
              >
                <Link to={`/results/${r.id}`} className="block glass rounded-2xl p-5 hover:border-primary/30 transition-colors h-full">
                  <div className="flex items-start justify-between mb-3">
                    <DomainBadge domain={r.ideas?.domain} />
                    <span className={`font-display text-2xl font-bold ${scoreColor(r.score)}`}>{r.score ?? "—"}</span>
                  </div>
                  <p className="text-sm line-clamp-3 text-foreground/90 mb-3">{r.ideas?.idea_text}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{new Date(r.created_at).toLocaleDateString()}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
