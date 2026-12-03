export const DB_ROOT = "atelier-kayam";

export const SITE = {
  name: "L'Atelier Kayam",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://latelier-kayam.com").replace(/\/$/, ""),
  tagline: "Créés à la main dans la Loire",
  description:
    "Bijoux et accessoires faits main à Andrézieux-Bouthéon, dans la Loire. Pièces uniques à commander par message privé sur Instagram.",
  instagramHandle: "latelierkayam",
  instagramUrl: "https://www.instagram.com/latelierkayam/",
  instagramDmUrl: "https://ig.me/m/latelierkayam",
  contactEmail: "latelierkayam@gmail.com",
  city: "Andrézieux-Bouthéon",
  postalCode: "42160",
  region: "Loire",
  country: "FR",
  keywords: [
    "bijoux faits main Loire",
    "bijoux faits main Saint-Étienne",
    "bijoux Andrézieux-Bouthéon",
    "créatrice bijoux Loire",
    "accessoires faits main",
    "chouchous faits main",
    "pochettes faites main",
  ],
} as const;
