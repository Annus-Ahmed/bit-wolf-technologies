export const projectCategories = [
  "All Work", "Web Applications", "Mobile Applications", "Business Websites",
  "Data Analytics & Business Intelligence", "Business Automations", "Cloud & Database Solutions",
] as const;
export type ProjectCategory = (typeof projectCategories)[number];
type Project = { id: string; name: string; category: Exclude<ProjectCategory, "All Work">; description: string; url: string; mobile?: boolean; website?: boolean; image?: string };
export const projects: readonly Project[] = [
  { id: "sana", name: "Sana Salon", category: "Web Applications", description: "A makeup artist’s digital portfolio, bringing bridal looks, editorial work and service enquiries together.", url: "https://sana-salon.vercel.app/", website: true },
  { id: "derby", name: "Derby Manual & Auto", category: "Web Applications", description: "A driving school website with course information, local coverage and a clear path to lesson enquiries.", url: "https://derby-manual-auto-demo.onrender.com/" },
  { id: "restaurant", name: "Restaurant Reservation Platform", category: "Web Applications", description: "An online restaurant experience with a browsable menu, dish details and table reservation requests.", url: "https://restaurant-reservation-system-peoject.onrender.com" },
  { id: "medicore", image: "medicore-aa0f9b61fa.webp", name: "MediCore", category: "Business Websites", description: "A clinic appointment and management platform connecting patients, doctors and reception teams.", url: "https://medicore-web-g3gi.onrender.com" },
  { id: "stockora", name: "Stockora", category: "Business Websites", description: "An e-commerce storefront paired with inventory, purchasing and fulfilment management.", url: "https://stockora-web-gg6j.onrender.com" },
  { id: "salonos", name: "SalonOS", category: "Business Websites", description: "A salon business workspace designed around bookings, client records and financial management.", url: "https://salonos-1bvb.onrender.com" },
  { id: "retailiq", name: "RetailIQ", category: "Data Analytics & Business Intelligence", description: "A retail sales and performance dashboard for exploring branch trends, reports and business results.", url: "https://retailiq-web-bw.onrender.com" },
  { id: "profitlens", name: "ProfitLens", category: "Data Analytics & Business Intelligence", description: "A project profitability and operations dashboard covering margins, expenses, time and resources.", url: "https://profitlens-web-bw.onrender.com" },
  { id: "swiftroute", name: "SwiftRoute", category: "Mobile Applications", description: "A delivery management app with customer and driver experiences, delivery updates and simulated tracking.", url: "https://swiftroute-mobile-bw.onrender.com", mobile: true },
  { id: "skillora", name: "Skillora", category: "Mobile Applications", description: "A learning app for discovering courses, taking lessons and quizzes, and following learning progress.", url: "https://skillora-mobile-bw.onrender.com", mobile: true },
  { id: "restate", name: "ReState", category: "Mobile Applications", description: "A real estate app designed around property discovery, search filters, listing details and agent information.", url: "https://restate-flutter.onrender.com", mobile: true },
  { id: "movieflix", name: "Movieflix", category: "Mobile Applications", description: "A movie discovery app for browsing titles, searching the catalogue and exploring movie details.", url: "https://movieflix-flutter.onrender.com", mobile: true },
  { id: "leadflow", name: "LeadFlow", category: "Business Automations", description: "Lead capture and follow-up automation with pipeline management, assignments and simulated messaging workflows.", url: "https://leadflow-web-ryum.onrender.com" },
  { id: "invoiceflow", image: "invoiceflow-e1c021c1c4.webp", name: "InvoiceFlow", category: "Business Automations", description: "An invoice processing and approval workflow with extraction, human review and an audit trail.", url: "https://invoiceflow-web-pcxv.onrender.com" },
  { id: "workspaceos", name: "WorkspaceOS", category: "Cloud & Database Solutions", description: "A multi-business SaaS workspace bringing organizations, team roles, projects and daily operations together.", url: "https://workspaceos-web-760w.onrender.com" },
  { id: "datavault", name: "DataVault", category: "Cloud & Database Solutions", description: "A database operations demo covering migrations, validation, backups, recovery and background jobs.", url: "https://datavault-web-wbxd.onrender.com" },
];

