export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
}

export interface Skill {
  category: string;
  items: string[];
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  duration: string;
  description: string[];
  technologies: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  type: "talk" | "award" | "competition";
  link?: string;
  event?: string;
  year?: string;
  details?: string;
  icon: string;
}

export interface PersonalInfo {
  name: string;
  title: string;
  bio: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  twitter: string;
  profileImageUrl: string | null;
}

export const personalInfo: PersonalInfo = {
  name: "Yashpreet Bathla",
  title: "Senior Software Engineer at ClickHouse",
  bio: "Passionate Software Engineer with a knack for building blazing-fast, beautiful, and scalable user interfaces. I specialize in React, TypeScript, and modern UI architecture. I love clean code, scalable design systems, and driving meaningful product decisions.",
  location: "Bangalore, India",
  email: "yashpreetbathla@gmail.com",
  linkedin: "https://www.linkedin.com/in/yashpreetbathla/",
  github: "https://github.com/yashpreetbathla",
  twitter: "https://x.com/yashpreetOnX",
  profileImageUrl: null,
};

export const achievements: Achievement[] = [
  {
    id: "5",
    title: "React Advanced London Speaker",
    description:
      "Spoke at React Advanced London on \"Stop Testing the DOM: AI & Accessibility for Resilient React Test Automation\".",
    type: "talk",
    event: "React Advanced London · GitNation",
    link: "https://gitnation.com/contents/stop-testing-the-dom-ai-accessibility-for-resilient-react-test-automation",
    details:
      "Showed how driving tests from the accessibility tree, with AI help, keeps React test automation resilient instead of tied to the DOM.",
    icon: "🎤",
  },
  {
    id: "1",
    title: "React Nexus Speaker",
    description:
      "Delivered a talk on innovative approaches to CSR, SSR, and server components in modern web applications",
    type: "talk",
    event: "React Nexus",
    link: "https://www.youtube.com/watch?v=Dyu3h06Sy1A&t=18s&ab_channel=reactify",
    details:
      "Explored cutting-edge rendering strategies and their impact on web performance and user experience",
    icon: "🎤",
  },
  {
    id: "2",
    title: "Google DevFest Delhi Speaker",
    description:
      "Presented 'From Client to Server: But Why?' exploring the role of SSR in enhancing user experiences",
    type: "talk",
    event: "Google DevFest Delhi 2024",
    link: "https://gdg.community.dev/events/details/google-gdg-new-delhi-presents-devfest-new-delhi-2024/cohost-gdg-new-delhi",
    details:
      "Deep dive into server-side rendering benefits and implementation strategies for modern web applications",
    icon: "🎙️",
  },
  {
    id: "3",
    title: "Superstar Engineer Award",
    description:
      "Recognized for exceptional engineering contributions and leadership at Tessell",
    type: "award",
    event: "Tessell",
    year: "2024",
    details:
      "Single-handedly revitalized the outdated DEMO website, aligning it with the Tessell App. Devised a novel coding architecture enabling seamless addition of new features within a day. Implemented Service Details page for Vector DB services with configurable UI framework. Actively engages in PR reviews, addresses critical staging and production bugs, and provides valuable assistance to team members.",
    icon: "🏆",
  },
  {
    id: "4",
    title: "Social Geek Award",
    description:
      "Recognized for outstanding social and technical contributions during tenure at Yugabyte",
    type: "award",
    event: "Yugabyte Annual Award Function",
    year: "2023",
    details:
      "Awarded for exceptional collaboration, knowledge sharing, and positive impact on team culture",
    icon: "🏅",
  },
];

