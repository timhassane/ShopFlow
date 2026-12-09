import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const encoder = new TextEncoder();

// Hachage sécurisé des identifiants
async function hashIdentifier(value: string): Promise<string> {
  const secret = Deno.env.get("ORDER_RATE_LIMIT_SECRET");

  if (!secret) {
    throw new Error("Secret de limitation absent.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value)
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Vérification d'une limite de tentatives
async function checkRateLimit(
  supabase: any,
  identifier: string,
  maximum: number
): Promise<boolean> {
  const identifierHash = await hashIdentifier(identifier);

  const { data, error } = await supabase.rpc(
    "check_order_rate_limit",
    {
      p_identifier_hash: identifierHash,
      p_max_requests: maximum,
    }
  );

  if (error) throw error;

  return data === true;
}

// Récupération de l'adresse IP
function getClientIp(req: Request): string | null {
  const ip = req.headers.get("cf-connecting-ip")?.trim();

  return ip || null;
}

export default {
  fetch: withSupabase(
    { auth: "publishable" },
    async (req, ctx) => {
      try {
        // Autoriser uniquement les requêtes POST
        if (req.method !== "POST") {
          return Response.json(
            { erreur: "Méthode non autorisée." },
            { status: 405 }
          );
        }

        // Lecture du JSON
        const body = await req.json().catch(() => null);

        if (!body || typeof body !== "object") {
          return Response.json(
            { erreur: "Corps de requête invalide." },
            { status: 400 }
          );
        }

        // Protection Honeypot
        if (
          typeof body.website === "string" &&
          body.website.trim() !== ""
        ) {
          return Response.json(
            { erreur: "Requête invalide." },
            { status: 400 }
          );
        }

        const client = body.client;
        const articles = body.articles;

        // Validation des informations du client
        if (
          !client ||
          typeof client !== "object" ||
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

        // Validation individuelle des articles
        for (const article of articles) {
          if (
            !article ||
            typeof article !== "object" ||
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

        const supabaseAdmin = ctx.supabaseAdmin;

        // Limitation par numéro de téléphone
        const telephoneNormalise =
          client.telephone.replace(/\D/g, "");

        const telephoneAutorise = await checkRateLimit(
          supabaseAdmin,
          `phone:${telephoneNormalise}`,
          5
        );

        if (!telephoneAutorise) {
          return Response.json(
            {
              erreur:
                "Trop de tentatives depuis ce numéro. Réessayez plus tard.",
            },
            { status: 429 }
          );
        }

        // Limitation par adresse IP
        const ip = getClientIp(req);

        if (!ip) {
          return Response.json(
            {
              erreur:
                "Impossible de vérifier votre connexion. Veuillez réessayer plus tard.",
            },
            { status: 503 }
          );
        }

        const ipAutorisee = await checkRateLimit(
          supabaseAdmin,
          `ip:${ip}`,
          10
        );

        if (!ipAutorisee) {
          return Response.json(
            {
              erreur:
                "Trop de tentatives depuis votre connexion. Réessayez plus tard.",
            },
            { status: 429 }
          );
        }

        const ids = articles.map((article) => Number(article.id));

        // Récupération des vrais produits
        const { data: produits, error: produitsError } =
          await supabaseAdmin
            .from("products")
            .select("id, nom, prix, image, disponible, tailles")
            .in("id", [...new Set(ids)]);

        if (produitsError) throw produitsError;

        if (!produits || produits.length !== new Set(ids).size) {
          return Response.json(
            { erreur: "Un ou plusieurs produits sont introuvables." },
            { status: 400 }
          );
        }

        let sousTotal = 0;
        const articlesVerifies = [];

        // Vérification et calcul des articles
        for (const article of articles) {
          const produit = produits.find(
            (p) => Number(p.id) === Number(article.id)
          );

          if (!produit || !produit.disponible) {
            return Response.json(
              { erreur: "Un produit n'est plus disponible." },
              { status: 400 }
            );
          }

          const taille = article.taille || null;

          if (
            taille !== null &&
            (
              typeof taille !== "string" ||
              !Array.isArray(produit.tailles) ||
              !produit.tailles.includes(taille)
            )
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

        // Configuration de livraison
        const fraisFixes = Number(
          Deno.env.get("SHOP_SHIPPING_FEE") ?? "1500"
        );

        const livraisonGratuite =
          Deno.env.get("SHOP_FREE_SHIPPING") === "true";

        const minimumGratuit = Number(
          Deno.env.get("SHOP_FREE_SHIPPING_MINIMUM") ?? "0"
        );

        if (
          !Number.isFinite(fraisFixes) ||
          fraisFixes < 0 ||
          !Number.isFinite(minimumGratuit) ||
          minimumGratuit < 0
        ) {
          throw new Error("Configuration de livraison invalide.");
        }

        const fraisLivraison =
          livraisonGratuite && sousTotal >= minimumGratuit
            ? 0
            : fraisFixes;

        const total = sousTotal + fraisLivraison;

        // Enregistrement de la commande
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
