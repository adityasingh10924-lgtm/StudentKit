import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  Mail,
  Menu,
  Percent,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  Type,
  X,
} from "lucide-react";
import {
  getStaticRoute,
  getToolById,
  matchRoute,
  NOT_FOUND_ROUTE,
  TOOL_ROUTES,
  type StaticRouteMeta,
  type ToolId,
  type ToolRouteMeta,
} from "./seoData.ts";
import { useCurrentPath } from "./router.ts";
import { Link } from "./components/Link.tsx";
import { SeoHead } from "./components/SeoHead.tsx";
import { ToolCalculator } from "./components/Calculators.tsx";

const toolIcons: Record<ToolId, typeof Calculator> = {
  attendance: CalendarDays,
  cgpa: GraduationCap,
  sgpa: Calculator,
  percentage: Percent,
  countdown: Timer,
  wordcount: Type,
};

function Breadcrumbs({ current }: { current: string }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link to="/">Home</Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight size={14} />
        </li>
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

function HomePage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      TOOL_ROUTES.filter((t) =>
        `${t.shortTitle} ${t.cardDescription} ${t.category}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [query]
  );

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> MADE FOR INDIAN COLLEGE STUDENTS
          </div>
          <h1>
            Make student life
            <br />
            <span>a little simpler.</span>
          </h1>
          <p>
            Free, practical tools to help you calculate, plan and stay on top of college life. No
            sign-up. No fuss.
          </p>
          <a className="primary-button" href="#tools">
            Explore free tools <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-card card-one">
            <div className="art-icon violet">
              <GraduationCap />
            </div>
            <b>Study smarter</b>
            <span>One tool at a time</span>
          </div>
          <div className="art-card card-two">
            <div className="art-icon mint">
              <Calculator />
            </div>
            <b>Quick calculations</b>
            <span>Results in seconds</span>
          </div>
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="hero-star">✳</div>
        </div>
      </section>

      <section className="tools-section" id="tools">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE STUDENT TOOLBOX</div>
            <h2>What do you need today?</h2>
            <p>Pick a tool to open its calculator, formula guide, and FAQs.</p>
          </div>
          <div className="search-box" role="search">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Search tools"
              placeholder="Search tools..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="tool-card-grid">
          {filtered.map((tool) => {
            const Icon = toolIcons[tool.id];
            return (
              <Link key={tool.id} to={tool.path} className="tool-overview-card">
                <div className="panel-icon">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <span className="category">{tool.category} TOOL</span>
                <h3>{tool.shortTitle}</h3>
                <p>{tool.cardDescription}</p>
                <span className="card-cta">
                  Open tool <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <p className="muted small empty-search">No tools match your search.</p>
          )}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-icon">
          <BookOpen size={25} aria-hidden="true" />
        </div>
        <div>
          <div className="eyebrow">WHY STUDENTKIT?</div>
          <h2>Less busywork. More learning.</h2>
          <p>
            StudentKit is a growing collection of simple, free tools made to help college students
            spend less time on calculations and more time on what matters.{" "}
            <Link to="/about/" className="inline-link">
              Learn more about StudentKit
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="note-section">
        <strong>Quick note:</strong> GPA and attendance rules can vary between colleges and
        universities. Always verify important academic calculations against your institution's
        official guidelines.
      </section>
    </>
  );
}

function ToolPage({ tool }: { tool: ToolRouteMeta }) {
  const Icon = toolIcons[tool.id];
  const relatedTools = tool.related.map(getToolById);

  return (
    <div className="page-container">
      <Breadcrumbs current={tool.shortTitle} />

      <div className="workspace">
        <aside className="tool-sidebar" aria-label="All tools">
          <span className="sidebar-label">ALL TOOLS</span>
          {TOOL_ROUTES.map((t) => {
            const NavIcon = toolIcons[t.id];
            const isActive = t.id === tool.id;
            return (
              <Link
                key={t.id}
                to={t.path}
                className={`tool-nav ${isActive ? "active" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <NavIcon size={18} aria-hidden="true" />
                <span>{t.shortTitle}</span>
              </Link>
            );
          })}
        </aside>

        <article className="tool-article">
          <section className="calculator-panel">
            <div className="panel-heading">
              <div className="panel-icon">
                <Icon size={22} aria-hidden="true" />
              </div>
              <div>
                <span className="category">{tool.category} TOOL</span>
                <h1 className="tool-h1">{tool.h1}</h1>
                <p>{tool.subtitle}</p>
              </div>
            </div>
            <ToolCalculator key={tool.id} id={tool.id} />
          </section>

          <section className="content-card">
            <h2>{tool.overviewHeading}</h2>
            {tool.overviewParagraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </section>

          <section className="content-card formula-card">
            <h2>Formula &amp; calculation method</h2>
            <div className="formula-expression">{tool.formula.expression}</div>
            <p>{tool.formula.explanation}</p>
            <p className="formula-example">
              <strong>Example:</strong> {tool.formula.example}
            </p>
          </section>

          <section className="content-card">
            <h2>Frequently asked questions</h2>
            <div className="faq-list">
              {tool.faqs.map((faq) => (
                <div className="faq-item" key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="related-section">
            <h2>Related tools</h2>
            <div className="related-grid">
              {relatedTools.map((related) => {
                const RelatedIcon = toolIcons[related.id];
                return (
                  <Link key={related.id} to={related.path} className="related-card">
                    <div className="related-card-top">
                      <span className="related-icon">
                        <RelatedIcon size={18} aria-hidden="true" />
                      </span>
                      <span className="category">{related.category}</span>
                    </div>
                    <h3>{related.shortTitle}</h3>
                    <p>{related.cardDescription}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        </article>
      </div>

      <section className="note-section inline-note">
        <strong>Quick note:</strong> Academic rules differ across universities. Always confirm
        official attendance thresholds, grading scales, and credit weights with your college.
      </section>
    </div>
  );
}

function AboutPage({ route }: { route: StaticRouteMeta }) {
  return (
    <div className="page-container info-page">
      <Breadcrumbs current={route.breadcrumbLabel} />
      <article className="content-card info-hero">
        <div className="eyebrow">
          <BookOpen size={14} aria-hidden="true" /> ABOUT
        </div>
        <h1>{route.h1}</h1>
        <p>
          StudentKit is a lightweight collection of free calculators and planning utilities designed
          for Indian college students. Every tool aims to solve one everyday academic question
          quickly without sign-ups, pop-ups, or clutter.
        </p>
      </article>

      <div className="info-grid">
        <section className="content-card">
          <h2>Built for clarity</h2>
          <p>
            Instead of burying simple formulas behind cluttered menus, each StudentKit tool lives
            on its own dedicated page with transparent math, clear validation messages, and worked
            examples so you can verify how every result is calculated.
          </p>
        </section>

        <section className="content-card">
          <h2>Private by design</h2>
          <p>
            All calculations run locally in your browser. Attendance counts, grades, marks, exam
            dates, and assignment drafts are never sent to a StudentKit server or saved in an
            account. Read our{" "}
            <Link to="/privacy-policy/" className="inline-link">
              Privacy Policy
            </Link>{" "}
            for details.
          </p>
        </section>
      </div>

      <section className="content-card">
        <h2>Explore the toolbox</h2>
        <div className="related-grid">
          {TOOL_ROUTES.map((tool) => {
            const Icon = toolIcons[tool.id];
            return (
              <Link key={tool.id} to={tool.path} className="related-card">
                <div className="related-card-top">
                  <span className="related-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="category">{tool.category}</span>
                </div>
                <h3>{tool.shortTitle}</h3>
                <p>{tool.cardDescription}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function ContactPage({ route }: { route: StaticRouteMeta }) {
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim();

  return (
    <div className="page-container info-page">
      <Breadcrumbs current={route.breadcrumbLabel} />
      <article className="content-card info-hero">
        <div className="eyebrow">
          <Mail size={14} aria-hidden="true" /> CONTACT
        </div>
        <h1>{route.h1}</h1>
        <p>
          Spotted a bug, a rounding edge case, or a university grading rule we should document more
          clearly? We welcome concise, factual feedback to keep every calculator reliable.
        </p>
      </article>

      <div className="info-grid">
        <section className="content-card">
          <h2>How to reach us</h2>
          {contactEmail ? (
            <p>
              Email us at{" "}
              <a className="inline-link" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>
              . Please include the tool name and an example input/output if reporting a calculation
              issue.
            </p>
          ) : (
            <p>
              Direct contact email details will be published here before public launch. StudentKit
              does not collect submissions through a third-party contact form or require an
              account.
            </p>
          )}
        </section>

        <section className="content-card">
          <h2>Helpful details to include</h2>
          <ul className="plain-list">
            <li>Which tool page you were using (for example, CGPA or Attendance).</li>
            <li>The exact input values and the unexpected result you observed.</li>
            <li>Any official university rule difference if relevant to a formula note.</li>
          </ul>
        </section>
      </div>

      <section className="content-card">
        <h2>Looking for a tool instead?</h2>
        <p>
          Visit the{" "}
          <Link to="/" className="inline-link">
            StudentKit homepage
          </Link>{" "}
          or read our{" "}
          <Link to="/about/" className="inline-link">
            About page
          </Link>{" "}
          and{" "}
          <Link to="/privacy-policy/" className="inline-link">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

function PrivacyPage({ route }: { route: StaticRouteMeta }) {
  return (
    <div className="page-container info-page">
      <Breadcrumbs current={route.breadcrumbLabel} />
      <article className="content-card info-hero">
        <div className="eyebrow">
          <ShieldCheck size={14} aria-hidden="true" /> PRIVACY
        </div>
        <h1>{route.h1}</h1>
        <p>
          StudentKit is designed to work without collecting personal information. This page
          accurately reflects how the website handles data today.
        </p>
      </article>

      <section className="content-card">
        <h2>Calculator inputs stay in your browser</h2>
        <p>
          Every calculation—attendance, CGPA, SGPA, percentage, exam countdown, and word
          counting—runs entirely on your device using client-side JavaScript. We do not have user
          accounts, databases, or server-side storage for your marks, grades, dates, or essays.
        </p>
      </section>

      <section className="content-card">
        <h2>No advertisements or payment processing</h2>
        <p>
          StudentKit currently does not display advertisements, run payment or subscription
          systems, or include behavioral advertising scripts.
        </p>
      </section>

      <section className="content-card">
        <h2>Fonts and hosting logs</h2>
        <p>
          Typography is loaded from Google Fonts (<code>fonts.googleapis.com</code>), which may
          receive standard browser request information such as your IP address and user agent.
          When hosted on a static hosting provider (such as Cloudflare Pages), the host may also
          process standard technical server logs for delivery and security.
        </p>
      </section>

      <section className="content-card">
        <h2>Policy updates &amp; questions</h2>
        <p>
          If new features in the future change how data is processed, this page will be updated
          before those changes take effect. For questions, visit the{" "}
          <Link to="/contact/" className="inline-link">
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="page-container info-page">
      <section className="content-card not-found-card">
        <span className="category">404 ERROR</span>
        <h1>Page not found</h1>
        <p>
          The page you are looking for does not exist or may have moved. You can head back to the
          homepage or open any tool below.
        </p>
        <Link to="/" className="primary-button">
          Back to homepage <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </section>

      <section className="content-card">
        <h2>Available tools</h2>
        <div className="related-grid">
          {TOOL_ROUTES.map((tool) => {
            const Icon = toolIcons[tool.id];
            return (
              <Link key={tool.id} to={tool.path} className="related-card">
                <div className="related-card-top">
                  <span className="related-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="category">{tool.category}</span>
                </div>
                <h3>{tool.shortTitle}</h3>
                <p>{tool.cardDescription}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const pathname = useCurrentPath();
  const [mobileMenu, setMobileMenu] = useState(false);

  const matched = matchRoute(pathname);
  const activeMeta = matched ?? NOT_FOUND_ROUTE;

  const isToolsActive = matched?.kind === "tool" || matched?.id === "home";
  const isAboutActive = matched?.id === "about";
  const isContactActive = matched?.id === "contact";

  const closeMenu = () => setMobileMenu(false);

  return (
    <div className="app-shell">
      <SeoHead route={activeMeta} />

      <header className="topbar">
        <Link className="brand" to="/" onClick={closeMenu}>
          <span className="brand-mark">
            <GraduationCap size={22} aria-hidden="true" />
          </span>
          StudentKit
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link to={matched?.id === "home" ? "/#tools" : "/"} className={isToolsActive ? "nav-active" : undefined}>
            Tools
          </Link>
          <Link to="/about/" className={isAboutActive ? "nav-active" : undefined}>
            About
          </Link>
          <Link to="/contact/" className={isContactActive ? "nav-active" : undefined}>
            Contact
          </Link>
        </nav>
        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMobileMenu((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenu}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      {mobileMenu && (
        <nav className="mobile-menu" aria-label="Mobile navigation">
          <Link to="/" onClick={closeMenu}>
            Tools
          </Link>
          <Link to="/about/" onClick={closeMenu}>
            About
          </Link>
          <Link to="/contact/" onClick={closeMenu}>
            Contact
          </Link>
          <Link to="/privacy-policy/" onClick={closeMenu}>
            Privacy Policy
          </Link>
        </nav>
      )}

      <main>
        {!matched ? (
          <NotFoundPage />
        ) : matched.kind === "tool" ? (
          <ToolPage tool={matched} />
        ) : matched.id === "home" ? (
          <HomePage />
        ) : matched.id === "about" ? (
          <AboutPage route={getStaticRoute("about")} />
        ) : matched.id === "contact" ? (
          <ContactPage route={getStaticRoute("contact")} />
        ) : (
          <PrivacyPage route={getStaticRoute("privacy")} />
        )}
      </main>

      <footer id="footer">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <GraduationCap size={20} aria-hidden="true" />
          </span>
          StudentKit
        </Link>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/tools/attendance-calculator/">Attendance</Link>
          <Link to="/tools/cgpa-calculator/">CGPA</Link>
          <Link to="/tools/sgpa-calculator/">SGPA</Link>
          <Link to="/about/">About</Link>
          <Link to="/contact/">Contact</Link>
          <Link to="/privacy-policy/">Privacy Policy</Link>
        </nav>
        <span>© {new Date().getFullYear()} StudentKit. Built for learners.</span>
      </footer>
    </div>
  );
}
