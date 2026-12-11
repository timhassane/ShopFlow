import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).send("Configuration Supabase manquante.");
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: produits, error } = await supabase
      .from("products")
      .select("id");

    if (error) {
      throw error;
    }

    const domaine = "https://www.kamsotommy.com";

    const pages = [
      { url: `${domaine}/`, priority: "1.0", freq: "daily" },
      { url: `${domaine}/boutique`, priority: "0.9", freq: "daily" },
      { url: `${domaine}/contact`, priority: "0.6", freq: "monthly" },
    ];

    for (const produit of produits || []) {
      pages.push({
        url: `${domaine}/produit/${encodeURIComponent(produit.id)}`,
        priority: "0.8",
        freq: "weekly",
      });
    }

    const urls = pages.map((page) => `
  <url>
    <loc>${page.url}</loc>
    <changefreq>${page.freq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join("");

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

    return res.status(200).send(sitemap);

  } catch (error) {
    console.error("Erreur sitemap :", error);
    return res.status(500).send("Impossible de generer le sitemap.");
  }
}
