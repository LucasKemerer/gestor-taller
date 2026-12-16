import { Progress } from "@/components/ui/progress";

interface StepProgressProps {
  current: number;
  total: number;
}

export function StepProgress({ current, total }: StepProgressProps) {
  const percent =
    total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium">
        Etapa {current} de {total}
      </p>
      <Progress
        value={percent}
        indicatorClassName="bg-tertiary"
        aria-label={`Etapa ${current} de ${total}`}
      />
    </div>
  );
}
