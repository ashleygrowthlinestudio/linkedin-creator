"use client";

import Link from "next/link";
import { ModuleConfig } from "@/lib/types";

interface ModuleCardProps {
  module: ModuleConfig;
  isCompleted: boolean;
  isUnlocked: boolean;
  isCurrent: boolean;
}

export default function ModuleCard({
  module,
  isCompleted,
  isUnlocked,
  isCurrent,
}: ModuleCardProps) {
  const cardContent = (
    <div
      className={`
        relative rounded-xl border p-6 transition-all
        ${isCompleted ? "border-green-200 bg-green-50" : ""}
        ${isCurrent && !isCompleted ? "border-blue-300 bg-blue-50 ring-2 ring-blue-100" : ""}
        ${!isUnlocked ? "border-slate-200 bg-slate-50 opacity-60" : ""}
        ${isUnlocked && !isCompleted && !isCurrent ? "border-slate-200 bg-white hover:border-blue-200 hover:shadow-md" : ""}
        ${isUnlocked && !isCompleted ? "cursor-pointer" : ""}
      `}
    >
      <div className="flex items-start gap-4">
        <div className="text-3xl">{module.icon}</div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-slate-800">
              Module {module.id}: {module.title}
            </h3>
            {isCompleted && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Complete
              </span>
            )}
            {!isUnlocked && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                Locked
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600">{module.description}</p>
        </div>
        {isUnlocked && !isCompleted && (
          <svg
            className="w-5 h-5 text-slate-400 mt-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        )}
      </div>
    </div>
  );

  if (isUnlocked && !isCompleted) {
    return (
      <Link href={`/modules/${module.id}`} className="block">
        {cardContent}
      </Link>
    );
  }

  if (isCompleted) {
    return (
      <Link href={`/modules/${module.id}`} className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
