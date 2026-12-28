export type Locale = 'en' | 'bg';

export interface LocalizedText {
  en: string;
  bg: string;
}

export interface TitledItem {
  title: string;
  text: string;
}

export interface PrivacyCopy {
  title: string;
  close: string;
  intro: string;
  visiting: TitledItem;
  hostingBeforeLink: string;
  hostingLink: string;
  language: TitledItem;
  contact: TitledItem;
  firstInquiry: string;
  inquiriesTitle: string;
}

export interface HighlightedSegments {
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
  noData: string;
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
    spokenRateUnit: string;
    notApplicable: string;
    describe: (metrics: {
      rate: string;
      target: string;
      variance: string;
      volume: string;
      count: string;
    }) => string;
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
    withinTolerance: string;
    needsReview: string;
    toleranceLegend: (threshold: string) => string;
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
    mission: string;
    industries: string;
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
    insight: { title: string; text: HighlightedSegments };
    panel: DemoPanelCopy;
  };
  approach: {
    title: string;
    profile: HighlightedSegments;
    profileDetail: string;
    phasesTitle: string;
    phases: readonly TitledItem[];
    benefitsTitle: string;
    benefits: readonly TitledItem[];
    privacyTitle: string;
    privacyItems: readonly TitledItem[];
  };
  contact: {
    title: string;
    invitation: string;
    employmentNotice: string;
    emailLabel: string;
    linkedInLabel: string;
    openLinkedIn: string;
  };
  privacy: PrivacyCopy;
}

