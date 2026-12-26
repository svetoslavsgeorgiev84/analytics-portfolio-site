export type Locale = 'en' | 'bg';

export interface LocalizedText {
  en: string;
  bg: string;
}

export interface TitledItem {
  title: string;
  text: string;
}

export interface LabeledItem {
  label: string;
  text: string;
}

export interface ProfileSegments {
  before: string;
  highlight1: string;
  middle: string;
  highlight2: string;
  after: string;
}

export interface DemoPanelCopy {
  panelTitle: string;
  syntheticTag: string;
  expandLabel: string;
  expandAriaLabel: string;
  closeLabel: string;
  closeAriaLabel: string;
  dialogAriaLabel: string;
  filtersLabel: string;
  periodLabel: string;
  groupLabel: string;
  lineLabel: string;
  allOption: string;
  periodPrefix: string;
  groupPrefix: string;
  linePrefix: string;
  resetFilters: string;
  countPrefix: string;
  countSeparator: string;
  countSuffix: string;
  emptyState: string;
  kpi: {
    volumeLabel: string;
    volumeUnit: string;
    rateLabel: string;
    rateUnit: string;
    targetLabel: string;
    setupLabel: string;
    runHoursLabel: string;
    setupHoursLabel: string;
    hoursUnit: string;
  };
  subPeriodChart: {
    title: string;
    ariaLabel: string;
    periodALegend: string;
    periodBLegend: string;
    targetLegend: string;
    readoutHint: string;
    batchesLabel: string;
    unitsLabel: string;
    rateLabel: string;
    targetLabel: string;
  };
  groupChart: {
    title: string;
    ariaLabel: string;
    targetLegend: string;
    setupLabel: string;
    volumeLabel: string;
    rateUnit: string;
  };
  table: {
    title: string;
    caption: string;
    batch: string;
    subPeriod: string;
    group: string;
    line: string;
    units: string;
    setupMin: string;
    ratePerHour: string;
    status: string;
    minutesUnit: string;
    onTarget: string;
    review: string;
  };
}

export interface SiteContent {
  meta: {
    title: string;
    description: string;
  };
  skipToContent: string;
  brandName: string;
  nav: {
    label: string;
    process: string;
    demo: string;
    approach: string;
    contact: string;
    langSwitchLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    cta: string;
  };
  problems: {
    title: string;
    items: readonly TitledItem[];
  };
  process: {
    title: string;
    subtitle: string;
    diagramLabel: string;
    sources: readonly string[];
    processing: TitledItem;
    system: TitledItem;
    outputs: readonly string[];
    outcome: string;
  };
  demo: {
    badge: string;
    title: string;
    originNote: string;
    summary: readonly TitledItem[];
    panel: DemoPanelCopy;
  };
  approach: {
    title: string;
    profile: ProfileSegments;
    phasesTitle: string;
    phases: readonly TitledItem[];
    capacityTitle: string;
    capacityItems: readonly LabeledItem[];
    ipTitle: string;
    ipItems: readonly LabeledItem[];
    privacyTitle: string;
    privacyItems: readonly TitledItem[];
  };
  contact: {
    title: string;
    stages: readonly TitledItem[];
    employmentNotice: string;
    directNote: string;
    emailLabel: string;
    linkedInLabel: string;
    openLinkedIn: string;
  };
  footer: string;
}

