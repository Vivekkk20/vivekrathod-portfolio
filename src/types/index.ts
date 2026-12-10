export interface Project {
  id: string;
  slug: string;
  title: string;
  officialName?: string;
  academicNotice?: string;
  category: 'Offensive' | 'Defensive' | 'Utility' | 'Web' | 'AI';
  subCategory: string;
  status: 'Completed' | 'In Development' | 'Planned';
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  technologies: string[];
  keyFeatures: string[];
  architectureOverview?: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  liveDemoNote?: string;
  stats?: { label: string; value: string }[];
  isFlagship?: boolean;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  category: 'Job Simulations' | 'Courses' | 'Hands-on Labs' | 'Events & Workshops';
  issueDate: string;
  credentialId?: string;
  /** Path to the original certificate file served from /public, e.g. '/certificates/deloitte.pdf' */
  originalFile?: string;
  verificationUrl?: string;
  skills: string[];
  featured: boolean;
  description: string;
}

export interface SkillItem {
  name: string;
  status: 'Learning' | 'Practised' | 'Used in Project';
  category: string;
  subcategory: string;
  description: string;
  relatedTools?: string[];
  associatedProject?: string;
  associatedLab?: string;
}

export interface SkillCategory {
  id: string;
  number: string;
  title: string;
  description: string;
  skills: SkillItem[];
}

export interface ResearchArticle {
  id: string;
  slug: string;
  title: string;
  category: 'Web Security' | 'Networking' | 'Defensive Security' | 'Offensive Security';
  readTime: string;
  summary: string;
  keyTopics: string[];
  published: boolean;
  content?: string;
  diagramTitle?: string;
  codeSnippet?: {
    language: string;
    code: string;
    description: string;
  };
}

export interface LabPlatform {
  id: string;
  name: string;
  category?: string;
  username?: string;
  profileUrl?: string;
  officialUrl?: string;
  badge?: string;
  description: string;
  focus?: string[];
  focusAreas?: string[];
  learningOutcomes?: string[];
  verifiedBadges?: string;
}

export interface CTFChallenge {
  id: string;
  title: string;
  category: 'Web Security' | 'Networking' | 'Linux' | 'General Security';
  difficulty: 'Beginner' | 'Easy' | 'Intermediate';
  platform: string;
  summary: string;
  recon: string;
  enumeration: string;
  hypothesis: string;
  documentation: string;
  keyTakeaway: string;
}

export interface RoadmapStep {
  step: string;
  title: string;
  status: 'Completed' | 'Active Learning' | 'Future Objective' | 'Foundation' | 'In progress' | 'Learning objective';
  description: string;
  topics: string[];
}
