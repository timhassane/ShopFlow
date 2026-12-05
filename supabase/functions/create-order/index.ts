import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import { createClient } from "@supabase/supabase-js";

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (req, ctx) => {
      try {
        if (req.method !== "POST") {
          return Response.json(
            { erreur: "Méthode non autorisée." },
            { status: 405 }
          );
        }

        // Client administrateur : uniquement côté serveur
        const secretKeys = JSON.parse(
          Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"
        );

        const secretKey = secretKeys.default;

        if (!secretKey) {
          throw new Error("Clé secrète Supabase introuvable.");
        }

        const supabaseAdmin = createClient(
          Deno.env.get("SUPABASE_URL")!,
          secretKey,
          {
            auth: {
              persistSession: false,
              autoRefreshToken: false,
            },
          }
        );

        const body = await req.json();

        const client = body.client;
        const articles = body.articles;

        if (
          !client ||
          typeof client.nom !== "string" ||
          client.nom.trim().length < 2 ||
          typeof client.telephone !== "string" ||
          !/^[0-9+\s().-]{8,20}$/.test(client.telephone) ||
          typeof client.adresse !== "string" ||
          client.adresse.trim().length < 5 ||
          !Array.isArray(articles) ||
          articles.length < 1 ||
          articles.length > 50
        ) {
          return Response.json(
            { erreur: "Informations de commande invalides." },
            { status: 400 }
          );
        }

        const ids = articles.map((article) => article.id);

        for (const article of articles) {
          if (
            !Number.isInteger(Number(article.id)) ||
            Number(article.id) <= 0 ||
            !Number.isInteger(Number(article.quantite)) ||
            Number(article.quantite) < 1 ||
            Number(article.quantite) > 20
          ) {
            return Response.json(
              { erreur: "Un article ou une quantité est invalide." },
              { status: 400 }
            );
          }
        }

        // Récupération des vrais produits depuis la base
        const { data: produits, error: produitsError } =
          await supabaseAdmin
            .from("products")
            .select("id, nom, prix, image, disponible, tailles")
            .in("id", ids);

        if (produitsError) throw produitsError;

        if (!produits || produits.length !== new Set(ids).size) {
          return Response.json(
            { erreur: "Un ou plusieurs produits sont introuvables." },
            { status: 400 }
          );
        }

        let sousTotal = 0;

        const articlesVerifies = [];

        for (const article of articles) {
          const produit = produits.find(
            (p) => String(p.id) === String(article.id)
          );

          if (!produit || !produit.disponible) {
            return Response.json(
              { erreur: "Un produit n'est plus disponible." },
              { status: 400 }
            );
          }

          const taille = article.taille || null;

          if (
            taille &&
            (!produit.tailles || !produit.tailles.includes(taille))
          ) {
            return Response.json(
              { erreur: "Une taille sélectionnée est invalide." },
              { status: 400 }
            );
          }

          const prix = Number(produit.prix);
          const quantite = Number(article.quantite);

          if (!Number.isFinite(prix) || prix < 0) {
            return Response.json(
              { erreur: "Le prix d'un produit est invalide." },
              { status: 400 }
            );
          }

          const total = prix * quantite;

          sousTotal += total;

          articlesVerifies.push({
            id: produit.id,
            nom: produit.nom,
            prix,
            image: produit.image || "",
            taille,
            quantite,
            total,
          });
        }

        // Calcul des frais de livraison côté serveur
        const fraisFixes = Number(
          Deno.env.get("SHOP_SHIPPING_FEE") ?? "1500"
        );

        const livraisonGratuite =
          Deno.env.get("SHOP_FREE_SHIPPING") === "true";

        const minimumGratuit = Number(
          Deno.env.get("SHOP_FREE_SHIPPING_MINIMUM") ?? "0"
        );

        const fraisLivraison =
          livraisonGratuite && sousTotal >= minimumGratuit
            ? 0
            : fraisFixes;

        const total = sousTotal + fraisLivraison;

        // Enregistrement sécurisé de la commande
        const { data: commande, error: commandeError } =
          await supabaseAdmin
            .from("orders")
            .insert({
              client_nom: client.nom.trim(),
              client_telephone: client.telephone.trim(),
              client_adresse: client.adresse.trim(),
              client_remarques:
                typeof client.remarques === "string"
                  ? client.remarques.trim()
                  : "",
              articles: articlesVerifies,
              sous_total: sousTotal,
              frais_livraison: fraisLivraison,
              total,
            })
            .select("id")
            .single();

        if (commandeError) throw commandeError;

        return Response.json({
          succes: true,
          commandeId: commande.id,
          articles: articlesVerifies,
          sousTotal,
          fraisLivraison,
          total,
        });
      } catch (error) {
        console.error("Erreur create-order :", error);

        return Response.json(
          { erreur: "Impossible de créer la commande." },
          { status: 500 }
        );
      }
    }
  ),
};