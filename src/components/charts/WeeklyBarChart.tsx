import type { WeeklyStatPoint } from '../../types';

interface WeeklyBarChartProps {
  data: WeeklyStatPoint[];
  correctLabel: string;
  wrongLabel: string;
  emptyLabel: string;
}

function formatDayLabel(day: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  if (match && match[2] && match[3]) {
    return `${match[3]}.${match[2]}`;
  }
  return day.length > 6 ? day.slice(0, 6) : day;
}

export function WeeklyBarChart({
  data,
  correctLabel,
  wrongLabel,
  emptyLabel,
}: WeeklyBarChartProps) {
  if (data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-tg-hint">{emptyLabel}</div>
    );
  }

  const maxTotal = Math.max(
    1,
    ...data.map((point) => Math.max(0, point.correct) + Math.max(0, point.wrong)),
  );

  const chartHeight = 148;
  const barAreaHeight = 112;
  const colWidth = 46;
  const chartWidth = Math.max(280, data.length * colWidth);
  const gap = chartWidth / data.length;
  const barWidth = Math.min(20, gap * 0.48);

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full overflow-x-auto no-scrollbar">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full h-40 min-w-[260px]"
          role="img"
          aria-label={`${correctLabel} / ${wrongLabel}`}
        >
          <line
            x1="0"
            y1={barAreaHeight + 12}
            x2={chartWidth}
            y2={barAreaHeight + 12}
            stroke="var(--tg-border)"
            strokeWidth="1"
          />
          {data.map((point, idx) => {
            const correctVal = Math.max(0, point.correct);
            const wrongVal = Math.max(0, point.wrong);
            const totalVal = correctVal + wrongVal;

            const correctH = (correctVal / maxTotal) * barAreaHeight;
            const wrongH = (wrongVal / maxTotal) * barAreaHeight;
            const x = idx * gap + (gap - barWidth) / 2;
            const baseY = barAreaHeight + 12;

            return (
              <g key={`${point.day}-${idx}`}>
                <rect
                  x={x}
                  y={baseY - barAreaHeight}
                  width={barWidth}
                  height={barAreaHeight}
                  rx="6"
                  fill="var(--tg-border)"
                  opacity="0.35"
                />
                {correctH > 0 ? (
                  <rect
                    x={x}
                    y={baseY - correctH}
                    width={barWidth}
                    height={correctH}
                    rx="4"
                    fill="#00E676"
                  />
                ) : null}
                {wrongH > 0 ? (
                  <rect
                    x={x}
                    y={baseY - correctH - wrongH}
                    width={barWidth}
                    height={wrongH}
                    rx="4"
                    fill="#FF5252"
                  />
                ) : null}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight - 6}
                  textAnchor="middle"
                  fill="var(--tg-hint)"
                  fontSize="10"
                  fontWeight="500"
                >
                  {formatDayLabel(point.day)}
                </text>
                {totalVal > 0 ? (
                  <title>
                    {point.day}: {correctLabel} {correctVal} · {wrongLabel} {wrongVal}
                  </title>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-center gap-5 text-xs text-tg-hint">
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-accent-success" aria-hidden="true" />
          <span>{correctLabel}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-accent-error" aria-hidden="true" />
          <span>{wrongLabel}</span>
        </span>
      </div>
    </div>
  );
}
