import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// Tactile 3D magnetic button with subtle cursor pull and spring press detent
export function MagneticButton({ children, className = "", as = "button", ...props }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 320, damping: 22, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 320, damping: 22, mass: 0.4 });

  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 7);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const Comp = motion[as] || motion.button;
  return (
    <Comp
      ref={ref}
      className={`btn-3d ${className}`}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.965, y: 1 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...props}
    >
      <span className="btn-3d-sheen" aria-hidden="true" />
      <span className="btn-3d-inner">{children}</span>
    </Comp>
  );
}

// Semantic magnetic cursor container for <Link> or <a> CTAs (avoids nested interactive tags)
export function MagneticWrap({ children, className = "", strength = 7 }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 320, damping: 22, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 320, damping: 22, mass: 0.4 });

  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * strength);
    my.set(((e.clientY - r.top) / r.height - 0.5) * (strength * 0.72));
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`magnetic-wrap ${className}`}
      style={{ x: sx, y: sy, display: "inline-flex" }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

// 21st.dev / BentoGrids inspired card with zero-rerender radial spotlight & restrained 3D tilt
export function SpotlightCard({
  children,
  className = "",
  as = "div",
  tilt = true,
  onClick,
  style,
  ...props
}) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--spot-op", "1");

    if (tilt && e.pointerType === "mouse" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      el.style.transform = `perspective(960px) rotateX(${(-py * 3.4).toFixed(2)}deg) rotateY(${(px * 3.4).toFixed(2)}deg) translateY(-2px)`;
    }
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--spot-op", "0");
    if (tilt) el.style.transform = "";
  };

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={`spot-card ${className}`}
      style={style}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      {...props}
    >
      <span className="spot-glow" aria-hidden="true" />
      <span className="spot-border" aria-hidden="true" />
      <div className="spot-content">{children}</div>
    </Tag>
  );
}

// Haikei-inspired subtle topographic contour lines + architectural dot grid backdrop
export function AmbientBackdrop({ variant = "hero" }) {
  return (
    <div className={`ambient-stage ambient-${variant}`} aria-hidden="true">
      <div className="ambient-dot-grid" />
      <div className="ambient-radial" />
      <svg
        className="ambient-contours"
        viewBox="0 0 1440 640"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M-80 420 C 180 310, 380 520, 680 380 S 1140 200, 1520 340"
          stroke="var(--primary)"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
        <path
          d="M-80 465 C 210 355, 420 555, 720 420 S 1160 250, 1520 390"
          stroke="var(--border-strong)"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <path
          d="M-80 510 C 240 400, 460 590, 760 460 S 1180 300, 1520 440"
          stroke="var(--primary)"
          strokeOpacity="0.09"
          strokeWidth="1"
        />
        <path
          d="M-80 180 C 260 260, 520 90, 840 190 S 1240 310, 1520 140"
          stroke="var(--border-strong)"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
      </svg>
    </div>
  );
}

// Smooth blur-to-crisp entrance reveal for editorial sections
export function RevealBlock({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
