import { TrendingDown, TrendingUp } from "lucide-react";
import { Badge } from "./Badge";

/** Selo "acima da meta" / "abaixo da meta" (cor good/bad). */
export function SeloMeta({
  valor,
  meta,
  compacto = false,
}: {
  valor: number;
  meta: number;
  compacto?: boolean;
}) {
  const acima = valor >= meta - 0.001;
  return (
    <Badge tom={acima ? "good" : "bad"}>
      {acima ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
      {compacto
        ? acima
          ? "Acima"
          : "Abaixo"
        : acima
          ? "Acima da meta"
          : "Abaixo da meta"}
    </Badge>
  );
}
