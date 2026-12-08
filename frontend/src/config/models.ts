import type { AnimatedEmojiName } from '../components/motion/AnimatedEmoji';

export type ModelIconKey = 'resume' | 'video' | 'coding' | 'project' | 'jobs';

export interface ThozhilServiceItem {
  id: string;
  name: string;
  shortName: string;
  summary: string;
  to: string;
  iconKey: ModelIconKey;
  emojiName: AnimatedEmojiName;
  artKey: 'resume-screening' | 'video-interview' | 'coding-assessment' | 'project-analysis' | 'job-portal';
}

export type ThozhilModelItem = ThozhilServiceItem;

export const THOZHIL_SERVICES: ThozhilServiceItem[] = [
  {
    id: 'resume',
    name: 'Resume Screening',
    shortName: 'Resume',
    summary: 'Parse PDF and DOCX resumes and score skill match',
    to: '/recruiter/resume-screener',
    iconKey: 'resume',
    emojiName: 'memo',
    artKey: 'resume-screening',
  },
  {
    id: 'video',
    name: 'Video Interview',
    shortName: 'Interview',
    summary: 'Live and async interviews with speech evaluation',
    to: '/recruiter/interviews',
    iconKey: 'video',
    emojiName: 'camera',
    artKey: 'video-interview',
  },
  {
    id: 'coding',
    name: 'Coding Assessment',
    shortName: 'Coding',
    summary: 'Docker-isolated execution across four runtimes',
    to: '/recruiter/coding-assessments',
    iconKey: 'coding',
    emojiName: 'laptop',
    artKey: 'coding-assessment',
  },
  {
    id: 'project',
    name: 'Project Analysis',
    shortName: 'Projects',
    summary: 'Sprint work-log review and code quality checks',
    to: '/recruiter/intern-logs',
    iconKey: 'project',
    emojiName: 'target',
    artKey: 'project-analysis',
  },
  {
    id: 'jobs',
    name: 'Job Portal',
    shortName: 'Jobs',
    summary: 'Vacancies and candidate applications in one queue',
    to: '/job-portal',
    iconKey: 'jobs',
    emojiName: 'briefcase',
    artKey: 'job-portal',
  },
];

export const THOZHIL_MODELS = THOZHIL_SERVICES;
