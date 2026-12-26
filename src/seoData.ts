export const DEFAULT_SITE_URL = "https://studentkit.kit-tools.workers.dev";
export const SITE_NAME = "StudentKit";

export type ToolId =
  | "attendance"
  | "cgpa"
  | "sgpa"
  | "percentage"
  | "countdown"
  | "wordcount";

export type FaqItem = {
  question: string;
  answer: string;
};

export type FormulaBlock = {
  expression: string;
  explanation: string;
  example: string;
};

export type ToolRouteMeta = {
  kind: "tool";
  id: ToolId;
  path: string;
  shortTitle: string;
  category: string;
  cardDescription: string;
  h1: string;
  subtitle: string;
  title: string;
  description: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  formula: FormulaBlock;
  faqs: FaqItem[];
  related: ToolId[];
};

export type StaticPageId = "home" | "about" | "contact" | "privacy";

export type StaticRouteMeta = {
  kind: "static";
  id: StaticPageId;
  path: string;
  title: string;
  description: string;
  h1: string;
  breadcrumbLabel: string;
};

export type NotFoundRouteMeta = {
  kind: "not-found";
  id: "not-found";
  path: string;
  title: string;
  description: string;
  h1: string;
};

export type RouteMeta = ToolRouteMeta | StaticRouteMeta | NotFoundRouteMeta;