export const projects: Project[] = [
  {
    id: "10",
    title: "PG X-Ray",
    description:
      "See what every SQL statement does inside Postgres. A real Postgres compiled to WebAssembly runs in your browser, and an animated guided tour shows the 8 KB heap page, each tuple's xmin/xmax, HOT chains, btree entries, the visibility map and the exact WAL records every statement writes. No server, no install.",
    technologies: ["PostgreSQL", "PGlite (WASM)", "React", "TypeScript", "Framer Motion"],
    imageUrl: "",
    liveUrl: "https://yashpreetbathla.github.io/pg-xray/",
    githubUrl: "https://github.com/yashpreetbathla/pg-xray",
    featured: true,
  },
  {
    id: "8",
    title: "UI Sheet",
    description:
      "The Striver's sheet for frontend engineers — 100+ curated questions on HTML/CSS, JavaScript, React, and System Design. Features Notion-like answers, cheat sheets, progress tracking via localStorage, JS output reveal UX, and company tags.",
    technologies: [
      "Next.js 15",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "Vercel",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&h=400&fit=crop",
    liveUrl: "https://uisheet.com",
    githubUrl: "https://github.com/yashpreetbathla/frontend-interview-prep",
    featured: true,
  },
  {
    id: "7",
    title: "MCP Accessibility Bridge",
    description:
      "Open-source MCP server that connects Claude Desktop to Chrome via CDP, exposing the full ARIA accessibility tree. Ask Claude in plain English — get production-ready Playwright, Selenium, Cypress, and WebdriverIO selectors instantly. Published on npm.",
    technologies: [
      "TypeScript",
      "Node.js",
      "Chrome CDP",
      "Playwright",
      "MCP",
      "puppeteer-core",
      "Zod",
    ],
    imageUrl:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop",
    liveUrl: "https://www.npmjs.com/package/mcp-accessibility-bridge",
    githubUrl: "https://github.com/yashpreetbathla/mcp-accessibility-bridge",
    featured: true,
  },
  {
    id: "6",
    title: "InkLayer – Chrome Annotation Extension",
    description:
      "A Chrome Extension (Manifest V3) that overlays a full-page ink canvas on any webpage. Draw freehand, add shapes and arrows, then save or copy a composited screenshot with annotations.",
    technologies: ["Chrome Extension", "JavaScript", "Canvas API", "Manifest V3", "HTML/CSS"],
    imageUrl:
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600&h=400&fit=crop",
    githubUrl: "https://github.com/yashpreetbathla/InkLayer",
    featured: true,
  },
  {
    id: "9",
    title: "Cypress MCP",
    description:
      "An open-source Model Context Protocol server that turns Cypress into AI-usable tools — Claude, Cursor or VS Code can run tests and get structured pass/fail results, read and write specs from natural language, snapshot pages via the ARIA accessibility tree, and drive a browser.",
    technologies: ["TypeScript", "MCP", "Cypress", "Playwright", "Vitest"],
    imageUrl: "",
    githubUrl: "https://github.com/yashpreetbathla/cypress-mcp",
    featured: true,
  },];

export const skills: Skill[] = [
  {
    category: "Languages & Frameworks",
    items: [
      "JavaScript",
      "TypeScript",
      "HTML5",
      "CSS3",
      "React",
      "Redux",
      "Node.js",
    ],
  },
  {
    category: "Styling & UI",
    items: [
      "Tailwind CSS",
      "Material UI",
      "DaisyUI",
      "SASS",
      "Responsive Design",
    ],
  },
  {
    category: "Testing & Tools",
    items: ["Jest", "Playwright", "Cypress", "Cucumber", "MCP", "Chrome CDP", "Webpack", "Vite", "Git"],
  },
  {
    category: "APIs & Database",
    items: [
      "REST APIs",
      "GraphQL",
      "PostgreSQL",
      "MongoDB",
      "Socket.IO",
      "OpenAPI",
    ],
  },
];

export const experiences: Experience[] = [
  {
    id: "0",
    company: "ClickHouse",
    position: "Senior Software Engineer · Managed Postgres",
    duration: "Apr 2026 - Present",
    description: [
      "If you've clicked something in the Managed Postgres console or called its OpenAPI, there's a good chance I helped build it — obsessed with making a database feel effortless: fast to start, safe to run, easy to watch, and one click from analytics.",
      "RBAC: fine-grained access across the console and the API.",
      "WalShadow: real-time Postgres → ClickHouse replication.",
      "Multicloud: Managed Postgres on AWS and GCP.",
      "Observability: monitoring, Query Insights, logs and live data-flow views.",
      "Onboarding: sample data and guided setup, from signup to first query.",
      "Integrations: Vercel, plus audit logs, deletion protection and admin tooling.",
      "Next up: Postgres that branches like Git.",
    ],
    technologies: [
      "React",
      "TypeScript",
      "Node.js",
      "Go",
      "PostgreSQL",
      "ClickHouse",
      "OpenAPI",
      "AWS",
      "GCP",
    ],
  },
  {
    id: "1",
    company: "Tessell",
    position: "Senior Member of Technical Staff",
    duration: "Apr 2023 - Mar 2026",
    description: [
      "Led end-to-end frontend initiatives, guiding teams to deliver scalable, high-performance UI systems while mentoring engineers and driving technical growth through design and code reviews.",
      "Built Tessell's config-driven demo platform from scratch, simulating real database workflows and auto-syncing with main product features; reduced demo infra cost $40,000 → $1/month and enabled deterministic, glitch-free demos for customers, Sales, Marketing, and Leadership.",
      "Developed a common NPM library for Tessell, standardizing UI components and utilities, improving code reuse, and optimizing re-renders to deliver a more responsive and performant application.",
      "Designed a scalable UI testing infrastructure using Playwright + AI (MCP)-generated test flows, achieving complete critical path coverage in 2 days and enabling high-confidence releases in production CI.",
      "Strengthened runtime reliability by introducing centralized Axios interceptors, consistent error normalization, and structured retry handling in the network layer; independently reduced initial load time by 40% through CDN offloading, tree-shaking, and route-level code splitting.",
      "Authored Cursor AI coding rules capturing architectural patterns and best practices, allowing engineers to generate production-aligned code and significantly reducing repetitive review feedback.",
    ],
    technologies: [
      "React",
      "TypeScript",
      "Node.js",
      "Playwright",
      "Axios",
      "NPM",
      "AI/MCP",
    ],
  },
  {
    id: "2",
    company: "Yugabyte",
    position: "Software Engineer",
    duration: "Oct 2022 - Apr 2023",
    description: [
      "Implemented Role-based access control across YBM Cloud UI",
      "Developed an intuitive promo-code engine integrated with the CMS and frontend",
    ],
    technologies: ["React", "TypeScript", "GraphQL", "REST APIs"],
  },
  {
    id: "3",
    company: "Microsoft",
    position: "Software Engineer",
    duration: "Aug 2021 - Oct 2022",
    description: [
      "Rewrote legacy tools for the Volume Licensing Platform with React + Redux",
      "Set up live monitoring dashboards for production metrics",
      "Proactively handled production bugs as part of the on-call engineering team",
      "Collaborated with cross-functional teams to deliver high-quality solutions",
    ],
    technologies: ["React", "Redux", "TypeScript", ".NET", "Azure"],
  },
  {
    id: "4",
    company: "Amazon",
    position: "Software Development Engineer Intern",
    duration: "Jan 2021 - Jul 2021",
    description: [
      "Worked with Prime Videos X-Ray Team on sports visualization for rugby and football",
      "Designed and implemented notification system for CVAT job creation using AWS CDK, SNS, Lambda, and Slack/Chime bot",
      "Created document for better understanding of CVAT and implemented multiple functionalities in the open source tool",
      "Built a generic player component with pluggable and extendable design using ReactJS that provides functionality of changing scrubbing speed and key binding",
    ],
    technologies: ["React", "Redux"],
  },
  {
    id: "5",
    company: "ShareChat",
    position: "Software Development Engineer Intern",
    duration: "Sep 2020 - Dec 2020",
    description: [
      "Worked with web creation pod team responsible for developing and maintaining Jeet11 app",
      "Implemented features and services for CMS tools internal to organization",
      "Followed best practices like TDD and maintained high quality code for 100K production users",
    ],
    technologies: ["React", "Redux", "Next.js"],
  },
];
