export interface ProjectTechBadge {
  name: string;
  icon:
    | "react"
    | "vite"
    | "tailwind"
    | "javascript"
    | "django"
    | "postgres"
    | "aws"
    | "node"
    | "server"
    | "database"
    | "cloud";
}

export interface PortfolioProjectItem {
  name: string;
  title: string;
  src: string;
  url: string;
  category: string;
  status?: string;
  summary: string;
  tech: ProjectTechBadge[];
  highlights: string[];
}

export const PORTFOLIO_PROJECTS: PortfolioProjectItem[] = [
  {
    name: "Bit Byte Technologies",
    title: "Bit Byte Technologies",
    src: "/images/projects/bitbyte-technologies.jpg",
    url: "https://bitbyte-tech-nine.vercel.app/",
    category: "Corporate Website",
    summary:
      "Developed a professional corporate website to showcase company services, business solutions and digital presence.",
    tech: [
      { name: "React.js", icon: "react" },
      { name: "Vite", icon: "vite" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "JavaScript", icon: "javascript" },
      { name: "AWS (project deployment exposure)", icon: "aws" },
    ],
    highlights: [
      "Developed responsive UI components using React.js.",
      "Implemented interactive website sections for business services and company information.",
      "Improved component reusability and frontend responsiveness.",
      "Worked on website performance optimization.",
      "Contributed to application deployment and production hosting.",
    ],
  },
  {
    name: "Arulmathi Silks",
    title: "Arulmathi Silks",
    src: "/images/projects/arulmathi-silks.jpg",
    url: "https://arulmathisilks.com/",
    category: "E-commerce Website",
    summary:
      "Developed an e-commerce platform to showcase and manage textile products and saree collections, providing customers with an intuitive online shopping experience.",
    tech: [
      { name: "React.js", icon: "react" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Backend services", icon: "server" },
      { name: "Database integration", icon: "database" },
      { name: "AWS S3", icon: "aws" },
      { name: "CloudFront", icon: "cloud" },
      { name: "Route 53", icon: "cloud" },
    ],
    highlights: [
      "Built responsive product interfaces.",
      "Implemented intuitive product navigation.",
      "Worked on dynamic product management and essential e-commerce functionalities.",
      "Integrated backend services and database operations.",
      "Configured production deployment using AWS S3, CloudFront and Route 53.",
    ],
  },
  {
    name: "Bit Byte Client Showcase",
    title: "Bit Byte Client Showcase Platform",
    src: "/images/projects/bitbyte-showcase.jpg",
    url: "https://bit-byte-showcase.vercel.app/",
    category: "Internal Business Application",
    summary:
      "An internal business application designed to showcase company projects and solutions to prospective clients.",
    tech: [
      { name: "React", icon: "react" },
      { name: "Vite", icon: "vite" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "JavaScript", icon: "javascript" },
    ],
    highlights: [
      "Contributed to user interface development.",
      "Worked on project presentation functionality.",
      "Supported the development of a dedicated business-facing showcase experience.",
    ],
  },
  {
    name: "Sky Power Switchgears",
    title: "Sky Power Switchgears",
    src: "/images/projects/sky-power-erp.jpg",
    url: "https://skypower-project.vercel.app/login",
    category: "ERP Management System",
    status: "In Development",
    summary:
      "An ERP application designed to support industrial switchgear business operations and management workflows.",
    tech: [
      { name: "React", icon: "react" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "Django REST", icon: "django" },
      { name: "PostgreSQL", icon: "postgres" },
    ],
    highlights: [
      "Involved in defining business workflows and functional modules.",
      "Worked on customer enquiry management processes.",
      "Contributed to engineering workflow requirements.",
      "Worked on Bill of Materials (BOM) processes.",
      "Involved in material costing and quotation management workflows.",
    ],
  },
  {
    name: "Event Booking Application",
    title: "Event Booking Application",
    src: "/images/projects/eventoria.jpg",
    url: "https://event-booking-pro.vercel.app/",
    category: "Event Booking Web Application",
    summary:
      "A web application designed to support event-related booking functionality.",
    tech: [
      { name: "React", icon: "react" },
      { name: "Tailwind CSS", icon: "tailwind" },
      { name: "JavaScript", icon: "javascript" },
      { name: "Node.js", icon: "node" },
    ],
    highlights: [
      "Contributed to responsive user interface development.",
      "Worked on booking-related functionality.",
      "Participated in application feature development and implementation.",
    ],
  },
];

/**
 * 12 film-roll panels cycling across the uploaded project screenshots so every
 * panel on the 3D helix ribbon and closing grid displays real portfolio work.
 */
export const FILM_ROLL_PROJECTS: PortfolioProjectItem[] = Array.from(
  { length: 12 },
  (_, index) => PORTFOLIO_PROJECTS[index % PORTFOLIO_PROJECTS.length]
);
