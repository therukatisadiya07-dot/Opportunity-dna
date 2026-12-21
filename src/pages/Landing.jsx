import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Compass,
  FileText,
  Layers,
  MessageSquare,
  Search,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import ODLogo from "../components/ODLogo";
import ErrorBoundary from "../components/ErrorBoundary";
import { AmbientBackdrop, MagneticWrap, RevealBlock, SpotlightCard } from "../components/MotionPrimitives";
import { getToken } from "../utils/auth";

const HeroHelixScene = lazy(() => import("../components/HeroHelixScene"));

const WORKFLOW = [
  { num: "01", title: "Student Profile", desc: "Capture your degree, CGPA, projects, skills, interests, and preferred opportunity tracks—or parse your existing resume." },
  { num: "02", title: "Opportunity Discovery", desc: "Browse active internships, scholarships, hackathons, competitions, research fellowships, and training programmes in one structured feed." },
  { num: "03", title: "Personal Matching", desc: "Rank listings by actual overlap with your skills, portfolio, academic profile, and goal profession." },
  { num: "04", title: "Skill Gap Analysis", desc: "See the exact technical or documentation gaps separating your current profile from each listing." },
  { num: "05", title: "Readiness Planning", desc: "Compare estimated learning days against remaining deadline time with curated learning resources." },
  { num: "06", title: "Application & Verification", desc: "Inspect automated trust checks, verify eligibility criteria, report suspicious listings, and apply directly." },
  { num: "07", title: "Career Growth", desc: "Log completed opportunities and certificates to update your analytics, skill history, and A4 resume automatically." },
];

const FEATURES = [
  {
    id: "discovery",
    title: "Opportunity Discovery",
    icon: Search,
    summary: "Filter verified, active opportunities across six tracks with grid or compact list views, deadline sorting, and instant keyboard search.",
    bullets: ["Expired and low-trust listings excluded by default", "Command palette search with Ctrl / Cmd + K", "Direct application links and deadline countdowns"],
    route: "/dashboard",
    diagram: "filter",
  },
  {
    id: "matching",
    title: "Personal Match Intelligence",
    icon: Target,
    summary: "Evaluate how strongly your current skills and academic background align with every opportunity before spending time applying.",
    bullets: ["Matched vs. missing skills breakdown on each listing", "Eligibility status checks for year, CGPA, and prerequisites", "Sort discovery feeds by match, trust, or nearest deadline"],
    route: "/dashboard",
    diagram: "venn",
  },
  {
    id: "trust",
    title: "Trust Assessment",
    icon: ShieldCheck,
    summary: "Protect students from fraudulent postings with transparent domain checks, verification reasons, and built-in community reporting.",
    bullets: ["Official domain and zero-fee verification signals", "Clear Verified and Likely genuine classifications", "One-click listing report modal for suspicious entries"],
    route: "/dashboard",
    diagram: "checks",
  },
  {
    id: "gaps",
    title: "Skill Gap Analysis",
    icon: Layers,
    summary: "Identify which missing skills appear most frequently across your target opportunities and prioritize what to learn next.",
    bullets: ["Frequency ranking across active recommendations", "Estimated match-score impact per missing skill", "Linked tutorials matched directly to each gap"],
    route: "/analytics",
    diagram: "bars",
  },
  {
    id: "readiness",
    title: "Readiness Planning",
    icon: TrendingUp,
    summary: "Know whether you can realistically prepare before a deadline closes, backed by day-by-day action plans.",
    bullets: ["Automatic comparison of learning days vs. days left", "Achievable, tight, and not-enough-time indicators", "Structured step-by-step preparation checklist"],
    route: "/dashboard",
    diagram: "timeline",
  },
  {
    id: "resume",
    title: "Resume Studio",
    icon: FileText,
    summary: "Turn your profile, projects, completed opportunities, and certificates into a print-ready A4 resume with live customization.",
    bullets: ["Three distinct templates: Swiss, Executive Classic, Technical", "Drag-and-drop section ordering, inline editing, and visibility toggles", "ATS keyword coverage check against any active listing"],
    route: "/resume",
    diagram: "sheet",
  },
  {
    id: "guidance",
    title: "Career Guidance",
    icon: Compass,
    summary: "Choose a target role or explore fitting career tracks through an interactive milestone roadmap connecting skills to opportunity types.",
    bullets: ["Interactive connected node map and progress tracking", "Role fit suggestions with side-by-side comparison", "Before-and-after skill progression tracking"],
    route: "/guidance",
    diagram: "nodes",
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: BarChart3,
    summary: "Visualize your overall readiness score, skill gap frequency, match distribution, and month-by-month skill growth.",
    bullets: ["Theme-adaptive interactive Plotly charts", "Completed vs. pending opportunity tracking", "Prioritized next-skill recommendations"],
    route: "/analytics",
    diagram: "curve",
  },
  {
    id: "assistant",
    title: "Career Assistant",
    icon: MessageSquare,
    summary: "Query your own profile, active opportunities, upcoming deadlines, and missing skills from a context-aware workspace drawer.",
    bullets: ["Clickable recommendations linking straight to listings", "Clearly labeled demo mode when running offline", "Copy responses, retry prompts, and clear history"],
    route: "/dashboard",
    diagram: "chat",
  },
];