export const TOOL_ROUTES: ToolRouteMeta[] = [
  {
    kind: "tool",
    id: "attendance",
    path: "/tools/attendance-calculator/",
    shortTitle: "Attendance Calculator",
    category: "College",
    cardDescription: "Find your attendance percentage and classes needed to reach your goal.",
    h1: "Attendance Calculator",
    subtitle: "Check your current attendance percentage and see how many consecutive classes you need to reach your target.",
    title: "Attendance Calculator for College Students — StudentKit",
    description:
      "Calculate your college attendance percentage, check whether you meet a 75% or custom target, and find out how many consecutive classes you need to attend.",
    overviewHeading: "How this attendance calculator works",
    overviewParagraphs: [
      "Many Indian colleges and universities require a minimum attendance percentage—commonly 75%—to remain eligible for semester exams. Keeping track of attended and total held classes helps you stay ahead before attendance slips below the threshold.",
      "Enter the number of classes you have attended, the total classes conducted so far, and your target percentage (including 100%). The calculator updates immediately inside your browser without saving your data.",
      "If you target 100% attendance and have already missed at least one class, the calculator clearly marks the goal as unreachable because attending future classes can approach 100% but never restore an earlier absence.",
    ],
    formula: {
      expression: "Attendance (%) = (Attended ÷ Total) × 100",
      explanation:
        "To find the consecutive classes (x) needed to reach target percentage (p), solve (Attended + x) ÷ (Total + x) ≥ p ÷ 100.",
      example:
        "For target p < 100: x = ceil((p × Total − 100 × Attended) ÷ (100 − p)). For example, 20 attended out of 40 at a 75% target requires 40 consecutive classes: (20 + 40) ÷ (40 + 40) = 75%.",
    },
    faqs: [
      {
        question: "How many classes do I need to reach 75% attendance?",
        answer:
          "Enter your attended classes, total classes held, and set the target to 75%. If you are below 75%, the calculator shows the minimum number of consecutive upcoming classes you must attend without missing any.",
      },
      {
        question: "What happens if I set a 100% attendance target?",
        answer:
          "If you have attended every class held so far, you are already on track for 100%. If even one class has been missed, mathematically 100% cannot be reached again by attending future classes, so the calculator marks the target as unreachable.",
      },
      {
        question: "Does this account for cancelled classes or medical leave?",
        answer:
          "No. The calculation assumes every upcoming class counts toward your total and does not subtract excused absences or condonations. Always verify final eligibility with your department's official attendance record.",
      },
    ],
    related: ["percentage", "cgpa", "countdown"],
  },
  {
    kind: "tool",
    id: "cgpa",
    path: "/tools/cgpa-calculator/",
    shortTitle: "CGPA Calculator",
    category: "Grades",
    cardDescription: "Calculate your cumulative GPA using semester SGPA values and credits.",
    h1: "CGPA Calculator",
    subtitle: "Combine semester SGPA values—including decimals like 8.45 or 9.25—weighted by each semester's total credits.",
    title: "CGPA Calculator (Credit-Weighted) — StudentKit",
    description:
      "Calculate your cumulative GPA from semester SGPA values and credits. Supports decimal SGPAs, adding or removing semesters, and instant browser-side calculation.",
    overviewHeading: "Understanding cumulative GPA (CGPA)",
    overviewParagraphs: [
      "Cumulative Grade Point Average (CGPA) summarizes your overall academic performance across multiple semesters. When every semester carries the same number of credits, a simple average gives the same result as a credit-weighted average—but most degree programs assign different credit totals to each semester.",
      "This calculator accepts decimal SGPA values on a 10-point scale (such as 8.45 or 9.25) alongside each semester's credit total. You can add as many semesters as needed or remove rows while keeping every entry cleanly labeled.",
      "All validation runs locally: empty names, negative numbers, values above 10, zero credits, and non-finite inputs are flagged immediately so you do not rely on a broken estimate.",
    ],
    formula: {
      expression: "CGPA = Σ (Semester SGPA × Semester Credits) ÷ Σ (Semester Credits)",
      explanation:
        "Multiply each semester's SGPA by its total credits to get weighted grade points, add them across all semesters, and divide by the combined credits.",
      example:
        "With Semester 1 (8.45 × 20 = 169), Semester 2 (8.80 × 22 = 193.6), and Semester 3 (9.25 × 20 = 185), CGPA = 547.6 ÷ 62 ≈ 8.83.",
    },
    faqs: [
      {
        question: "Can I enter decimal SGPA values like 8.45 or 9.25?",
        answer:
          "Yes. The CGPA calculator uses a decimal number input with 0.01 step precision so you can enter exact semester SGPAs between 0 and 10.",
      },
      {
        question: "Why is CGPA weighted by semester credits instead of taking a simple average?",
        answer:
          "Semesters with higher credit loads carry more academic weight. Credit-weighting reflects your actual total earned grade points divided by total credits attempted.",
      },
      {
        question: "Should I check my university's official CGPA conversion rules?",
        answer:
          "Yes. Universities can differ on how they treat backlog exams, audit courses, dropped subjects, or rounding. Always verify final figures against your official transcript.",
      },
    ],
    related: ["sgpa", "percentage", "attendance"],
  },
  {
    kind: "tool",
    id: "sgpa",
    path: "/tools/sgpa-calculator/",
    shortTitle: "SGPA Calculator",
    category: "Grades",
    cardDescription: "Calculate semester GPA from subject grade points and credits.",
    h1: "SGPA Calculator",
    subtitle: "Estimate your Semester Grade Point Average from each subject's grade point and credit value.",
    title: "SGPA Calculator (Subject Grade Points & Credits) — StudentKit",
    description:
      "Calculate your Semester Grade Point Average (SGPA) from subject grade points on a 10-point scale and subject credits. Free, instant, and no sign-up required.",
    overviewHeading: "How SGPA is calculated from subject grades",
    overviewParagraphs: [
      "Semester Grade Point Average (SGPA) measures your performance within a single semester. Each subject awards a letter grade that maps to a numeric grade point (commonly 10, 9, 8, 7, 6, 5, 4, or 0 on India's 10-point scale) along with a credit value reflecting weekly lecture or lab load.",
      "High-credit core courses and major projects influence your SGPA more strongly than lower-credit labs or electives. Add one row per subject, select the grade point, and enter its credits—including half-credit courses such as 1.5 or 0.5.",
      "Once you finish calculating each semester's SGPA, you can carry those numbers into the CGPA Calculator to track your cumulative standing.",
    ],
    formula: {
      expression: "SGPA = Σ (Grade Point × Subject Credits) ÷ Σ (Subject Credits)",
      explanation:
        "For every subject, multiply the grade point earned by the subject's credits. Divide the sum of these products by total credits registered for the semester.",
      example:
        "Subject 1 (9 × 4 = 36), Subject 2 (8 × 3 = 24), Subject 3 (9 × 3 = 27). Total = 87 ÷ 10 credits = 8.70 SGPA.",
    },
    faqs: [
      {
        question: "Are half-credit courses like 0.5 or 1.5 supported?",
        answer:
          "Yes. The credit field accepts positive decimal values such as 0.5, 1.5, or 2.5, and strictly rejects zero or negative credits.",
      },
      {
        question: "How is SGPA different from CGPA?",
        answer:
          "SGPA covers a single semester using individual subject grade points and credits. CGPA combines multiple semesters using each semester's SGPA and total credits.",
      },
      {
        question: "Does a 0 grade point still count toward total credits?",
        answer:
          "In this credit-weighted formula, a row with 0 grade points contributes 0 to the numerator while its credits remain in the denominator. Check your institution's rulebook for how failed or repeated courses are handled.",
      },
    ],
    related: ["cgpa", "percentage", "attendance"],
  },
  {
    kind: "tool",
    id: "percentage",
    path: "/tools/percentage-calculator/",
    shortTitle: "Percentage Calculator",
    category: "Math",
    cardDescription: "Calculate marks percentage quickly and accurately, including decimals.",
    h1: "Percentage Calculator",
    subtitle: "Convert marks obtained and maximum marks into an exact percentage and see how many marks remain.",
    title: "Marks Percentage Calculator — StudentKit",
    description:
      "Calculate your exam marks percentage and remaining marks instantly. Supports decimal marks and avoids floating-point rounding glitches.",
    overviewHeading: "Calculating exam marks percentage",
    overviewParagraphs: [
      "Whether you are checking internal assessment scores, combining practical and theory marks, or verifying an aggregate exam total, converting raw marks into a percentage takes just two numbers: marks obtained and maximum possible marks.",
      "This tool accepts both whole numbers and decimal scores (such as 85.4 out of 100 or 423.75 out of 500) and displays remaining marks cleanly without floating-point artifacts like 14.599999999999994.",
      "Inputs are validated so negative marks, zero maximum marks, non-finite numbers, and obtained marks exceeding the maximum are clearly flagged.",
    ],
    formula: {
      expression: "Percentage (%) = (Marks Obtained ÷ Maximum Marks) × 100",
      explanation:
        "Divide marks earned by total maximum marks and multiply by 100. Remaining marks equal Maximum Marks − Marks Obtained.",
      example:
        "If you score 420 out of 500: (420 ÷ 500) × 100 = 84.00%, with 80 marks remaining.",
    },
    faqs: [
      {
        question: "Does the calculator support decimal marks?",
        answer:
          "Yes. Both marks obtained and maximum marks accept decimal values (for example 85.4 or 99.5) and clean up binary floating-point rounding noise automatically.",
      },
      {
        question: "Can I use this to calculate an aggregate across multiple subjects?",
        answer:
          "Yes. Add your obtained scores across all subjects and enter that sum as Marks obtained, then enter the sum of all subjects' maximum marks as Maximum marks.",
      },
      {
        question: "Why does it reject obtained marks greater than maximum marks?",
        answer:
          "Standard marks percentages compare earned marks against the total available marks (0% to 100%). If your exam includes bonus marks above the nominal maximum, include the adjusted total as Maximum marks.",
      },
    ],
    related: ["cgpa", "sgpa", "attendance"],
  },
  {
    kind: "tool",
    id: "countdown",
    path: "/tools/exam-countdown/",
    shortTitle: "Exam Countdown",
    category: "Planning",
    cardDescription: "See how many calendar days remain until your next exam.",
    h1: "Exam Countdown",
    subtitle: "Pick your exam date to see exactly how many calendar days remain for revision and practice.",
    title: "Exam Countdown Calculator — StudentKit",
    description:
      "Check how many calendar days remain until your next college exam, midterm, or assignment deadline. Accurate across time zones and daylight-saving changes.",
    overviewHeading: "Plan your preparation by calendar days",
    overviewParagraphs: [
      "Knowing the exact number of days left before an exam helps you divide chapters realistically, reserve buffer days for mock papers, and avoid last-minute cramming.",
      "Choose any exam date using the date picker to see whether the date is upcoming, today, or already passed. The calculation runs completely in your browser using your device's local calendar date.",
      "Unlike naive millisecond subtraction, this countdown compares calendar dates in UTC so results remain exact across time zones, leap years, and daylight-saving transitions.",
    ],
    formula: {
      expression: "Days Remaining = Target Calendar Date (UTC) − Local Today (UTC)",
      explanation:
        "Both your current local calendar date (year, month, day) and the chosen exam date are converted to UTC midnight before dividing by 86,400,000 ms (one exact UTC day).",
      example:
        "If today is March 7 and your exam is March 9 (even across a 23-hour spring-forward DST day), the difference is exactly 2 calendar days.",
    },
    faqs: [
      {
        question: "Does daylight-saving time affect the countdown?",
        answer:
          "No. Because both calendar dates are converted to UTC midnight before subtracting, 23-hour spring-forward days and 25-hour fall-back days never cause an off-by-one error.",
      },
      {
        question: "What does the tool show on the day of the exam?",
        answer:
          "When your selected date matches today's local date, the countdown displays \"Today!\" so you immediately know the exam date has arrived.",
      },
      {
        question: "Can I check how many days ago an exam or deadline passed?",
        answer:
          "Yes. Selecting an earlier date displays how many days ago it occurred, which can help when tracking submission delays or gap days between exams.",
      },
    ],
    related: ["attendance", "wordcount", "percentage"],
  },
  {
    kind: "tool",
    id: "wordcount",
    path: "/tools/word-counter/",
    shortTitle: "Word Counter",
    category: "Writing",
    cardDescription: "Count words, characters and estimated reading time for assignments.",
    h1: "Word Counter",
    subtitle: "Paste or type an essay, lab report, or statement of purpose to count words, characters, and reading time.",
    title: "Word Counter & Reading Time Estimator — StudentKit",
    description:
      "Count words, characters, and estimated reading time for college essays, assignments, and reports. Instant, private, and works entirely in your browser.",
    overviewHeading: "Keep essays and assignments within limits",
    overviewParagraphs: [
      "Assignments, seminar abstracts, project synopses, and scholarship essays frequently come with strict word or character limits. Checking length as you draft helps you edit purposefully instead of trimming paragraphs right before submission.",
      "This word counter updates live as you type or paste text, counting words, total characters (including spaces and punctuation), and an estimated reading time based on 200 words per minute.",
      "Your writing never leaves your browser—nothing is uploaded, logged, or stored on a server.",
    ],
    formula: {
      expression: "Reading Time (min) = ceil(Words ÷ 200)",
      explanation:
        "Words are counted by splitting trimmed text on any run of whitespace (spaces, tabs, or line breaks). Characters count every UTF-16 code unit in the input box.",
      example:
        "A 450-word abstract takes ceil(450 ÷ 200) = 3 minutes to read at a typical 200 words-per-minute pace.",
    },
    faqs: [
      {
        question: "Are spaces and line breaks included in the character count?",
        answer:
          "Yes. The character count shows the total length of the text as entered, including spaces, punctuation, and line breaks.",
      },
      {
        question: "How is reading time estimated?",
        answer:
          "Reading time divides the total word count by 200 words per minute and rounds up to the nearest whole minute. Empty or whitespace-only text reports 0 minutes.",
      },
      {
        question: "Is my pasted essay or assignment sent to any server?",
        answer:
          "No. Everything is calculated locally in your browser using JavaScript, so your drafts stay private on your device.",
      },
    ],
    related: ["countdown", "percentage", "attendance"],
  },
];

