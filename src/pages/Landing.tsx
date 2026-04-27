import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  Sparkles, Target, Users, Wrench, Map, ShieldAlert, DollarSign, ArrowRight, Lightbulb, Brain, FileText
} from "lucide-react";

const features = [
  { icon: Target, title: "Idea Score", desc: "Get a realistic 0–100 viability score grounded in market signals." },
  { icon: Users, title: "Target Users", desc: "Understand exactly who would pay for this and why." },
  { icon: Wrench, title: "Tech Stack", desc: "A pragmatic stack recommendation tuned to your idea." },
  { icon: Map, title: "MVP Roadmap", desc: "A 4-step plan from zero to first paying user." },
  { icon: ShieldAlert, title: "Risk Analysis", desc: "Surface the deal-breakers before you write a line of code." },
  { icon: DollarSign, title: "Monetization", desc: "Concrete revenue models that fit your audience." },
];

const Landing = () => {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="container pt-20 pb-24 md:pt-32 md:pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background-elevated/60 px-4 py-1.5 text-xs font-medium text-muted-foreground mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            AI-powered startup validation
          </span>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-[1.05]">
            Validate your <span className="gradient-text">startup idea</span> in 30 seconds
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">
            Stop guessing. Get a brutally honest, AI-generated validation report with score, target users,
            risks, monetization, and a 4-step MVP roadmap — instantly.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register">
              <Button size="lg" className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold">
                Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button size="lg" variant="outline" className="border-border bg-background-elevated/40">
                See How It Works
              </Button>
            </a>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm text-muted-foreground"
        >
          <span><span className="font-display text-foreground font-bold text-lg">500+</span> Ideas Validated</span>
          <span className="h-1 w-1 rounded-full bg-border hidden sm:block" />
          <span><span className="font-display text-foreground font-bold text-lg">50+</span> Domains Covered</span>
          <span className="h-1 w-1 rounded-full bg-border hidden sm:block" />
          <span><span className="font-display text-foreground font-bold text-lg">100%</span> AI Powered</span>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container py-20">
        <h2 className="text-center font-display text-3xl md:text-4xl font-bold mb-3">How it works</h2>
        <p className="text-center text-muted-foreground mb-14">From idea to actionable report in three steps.</p>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            { icon: Lightbulb, n: "01", title: "Enter your idea", desc: "Describe your startup idea in a sentence or paragraph." },
            { icon: Brain, n: "02", title: "AI analyzes it", desc: "Our AI evaluates market fit, viability, risks, and monetization." },
            { icon: FileText, n: "03", title: "Get your report", desc: "Receive a detailed report with score, roadmap, and improvements." },
          ].map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 relative overflow-hidden"
            >
              <span className="font-display text-5xl font-bold text-muted/30 absolute top-3 right-5">{step.n}</span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand shadow-glow mb-4">
                <step.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="container py-20">
        <h2 className="text-center font-display text-3xl md:text-4xl font-bold mb-3">
          Everything you need to <span className="gradient-text">de-risk</span>
        </h2>
        <p className="text-center text-muted-foreground mb-14">Eight signals, one report, zero fluff.</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="glass rounded-2xl p-6 hover:border-primary/30 transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <div className="glass-strong rounded-3xl p-10 md:p-16 text-center max-w-4xl mx-auto relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-brand opacity-[0.07]" />
          <div className="relative">
            <Sparkles className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Ready to validate?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Free to start. 3 validations per day. No credit card required.
            </p>
            <Link to="/register">
              <Button size="lg" className="bg-gradient-brand text-primary-foreground hover:opacity-90 border-0 shadow-glow font-semibold">
                Validate Your First Idea <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="container py-10 border-t border-border mt-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-brand">
              <Sparkles className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold">StartupCheck</span>
          </div>
          <p className="text-xs text-muted-foreground">Validate ideas. Build with confidence.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