const CATEGORIES = [
  { name: "Internships", desc: "Software engineering, platform, data, and design roles with clear skill expectations and stipends." },
  { name: "Scholarships", desc: "Merit-cum-means and STEM funding programmes with transparent eligibility and document checklists." },
  { name: "Hackathons", desc: "Short-cycle collaborative sprints focused on prototyping, applied AI, and open-source problem solving." },
  { name: "Competitions", desc: "Collegiate programming, systems design, and case contests hosted by recognized bodies." },
  { name: "Research", desc: "Undergraduate fellowships and faculty-led lab programmes across applied NLP and engineering." },
  { name: "Training", desc: "Structured bootcamps and certification tracks covering cloud-native tooling and core fundamentals." },
];

const BENTO_PILLARS = [
  {
    span: true,
    icon: Target,
    title: "Real Skill-to-Listing Matching",
    desc: "Compare your current stack, projects, and academic eligibility against every open opportunity—surfacing matched strengths alongside exact gaps before you apply.",
    metaLeft: "Ranked by actual overlap",
    metaRight: "Dashboard",
    route: "/dashboard",
  },
  {
    span: false,
    icon: ShieldCheck,
    title: "Source & Trust Checks",
    desc: "Spot official domains, zero-fee verification signals, and community reporting controls on every listing.",
    metaLeft: "Automated screening",
    metaRight: "Verified",
    route: "/dashboard",
  },
  {
    span: false,
    icon: FileText,
    title: "Print-Ready A4 Resume Studio",
    desc: "Switch between Swiss, Executive Classic, and Technical layouts with drag-and-drop section ordering and ATS keyword checks.",
    metaLeft: "3 distinct templates",
    metaRight: "Resume",
    route: "/resume",
  },
  {
    span: true,
    icon: Compass,
    title: "Deadline-Aware Roadmaps & Analytics",
    desc: "Map missing skills into day-by-day preparation windows, track milestone progress, and inspect growth curves in theme-adaptive interactive charts.",
    metaLeft: "Readiness timeline + Plotly",
    metaRight: "Guidance",
    route: "/guidance",
  },
];

