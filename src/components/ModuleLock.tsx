"use client";

interface ModuleLockProps {
  isLocked: boolean;
  children: React.ReactNode;
}

export default function ModuleLock({ isLocked, children }: ModuleLockProps) {
  if (!isLocked) return <>{children}</>;

  return (
    <div className="relative">
      <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] rounded-xl z-10 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-2">🔒</div>
          <p className="text-sm font-medium text-slate-600">
            Complete the previous module to unlock
          </p>
        </div>
      </div>
      <div className="pointer-events-none opacity-50">{children}</div>
    </div>
  );
}
