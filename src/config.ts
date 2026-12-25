import type { LocalizedText } from './content';

export type DemoSlotId = 'overview' | 'categories' | 'log';

export interface DemoShotConfig {
  id: DemoSlotId;
  /** Leave empty to display the built-in synthetic placeholder mockup. */
  imageSrc: string;
  alt: LocalizedText;
  caption: LocalizedText;
}

export interface SiteConfig {
  siteUrl: string;
  email: string;
  linkedInUrl: string;
  availabilityBadge: LocalizedText;
  availabilityDetail: LocalizedText;
  emailSubject: LocalizedText;
  demoShots: readonly DemoShotConfig[];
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
  demoShots: [
    {
      id: 'overview',
      imageSrc: '',
      alt: {
        en: 'Synthetic period overview screen showing sample output volume, weighted speed, setup share, and period comparison bars.',
        bg: 'Синтетичен екран за обобщение по период с примерни стойности за обем, претеглена скорост, дял на настройки и сравнителна графика.',
      },
      caption: {
        en: 'Period overview (synthetic data)',
        bg: 'Обобщение по период (синтетични данни)',
      },
    },
    {
      id: 'categories',
      imageSrc: '',
      alt: {
        en: 'Synthetic breakdown table grouped by generic material groups and operation types.',
        bg: 'Синтетична таблица с разбивка по обобщени категории материали и типове операции.',
      },
      caption: {
        en: 'Category breakdown (synthetic data)',
        bg: 'Разбивка по категории (синтетични данни)',
      },
    },
    {
      id: 'log',
      imageSrc: '',
      alt: {
        en: 'Synthetic batch log with setup durations and variance statuses.',
        bg: 'Синтетичен дневник на партиди с времетраене на настройки и статус на отклонение.',
      },
      caption: {
        en: 'Setup & variance log (synthetic data)',
        bg: 'Дневник на настройки и отклонения (синтетични данни)',
      },
    },
  ],
  legalNote: {
    en: '',
    bg: '',
  },
};
