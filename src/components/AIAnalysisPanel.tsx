"use client";

interface AIAnalysisPanelProps {
  isLoading: boolean;
  children?: React.ReactNode;
}

export default function AIAnalysisPanel({
  isLoading,
  children,
}: AIAnalysisPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <div className="inline-flex items-center gap-3">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 rounded-full border-2 border-blue-200" />
            <div className="absolute inset-0 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          </div>
          <div className="text-left">
            <p className="font-medium text-slate-800">Analyzing your profile...</p>
            <p className="text-sm text-slate-500">
              Our AI is reviewing your LinkedIn profile and crafting personalized
              recommendations.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      {children}
    </div>
  );
}