export const content: Record<Locale, SiteContent> = {
  en: {
    privacy: {
      title: 'Privacy',
      close: 'Close',
      intro: 'This website is the personal professional portfolio of Svetoslav Georgiev. The interactive demonstration uses entirely synthetic data.',
      visiting: {
        title: 'Visiting the website',
        text: 'This website does not use its own cookies, advertising technologies, or tools that track visitor behaviour.',
      },
      hostingBeforeLink: 'The website is hosted on GitHub Pages. GitHub logs and stores visitors’ IP addresses for security purposes. For more information, please refer to the ',
      hostingLink: 'GitHub Privacy Statement',
      language: {
        title: 'Language preferences',
        text: 'When you select a language, your preference is stored locally in your browser for future visits. You can change it on the website or remove it through your browser settings.',
      },
      contact: {
        title: 'Contact',
        text: 'If you contact me by email or through LinkedIn, the information you provide is used to review your inquiry and communicate with you. The respective communication services also have their own privacy policies.',
      },
      firstInquiry: 'For an initial inquiry, a brief description of the challenge and the type of data available is sufficient. Please do not send confidential business information, production documents, or personal data belonging to third parties.',
      inquiriesTitle: 'Privacy inquiries',
    },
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
      mission:
        'I help small and medium-sized businesses make better use of the data they already have through tailored analytics tools designed around their actual workflows.',
      industries: 'Manufacturing · Trade · Logistics',
      cta: 'View the demo',
    },
    problems: {
      title: 'Problems I solve',
      items: [
        {
          title: 'Less manual processing',
          text: 'Combining data from multiple spreadsheets and systems and automating recurring reports.',
        },
        {
          title: 'Clear metrics and variances',
          text: 'Comparing results across periods, operations, and product groups against defined targets and standards.',
        },
        {
          title: 'A solution tailored to your workflow',
          text: 'A dedicated analytics tool that complements your existing systems and reflects how your business operates.',
        },
      ],
    },
    process: {
      title: 'How it works',
      subtitle: 'From the data you already have to the information you need for management decisions.',
      diagramLabel: 'Conceptual system architecture',
      sources: ['Excel / CSV', 'ERP exports', 'Files & databases'],
      processing: {
        title: 'Data processing & validation',
        text: 'Import, validation, and calculations',
      },
      system: {
        title: 'Custom business analytics system',
        text: 'Business logic and analysis',
      },
      outputs: ['Charts', 'Tables', 'KPIs'],
      outcome: 'Management decisions',
    },
    demo: {
      badge: 'Personal concept demo using synthetic data',
      title: 'Sample analytics system',
      originNote:
        'All data is generated for demonstration purposes. No real company, client, machine, or order data is used.',
      summary: [
        {
          title: 'Problem',
          text: 'Scattered production records make it difficult to compare productivity and setup times across production lines, products, and periods.',
        },
        {
          title: 'What it tracks',
          text: 'Total volume, weighted production rate, variance from target, and setup time share by period, product group, and production line.',
        },
      ],
      insight: {
        title: 'Example management insight',
        text: {
          before: 'Across both periods, Line 02 runs at an ',
          highlight1: '8.6% lower weighted production rate',
          middle: ' for Group C products and requires ',
          highlight2: 'approximately 15 additional minutes of setup per batch',
          after: ' compared with Line 01.',
        },
      },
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
        noData: 'No data',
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
          title: 'Weighted speed by sub-period',
          ariaLabel: 'Column chart comparing weighted production rate with target rate by sub-period.',
          periodALegend: 'Period A',
          periodBLegend: 'Period B',
          targetLegend: 'Target rate',
          readoutHint: 'Hover or focus a column to preview. Press to select or deselect.',
          batchesLabel: 'batches',
          unitsLabel: 'units',
          rateLabel: 'Rate',
          targetLabel: 'Target',
          spokenRateUnit: 'units per hour',
          notApplicable: 'not applicable',
          describe: ({ rate, target, variance, volume, count }) =>
            `Weighted production rate: ${rate}. Weighted target rate: ${target}. Deviation: ${variance}. Volume: ${volume}. Number of batches: ${count}.`,
        },
        groupChart: {
          title: 'Performance by group',
          ariaLabel: 'Weighted production rate versus target, setup time share and volume by product group.',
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
          withinTolerance: 'Within tolerance',
          needsReview: 'Needs review',
          toleranceLegend: (threshold) => `Within tolerance — at least ${threshold} of the target rate achieved.`,
        },
      },
    },
    approach: {
      title: 'About me and my approach',
      profile: {
        before: 'I am Svetoslav Georgiev. I have ',
        highlight1: 'eight years of professional experience in web development',
        middle: ' and ',
        highlight2: 'hands-on experience as a machine operator',
        after: ' in print and packaging production.',
      },
      profileDetail:
        'This combination helps me understand both the technical side of software development and the day-to-day challenges of collecting, processing, and using production data.',
      phasesTitle: 'Collaboration phases',
      phases: [
        {
          title: 'Initial assessment',
          text: 'We discuss your goals, available data, and workflow by email. If your existing tools are sufficient, I will let you know at this stage.',
        },
        {
          title: 'Discovery and prototype',
          text: 'I analyse your data structure, we define the key metrics, and I prepare a prototype with a written specification.',
        },
        {
          title: 'Development',
          text: 'I build the system in agreed stages, with a clearly defined scope, timeline, and acceptance criteria.',
        },
        {
          title: 'Handover and support',
          text: 'System handover with documentation and agreed usage rights. Optional support is arranged separately.',
        },
      ],
      benefitsTitle: 'Why one active project',
      benefits: [
        {
          title: 'Focus',
          text: 'I take on one development project at a time to give your business process the attention it deserves.',
        },
        {
          title: 'Direct communication',
          text: 'You work directly with the person who analyses, designs, and builds your system.',
        },
        {
          title: 'Support',
          text: 'Limited paid asynchronous support is available after handover under a separate agreement.',
        },
      ],
      privacyTitle: 'Approach and privacy',
      privacyItems: [
        {
          title: 'Development and accountability',
          text: 'I use AI tools to support development and testing. I remain responsible for architectural decisions, final review, and quality.',
        },
        {
          title: 'Data handling',
          text: 'I use synthetic data by default for demonstrations and development. Any processing of real client data is agreed upon in advance and subject to the applicable confidentiality and security arrangements.',
        },
      ],
    },
    contact: {
      title: 'Contact',
      invitation:
        'Is there a business process or report you would like to improve? Briefly describe the challenge and the data you have available.',
      employmentNotice:
        'Not seeking employment. I work on one independent B2B project at a time.',
      emailLabel: 'Email',
      linkedInLabel: 'LinkedIn',
      openLinkedIn: 'View LinkedIn profile',
    },
  },
  bg: {
    privacy: {
      title: 'Поверителност',
      close: 'Затвори',
      intro: 'Този сайт е лично професионално портфолио на Светослав Георгиев. Интерактивната демонстрация използва изцяло синтетични данни.',
      visiting: {
        title: 'Посещение на сайта',
        text: 'Сайтът не използва собствени бисквитки, рекламни технологии или инструменти за проследяване на поведението на посетителите.',
      },
      hostingBeforeLink: 'Сайтът се хоства чрез GitHub Pages. За целите на сигурността GitHub записва и съхранява IP адресите на посетителите. Повече информация можете да намерите в ',
      hostingLink: 'Декларацията за поверителност на GitHub',
      language: {
        title: 'Езикови предпочитания',
        text: 'При избор на език предпочитанието ви се запазва локално в браузъра, за да бъде използвано при следващо посещение. Можете да го промените от сайта или да го премахнете чрез настройките на браузъра.',
      },
      contact: {
        title: 'Контакт',
        text: 'При контакт по имейл или чрез LinkedIn предоставената от вас информация се използва за разглеждане на запитването и последваща комуникация. За съответните комуникационни услуги се прилагат и техните собствени правила за поверителност.',
      },
      firstInquiry: 'При първоначално запитване е достатъчно да опишете накратко задачата и вида на данните, с които разполагате. Моля, не изпращайте поверителна фирмена информация, производствени документи или лични данни на трети лица.',
      inquiriesTitle: 'Въпроси относно поверителността',
    },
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
      mission:
        'Помагам на малки и средни предприятия да използват по-ефективно данните, с които вече разполагат, чрез специализирани аналитични инструменти, съобразени с реалните им работни процеси.',
      industries: 'Производство · Търговия · Логистика',
      cta: 'Вижте демонстрацията',
    },
    problems: {
      title: 'Какви проблеми решавам',
      items: [
        {
          title: 'По-малко ръчна обработка',
          text: 'Обединяване на данни от различни таблици и системи и автоматизиране на повтарящи се справки.',
        },
        {
          title: 'Ясни показатели и отклонения',
          text: 'Сравняване на резултати по периоди, операции и продуктови групи спрямо зададени цели и норми.',
        },
        {
          title: 'Решение, съобразено с работния процес',
          text: 'Специализиран аналитичен инструмент, който допълва използваните от вас системи и следва логиката на вашата работа.',
        },
      ],
    },
    process: {
      title: 'Как работи',
      subtitle: 'От данните, с които вече разполагате, до информацията, необходима за управленски решения.',
      diagramLabel: 'Концептуална архитектура на системата',
      sources: ['Excel / CSV', 'ERP експорти', 'Файлове и бази данни'],
      processing: {
        title: 'Обработка и проверка на данните',
        text: 'Импортиране, проверка и изчисления',
      },
      system: {
        title: 'Специализирана аналитична система',
        text: 'Бизнес логика и анализи',
      },
      outputs: ['Графики', 'Таблици', 'Показатели'],
      outcome: 'Управленски решения',
    },
    demo: {
      badge: 'Лична концептуална демонстрация със синтетични данни',
      title: 'Примерна аналитична система',
      originNote:
        'Всички данни са генерирани за демонстрационни цели. Не са използвани реални данни за предприятия, клиенти, машини или поръчки.',
      summary: [
        {
          title: 'Проблем',
          text: 'Разпръснатите производствени записи затрудняват сравнението на производителността и времето за настройка между различни линии, продукти и периоди.',
        },
        {
          title: 'Какво следи',
          text: 'Общ обем, претеглена скорост, отклонение спрямо целевата скорост и дял на времето за настройка по периоди, продуктови групи и производствени линии.',
        },
      ],
      insight: {
        title: 'Примерен управленски извод',
        text: {
          before: 'За двата периода общо, при продуктите от група C Линия 02 работи с ',
          highlight1: '8,6% по-ниска претеглена скорост',
          middle: ' и изисква средно ',
          highlight2: 'около 15 минути повече за настройка на партида',
          after: ' спрямо Линия 01.',
        },
      },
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
        noData: 'Няма данни',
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
          title: 'Претеглена скорост по подпериоди',
          ariaLabel: 'Колонна графика, сравняваща претеглената производствена скорост с целевата скорост по подпериоди.',
          periodALegend: 'Период A',
          periodBLegend: 'Период B',
          targetLegend: 'Целева скорост',
          readoutHint: 'Посочете или фокусирайте колона за преглед. Натиснете за избор или отказ.',
          batchesLabel: 'партиди',
          unitsLabel: 'единици',
          rateLabel: 'Скорост',
          targetLabel: 'Цел',
          spokenRateUnit: 'единици на час',
          notApplicable: 'неприложимо',
          describe: ({ rate, target, variance, volume, count }) =>
            `Претеглена производствена скорост: ${rate}. Претеглена целева скорост: ${target}. Отклонение: ${variance}. Обем: ${volume}. Брой партиди: ${count}.`,
        },
        groupChart: {
          title: 'Резултати по групи',
          ariaLabel: 'Претеглена скорост спрямо целта, дял на настройките и обем по продуктови групи.',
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
          withinTolerance: 'В норма',
          needsReview: 'За преглед',
          toleranceLegend: (threshold) => `В норма — постигнати поне ${threshold} от целевата скорост.`,
        },
      },
    },
    approach: {
      title: 'За мен и подхода на работа',
      profile: {
        before: 'Аз съм Светослав Георгиев. Имам ',
        highlight1: '8 години професионален опит като уеб разработчик',
        middle: ' и ',
        highlight2: 'практически опит като машинен оператор',
        after: ' в печатното и опаковъчното производство.',
      },
      profileDetail:
        'Тази комбинация ми помага да разбирам както техническата страна на разработката, така и ежедневните предизвикателства при събирането, обработката и използването на производствени данни.',
      phasesTitle: 'Фази на сътрудничество',
      phases: [
        {
          title: 'Първоначална оценка',
          text: 'Обсъждаме по имейл вашата цел, наличните данни и работния процес. Ако съществуващите ви инструменти са достатъчни, ще ви го кажа още на този етап.',
        },
        {
          title: 'Диагностика и прототип',
          text: 'Анализирам структурата на данните, уточняваме ключовите показатели и подготвям прототип с писмена спецификация.',
        },
        {
          title: 'Разработка',
          text: 'Изграждам системата на предварително договорени етапи, с ясен обхват, срокове и критерии за приемане.',
        },
        {
          title: 'Предаване и поддръжка',
          text: 'Предаване на системата с документация и предварително договорени права за използване. Поддръжка по желание и по отделна уговорка.',
        },
      ],
      benefitsTitle: 'Защо един активен проект',
      benefits: [
        {
          title: 'Фокус',
          text: 'Поемам един развоен проект в даден момент, за да отделя необходимото внимание на вашия бизнес процес.',
        },
        {
          title: 'Директна комуникация',
          text: 'Работите директно с човека, който анализира, проектира и изгражда системата.',
        },
        {
          title: 'Поддръжка',
          text: 'След предаването на системата е възможна ограничена платена асинхронна поддръжка по отделна уговорка.',
        },
      ],
      privacyTitle: 'Подход и поверителност',
      privacyItems: [
        {
          title: 'Разработка и отговорност',
          text: 'Използвам AI инструменти за подпомагане на разработката и тестването. Архитектурните решения, окончателният преглед и отговорността за качеството остават мои.',
        },
        {
          title: 'Работа с данни',
          text: 'За демонстрации и разработка използвам синтетични данни по подразбиране. Обработката на реални клиентски данни се уточнява предварително и зависи от договорените условия за поверителност и сигурност.',
        },
      ],
    },
    contact: {
      title: 'Контакт',
      invitation:
        'Имате конкретен бизнес процес или справка, които искате да подобрите? Опишете накратко задачата и данните, с които разполагате.',
      employmentNotice:
        'Не търся трудова заетост. Работя по един независим B2B проект в даден момент.',
      emailLabel: 'Имейл',
      linkedInLabel: 'LinkedIn',
      openLinkedIn: 'Към LinkedIn профила',
    },
  },
};
