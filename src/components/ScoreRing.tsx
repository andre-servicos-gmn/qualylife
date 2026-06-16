import { corDaNotaTema, type CoresResolvidas } from "../theme";
import { fmtScore } from "../format";

/** Anel circular de score (0..max), colorido por desempenho. */
export function ScoreRing({
  valor,
  cores,
  size = 66,
  max = 5,
  sublabel = "de 5",
}: {
  valor: number;
  cores: CoresResolvidas;
  size?: number;
  max?: number;
  sublabel?: string;
}) {
  const stroke = Math.max(5, Math.round(size * 0.09));
  const r = size / 2 - stroke / 2 - 1;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, valor / max));
  const cor = corDaNotaTema(valor, cores);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={c} cy={c} r={r} fill="none" stroke={cores.border} strokeWidth={stroke} />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke={cor}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - frac)}
        transform={`rotate(-90 ${c} ${c})`}
      />
      <text
        x={c}
        y={c - size * 0.04}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size * 0.26}
        fontWeight={700}
        fontFamily="JetBrains Mono, monospace"
        fill={cores.text}
      >
        {fmtScore(valor)}
      </text>
      <text
        x={c}
        y={c + size * 0.2}
        textAnchor="middle"
        fontSize={size * 0.12}
        fill={cores.muted}
      >
        {sublabel}
      </text>
    </svg>
  );
}