export const content: Record<Locale, SiteContent> = {
  en: {
    meta: {
      title: 'Svetoslav Georgiev — B2B Analytics Systems',
      description:
        'One client. One project. Full focus. Custom web-based analytics systems for production, trade, and logistics — turning business data into clear management decisions.',
    },
    skipToContent: 'Skip to main content',
    brandName: 'Svetoslav Georgiev',
    nav: {
      label: 'Primary navigation',
      process: 'Process',
      demo: 'Demo',
      approach: 'Approach',
      contact: 'Contact',
      langSwitchLabel: 'Language selector',
    },
    hero: {
      eyebrow: 'Independent B2B Analytics Systems',
      headline: 'One client. One project. Full focus.',
      subtitle:
        'Custom web-based business analytics systems for production, trade, and logistics — turning operational data into clear management decisions, without heavy ERP licenses or lengthy rollouts.',
      cta: 'Send an email inquiry',
    },
    problems: {
      title: 'Problems I solve',
      items: [
        {
          title: 'End of manual Excel chaos',
          text: 'Bring scattered exports and recurring spreadsheets into one structured, repeatable workflow instead of rebuilding reports before every meeting.',
        },
        {
          title: 'Clear visibility into variances',
          text: 'Track efficiency, bottlenecks, and profitability across periods, operations, and categories with metrics tailored to how your business runs.',
        },
        {
          title: 'No heavy ERP overhead',
          text: 'Focused web tools built for your exact reporting needs — without large licensing commitments, months of configuration, or unused modules.',
        },
      ],
    },
    process: {
      title: 'How it works',
      subtitle: 'Conceptual architecture — from existing business exports to clear decisions.',
      diagramLabel: 'Conceptual system architecture',
      sources: ['Excel / CSV', 'ERP exports', 'Files & databases'],
      processing: {
        title: 'Data processing & validation',
        text: 'Importing, filtering, validation, and calculations',
      },
      system: {
        title: 'Custom web analytics system',
        text: 'Business logic and tailored analysis',
      },
      outputs: ['Charts', 'Tables', 'KPIs'],
      outcome: 'Management decisions',
    },
    demo: {
      badge: 'Personal concept demo using synthetic data',
      title: 'Sample analytics system',
      originNote:
        'No real company, machine, client, or order data is used — all figures are generated for illustration.',
      summary: [
        {
          title: 'Problem',
          text: 'Operational logs kept across separate spreadsheets make it slow to compare throughput, setup overhead, and category results across periods.',
        },
        {
          title: 'What it tracks',
          text: 'Weighted output speed, setup count and duration, batch-to-batch variance, and aggregated volume by generic group and shift.',
        },
        {
          title: 'Value for management',
          text: 'Brings scattered records into one clear comparison view — reducing manual reporting time and highlighting where planning or process stability needs attention.',
        },
      ],
      panel: {
        panelTitle: 'Interactive overview',
        syntheticTag: 'Synthetic data',
        expandLabel: 'Fullscreen',
        expandAriaLabel: 'Open in fullscreen',
        closeLabel: 'Close',
        closeAriaLabel: 'Exit fullscreen',
        dialogAriaLabel: 'Fullscreen sample analytics dashboard',
        filtersLabel: 'Dashboard filters',
        periodLabel: 'Period',
        groupLabel: 'Group',
        lineLabel: 'Line',
        allOption: 'All',
        periodPrefix: 'Period',
        groupPrefix: 'Group',
        linePrefix: 'Line',
        resetFilters: 'Reset',
        countPrefix: 'Showing',
        countSeparator: 'of',
        countSuffix: 'batches',
        emptyState: 'No batches match the current filters.',
        kpi: {
          volumeLabel: 'Total volume',
          volumeUnit: 'units',
          rateLabel: 'Weighted speed',
          rateUnit: '/ h',
          targetLabel: 'vs. target',
          setupLabel: 'Setup share',
          runHoursLabel: 'Run',
          setupHoursLabel: 'Setup',
          hoursUnit: 'h',
        },
        subPeriodChart: {
          title: 'Weighted speed by sub-period (P1–P6)',
          ariaLabel: 'Column chart comparing weighted output speed and target rate across sub-periods P1 to P6',
          periodALegend: 'Period A',
          periodBLegend: 'Period B',
          targetLegend: 'Target rate',
          readoutHint: 'Hover, tap, or focus a column to inspect values.',
          batchesLabel: 'batches',
          unitsLabel: 'units',
          rateLabel: 'Rate',
          targetLabel: 'Target',
        },
        groupChart: {
          title: 'Performance by group (A–C)',
          ariaLabel: 'Horizontal bars showing weighted speed versus target rate, setup share, and volume for groups A, B, and C',
          targetLegend: 'Vertical marker = target rate',
          setupLabel: 'Setup',
          volumeLabel: 'Volume',
          rateUnit: '/ h',
        },
        table: {
          title: 'Latest matching batches (up to 10)',
          caption: 'Latest matching batches for the selected filters',
          batch: 'Batch',
          subPeriod: 'Sub-period',
          group: 'Group',
          line: 'Line',
          units: 'Units',
          setupMin: 'Setup (min)',
          ratePerHour: 'Rate / h',
          status: 'Status',
          minutesUnit: 'min',
          onTarget: 'On target',
          review: 'Review',
        },
      },
    },
    approach: {
      title: 'About me & working approach',
      profile: {
        before: 'I am Svetoslav Georgiev — ',
        highlight1: '8 years of experience as a web developer',
        middle: ' in a software company, combined with ',
        highlight2: '1 year of hands-on experience in print and packaging production',
        after: ' as a machine operator. That background lets me connect clean software architecture with how everyday operations actually generate data.',
      },
      phasesTitle: 'Collaboration phases',
      phases: [
        {
          title: 'Initial email exchange',
          text: 'A brief written review of your goal, current exports, and whether a focused web tool fits.',
        },
        {
          title: 'Discovery & prototype',
          text: 'Source structure review, KPI selection, key screen mockups, and a written specification.',
        },
        {
          title: 'Fixed-scope build',
          text: 'Milestone-based MVP development with transparent progress and no surprise scope changes.',
        },
        {
          title: 'Handover & optional support',
          text: 'Clean delivery with documentation, plus optional light asynchronous maintenance after launch.',
        },
      ],
      capacityTitle: 'Why one active project',
      capacityItems: [
        {
          label: 'Capacity',
          text: '1 active project at a time (~40\u2060–\u206048\u00A0h/month alongside primary employment).',
        },
        {
          label: 'Direct work',
          text: 'Work directly with the architect and builder — no handoffs or competing priorities.',
        },
        {
          label: 'Post-launch',
          text: 'Light async support (up to 3\u2060–\u20604\u00A0h/month, 48\u2060–\u206072 business-hour response) outside the active slot.',
        },
      ],
      ipTitle: 'Intellectual property',
      ipItems: [
        {
          label: 'Foreground IP',
          text: 'After 100% payment, exclusive rights to your specific business logic, configurations, and visualizations transfer to you.',
        },
        {
          label: 'Background IP',
          text: 'Generic base core and reusable templates remain my property, with a perpetual license for your use.',
        },
      ],
      privacyTitle: 'Approach & privacy',
      privacyItems: [
        {
          title: 'AI-assisted workflow',
          text: 'AI tools and agents accelerate architecture, coding, and testing so one developer delivers at small-team pace.',
        },
        {
          title: 'Business plans & DPA',
          text: 'Backed by a no-training guarantee and a Data Processing Agreement (DPA).',
        },
        {
          title: 'Synthetic data by default',
          text: 'Uses anonymized structures and synthetic data. Real data only under an explicit written GDPR / sub-processor clause.',
        },
        {
          title: '100% accountability',
          text: 'Architecture, final review, and quality are entirely mine. Specific platforms are shared via email or in a contract annex.',
        },
      ],
    },
    contact: {
      title: 'Engagement stages & contact',
      stages: [
        {
          title: '1. Discovery & prototype',
          text: 'Analysis of source files and exports, KPI definition, mockups of key screens, and a written specification.',
        },
        {
          title: '2. MVP system',
          text: 'Fixed scope and milestone-based payment. Investment is quoted after the discovery stage.',
        },
        {
          title: '3. Optional maintenance',
          text: 'Light asynchronous support after launch, arranged outside the active development slot.',
        },
      ],
      employmentNotice:
        'Not seeking employment. Available for 1 independent B2B analytics project at a time.',
      directNote:
        'Write directly by email, or connect via LinkedIn.',
      emailLabel: 'Email',
      linkedInLabel: 'LinkedIn',
      openLinkedIn: 'View LinkedIn profile',
    },
    footer: '© 2027 Svetoslav Georgiev. Static site — no cookies, no tracking.',
  },
  bg: {
    meta: {
      title: 'Светослав Георгиев — B2B аналитични системи',
      description:
        'Един клиент. Един проект. Пълен фокус. Специализирани уеб базирани аналитични системи за производство, търговия и логистика.',
    },
    skipToContent: 'Към основното съдържание',
    brandName: 'Светослав Георгиев',
    nav: {
      label: 'Основна навигация',
      process: 'Процес',
      demo: 'Демо',
      approach: 'Подход',
      contact: 'Контакт',
      langSwitchLabel: 'Избор на език',
    },
    hero: {
      eyebrow: 'Независими B2B аналитични системи',
      headline: 'Един клиент. Един проект. Пълен фокус.',
      subtitle:
        'Специализирани уеб базирани бизнес аналитични системи за производство, търговия и логистика — за превръщане на оперативните данни в ясни управленски решения, без тежките лицензи и внедряване на голямо ERP.',
      cta: 'Пишете по имейл',
    },
    problems: {
      title: 'Какъв проблем решавам',
      items: [
        {
          title: 'Край на ръчния Excel хаос',
          text: 'Обединяване на разпръснати експорти и повтарящи се таблици в един подреден и предвидим процес, вместо ръчно сглобяване на справки преди всяка среща.',
        },
        {
          title: 'Видимост за отклонения и рентабилност',
          text: 'Проследяване на ефективност, отклонения и рентабилност по периоди, операции и категории чрез показатели, съобразени с реалната работа.',
        },
        {
          title: 'Без тежестта на голямо ERP',
          text: 'Целенасочени уеб инструменти точно за нужните ви справки — без тежки лицензи, месеци на внедряване и неизползвани модули.',
        },
      ],
    },
    process: {
      title: 'Как работи',
      subtitle: 'Концептуална архитектура — от наличните бизнес експорти до ясни решения.',
      diagramLabel: 'Концептуална архитектура на системата',
      sources: ['Excel / CSV', 'ERP експорти', 'Файлове и бази'],
      processing: {
        title: 'Обработка и проверка на данните',
        text: 'Импортиране, филтриране, валидация и изчисления',
      },
      system: {
        title: 'Специализирана уеб система',
        text: 'Бизнес логика и анализи',
      },
      outputs: ['Графики', 'Таблици', 'Показатели'],
      outcome: 'Управленски решения',
    },
    demo: {
      badge: 'Лична концептуална демонстрация със синтетични данни',
      title: 'Примерна аналитична система',
      originNote:
        'Без реални данни за фирми, машини, клиенти или поръчки — стойностите са генерирани изцяло за илюстрация.',
      summary: [
        {
          title: 'Проблем',
          text: 'Оперативните записи, разделени в различни таблици, затрудняват бързото сравнение на производителност, времена за настройка и резултати по категории между периоди.',
        },
        {
          title: 'Какво следи',
          text: 'Претеглена скорост на работа, брой и продължителност на настройките, отклонения между партиди и обобщен обем по общи категории и смени.',
        },
        {
          title: 'Полза за ръководството',
          text: 'Събира разпръснатите записи в един ясен изглед за сравнение — спестява време за ръчно обобщаване и показва къде планирането или стабилността на процеса изискват внимание.',
        },
      ],
      panel: {
        panelTitle: 'Интерактивен преглед',
        syntheticTag: 'Синтетични данни',
        expandLabel: 'Цял екран',
        expandAriaLabel: 'Отвори на цял екран',
        closeLabel: 'Затвори',
        closeAriaLabel: 'Изход от цял екран',
        dialogAriaLabel: 'Интерактивен панел на цял екран',
        filtersLabel: 'Филтри на панела',
        periodLabel: 'Период',
        groupLabel: 'Група',
        lineLabel: 'Линия',
        allOption: 'Всички',
        periodPrefix: 'Период',
        groupPrefix: 'Група',
        linePrefix: 'Линия',
        resetFilters: 'Изчисти',
        countPrefix: 'Показани',
        countSeparator: 'от',
        countSuffix: 'партиди',
        emptyState: 'Няма партиди за избраните филтри.',
        kpi: {
          volumeLabel: 'Общ обем',
          volumeUnit: 'единици',
          rateLabel: 'Претеглена скорост',
          rateUnit: '/ ч',
          targetLabel: 'спрямо цел',
          setupLabel: 'Дял настройки',
          runHoursLabel: 'Работа',
          setupHoursLabel: 'Настройки',
          hoursUnit: 'ч',
        },
        subPeriodChart: {
          title: 'Претеглена скорост по подпериоди (P1–P6)',
          ariaLabel: 'Колонна графика, сравняваща претеглената скорост и целевата скорост по подпериоди от P1 до P6',
          periodALegend: 'Период A',
          periodBLegend: 'Период B',
          targetLegend: 'Целева скорост',
          readoutHint: 'Посочете, докоснете или фокусирайте колона за детайли.',
          batchesLabel: 'партиди',
          unitsLabel: 'единици',
          rateLabel: 'Скорост',
          targetLabel: 'Цел',
        },
        groupChart: {
          title: 'Резултати по групи (A–C)',
          ariaLabel: 'Хоризонтални ленти с претеглена скорост спрямо целта, дял настройки и обем за групи A, B и C',
          targetLegend: 'Вертикална черта = целева скорост',
          setupLabel: 'Настройки',
          volumeLabel: 'Обем',
          rateUnit: '/ ч',
        },
        table: {
          title: 'Последни съответстващи партиди (до 10)',
          caption: 'Последни партиди според избраните филтри',
          batch: 'Партида',
          subPeriod: 'Подпериод',
          group: 'Група',
          line: 'Линия',
          units: 'Единици',
          setupMin: 'Настр. (мин)',
          ratePerHour: 'Скор. / ч',
          status: 'Статус',
          minutesUnit: 'мин',
          onTarget: 'В норма',
          review: 'Преглед',
        },
      },
    },
    approach: {
      title: 'За мен и подхода на работа',
      profile: {
        before: 'Аз съм Светослав Георгиев — ',
        highlight1: '8 години професионален опит като уеб разработчик',
        middle: ' в софтуерна компания и ',
        highlight2: '1 година практически опит в печатното и опаковъчното производство',
        after: ' като машинен оператор. Този опит ми помага да свързвам изчистената софтуерна архитектура с начина, по който ежедневните операции реално създават данни.',
      },
      phasesTitle: 'Фази на сътрудничество',
      phases: [
        {
          title: 'Първоначален обмен по имейл',
          text: 'Кратък писмен преглед на целта, текущите файлове и дали специализиран уеб инструмент е подходящото решение.',
        },
        {
          title: 'Диагностика и прототип',
          text: 'Анализ на структурата на данните, избор на KPI, макети на ключови екрани и писмена спецификация.',
        },
        {
          title: 'Изработка по фиксиран обхват',
          text: 'Изпълнение на MVP на ясни етапи, с прозрачен напредък и без неочаквано разширяване на обхвата.',
        },
        {
          title: 'Предаване и опционална поддръжка',
          text: 'Предаване с документация и опционална лека асинхронна поддръжка след старта.',
        },
      ],
      capacityTitle: 'Защо един активен проект',
      capacityItems: [
        {
          label: 'Капацитет',
          text: '1 активен проект в даден момент (~40\u2060–\u206048\u00A0ч/месец паралелно с основната работа).',
        },
        {
          label: 'Директна работа',
          text: 'Работите директно с човека, който проектира и изгражда системата — без посредници и разделени приоритети.',
        },
        {
          label: 'След старта',
          text: 'Лека асинхронна поддръжка (до 3\u2060–\u20604\u00A0ч/месец, реакция 48\u2060–\u206072 работни часа) извън активния слот.',
        },
      ],
      ipTitle: 'Интелектуална собственост (IP)',
      ipItems: [
        {
          label: 'Foreground IP',
          text: 'След 100% плащане изключителните права върху специфичната бизнес логика, конфигурации и визуализации преминават към вас.',
        },
        {
          label: 'Background IP',
          text: 'Генеричното базово ядро и шаблоните остават моя собственост с безсрочен лиценз за ваше ползване.',
        },
      ],
      privacyTitle: 'Подход и поверителност',
      privacyItems: [
        {
          title: 'Работа с AI',
          text: 'AI инструменти и агенти ускоряват архитектурата, кода и тестовете — един разработчик доставя в срок и бюджет на малък екип.',
        },
        {
          title: 'Бизнес планове и DPA',
          text: 'Без обучение на модели върху данните и със споразумение за обработка на данни (DPA).',
        },
        {
          title: 'Синтетични данни по подразбиране',
          text: 'Работи се с обезличени структури и синтетични данни. Реални данни — само при изрична писмена GDPR / sub-processor клауза.',
        },
        {
          title: '100% лична отговорност',
          text: 'Архитектурата, финалният преглед и качеството са изцяло мои. Конкретните платформи се дават по имейл или в анекс.',
        },
      ],
    },
    contact: {
      title: 'Етапи на работа и контакт',
      stages: [
        {
          title: '1. Диагностика и прототип',
          text: 'Анализ на изходни файлове и експорти, KPI, макет на ключови екрани и писмена спецификация.',
        },
        {
          title: '2. MVP система',
          text: 'Фиксиран обхват и плащане на етапи. Инвестицията е по оферта след диагностиката.',
        },
        {
          title: '3. Опционална поддръжка',
          text: 'Лека асинхронна поддръжка след старта, по отделна уговорка извън активния проект.',
        },
      ],
      employmentNotice:
        'Не търся трудова заетост. Наличен съм за 1 независим B2B аналитичен проект в даден момент.',
      directNote:
        'Пишете директно по имейл или се свържете през LinkedIn.',
      emailLabel: 'Имейл',
      linkedInLabel: 'LinkedIn',
      openLinkedIn: 'Към LinkedIn профила',
    },
    footer: '© 2027 Светослав Георгиев. Статичен сайт — без бисквитки и без тракинг.',
  },
};
