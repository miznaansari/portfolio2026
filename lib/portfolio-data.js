// Single source for everything the public site says about Mizna.
// Pages and scenes read from here, so a fact only has to change once.

export const profile = {
  name: "Mohd Mizna Ansari",
  role: "Full Stack Developer",
  tagline: "Building Scalable, Production-Ready Web Applications",
  location: "Mau, Uttar Pradesh",
  email: "miznaansari@gmail.com",
  linkedin: "https://www.linkedin.com/in/miznaansari",
  summary:
    "Full Stack Developer with 1+ year of experience and 6 months of frontend internship experience. Skilled in Next.js, React, Node.js, Prisma, MySQL, Redis, and BullMQ. Passionate about architecting scalable systems and delivering responsive, user-friendly digital products.",
};

// `core` drives the WebGL object while the chapter is on screen. See CoreObject.
export const projects = [
  {
    id: "monthlymoney",
    title: "MonthlyMoney",
    subtitle: "AI money assistant for salaried India",
    category: "Full Stack / FinTech",
    date: "June 2026",
    description:
      "Groups every rupee by merchant, compares salary cycles and reads receipts, so you can see what to cut in seconds. Built with Next.js and Prisma, with transaction management and a responsive interface.",
    stack: ["Next.js", "Prisma", "MySQL", "Tailwind CSS"],
    liveUrl: "https://epassbook-nextjs.vercel.app/",
    image: "/generated/monthlymoney.webp",
    portrait: "/generated/monthlymoney-portrait.webp",
    core: { amp: 0.05, freq: 1.1, twist: 0, squash: 0.95, band: 0.13, bandAxis: 0, hue: 0 },
  },
  {
    id: "shieldking",
    title: "ShieldKing",
    subtitle: "Full-stack e-commerce website",
    category: "E-Commerce",
    date: "March 2026",
    description:
      "A full-stack e-commerce platform built with Next.js: product browsing, cart, orders, authentication and product management, with order tracking and responsive interfaces.",
    stack: ["Next.js", "React", "E-Commerce", "Authentication", "Tailwind CSS"],
    liveUrl: "https://shieldking.com.au/",
    image: "/generated/shieldking.webp",
    portrait: "/generated/shieldking-portrait.webp",
    core: { amp: 0.08, freq: 1.4, twist: 1.9, squash: 1.45, hue: 0.12 },
  },
  {
    id: "alienmail",
    title: "AlienMail",
    subtitle: "High-volume email delivery and queue engine",
    category: "Backend & Queues / Infrastructure",
    date: "December 2025",
    description:
      "High-volume email delivery and automated queue processing. Engineered with Next.js, Prisma, Redis and BullMQ for asynchronous job scheduling, template rendering and resilient background mail pipelines.",
    stack: ["Next.js", "Prisma", "Redis", "BullMQ", "Node.js", "Tailwind CSS"],
    liveUrl: "https://alienmail.io/",
    image: "/generated/alienmail.webp",
    portrait: "/generated/alienmail-portrait.webp",
    core: { amp: 0.16, freq: 1.9, twist: 0.2, spike: 0.6, hue: -0.08 },
  },
  {
    id: "spotify",
    title: "Spotify Clone",
    subtitle: "Audio streaming web player",
    category: "Frontend UI / Audio Player",
    date: "May 2025",
    description:
      "An audio streaming player built with React: playback controls, playlist selection, an interactive seekbar, volume control, responsive album grids and pure client-side state handling.",
    stack: ["React", "JavaScript", "HTML5", "CSS3", "Audio Player"],
    liveUrl: "https://clonespotify-navy.vercel.app/",
    image: "/generated/spotify.webp",
    portrait: "/generated/spotify-portrait.webp",
    core: { amp: 0.3, freq: 1.6, twist: 0, band: 0.16, bandAxis: 1, hue: 0.2 },
  },
  {
    id: "ekmc",
    title: "EKMC Restaurant Terminal",
    subtitle: "Offline-first POS and kitchen terminal",
    category: "Enterprise / Offline-First POS",
    date: "April 2025",
    organization: "A2D Eats Pvt. Ltd.",
    description:
      "Kitchen and order management terminal developed for A2D Eats Pvt. Ltd. React and IndexedDB give it zero-latency local caching, offline-first reliability and real-time order sync with backend APIs.",
    stack: ["React", "IndexedDB", "REST APIs", "MUI", "Client Storage"],
    liveUrl: "https://ekmc.a2deats.com/",
    image: "/generated/ekmc.webp",
    portrait: "/generated/ekmc-portrait.webp",
    core: { amp: 0.05, freq: 1.2, twist: 0.35, squash: 0.95, cube: 0.95, hue: -0.16 },
  },
  {
    id: "chatwithfriend",
    title: "ChatWithFriend",
    subtitle: "Real-time messaging application",
    category: "Full Stack / MERN Real-Time",
    date: "January 2025",
    description:
      "Full-stack real-time messaging on the MERN stack. MongoDB, Express, React and Node.js with instant room connections, live message feeds, user authentication and responsive communication channels.",
    stack: ["MERN Stack", "MongoDB", "Express.js", "React", "Node.js"],
    liveUrl: "https://chatwithfriend.vercel.app/",
    image: "/generated/chatwithfriend.webp",
    portrait: "/generated/chatwithfriend-portrait.webp",
    core: { amp: 0.1, freq: 1.3, twist: 0, split: 0.9, hue: 0.06 },
  },
];

