import type { LocalizedText } from './content';

export interface SiteConfig {
  siteUrl: string;
  email: string;
  linkedInUrl: string;
  availabilityBadge: LocalizedText;
  availabilityDetail: LocalizedText;
  emailSubject: LocalizedText;
  /** Optional footer line (e.g., legal/registration note). Hidden when empty. */
  legalNote: LocalizedText;
}

export const siteConfig: SiteConfig = {
  siteUrl: 'https://svetoslavsgeorgiev84.github.io/analytics-portfolio-site/',
  email: 'svetoslav.s.georgiev.84@gmail.com',
  linkedInUrl: 'https://www.linkedin.com/in/svetoslav-georgiev-1664b5420/',
  availabilityBadge: {
    en: 'Available slot: Q2 2027',
    bg: 'Свободен слот: Q2 2027',
  },
  availabilityDetail: {
    en: 'Current availability: Q2 2027 · or by inquiry',
    bg: 'Наличност: Свободен слот Q2 2027 · или по запитване',
  },
  emailSubject: {
    en: 'B2B analytics project inquiry',
    bg: 'Запитване за B2B аналитичен проект',
  },
  legalNote: {
    en: '',
    bg: '',
  },
};