// Minimal architectural schematic depicting each feature's real structure (no fake numbers)
function FeatureSchematic({ type }) {
  return (
    <div
      aria-hidden="true"
      style={{
        height: 112,
        borderRadius: 8,
        border: "1px solid var(--border)",
        background: "var(--bg-subtle)",
        display: "grid",
        placeItems: "center",
        padding: 16,
      }}
    >
      <svg viewBox="0 0 320 76" width="100%" height="76" style={{ maxWidth: 320 }}>
        {type === "filter" && (
          <>
            <rect x="12" y="10" width="296" height="16" rx="3" fill="none" stroke="var(--border-strong)" />
            <rect x="18" y="15" width="76" height="6" rx="2" fill="var(--primary)" opacity="0.7" />
            <rect x="12" y="36" width="90" height="28" rx="4" fill="var(--card)" stroke="var(--border-strong)" />
            <rect x="115" y="36" width="90" height="28" rx="4" fill="var(--card)" stroke="var(--primary)" strokeOpacity="0.6" />
            <rect x="218" y="36" width="90" height="28" rx="4" fill="var(--card)" stroke="var(--border-strong)" />
          </>
        )}
        {type === "venn" && (
          <>
            <circle cx="132" cy="38" r="26" fill="var(--primary)" fillOpacity="0.14" stroke="var(--primary)" strokeWidth="1.2" />
            <circle cx="188" cy="38" r="26" fill="var(--text-secondary)" fillOpacity="0.08" stroke="var(--border-strong)" strokeWidth="1.2" />
            <circle cx="160" cy="38" r="3.5" fill="var(--primary)" />
            <line x1="68" y1="38" x2="106" y2="38" stroke="var(--border-strong)" strokeDasharray="3 3" />
            <line x1="214" y1="38" x2="252" y2="38" stroke="var(--border-strong)" strokeDasharray="3 3" />
          </>
        )}
        {type === "checks" && (
          <>
            {[16, 38, 60].map((y, i) => (
              <g key={y}>
                <circle cx="34" cy={y} r="6" fill="none" stroke={i === 2 ? "var(--warn)" : "var(--good)"} strokeWidth="1.4" />
                <line x1="52" y1={y} x2={i === 1 ? 240 : 284} y2={y} stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
              </g>
            ))}
          </>
        )}
        {type === "bars" && (
          <>
            {[52, 38, 28, 18, 12].map((h, i) => (
              <rect
                key={i}
                x={44 + i * 50}
                y={64 - h}
                width="28"
                height={h}
                rx="2"
                fill={i < 2 ? "var(--primary)" : "var(--border-strong)"}
                opacity={i < 2 ? 0.85 : 0.7}
              />
            ))}
            <line x1="24" y1="64" x2="296" y2="64" stroke="var(--border-strong)" />
          </>
        )}
        {type === "timeline" && (
          <>
            <line x1="28" y1="42" x2="292" y2="42" stroke="var(--border-strong)" strokeWidth="1.5" />
            <rect x="28" y="34" width="168" height="16" rx="3" fill="var(--primary)" fillOpacity="0.22" stroke="var(--primary)" strokeWidth="1" />
            <line x1="252" y1="16" x2="252" y2="66" stroke="var(--bad)" strokeWidth="1.5" strokeDasharray="3 3" />
          </>
        )}
        {type === "sheet" && (
          <>
            <rect x="128" y="6" width="64" height="64" rx="2" fill="var(--card)" stroke="var(--border-strong)" />
            <line x1="138" y1="18" x2="178" y2="18" stroke="var(--primary)" strokeWidth="2.5" />
            <line x1="138" y1="28" x2="182" y2="28" stroke="var(--border-strong)" strokeWidth="2" />
            <line x1="138" y1="36" x2="174" y2="36" stroke="var(--border-strong)" strokeWidth="2" />
            <line x1="138" y1="46" x2="180" y2="46" stroke="var(--border-strong)" strokeWidth="2" />
            <line x1="138" y1="54" x2="168" y2="54" stroke="var(--border-strong)" strokeWidth="2" />
          </>
        )}
        {type === "nodes" && (
          <>
            <path d="M 38 48 C 90 48, 90 24, 138 24 S 186 52, 234 52 S 266 28, 286 28" fill="none" stroke="var(--border-strong)" strokeWidth="1.6" />
            {[[38, 48], [138, 24], [234, 52], [286, 28]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="6.5" fill={i < 2 ? "var(--primary)" : "var(--card)"} stroke="var(--primary)" strokeWidth="1.5" />
            ))}
          </>
        )}
        {type === "curve" && (
          <>
            <path d="M 28 60 Q 95 54 140 38 T 292 14" fill="none" stroke="var(--primary)" strokeWidth="2" />
            <path d="M 28 60 Q 95 54 140 38 T 292 14 L 292 66 L 28 66 Z" fill="var(--primary)" fillOpacity="0.1" />
            <line x1="28" y1="66" x2="292" y2="66" stroke="var(--border-strong)" />
          </>
        )}
        {type === "chat" && (
          <>
            <rect x="28" y="12" width="166" height="16" rx="4" fill="var(--card)" stroke="var(--border-strong)" />
            <rect x="132" y="34" width="160" height="14" rx="4" fill="var(--primary)" fillOpacity="0.22" stroke="var(--primary)" strokeOpacity="0.5" />
            <rect x="28" y="54" width="142" height="12" rx="3" fill="var(--card)" stroke="var(--border-strong)" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function Landing() {
  const authed = Boolean(getToken());
  const [activeFeature, setActiveFeature] = useState(FEATURES[0].id);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentFeature = FEATURES.find((f) => f.id === activeFeature) || FEATURES[0];
  const FeatureIcon = currentFeature.icon;

  return (
    <div>
      {/* Fixed scroll hairline */}
      <motion.div
        className="nav-scroll-line"
        aria-hidden="true"
        style={{ scaleX, opacity: scrolled ? 0.9 : 0, transition: "opacity 160ms ease" }}
      />

      {/* Floating 3-zone top bar */}
      <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-pill">
          <Link to="/" className="brand" aria-label="OpportunityDNA">
            <ODLogo size={24} />
            <span>OpportunityDNA</span>
          </Link>

          <nav className="nav-links" aria-label="Landing navigation">
            <a href="#workflow">How it works</a>
            <a href="#features">Features</a>
            <a href="#categories">Opportunities</a>
            <a href="#about">About</a>
          </nav>

          <div className="nav-actions">
            <MagneticWrap strength={5}>
              <Link to={authed ? "/dashboard" : "/signup"} className="btn btn-primary btn-sm btn-3d">
                <span className="btn-3d-sheen" aria-hidden="true" />
                <span className="btn-3d-inner">{authed ? "Open Workspace" : "Get Started"}</span>
              </Link>
            </MagneticWrap>
          </div>
        </div>
      </header>

      <main>
        {/* SUPAHERO STAGE */}
        <section className="landing-hero" style={{ position: "relative", overflow: "hidden" }}>
          <AmbientBackdrop variant="hero" />
          <div className="landing-hero-inner" style={{ position: "relative", zIndex: 2 }}>
            <motion.div
              initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="hero-brand-lockup">
                <ODLogo size={40} />
                <span className="hero-brand-name">Opportunity<span className="hero-brand-accent">DNA</span></span>
              </div>
              <h1 className="hero-title">
                Discover Opportunities.{" "}
                <span className="hero-title-accent">Understand Your Potential.</span>
              </h1>
              <p className="hero-desc">
                A structured career-intelligence workspace built for students. Match your real skills against verified internships, scholarships, hackathons, and research—then close gaps before deadlines arrive.
              </p>
              <div className="hero-actions">
                <MagneticWrap>
                  <Link to={authed ? "/dashboard" : "/signup"} className="btn btn-primary btn-lg btn-3d">
                    <span className="btn-3d-sheen" aria-hidden="true" />
                    <span className="btn-3d-inner">
                      {authed ? "Go to Dashboard" : "Get Started"}
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </MagneticWrap>
                <MagneticWrap strength={5}>
                  <Link to="/login" className="btn btn-outline btn-lg btn-3d">
                    <span className="btn-3d-sheen" aria-hidden="true" />
                    <span className="btn-3d-inner">Sign in</span>
                  </Link>
                </MagneticWrap>
              </div>
              <div className="meta-line" style={{ marginTop: 28 }}>
                <span>Verified source checks</span>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span>Skill-gap readiness plans</span>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span>Built-in demo mode</span>
              </div>
            </motion.div>

            <motion.div
              className="hero-3d-frame"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="hero-frame-corner tl" aria-hidden="true" />
              <span className="hero-frame-corner tr" aria-hidden="true" />
              <span className="hero-frame-corner bl" aria-hidden="true" />
              <span className="hero-frame-corner br" aria-hidden="true" />
              <ErrorBoundary fallback={<div className="hero-3d-fallback"><ODLogo size={64} /></div>}>
                <Suspense fallback={<div className="hero-3d-fallback"><ODLogo size={56} /></div>}>
                  <HeroHelixScene />
                </Suspense>
              </ErrorBoundary>
              <div className="dna-legend" style={{ left: 16, right: 16, bottom: 14, justifyContent: "center", textAlign: "center" }}>
                <span>
                  <span className="dna-legend-dot" style={{ background: "var(--primary)" }} />
                  Each node represents a real skill mapped to verified opportunities
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="workflow" className="landing-section">
          <RevealBlock className="section-heading">
            <p className="hero-eyebrow">How it works</p>
            <h2>From your current profile to verified applications.</h2>
            <p>Every stage in OpportunityDNA connects directly to the next—no disconnected spreadsheets or guesswork.</p>
          </RevealBlock>
          <div className="workflow-cards">
            {WORKFLOW.map((step, i) => (
              <RevealBlock key={step.num} delay={Math.min(i * 0.04, 0.2)}>
                <SpotlightCard className="workflow-card">
                  <span className="workflow-num">{step.num}.</span>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600, letterSpacing: "-0.02em" }}>{step.title}</h3>
                  <p className="text-secondary" style={{ fontSize: "0.85rem", lineHeight: 1.55 }}>{step.desc}</p>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* FEATURES (BentoGrid Showcase + Interactive master-detail with architectural schematics) */}
        <section id="features" className="landing-section landing-section-border">
          <RevealBlock className="section-heading">
            <p className="hero-eyebrow">Capabilities</p>
            <h2>Everything included inside the workspace.</h2>
            <p>Explore the real tools built into OpportunityDNA—designed to keep discovery, readiness, and resume building unified.</p>
          </RevealBlock>

          <div className="bento-showcase" style={{ marginBottom: 28 }}>
            {BENTO_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealBlock key={item.title} delay={idx * 0.05} className={item.span ? "bento-span-2" : ""}>
                  <SpotlightCard className={`bento-item ${item.span ? "bento-item-lg" : ""}`}>
                    <div className="stack">
                      <div className="bento-icon-tile" aria-hidden="true">
                        <Icon size={18} strokeWidth={1.8} />
                      </div>
                      <h3 className="bento-title">{item.title}</h3>
                      <p className="bento-desc">{item.desc}</p>
                    </div>
                    <div className="bento-meta">
                      <span>{item.metaLeft}</span>
                      <Link
                        to={authed ? item.route : "/signup"}
                        style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--primary)", fontWeight: 500 }}
                      >
                        {item.metaRight}
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </SpotlightCard>
                </RevealBlock>
              );
            })}
          </div>

          <div className="feature-split">
            <div className="feature-list" role="tablist" aria-label="Product features">
              {FEATURES.map((f) => {
                const active = f.id === activeFeature;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`feature-tab ${active ? "active" : ""}`}
                    onClick={() => setActiveFeature(f.id)}
                  >
                    <strong>{f.title}</strong>
                    <ArrowRight size={15} style={{ opacity: active ? 1 : 0.35 }} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="feature-preview" role="tabpanel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="stack-lg"
                >
                  <FeatureSchematic type={currentFeature.diagram} />
                  <div className="stack">
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <FeatureIcon size={20} style={{ color: "var(--primary)" }} strokeWidth={1.8} aria-hidden="true" />
                      <h3 style={{ fontSize: "1.4rem", letterSpacing: "-0.025em" }}>{currentFeature.title}</h3>
                    </div>
                    <p className="text-secondary" style={{ fontSize: "0.96rem", lineHeight: 1.62 }}>
                      {currentFeature.summary}
                    </p>
                  </div>

                  <ul className="checks" style={{ borderTop: "1px solid var(--border)", paddingTop: 18 }}>
                    {currentFeature.bullets.map((b) => (
                      <li key={b}>
                        <span className="ok" aria-hidden="true">→</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div>
                <Link to={authed ? currentFeature.route : "/signup"} className="btn btn-outline btn-sm">
                  {authed ? `Open ${currentFeature.title}` : "Explore in workspace"}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section id="categories" className="landing-section landing-section-border">
          <RevealBlock className="section-heading">
            <p className="hero-eyebrow">Opportunity categories</p>
            <h2>Six tracks organized in one structured index.</h2>
            <p>Focus on one category or compare deadlines across your full academic year.</p>
          </RevealBlock>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
            {CATEGORIES.map((c, i) => (
              <RevealBlock key={c.name} delay={i * 0.04}>
                <SpotlightCard>
                  <Link
                    to={authed ? `/dashboard?category=${encodeURIComponent(c.name)}` : "/signup"}
                    className="cat-spot-link"
                  >
                    <div className="row-between">
                      <h3>{c.name}</h3>
                      <ArrowRight size={15} className="cat-arrow" aria-hidden="true" />
                    </div>
                    <p>{c.desc}</p>
                  </Link>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="landing-section landing-section-border">
          <RevealBlock className="detail-grid" style={{ alignItems: "start", marginTop: 0 }}>
            <div>
              <p className="hero-eyebrow">About</p>
              <h2 style={{ fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)", fontWeight: 700, letterSpacing: "-0.03em" }}>
                Built for clarity, not noise.
              </h2>
            </div>
            <div className="stack">
              <p className="text-secondary" style={{ fontSize: "1rem", lineHeight: 1.65 }}>
                Students lose opportunities not because they lack talent, but because deadlines are scattered, trust signals are unclear, and preparation requirements arrive too late. OpportunityDNA brings matching, verification, skill-gap planning, analytics, and resume construction into a single calm workspace.
              </p>
              <p className="muted" style={{ fontSize: "0.92rem", lineHeight: 1.6 }}>
                Connect your backend API via <span className="mono">VITE_API_URL</span>, or explore every workflow immediately in built-in demo mode using realistic sample data. Personalize your workspace theme anytime inside Profile settings.
              </p>
            </div>
          </RevealBlock>
        </section>

        {/* CTA.GALLERY FINAL STAGE */}
        <section className="landing-section" style={{ paddingTop: 24 }}>
          <RevealBlock>
            <div className="cta-stage">
              <AmbientBackdrop variant="cta" />
              <h2>Build your future with clear direction.</h2>
              <p className="text-secondary" style={{ maxWidth: "46ch", fontSize: "1rem" }}>
                Create your profile, inspect verified listings, and turn missing skills into an achievable plan.
              </p>
              <div className="hero-actions" style={{ marginTop: 6 }}>
                <MagneticWrap>
                  <Link to={authed ? "/dashboard" : "/signup"} className="btn btn-primary btn-lg btn-3d">
                    <span className="btn-3d-sheen" aria-hidden="true" />
                    <span className="btn-3d-inner">
                      {authed ? "Open Workspace" : "Get Started"}
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </MagneticWrap>
                <MagneticWrap strength={5}>
                  <Link to="/login" className="btn btn-outline btn-lg btn-3d">
                    <span className="btn-3d-sheen" aria-hidden="true" />
                    <span className="btn-3d-inner">Sign in</span>
                  </Link>
                </MagneticWrap>
              </div>
            </div>
          </RevealBlock>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="stack">
            <Link to="/" className="brand">
              <ODLogo size={22} />
              <span>OpportunityDNA</span>
            </Link>
            <p className="muted" style={{ maxWidth: "34ch" }}>
              Discover Opportunities. Understand Your Potential. Build Your Future.
            </p>
          </div>
          <div className="footer-col">
            <h4>Workspace</h4>
            <ul>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/analytics">Analytics</Link></li>
              <li><Link to="/guidance">Guidance</Link></li>
              <li><Link to="/resume">Resume Studio</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Overview</h4>
            <ul>
              <li><a href="#workflow">How it works</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#categories">Categories</a></li>
              <li><a href="#about">About</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <ul>
              <li><Link to="/login">Sign in</Link></li>
              <li><Link to="/signup">Create account</Link></li>
              <li><Link to="/profile">Student Profile</Link></li>
              <li><Link to="/onboarding">Onboarding</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>OpportunityDNA</span>
          <span>Customize your workspace theme in Profile settings.</span>
        </div>
        <div className="footer-wordmark" aria-hidden="true">OpportunityDNA</div>
      </footer>
    </div>
  );
}