// Oldest first: the timeline is drawn in the order it happened.
export const experience = [
  {
    id: "a2d-intern",
    role: "Frontend Developer Intern",
    company: "A2D Eats Pvt. Ltd.",
    type: "Internship",
    period: "Apr 2025 – Sep 2025",
    points: [
      "Built responsive and user-friendly interfaces using React.js and MUI.",
      "Integrated REST APIs and managed frontend data with IndexedDB.",
      "Worked on production-oriented frontend features and collaborated on application development.",
    ],
    stack: ["React.js", "MUI", "REST APIs", "IndexedDB", "JavaScript"],
  },
  {
    id: "a2d-fullstack",
    role: "Full Stack Developer",
    company: "A2D Eats Pvt. Ltd.",
    type: "Full-Time",
    period: "Oct 2025 – Present",
    isCurrent: true,
    points: [
      "Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL.",
      "Develop responsive user interfaces and integrate frontend applications with backend APIs.",
      "Use BullMQ for background jobs and asynchronous processing of high-volume tasks.",
    ],
    stack: ["Next.js", "React", "Prisma", "MySQL", "BullMQ", "Redis"],
  },
];

// `uses` lists the project ids whose stack (above) includes the skill.
export const skills = [
  {
    group: "Frontend",
    items: [
      { name: "Next.js", uses: ["monthlymoney", "shieldking", "alienmail"] },
      { name: "React.js", uses: ["shieldking", "spotify", "ekmc", "chatwithfriend"] },
      { name: "Tailwind CSS", uses: ["monthlymoney", "shieldking", "alienmail"] },
      { name: "JavaScript", uses: ["spotify"] },
      { name: "MUI", uses: ["ekmc"] },
      { name: "HTML5", uses: ["spotify"] },
      { name: "CSS3", uses: ["spotify"] },
    ],
  },
  {
    group: "Backend & queues",
    items: [
      { name: "Node.js", uses: ["alienmail", "chatwithfriend"] },
      { name: "Redis", uses: ["alienmail"] },
      { name: "BullMQ", uses: ["alienmail"] },
      { name: "Express.js", uses: ["chatwithfriend"] },
      { name: "REST APIs", uses: ["ekmc"] },
    ],
  },
  {
    group: "Data & cloud",
    items: [
      { name: "Prisma ORM", uses: ["monthlymoney", "alienmail"] },
      { name: "MySQL", uses: ["monthlymoney"] },
      { name: "MongoDB", uses: ["chatwithfriend"] },
      { name: "IndexedDB", uses: ["ekmc"] },
      { name: "Cloudflare R2", uses: [] },
      { name: "OneSignal", uses: [] },
      { name: "GitHub", uses: [] },
      { name: "Vercel", uses: [] },
    ],
  },
];

export const languages = ["Hindi (Native)", "English (Professional)"];

export const education = [
  {
    score: 8.01,
    decimals: 2,
    suffix: "",
    unit: "CGPA",
    degree: "B.Tech in Computer Science and Engineering",
    institution: "Prasad Institute of Technology, Jaunpur (AKTU)",
    period: "Aug 2022 – July 2025",
  },
  {
    score: 82,
    decimals: 0,
    suffix: "%",
    unit: "Percentage",
    degree: "Diploma in Computer Science and Engineering",
    institution: "Prasad Polytechnic, Jaunpur (BTEUP)",
    period: "Aug 2019 – July 2022",
  },
  {
    score: 10,
    decimals: 0,
    suffix: "",
    unit: "CGPA",
    degree: "Class X (Matriculation)",
    institution: "Smt Ramrati Devi Sr Sec School, Mau (CBSE)",
    period: "Apr 2016 – Mar 2017",
  },
];

const hostOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
};

// Projects added from the admin panel, minus the ones already listed above.
// Matched on the live URL because a title can change (E-Passbook became MonthlyMoney).
export function extraProjects(records) {
  if (!Array.isArray(records)) return [];
  const hosts = new Set(projects.map((p) => hostOf(p.liveUrl)));
  const titles = new Set(projects.map((p) => p.title.toLowerCase()));
  return records
    .filter((r) => !hosts.has(hostOf(r.liveUrl)) && !titles.has((r.title || "").toLowerCase()))
    .map((r) => ({
      id: r.slug || r.id,
      title: r.title,
      subtitle: r.shortDesc || r.category,
      category: r.category,
      date: "",
      description: r.description,
      stack: Array.isArray(r.techStack) ? r.techStack : [],
      liveUrl: r.liveUrl,
      githubUrl: r.githubUrl,
      image: r.thumbnail,
    }));
}
