import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ScoreGauge } from "@/components/ScoreGauge";
import { ReportCard } from "@/components/ReportCard";
import { DomainBadge } from "@/components/DomainBadge";
import {
  Target, Lightbulb, Settings, Wrench, DollarSign, AlertTriangle, CheckCircle2, Map, Sparkles, History
} from "lucide-react";

interface ReportRow {
  id: string;
  score: number;
  target_users: string;
  problem_solved: string;
  features: string[];
  tech_stack: string[];
  monetization: string;
  risks: string[];
  improvements: string[];
  mvp_roadmap: { step: number; title: string; description: string }[];
  ideas: { idea_text: string; domain: string | null } | null;
}

const Results = () => {
  const { reportId } = useParams<{ reportId: string }>();
  const [report, setReport] = useState<ReportRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!reportId) return;
    supabase
      .from("reports")
      .select("id, score, target_users, problem_solved, features, tech_stack, monetization, risks, improvements, mvp_roadmap, ideas (idea_text, domain)")
      .eq("id", reportId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) {
          setNotFound(true);
        } else {
          setReport(data as unknown as ReportRow);
        }
        setLoading(false);
      });
  }, [reportId]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container py-20 flex justify-center">
          <div className="h-12 w-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  if (notFound || !report) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container py-20 text-center">
          <h1 className="font-display text-2xl font-bold mb-2">Report not found</h1>
          <p className="text-muted-foreground mb-6">This report may have been deleted or never existed.</p>
          <Link to="/dashboard"><Button>Back to dashboard</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container py-10 max-w-6xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-2xl p-6 md:p-8 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">Validation Report</span>
            <span className="ml-auto"><DomainBadge domain={report.ideas?.domain} /></span>
          </div>
          <p className="text-base md:text-lg text-foreground/90 leading-relaxed">
            "{report.ideas?.idea_text}"
          </p>
        </motion.div>

        {/* Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="glass rounded-2xl p-8 mb-6 flex justify-center"
        >
          <ScoreGauge score={report.score} />
        </motion.div>

        {/* Report grid */}
        <div className="grid md:grid-cols-2 gap-5">
          <ReportCard icon={<Target className="h-5 w-5" />} title="Target Users" delay={0.2}>
            <p>{report.target_users}</p>
          </ReportCard>

          <ReportCard icon={<Lightbulb className="h-5 w-5" />} title="Problem Solved" delay={0.25}>
            <p>{report.problem_solved}</p>
          </ReportCard>

          <ReportCard icon={<Settings className="h-5 w-5" />} title="Core Features" delay={0.3}>
            <div className="flex flex-wrap gap-2">
              {report.features.map((f, i) => (
                <span key={i} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary font-medium">
                  {f}
                </span>
              ))}
            </div>
          </ReportCard>

          <ReportCard icon={<Wrench className="h-5 w-5" />} title="Tech Stack" delay={0.35}>
            <div className="flex flex-wrap gap-2">
              {report.tech_stack.map((t, i) => (
                <span key={i} className="rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-xs text-secondary font-medium" style={{ color: "hsl(217 91% 70%)" }}>
                  {t}
                </span>
              ))}
            </div>
          </ReportCard>

          <ReportCard icon={<DollarSign className="h-5 w-5" />} title="Monetization" delay={0.4}>
            <p>{report.monetization}</p>
          </ReportCard>

          <ReportCard icon={<AlertTriangle className="h-5 w-5" />} title="Risks" delay={0.45}>
            <ol className="space-y-2">
              {report.risks.map((r, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-warning/15 text-warning text-xs font-bold">{i + 1}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
          </ReportCard>

          <ReportCard icon={<CheckCircle2 className="h-5 w-5" />} title="Improvements" delay={0.5} className="md:col-span-2">
            <ol className="space-y-2">
              {report.improvements.map((imp, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-success/15 text-success text-xs font-bold">{i + 1}</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ol>
          </ReportCard>

          <ReportCard icon={<Map className="h-5 w-5" />} title="MVP Roadmap" delay={0.55} className="md:col-span-2">
            <div className="relative pl-6">
              <div className="absolute left-[11px] top-1 bottom-1 w-px bg-gradient-to-b from-primary via-secondary to-transparent" />
              <div className="space-y-5">
                {report.mvp_roadmap.map((step) => (
                  <div key={step.step} className="relative">
                    <div className="absolute -left-6 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-brand text-primary-foreground text-xs font-bold shadow-glow">
                      {step.step}
                    </div>
                    <h4 className="font-display font-semibold mb-1">{step.title}</h4>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </ReportCard>
        </div>

        {/* Bottom CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
          <Link to="/validate">
            <Button size="lg" className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold">
              <Sparkles className="mr-2 h-4 w-4" /> Validate Another Idea
            </Button>
          </Link>
          <Link to="/history">
            <Button size="lg" variant="outline" className="border-border bg-background-elevated/40">
              <History className="mr-2 h-4 w-4" /> View History
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Results;
