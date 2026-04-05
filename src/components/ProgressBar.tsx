"use client";

interface ProgressBarProps {
  label: string;
  value: number; // 0-1
  colorClass?: string;
  index?: number; // for stagger animation delay
}

export default function ProgressBar({
  label,
  value,
  colorClass = "bg-blue-500",
  index = 0,
}: ProgressBarProps) {
  const percentage = Math.round(value * 100);
  return (
    <div
      className="animate-slide-up"
      style={{ "--i": index } as React.CSSProperties}
    >
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-700 font-medium">{label}</span>
        <span className="text-gray-500">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${colorClass}`}
          style={{
            width: `${percentage}%`,
            animation: "count-up-bar 0.6s ease-out both",
            animationDelay: `${index * 60 + 200}ms`,
          }}
        />
      </div>
    </div>
  );
}
