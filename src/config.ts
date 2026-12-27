import type { LocalizedText } from './content';

export interface SiteConfig {
  siteUrl: string;
  email: string;
  linkedInUrl: string;
  emailSubject: LocalizedText;
  /** Optional footer line (e.g., legal/registration note). Hidden when empty. */
  legalNote: LocalizedText;
}

export const siteConfig: SiteConfig = {
  siteUrl: 'https://svetoslavsgeorgiev84.github.io/analytics-portfolio-site/',
  email: 'svetoslav.s.georgiev.84@gmail.com',
  linkedInUrl: 'https://www.linkedin.com/in/svetoslav-georgiev-1664b5420/',
  emailSubject: {
    en: 'B2B analytics project inquiry',
    bg: 'Запитване за B2B аналитичен проект',
  },
  legalNote: {
    en: '',
    bg: '',
  },
};