export const STATIC_ROUTES: StaticRouteMeta[] = [
  {
    kind: "static",
    id: "home",
    path: "/",
    title: "StudentKit — Free tools for college students",
    description:
      "Free student tools for Indian college students: attendance calculator, CGPA calculator, SGPA calculator, percentage calculator, exam countdown, and word counter.",
    h1: "Make student life a little simpler.",
    breadcrumbLabel: "Home",
  },
  {
    kind: "static",
    id: "about",
    path: "/about/",
    title: "About StudentKit — Free College Student Tools",
    description:
      "Learn why StudentKit exists, how its browser-based calculators work, and what principles guide the project.",
    h1: "About StudentKit",
    breadcrumbLabel: "About",
  },
  {
    kind: "static",
    id: "contact",
    path: "/contact/",
    title: "Contact StudentKit — Feedback & Bug Reports",
    description:
      "How to share feedback, report calculation bugs, or suggest new tools for StudentKit.",
    h1: "Contact",
    breadcrumbLabel: "Contact",
  },
  {
    kind: "static",
    id: "privacy",
    path: "/privacy-policy/",
    title: "Privacy Policy — StudentKit",
    description:
      "Read StudentKit's privacy policy. All calculators run locally in your browser with no sign-up, ads, or server storage of your entries.",
    h1: "Privacy Policy",
    breadcrumbLabel: "Privacy Policy",
  },
];

