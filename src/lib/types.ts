export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface UserProfile {
  user_id: string;
  positioning_statement: string | null;
  voice_profile_json: Record<string, unknown> | null;
  completed_modules: number[];
}

export interface Post {
  id: string;
  user_id: string;
  draft_content: string;
  scores_json: Record<string, unknown> | null;
  published: boolean;
  created_at: string;
}

export interface VoiceNote {
  id: string;
  user_id: string;
  module: number;
  question_id: string;
  audio_url: string;
  transcription: string | null;
  created_at: string;
}

export interface ModuleConfig {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export const MODULES: ModuleConfig[] = [
  {
    id: 1,
    title: "Profile Foundation",
    description: "Audit your LinkedIn profile and define your positioning statement.",
    icon: "👤",
  },
  {
    id: 2,
    title: "Voice Discovery",
    description: "Find your authentic writing voice through guided exercises.",
    icon: "🎙️",
  },
  {
    id: 3,
    title: "Content Strategy",
    description: "Build a content pillar framework for consistent posting.",
    icon: "📋",
  },
  {
    id: 4,
    title: "First Post Draft",
    description: "Write and refine your first thought leadership post.",
    icon: "✍️",
  },
  {
    id: 5,
    title: "Engagement Tactics",
    description: "Learn strategies to grow your reach and engagement.",
    icon: "📈",
  },
  {
    id: 6,
    title: "Content Calendar",
    description: "Plan your first 30 days of LinkedIn content.",
    icon: "📅",
  },
  {
    id: 7,
    title: "Launch & Iterate",
    description: "Publish your content and set up feedback loops.",
    icon: "🚀",
  },
];

export interface ProfileAuditResult {
  improvements: {
    area: string;
    issue: string;
    recommendation: string;
  }[];
  positioning_statement: string;
}

export interface Module1Answers {
  whatYouDo: string;
  knownFor: string;
  audience: string;
  uniquePerspective: string;
}
