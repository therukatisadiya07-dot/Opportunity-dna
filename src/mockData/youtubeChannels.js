// Verified YouTube learning channels gathered via live web search across every OpportunityDNA track

export const ytSearchUrl = (query = "") =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(String(query).trim())}`;

export const YOUTUBE_CHANNELS = [
  // Full-Stack, React, JavaScript, Node, Python, SQL
  {
    name: "freeCodeCamp.org",
    handle: "@freecodecamp",
    focus: "Full-stack & Zero-to-Hero",
    tags: ["Python", "SQL", "React", "Node.js", "JavaScript", "Docker", "Cloud", "DSA", "UI/UX", "Full-stack Developer", "Data Scientist", "Machine Learning Engineer", "Cloud / DevOps Engineer"],
    why: "Complete, ad-free multi-hour courses with timestamps covering nearly every core engineering skill.",
    playlist: "Full courses: React, Python, PostgreSQL, AWS & System Design",
    url: ytSearchUrl("freeCodeCamp official channel"),
    level: "All levels",
  },
  {
    name: "Traversy Media",
    handle: "@TraversyMedia",
    focus: "Practical Web Projects",
    tags: ["React", "JavaScript", "Node.js", "REST APIs", "Full-stack Developer", "HTML", "CSS", "TypeScript", "MongoDB"],
    why: "Hands-on crash courses and real full-stack project builds bridging frontend and backend.",
    playlist: "MERN stack builds & modern web tool crash courses",
    url: ytSearchUrl("Traversy Media"),
    level: "Beginner–Mid",
  },
  {
    name: "The Net Ninja",
    handle: "@NetNinja",
    focus: "Structured Playlists",
    tags: ["React", "JavaScript", "Node.js", "Python", "TypeScript", "Tailwind CSS", "Full-stack Developer", "Firebase"],
    why: "Clear step-by-step sequential playlists ideal for learning a framework cleanly from scratch.",
    playlist: "Modern React, Node.js & TypeScript series",
    url: ytSearchUrl("The Net Ninja"),
    level: "Beginner–Mid",
  },
  {
    name: "Web Dev Simplified",
    handle: "@WebDevSimplified",
    focus: "React & JS Mastery",
    tags: ["React", "JavaScript", "TypeScript", "CSS", "Node.js", "Full-stack Developer"],
    why: "Crystal-clear explanations of tricky hooks, state management, and JavaScript mechanics.",
    playlist: "React Hooks, Custom Hooks & clean JS patterns",
    url: ytSearchUrl("Web Dev Simplified"),
    level: "Beginner–Mid",
  },
  {
    name: "Codevolution",
    handle: "@Codevolution",
    focus: "React, Next.js & TS",
    tags: ["React", "TypeScript", "Next.js", "JavaScript", "Full-stack Developer"],
    why: "In-depth TypeScript, React architecture, and Next.js series for production-grade frontends.",
    playlist: "React + TypeScript & Next.js complete series",
    url: ytSearchUrl("Codevolution React TypeScript"),
    level: "Mid–Advanced",
  },
  {
    name: "Academind",
    handle: "@academind",
    focus: "Deep Framework Concepts",
    tags: ["React", "Node.js", "JavaScript", "Full-stack Developer", "SQL", "GraphQL"],
    why: "Explains the mental model and architecture behind modern web frameworks.",
    playlist: "React internals & Node.js backend mechanics",
    url: ytSearchUrl("Academind"),
    level: "Beginner–Mid",
  },
  {
    name: "Corey Schafer",
    handle: "@coreyms",
    focus: "Python & Databases",
    tags: ["Python", "SQL", "Django", "Flask", "Git", "REST APIs", "Full-stack Developer", "Data Scientist"],
    why: "Gold-standard Python tutorials covering OOP, SQLite/PostgreSQL, and clean scripting.",
    playlist: "Python Programming, OOP & SQL tutorials",
    url: ytSearchUrl("Corey Schafer Python"),
    level: "All levels",
  },
  {
    name: "Hussein Nasser",
    handle: "@hnasr",
    focus: "SQL & Backend Internals",
    tags: ["SQL", "PostgreSQL", "REST APIs", "Backend", "Database", "System Design", "Full-stack Developer"],
    why: "Deep dives into database indexing, connection pooling, networking, and backend protocols.",
    playlist: "Database Engineering & Backend Architecture",
    url: ytSearchUrl("Hussein Nasser database"),
    level: "Mid–Advanced",
  },
  {
    name: "Fireship",
    handle: "@Fireship",
    focus: "Fast Tech Overviews",
    tags: ["Docker", "React", "Python", "TypeScript", "Git", "AI", "Cloud", "Full-stack Developer", "Cloud / DevOps Engineer"],
    why: "Ultra-concise '100 Seconds' explainers for rapid awareness before diving into hands-on code.",
    playlist: "100 Seconds of Code & modern stack guides",
    url: ytSearchUrl("Fireship 100 seconds"),
    level: "All levels",
  },
  // System Design
  {
    name: "ByteByteGo",
    handle: "@ByteByteGo",
    focus: "Visual System Design",
    tags: ["System Design", "Backend", "Scaling", "Cloud", "Full-stack Developer", "Cloud / DevOps Engineer", "APIs"],
    why: "Diagrams from the System Design Interview author breaking down caching, queues, and scale.",
    playlist: "Animated large-scale architecture breakdowns",
    url: ytSearchUrl("ByteByteGo system design"),
    level: "Mid–Advanced",
  },
  {
    name: "Gaurav Sen",
    handle: "@gkcs",
    focus: "Architecture Foundations",
    tags: ["System Design", "Backend", "Sharding", "Distributed Systems", "Full-stack Developer"],
    why: "Whiteboard explanations of load balancing, sharding, consistent hashing, and microservices.",
    playlist: "System Design Fundamentals",
    url: ytSearchUrl("Gaurav Sen system design"),
    level: "Mid–Advanced",
  },
  {
    name: "Hello Interview",
    handle: "@hello_interview",
    focus: "Practical Design Prep",
    tags: ["System Design", "Interviews", "Backend", "Full-stack Developer"],
    why: "Step-by-step walkthroughs designed around solving real architecture problems clearly.",
    playlist: "System design deep dives & interview breakdowns",
    url: ytSearchUrl("Hello Interview system design"),
    level: "Mid–Advanced",
  },
  // DSA & Interview Prep
  {
    name: "take U forward (Striver)",
    handle: "@takeUforward",
    focus: "DSA & Placement Prep",
    tags: ["DSA", "Data structures", "Algorithms", "C++", "Java", "Python", "Interviews", "Full-stack Developer"],
    why: "Structured A2Z DSA and SDE Sheet walkthroughs moving cleanly from brute force to optimal.",
    playlist: "Striver A2Z DSA Course & Dynamic Programming",
    url: ytSearchUrl("take U forward Striver DSA"),
    level: "All levels",
  },
  {
    name: "Abdul Bari",
    handle: "@abdul_bari",
    focus: "Algorithm Intuition",
    tags: ["DSA", "Data structures", "Algorithms", "Math", "Computer Science"],
    why: "Unmatched clarity on algorithmic intuition, recursion, graphs, and time complexity.",
    playlist: "Algorithms & Data Structures complete theory",
    url: ytSearchUrl("Abdul Bari algorithms"),
    level: "Beginner–Mid",
  },
  {
    name: "NeetCode",
    handle: "@NeetCode",
    focus: "Pattern-Based Coding",
    tags: ["DSA", "Algorithms", "LeetCode", "Python", "Interviews"],
    why: "Clean visual pattern breakdowns (Two Pointers, Sliding Window, Trees, Graphs).",
    playlist: "NeetCode 150 pattern-based solutions",
    url: ytSearchUrl("NeetCode"),
    level: "Mid–Advanced",
  },
  // ML, AI, Data Science
  {
    name: "StatQuest with Josh Starmer",
    handle: "@statquest",
    focus: "ML & Statistics Visually",
    tags: ["Statistics", "Machine Learning", "PyTorch", "Python", "Data Science", "Data Scientist", "Machine Learning Engineer"],
    why: "Breaks complex probability, regression, and deep learning math into memorable visual steps.",
    playlist: "Machine Learning, Statistics & Neural Networks",
    url: ytSearchUrl("StatQuest"),
    level: "Beginner–Mid",
  },
  {
    name: "3Blue1Brown",
    handle: "@3blue1brown",
    focus: "Math & Neural Intuition",
    tags: ["Machine Learning", "Linear Algebra", "Deep Learning", "Math", "Data Scientist", "Machine Learning Engineer"],
    why: "Stunning visual intuition for neural networks, transformers, and linear algebra.",
    playlist: "Deep Learning & Essence of Linear Algebra",
    url: ytSearchUrl("3Blue1Brown neural networks"),
    level: "All levels",
  },
  {
    name: "Andrej Karpathy",
    handle: "@AndrejKarpathy",
    focus: "LLMs & Deep Learning",
    tags: ["PyTorch", "Deep Learning", "AI", "Machine Learning", "NLP", "Machine Learning Engineer"],
    why: "Builds neural nets and GPT-style transformers completely from scratch with deep clarity.",
    playlist: "Neural Networks: Zero to Hero",
    url: ytSearchUrl("Andrej Karpathy zero to hero"),
    level: "Mid–Advanced",
  },
  {
    name: "Krish Naik",
    handle: "@krishnaik06",
    focus: "End-to-End ML & GenAI",
    tags: ["Machine Learning", "Data Science", "NLP", "MLOps", "Python", "PyTorch", "Data Scientist", "Machine Learning Engineer"],
    why: "Practical end-to-end ML, deep learning, deployment, and Generative AI project tutorials.",
    playlist: "Complete Machine Learning & MLOps playlists",
    url: ytSearchUrl("Krish Naik machine learning"),
    level: "All levels",
  },
  {
    name: "CampusX",
    handle: "@campusx-official",
    focus: "Data Science & Projects",
    tags: ["Data Science", "Machine Learning", "Python", "SQL", "Statistics", "Data Scientist", "Machine Learning Engineer"],
    why: "Highly structured conceptual depth paired with practical feature engineering projects.",
    playlist: "100 Days of Machine Learning & Deep Learning",
    url: ytSearchUrl("CampusX 100 days of machine learning"),
    level: "Beginner–Mid",
  },
  // Cloud & DevOps
  {
    name: "TechWorld with Nana",
    handle: "@TechWorldwithNana",
    focus: "Docker, K8s & DevOps",
    tags: ["Docker", "Kubernetes", "DevOps", "CI/CD", "Terraform", "Cloud", "AWS", "Cloud / DevOps Engineer", "Full-stack Developer"],
    why: "Animated, crystal-clear guides making Docker, Kubernetes, and CI/CD pipelines effortless.",
    playlist: "Docker, Kubernetes & DevOps Bootcamp courses",
    url: ytSearchUrl("TechWorld with Nana Docker"),
    level: "All levels",
  },
  {
    name: "KodeKloud",
    handle: "@KodeKloud",
    focus: "Hands-On Cloud Labs",
    tags: ["Kubernetes", "Docker", "Terraform", "Linux", "AWS", "DevOps", "Cloud / DevOps Engineer"],
    why: "Lab-driven tutorials tailored for cloud tooling and certification mastery.",
    playlist: "Kubernetes, Linux & Terraform crash courses",
    url: ytSearchUrl("KodeKloud"),
    level: "Beginner–Mid",
  },
  {
    name: "NetworkChuck",
    handle: "@NetworkChuck",
    focus: "Linux, Cloud & Networking",
    tags: ["Linux", "Networking", "AWS", "Cybersecurity", "Python", "Docker", "Cloud / DevOps Engineer", "Cybersecurity Analyst"],
    why: "High-energy beginner-friendly walkthroughs for Linux, networking, and cloud basics.",
    playlist: "Linux for Hackers, Networking & Cloud basics",
    url: ytSearchUrl("NetworkChuck"),
    level: "Beginner",
  },
  // UI/UX Design
  {
    name: "Jesse Showalter",
    handle: "@JesseShowalter",
    focus: "UI/UX & Design Systems",
    tags: ["Figma", "UI/UX", "Design Systems", "Wireframing", "UI/UX Designer"],
    why: "Engaging lessons on UI/UX foundations, wireframing, Figma, and product craft.",
    playlist: "Figma masterclasses & UI/UX fundamentals",
    url: ytSearchUrl("Jesse Showalter UI UX Figma"),
    level: "All levels",
  },
  {
    name: "Mizko",
    handle: "@Mizko",
    focus: "Product UX Strategy",
    tags: ["Figma", "UI/UX", "User Research", "Prototyping", "UI/UX Designer"],
    why: "Practical Figma workflows paired with UX research, design systems, and career strategy.",
    playlist: "Professional Figma & UX portfolio strategy",
    url: ytSearchUrl("Mizko Figma UX"),
    level: "Mid–Advanced",
  },
  {
    name: "DesignCourse",
    handle: "@DesignCourse",
    focus: "UI Design + Frontend",
    tags: ["UI/UX", "CSS", "Tailwind CSS", "Figma", "React", "UI/UX Designer", "Full-stack Developer"],
    why: "Bridges visual UI design directly with React, CSS, and frontend implementation.",
    playlist: "UI design fundamentals & frontend builds",
    url: ytSearchUrl("DesignCourse Gary Simon"),
    level: "All levels",
  },
  // Cybersecurity
  {
    name: "The Cyber Mentor",
    handle: "@TCMSecurityAcademy",
    focus: "Ethical Hacking",
    tags: ["Cybersecurity", "Pentesting", "Networking", "Security", "Cybersecurity Analyst"],
    why: "Practical network penetration testing and real-world ethical hacking methodology.",
    playlist: "Practical Ethical Hacking full course",
    url: ytSearchUrl("The Cyber Mentor ethical hacking"),
    level: "Beginner–Mid",
  },
  {
    name: "John Hammond",
    handle: "@_JohnHammond",
    focus: "Threat Analysis & CTFs",
    tags: ["Cybersecurity", "CTFs", "Malware", "Security", "Python", "Cybersecurity Analyst"],
    why: "Detail-oriented CTF walkthroughs and malware analysis showing how analysts think.",
    playlist: "CTF walkthroughs & threat research",
    url: ytSearchUrl("John Hammond cybersecurity"),
    level: "Mid–Advanced",
  },
  {
    name: "Professor Messer",
    handle: "@professormesser",
    focus: "Security+ & Network+",
    tags: ["Cybersecurity", "Networking", "Security+", "CompTIA", "Cybersecurity Analyst"],
    why: "Comprehensive, standards-aligned free libraries for Security+ and Network+ prep.",
    playlist: "CompTIA Security+ & Network+ full series",
    url: ytSearchUrl("Professor Messer Security+"),
    level: "Beginner–Mid",
  },
  // Product Management
  {
    name: "Lenny's Podcast",
    handle: "@LennysPodcast",
    focus: "Product Strategy & Growth",
    tags: ["Product Management", "Product Manager", "Growth", "Strategy", "Metrics"],
    why: "Candid tactical interviews with senior product leaders on PMF, growth, and leadership.",
    playlist: "Product leadership & growth deep dives",
    url: ytSearchUrl("Lenny's Podcast product management"),
    level: "All levels",
  },
  {
    name: "Product School",
    handle: "@ProductSchool",
    focus: "PM Fundamentals",
    tags: ["Product Management", "Product Manager", "Roadmaps", "User Research"],
    why: "ProductCon sessions and talks from product managers at top global tech companies.",
    playlist: "Product management fundamentals & ProductCon",
    url: ytSearchUrl("Product School channel"),
    level: "Beginner–Mid",
  },
  {
    name: "Exponent",
    handle: "@tryexponent",
    focus: "PM & Tech Interviews",
    tags: ["Product Management", "Product Manager", "Interviews", "System Design"],
    why: "Realistic product-sense, analytical, and behavioral mock interviews.",
    playlist: "Mock PM interviews & career roadmaps",
    url: ytSearchUrl("Exponent product management interview"),
    level: "All levels",
  },
];

export function findChannelsForQuery(query = "", limit = 6) {
  const q = String(query).trim().toLowerCase();
  if (!q) return YOUTUBE_CHANNELS.slice(0, limit);
  const scored = YOUTUBE_CHANNELS.map((ch) => {
    const hay = `${ch.name} ${ch.focus} ${ch.why} ${ch.tags.join(" ")}`.toLowerCase();
    let score = 0;
    if (ch.tags.some((t) => t.toLowerCase() === q)) score += 6;
    if (ch.tags.some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase()))) score += 4;
    if (hay.includes(q)) score += 2;
    return { ch, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.ch);

  return scored.slice(0, limit);
}

export function getChannelsForGoal(goal = "", limit = 6) {
  const hits = findChannelsForQuery(goal, limit);
  if (hits.length >= 3) return hits;
  const fallback = YOUTUBE_CHANNELS.filter((c) => !hits.includes(c)).slice(0, limit - hits.length);
  return [...hits, ...fallback];
}

export function getChannelsForSkills(skills = [], limit = 6) {
  const lower = skills.map((s) => String(s).toLowerCase()).filter(Boolean);
  if (!lower.length) return YOUTUBE_CHANNELS.slice(0, limit);
  return [...YOUTUBE_CHANNELS]
    .map((ch) => {
      const matches = ch.tags.filter((t) =>
        lower.some((s) => t.toLowerCase().includes(s) || s.includes(t.toLowerCase()))
      ).length;
      return { ch, matches };
    })
    .filter((x) => x.matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, limit)
    .map((x) => x.ch);
}
