export interface PortfolioProjectItem {
  name: string;
  title: string;
  src: string;
  url: string;
  category: string;
  summary: string;
}

export const PORTFOLIO_PROJECTS: PortfolioProjectItem[] = [
  {
    name: "Bit Byte Technologies",
    title: "Bit Byte Technologies",
    src: "/images/projects/bitbyte-technologies.jpg",
    url: "#projects",
    category: "Corporate Website",
    summary:
      "Responsive React.js corporate website showcasing company services, digital solutions, and client engagement workflows, hosted on AWS.",
  },
  {
    name: "Arulmathi Silks",
    title: "Arulmathi Silks",
    src: "/images/projects/arulmathi-silks.jpg",
    url: "#projects",
    category: "E-commerce Website",
    summary:
      "Full-stack textile and saree e-commerce platform with dynamic product management, deployed via AWS S3, CloudFront, and Route 53.",
  },
  {
    name: "Bit Byte Client Showcase",
    title: "Bit Byte Client Showcase",
    src: "/images/projects/bitbyte-showcase.jpg",
    url: "#projects",
    category: "Internal Business Application",
    summary:
      "Internal client-facing project showcase platform built to present company solutions and templates to prospective clients.",
  },
  {
    name: "Sky Power Switchgears",
    title: "Sky Power Switchgears",
    src: "/images/projects/sky-power-erp.jpg",
    url: "#projects",
    category: "ERP Management System",
    summary:
      "Industrial switchgear ERP system covering customer enquiries, engineering BOM, material costing, and quotation workflows.",
  },
  {
    name: "Event Booking Application",
    title: "Event Booking Application",
    src: "/images/projects/eventoria.jpg",
    url: "#projects",
    category: "Web Application",
    summary:
      "Responsive event and venue booking web application with intuitive search, filtering, and booking workflows.",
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
