import type { SiteContent } from "./content-schema";

/**
 * Seed content. Used the first time the site runs (before anything is saved in the admin panel)
 * and as the fallback if the database is unreachable. After that, edit content at /admin.
 */
export const defaultContent: SiteContent = {
  profile: {
    name: "Aaditya Sharma",
    initials: "AS",
    title: "Full Stack Developer (MERN)",
    location: "Delhi, India",
    timezone: "Asia/Kolkata",
    headline: "I build fast, clean web apps that solve real business problems.",
    intro:
      "Full stack developer working across React.js, Next.js, Node.js and MongoDB, from database schema to the last pixel of the UI.",
    rotatingRoles: ["React.js", "Next.js", "Node.js", "MongoDB"],
    resumeUrl: "/Aaditya_Sharma_Resume.pdf",
    openToWork: true,
    availability: "Open to full-time roles & freelance",
  },
  about: {
    statement:
      "I care about software that works for the business behind it: fast pages, clear code, and interfaces people understand on the first try.",
    summary:
      "Full Stack Developer with hands-on experience building and deploying production web applications using React.js, Next.js, TypeScript, Node.js, Express.js and MongoDB. Skilled in designing REST APIs, database schemas, state management and responsive UIs, with a focus on clean, maintainable code and real-world business use cases.",
    stats: [
      { value: 2, suffix: "+", text: "", label: "Years building web apps" },
      { value: 4, suffix: "", text: "", label: "Featured projects" },
      { value: 2, suffix: "", text: "", label: "Companies" },
      { value: null, suffix: "", text: "BCA", label: "Pursuing at IGNOU" },
    ],
  },
  services: [
    { title: "Full-stack web apps", description: "MERN and Next.js apps with authentication, carts, checkout flows and clean REST APIs." },
    { title: "Business websites", description: "Fast, responsive production sites structured for clarity and local lead generation." },
    { title: "Admin dashboards", description: "CRUD modules and dashboards so teams can manage content and data without code changes." },
    { title: "APIs & data modelling", description: "Express.js services, Mongoose schemas and MVC architecture that stay maintainable." },
  ],
  skills: [
    { group: "Languages", icon: "code", items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3", "SQL", "PHP"] },
    { group: "Frontend", icon: "monitor", items: ["React.js", "Next.js", "Redux Toolkit", "Tailwind CSS", "Shadcn UI", "Bootstrap", "GSAP", "Responsive Design"] },
    { group: "Backend", icon: "server", items: ["Node.js", "Express.js", "REST APIs", "Authentication", "MVC Architecture"] },
    { group: "Database", icon: "database", items: ["MongoDB", "Mongoose", "SQL"] },
    { group: "Tools", icon: "wrench", items: ["Git", "GitHub", "Postman", "Vite", "VS Code", "Vercel", "Render"] },
  ],
  projects: [
    {
      slug: "fashion-ecommerce",
      title: "Fashion E-Commerce Platform",
      tagline: "Full-stack store with catalogue, cart, checkout and authentication.",
      year: "",
      role: "Full-stack",
      description: [
        "A full-stack fashion store with a product catalogue, shopping cart, checkout workflow and user authentication.",
        "Redux Toolkit manages global cart and user state on the client, while Express REST APIs with Mongoose models handle products, users and orders. The frontend is deployed on Vercel with a responsive, mobile-first UI.",
      ],
      highlights: [
        "Redux Toolkit for global cart and user state",
        "Express REST APIs with Mongoose models for products, users and orders",
        "Checkout workflow and user authentication",
        "Responsive mobile-first UI, frontend deployed on Vercel",
      ],
      tech: ["Next.js", "Express.js", "MongoDB", "Redux Toolkit", "Tailwind CSS"],
      category: "Full-Stack",
      live: "#",
      github: "#",
      image: "",
      gradient: ["#E8955A", "#9C4421"],
      mockUrl: "store.app",
      featured: true,
      visible: true,
    },
    {
      slug: "mrtechycool",
      title: "MRTECHYCOOL",
      tagline: "Live business website for an LED TV repair, CCTV and AC service company.",
      year: "",
      role: "Frontend",
      description: [
        "A live production website for a local LED TV repair, CCTV installation and AC repair business.",
        "Built with Next.js 16 and TypeScript for type safety, using Shadcn UI for reusable, accessible components. Service pages are structured for clarity and local lead generation.",
      ],
      highlights: [
        "Live production site for a real local business",
        "TypeScript for type safety across the codebase",
        "Shadcn UI for reusable, accessible components",
        "Service pages structured for clarity and local lead generation",
      ],
      tech: ["Next.js 16", "React", "TypeScript", "Tailwind CSS", "Shadcn UI"],
      category: "Frontend",
      live: "#",
      github: "#",
      image: "",
      gradient: ["#4F8A8B", "#16302F"],
      mockUrl: "mrtechycool.in",
      featured: true,
      visible: true,
    },
    {
      slug: "airbnb-clone",
      title: "Airbnb Clone",
      tagline: "Property rental platform with complete CRUD for listings.",
      year: "",
      role: "Full-stack",
      description: [
        "A full-stack property rental platform with complete CRUD for listings.",
        "Follows an MVC structure with server-side rendering through EJS, Mongoose schemas for data and Express routing.",
      ],
      highlights: ["Complete CRUD for property listings", "MVC architecture", "Server-side rendering with EJS", "Mongoose schemas and Express routing"],
      tech: ["Node.js", "Express.js", "MongoDB", "EJS", "Tailwind CSS"],
      category: "Full-Stack",
      live: "#",
      github: "#",
      image: "",
      gradient: ["#D9576B", "#5E2030"],
      mockUrl: "stays.app",
      featured: false,
      visible: true,
    },
    {
      slug: "myntra-clone",
      title: "Myntra Clone",
      tagline: "Responsive fashion e-commerce frontend built from reusable components.",
      year: "",
      role: "Frontend",
      description: [
        "A responsive fashion e-commerce frontend built with React and Vite.",
        "Composed from reusable components, with a product listing experience that adapts across screen sizes.",
      ],
      highlights: ["Reusable React components", "Product listing UI", "Responsive layout", "Fast Vite tooling"],
      tech: ["React.js", "Vite", "CSS"],
      category: "Frontend",
      live: "#",
      github: "#",
      image: "",
      gradient: ["#8A6BBE", "#2E1F4A"],
      mockUrl: "fashion.app",
      featured: false,
      visible: true,
    },
  ],
  experience: [
    {
      role: "Web Developer",
      org: "IMX Digital Studio",
      period: "2025",
      location: "",
      points: [
        "Developed and maintained a production-ready business website with fully responsive layouts across devices.",
        "Built CRUD modules and an admin dashboard for managing website content and data without code changes.",
      ],
    },
    {
      role: "Web Developer",
      org: "United Tech Era Institute",
      period: "2024 – 2025",
      location: "",
      points: ["Developed responsive educational and business websites using modern frontend and backend technologies."],
    },
  ],
  education: [{ degree: "Bachelor of Computer Applications (BCA)", school: "IGNOU", period: "2024 – 2027", status: "Pursuing" }],
  certifications: ["Full Stack Web Development", "Best Website Development Certificate"],
  languages: ["English"],
  contact: {
    email: "sharmaa50045@gmail.com",
    phoneDisplay: "+91 82874 17065",
    phoneE164: "+918287417065",
    whatsapp: "918287417065",
    whatsappMessage: "Hi Aaditya, I saw your portfolio and would like to talk.",
    location: "Delhi, India",
  },
  socials: { github: "#", linkedin: "#" },
  seo: {
    description:
      "Aaditya Sharma is a Full Stack Developer (MERN) in Delhi, India, building fast, clean web apps with React.js, Next.js, Node.js and MongoDB.",
  },
  footerText: "Designed and built by Aaditya Sharma",
};

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://aaditya-sharma.vercel.app";
