"use client";

interface ProgressBarProps {
  currentModule: number;
  totalModules: number;
}

export default function ProgressBar({
  currentModule,
  totalModules,
}: ProgressBarProps) {
  const percentage = Math.round((currentModule / totalModules) * 100);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-slate-700">
          Module {currentModule} of {totalModules}
        </span>
        <span className="text-sm text-slate-500">{percentage}% complete</span>
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
