"use client";

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import ProgressBar from "@/components/ProgressBar";
import AIAnalysisPanel from "@/components/AIAnalysisPanel";
import { ProfileAuditResult, Module1Answers } from "@/lib/types";
import { fileToBase64 } from "@/lib/utils";

type Step = "upload" | "q1" | "q2" | "q3" | "q4" | "analyzing" | "results";

const STEPS: Step[] = ["upload", "q1", "q2", "q3", "q4", "analyzing", "results"];

function StepIndicator({ currentStep }: { currentStep: Step }) {
  const questionSteps: Step[] = ["upload", "q1", "q2", "q3", "q4"];
  const currentIndex = questionSteps.indexOf(currentStep);
  const total = questionSteps.length;

  if (currentStep === "analyzing" || currentStep === "results") return null;

  return (
    <div className="flex items-center gap-2 mb-6">
      {questionSteps.map((step, i) => (
        <div key={step} className="flex items-center gap-2">
          <div
            className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
              ${i < currentIndex ? "bg-blue-600 text-white" : ""}
              ${i === currentIndex ? "bg-blue-600 text-white ring-4 ring-blue-100" : ""}
              ${i > currentIndex ? "bg-slate-200 text-slate-500" : ""}
            `}
          >
            {i < currentIndex ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              i + 1
            )}
          </div>
          {i < total - 1 && (
            <div className={`w-8 h-0.5 ${i < currentIndex ? "bg-blue-600" : "bg-slate-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function ModulePage() {
  const params = useParams();
  const router = useRouter();
  const moduleId = Number(params["module-id"]);

  // For now, only Module 1 is built
  if (moduleId !== 1) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-slate-800 mb-2">
            Module {moduleId} Coming Soon
          </h2>
          <p className="text-slate-600 mb-4">
            This module is not yet available.
          </p>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <Module1 />;
}

function Module1() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileFileName, setProfileFileName] = useState<string>("");
  const [answers, setAnswers] = useState<Module1Answers>({
    whatYouDo: "",
    knownFor: "",
    audience: "",
    uniquePerspective: "",
  });
  const [result, setResult] = useState<ProfileAuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (PNG, JPG, etc.)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be less than 10MB");
      return;
    }

    setError(null);
    setProfileFileName(file.name);
    const base64 = await fileToBase64(file);
    setProfileImage(base64);
  }, []);

  const runAnalysis = useCallback(async () => {
    setError(null);
    setStep("analyzing");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileImage,
          answers,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Analysis failed");
      }

      const data: ProfileAuditResult = await response.json();
      setResult(data);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("q4");
    }
  }, [profileImage, answers]);

  const goNext = useCallback(() => {
    const currentIndex = STEPS.indexOf(step);
    if (currentIndex < STEPS.length - 1) {
      const nextStep = STEPS[currentIndex + 1];
      if (nextStep === "analyzing") {
        runAnalysis();
      } else {
        setStep(nextStep);
      }
    }
  }, [step, runAnalysis]);

  const goBack = useCallback(() => {
    const currentIndex = STEPS.indexOf(step);
    if (currentIndex > 0) {
      setStep(STEPS[currentIndex - 1]);
    }
  }, [step]);

  const handleComplete = () => {
    // TODO: Call /api/modules/complete with real userId once auth is set up
    router.push("/dashboard");
  };

  const canProceed = (): boolean => {
    switch (step) {
      case "upload":
        return profileImage !== null;
      case "q1":
        return answers.whatYouDo.trim().length > 0;
      case "q2":
        return answers.knownFor.trim().length > 0;
      case "q3":
        return answers.audience.trim().length > 0;
      case "q4":
        return answers.uniquePerspective.trim().length > 0;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-sm text-slate-500 hover:text-slate-700 mb-3 inline-flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </button>
          <ProgressBar currentModule={1} totalModules={7} />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Module 1: Profile Foundation
          </h1>
          <p className="text-slate-600 mt-1">
            Audit your LinkedIn profile and define your positioning statement.
          </p>
        </div>

        <StepIndicator currentStep={step} />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Step: Upload Profile Screenshot */}
        {step === "upload" && (
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              Upload Your LinkedIn Profile Screenshot
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Take a screenshot of your full LinkedIn profile page and upload it here.
              Our AI will analyze your headline, banner, about section, and more.
            </p>

            <label className="block">
              <div
                className={`
                  border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                  ${profileImage ? "border-blue-300 bg-blue-50" : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"}
                `}
              >
                {profileImage ? (
                  <div>
                    <div className="text-3xl mb-2">✓</div>
                    <p className="font-medium text-slate-800">{profileFileName}</p>
                    <p className="text-sm text-slate-500 mt-1">Click to replace</p>
                  </div>
                ) : (
                  <div>
                    <div className="text-3xl mb-2">📸</div>
                    <p className="font-medium text-slate-800">
                      Click to upload your profile screenshot
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </label>
          </div>
        )}

        {/* Step: Question 1 */}
        {step === "q1" && (
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              What do you do?
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Describe what you do in one sentence. Be specific about your role and the value you deliver.
            </p>
            <textarea
              value={answers.whatYouDo}
              onChange={(e) => setAnswers({ ...answers, whatYouDo: e.target.value })}
              placeholder="e.g., I help B2B SaaS companies reduce churn through customer success strategies."
              className="w-full h-32 p-4 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder:text-slate-400"
            />
          </div>
        )}

        {/* Step: Question 2 */}
        {step === "q2" && (
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              What do you want to be known for?
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              What topic or area of expertise do you want people to associate with your name?
            </p>
            <textarea
              value={answers.knownFor}
              onChange={(e) => setAnswers({ ...answers, knownFor: e.target.value })}
              placeholder="e.g., Practical frameworks for building customer success programs from scratch."
              className="w-full h-32 p-4 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder:text-slate-400"
            />
          </div>
        )}

        {/* Step: Question 3 */}
        {step === "q3" && (
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              Who needs to hear from you?
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Describe your ideal audience. Who would benefit most from your insights?
            </p>
            <textarea
              value={answers.audience}
              onChange={(e) => setAnswers({ ...answers, audience: e.target.value })}
              placeholder="e.g., VP of Customer Success at mid-stage SaaS startups (Series A-C) who are building their first CS team."
              className="w-full h-32 p-4 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder:text-slate-400"
            />
          </div>
        )}

        {/* Step: Question 4 */}
        {step === "q4" && (
          <div className="bg-white border border-slate-200 rounded-xl p-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-2">
              What makes your perspective unique?
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              What experiences, contrarian views, or unique insights set you apart from others in your space?
            </p>
            <textarea
              value={answers.uniquePerspective}
              onChange={(e) => setAnswers({ ...answers, uniquePerspective: e.target.value })}
              placeholder="e.g., I've built CS teams at 3 startups from zero to 50+ people. Most CS advice is theoretical — mine comes from the trenches."
              className="w-full h-32 p-4 border border-slate-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 placeholder:text-slate-400"
            />
          </div>
        )}

        {/* Step: Analyzing */}
        {step === "analyzing" && (
          <AIAnalysisPanel isLoading={true} />
        )}

        {/* Step: Results */}
        {step === "results" && result && (
          <div className="space-y-6">
            <AIAnalysisPanel isLoading={false}>
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800 mb-4">
                    Profile Audit Report
                  </h2>
                  <div className="space-y-4">
                    {result.improvements.map((item, i) => (
                      <div key={i} className="border border-slate-100 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-semibold">
                            {i + 1}
                          </span>
                          <div>
                            <h3 className="font-semibold text-slate-800">
                              {item.area}
                            </h3>
                            <p className="text-sm text-slate-500 mt-0.5">
                              {item.issue}
                            </p>
                            <p className="text-sm text-slate-700 mt-2">
                              {item.recommendation}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h2 className="text-lg font-semibold text-slate-800 mb-2">
                    Your Positioning Statement
                  </h2>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-900 font-medium text-lg leading-relaxed">
                      &ldquo;{result.positioning_statement}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </AIAnalysisPanel>

            <div className="flex gap-3">
              <button
                onClick={handleComplete}
                className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Complete Module 1 & Continue
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step !== "analyzing" && step !== "results" && (
          <div className="flex justify-between mt-6">
            <button
              onClick={goBack}
              disabled={step === "upload"}
              className={`
                py-2.5 px-5 rounded-lg font-medium transition-colors
                ${step === "upload"
                  ? "text-slate-300 cursor-not-allowed"
                  : "text-slate-600 hover:bg-slate-200"
                }
              `}
            >
              Back
            </button>
            <button
              onClick={goNext}
              disabled={!canProceed()}
              className={`
                py-2.5 px-6 rounded-lg font-medium transition-colors
                ${canProceed()
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }
              `}
            >
              {step === "q4" ? "Analyze My Profile" : "Next"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