export const NOT_FOUND_ROUTE: NotFoundRouteMeta = {
  kind: "not-found",
  id: "not-found",
  path: "/404.html",
  title: "Page Not Found (404) — StudentKit",
  description: "The page you requested could not be found on StudentKit.",
  h1: "Page not found",
};

export const ALL_INDEXABLE_ROUTES: (StaticRouteMeta | ToolRouteMeta)[] = [
  ...STATIC_ROUTES,
  ...TOOL_ROUTES,
];

export function getToolById(id: ToolId): ToolRouteMeta {
  const tool = TOOL_ROUTES.find((t) => t.id === id);
  if (!tool) {
    throw new Error(`Unknown tool id: ${id}`);
  }
  return tool;
}

export function getStaticRoute(id: StaticPageId): StaticRouteMeta {
  const route = STATIC_ROUTES.find((r) => r.id === id);
  if (!route) {
    throw new Error(`Unknown static route id: ${id}`);
  }
  return route;
}

export function normalizePath(rawPath: string): string {
  const clean = rawPath.split("?")[0].split("#")[0].trim();
  if (!clean || clean === "/") return "/";
  const withLeading = clean.startsWith("/") ? clean : `/${clean}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function matchRoute(rawPath: string): StaticRouteMeta | ToolRouteMeta | null {
  const normalized = normalizePath(rawPath);
  for (const route of ALL_INDEXABLE_ROUTES) {
    if (route.path === normalized) {
      return route;
    }
  }
  return null;
}

export function normalizeSiteUrl(siteUrl?: string): string {
  const base = (siteUrl ?? DEFAULT_SITE_URL).trim();
  return (base || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function buildCanonicalUrl(path: string, siteUrl?: string): string {
  const base = normalizeSiteUrl(siteUrl);
  const normalized = normalizePath(path);
  return `${base}${normalized}`;
}

export function buildJsonLd(route: RouteMeta, siteUrl?: string): Record<string, unknown>[] {
  if (route.kind === "not-found") {
    return [];
  }

  const base = normalizeSiteUrl(siteUrl);
  const pageUrl = buildCanonicalUrl(route.path, base);

  if (route.kind === "static" && route.id === "home") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: `${base}/`,
        description: route.description,
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "StudentKit Tools",
        itemListElement: TOOL_ROUTES.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.shortTitle,
          url: buildCanonicalUrl(tool.path, base),
        })),
      },
    ];
  }

  if (route.kind === "tool") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          { "@type": "ListItem", position: 2, name: route.shortTitle, item: pageUrl },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: `${route.h1} — ${SITE_NAME}`,
        url: pageUrl,
        description: route.description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "INR",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: route.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ];
  }

  const pageType =
    route.id === "about"
      ? "AboutPage"
      : route.id === "contact"
        ? "ContactPage"
        : "WebPage";

  return [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: route.breadcrumbLabel, item: pageUrl },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": pageType,
      name: route.h1,
      url: pageUrl,
      description: route.description,
    },
  ];
}

export function buildRobotsTxt(siteUrl?: string): string {
  const base = normalizeSiteUrl(siteUrl);
  return `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
}

export function buildSitemapXml(siteUrl?: string): string {
  const base = normalizeSiteUrl(siteUrl);
  const urls = ALL_INDEXABLE_ROUTES.map((route) => {
    const loc = buildCanonicalUrl(route.path, base);
    const priority = route.path === "/" ? "1.0" : route.kind === "tool" ? "0.9" : "0.5";
    return `  <url>\n    <loc>${loc}</loc>\n    <priority>${priority}</priority>\n  </url>`;
  }).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
