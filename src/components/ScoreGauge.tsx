import { useEffect, useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

interface ScoreGaugeProps {
  score: number;
  size?: number;
}

export const ScoreGauge = ({ score, size = 180 }: ScoreGaugeProps) => {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(t);
  }, [score]);

  const colorHsl =
    score >= 70 ? "hsl(142 71% 45%)" : score >= 40 ? "hsl(38 92% 50%)" : "hsl(0 84% 60%)";

  const label = score >= 70 ? "Strong" : score >= 40 ? "Promising" : "Risky";

  return (
    <div className="flex flex-col items-center gap-3" style={{ width: size }}>
      <div style={{ width: size, height: size }}>
        <CircularProgressbar
          value={animated}
          text={`${animated}`}
          strokeWidth={8}
          styles={buildStyles({
            pathColor: colorHsl,
            textColor: "hsl(210 40% 98%)",
            trailColor: "hsl(217 33% 17%)",
            pathTransitionDuration: 1.4,
            textSize: "28px",
          })}
        />
      </div>
      <div className="text-center">
        <p className="font-display text-sm font-semibold" style={{ color: colorHsl }}>{label}</p>
        <p className="text-xs text-muted-foreground">Viability Score</p>
      </div>
    </div>
  );
};
