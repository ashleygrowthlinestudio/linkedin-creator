"use client";

import { useState } from "react";
import ProgressBar from "@/components/ProgressBar";
import ModuleCard from "@/components/ModuleCard";
import { MODULES } from "@/lib/types";
import { isModuleUnlocked } from "@/lib/utils";

export default function DashboardPage() {
  // TODO: Replace with real user data from Supabase once auth is configured
  const [completedModules] = useState<number[]>([]);

  const currentModule =
    completedModules.length > 0 ? Math.max(...completedModules) + 1 : 1;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <h1 className="text-2xl font-bold text-slate-900">
            LinkedIn Creator Course
          </h1>
          <p className="text-slate-600 mt-1">
            Build your thought leadership presence in 7 modules.
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <ProgressBar
            currentModule={Math.min(currentModule, 7)}
            totalModules={7}
          />
        </div>

        <div className="space-y-4">
          {MODULES.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              isCompleted={completedModules.includes(module.id)}
              isUnlocked={isModuleUnlocked(module.id, completedModules)}
              isCurrent={module.id === currentModule}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
