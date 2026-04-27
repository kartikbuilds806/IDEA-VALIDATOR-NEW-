import { ReactNode } from "react";
import { motion } from "framer-motion";

interface ReportCardProps {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  delay?: number;
  className?: string;
}

export const ReportCard = ({ icon, title, children, delay = 0, className = "" }: ReportCardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className={`glass rounded-2xl p-6 ${className}`}
  >
    <div className="flex items-center gap-3 mb-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/50 text-primary">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
    </div>
    <div className="text-sm text-foreground/90 leading-relaxed">{children}</div>
  </motion.div>
);
