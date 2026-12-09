
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/useCart";
import {
  formaterPrix,
  genererMessage,
  genererLien,
} from "../utils/whatsapp";
import { BOUTIQUE } from "../config";
import { supabase } from "../../supabase.js";

function Checkout() {
  const { panier, sousTotal, fraisLivraison, totalPrix, vider } = useCart();
  const navigate = useNavigate();

  const [client, setClient] = useState({
    nom: "",
    telephone: "",
    adresse: "",
    remarques: "",
  });

  const [erreurs, setErreurs] = useState({});
  const [erreurEnvoi, setErreurEnvoi] = useState("");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [website, setWebsite] = useState("");

  if (panier.length === 0) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center text-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-sage text-4xl text-forest">
          ♡
        </div>

        <h2 className="mb-3 text-2xl font-bold text-forest">
          Votre panier est vide
        </h2>

        <p className="mb-6 text-gray-500">
          Ajoutez des articles avant de passer votre commande.
        </p>

        <Link
          to="/boutique"
          className="rounded-full bg-forest px-8 py-3 font-semibold text-white hover:bg-emerald"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  function modifier(e) {
    const { name, value } = e.target;

    if (name === "telephone") {
      const numero = value.replace(/\D/g, "").slice(0, 10);

      setClient({ ...client, telephone: numero });
      return;
    }

    setClient({ ...client, [name]: value });
  }

  function valider() {
    const nouvelles = {};

    if (client.nom.trim().length < 2) {
      nouvelles.nom = "Veuillez saisir votre nom.";
    }

    if (!/^\d{10}$/.test(client.telephone)) {
      nouvelles.telephone =
        "Le numéro doit contenir exactement 10 chiffres après +225.";
    }

    if (client.adresse.trim().length < 5) {
      nouvelles.adresse = "Veuillez indiquer votre adresse ou quartier.";
    }

    return nouvelles;
  }

  async function envoyer(e) {
    e.preventDefault();

    if (envoiEnCours) return;

    setErreurEnvoi("");

    const nouvelles = valider();
    setErreurs(nouvelles);

    if (Object.keys(nouvelles).length > 0) return;

    const fenetre = window.open("about:blank", "_blank");

    if (!fenetre) {
      setErreurEnvoi(
        "Impossible d'ouvrir WhatsApp. Autorisez les fenêtres pop-up dans votre navigateur et réessayez."
      );
      return;
    }

    setEnvoiEnCours(true);

    try {
      const telephoneComplet = `+225${client.telephone}`;

      // Préparer les articles sans transmettre leurs prix.
      const articles = panier.map((article) => ({
        id: article.id,
        taille: article.taille || null,
        quantite: Number(article.quantite),
      }));

      // Appeler la fonction sécurisée Supabase.
      const { data, error } = await supabase.functions.invoke(
        "create-order",
        {
          body: {
            website,
            client: {
              nom: client.nom.trim(),
              telephone: telephoneComplet,
              adresse: client.adresse.trim(),
              remarques: client.remarques.trim(),
            },
            articles,
          },
        }
      );

      if (error) {
        throw error;
      }

      if (!data || !data.succes) {
        throw new Error(
          data?.erreur || "La commande n'a pas pu être enregistrée."
        );
      }

      // Construire le message WhatsApp avec les données vérifiées.
      const message = genererMessage(
        data.articles,
        {
          sousTotal: data.sousTotal,
          fraisLivraison: data.fraisLivraison,
          totalPrix: data.total,
        },
        {
          ...client,
          telephone: telephoneComplet,
        }
      );

      const lien = genererLien(message);

      fenetre.location.href = lien;

      vider();

      navigate("/confirmation", {
        state: {
          lien,
          commandeId: data.commandeId,
        },
      });
    } catch (error) {
      console.error(
        "Erreur lors de la création de la commande :",
        error
      );

      fenetre.close();

      setErreurEnvoi(
        error?.context?.status === 429
          ? "Trop de tentatives. Veuillez patienter avant de réessayer (environ 1h)."
          : "Impossible d'enregistrer votre commande. Vérifiez votre connexion et réessayez."
      );
    } finally {
      setEnvoiEnCours(false);
    }
  }

  const classeChamp =
    "w-full rounded-xl border border-sage bg-cream px-4 py-3 outline-none transition focus:border-emerald focus:ring-2 focus:ring-emerald/10";

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-emerald">
          {BOUTIQUE.nom} {BOUTIQUE.suffixe}
        </p>

        <h1 className="text-3xl font-bold text-forest md:text-4xl">
          Finaliser ma commande
        </h1>

        <p className="mt-2 text-gray-500">
          Quelques informations pour recevoir votre commande.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <form
          onSubmit={envoyer}
          className="space-y-6 rounded-3xl border border-sage bg-white p-6 shadow-sm md:p-8 lg:col-span-2"
          noValidate
        >
          {/* Champ Honeypot anti-robot */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px overflow-hidden"
          />
          <div>
            <h2 className="text-xl font-bold text-forest">
              Informations personnelles
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Les champs marqués d'un * sont obligatoires.
            </p>
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-semibold text-forest"
              htmlFor="nom"
            >
              Nom complet *
            </label>

            <input
              id="nom"
              name="nom"
              value={client.nom}
              onChange={modifier}
              placeholder="Votre nom complet"
              className={classeChamp}
            />

            {erreurs.nom && (
              <p className="mt-2 text-sm text-red-600">
                {erreurs.nom}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-semibold text-forest"
              htmlFor="telephone"
            >
              Numéro de téléphone *
            </label>

            <div className="flex">
              <span className="flex items-center rounded-l-xl border border-r-0 border-sage bg-gray-100 px-4 font-semibold text-forest">
                +225
              </span>

              <input
                id="telephone"
                name="telephone"
                type="tel"
                inputMode="numeric"
                value={client.telephone}
                onChange={modifier}
                maxLength={10}
                placeholder="07 12 34 56 78"
                className={`${classeChamp} rounded-l-none`}
              />
            </div>

            {erreurs.telephone && (
              <p className="mt-2 text-sm text-red-600">
                {erreurs.telephone}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-semibold text-forest"
              htmlFor="adresse"
            >
              Adresse de livraison *
            </label>

            <input
              id="adresse"
              name="adresse"
              value={client.adresse}
              onChange={modifier}
              placeholder="Quartier, commune, repère"
              className={classeChamp}
            />

            {erreurs.adresse && (
              <p className="mt-2 text-sm text-red-600">
                {erreurs.adresse}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-semibold text-forest"
              htmlFor="remarques"
            >
              Remarques (facultatif)
            </label>

            <textarea
              id="remarques"
              name="remarques"
              rows="4"
              value={client.remarques}
              onChange={modifier}
              placeholder="Une précision concernant votre commande..."
              className={classeChamp}
            />
          </div>

          <button
            type="submit"
            disabled={envoiEnCours}
            className="w-full rounded-full bg-forest px-6 py-4 font-semibold text-white transition duration-300 hover:bg-emerald hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {envoiEnCours
              ? "Enregistrement de la commande..."
              : "Confirmer ma commande via WhatsApp →"}
          </button>

          {erreurEnvoi && (
            <p className="rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-600">
              {erreurEnvoi}
            </p>
          )}

          <p className="text-center text-xs text-gray-500">
            Votre commande sera enregistrée avant votre redirection vers
            WhatsApp. Vous devrez ensuite envoyer le message.
          </p>
        </form>

        <div className="rounded-3xl border border-sage bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-6 text-xl font-bold text-forest">
            Résumé de la commande
          </h2>

          <div className="space-y-5">
            {panier.map((a) => {
              const image = a.image
                ? a.image.startsWith("http")
                  ? a.image
                  : `/${a.image.replace(/^\/+/, "")}`
                : "/images/default.jpg";

              return (
                <div
                  key={`${a.id}-${a.taille || "sans-taille"}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={image}
                    alt={a.nom}
                    onError={(e) => {
                      e.currentTarget.src = "/images/default.jpg";
                    }}
                    className="h-20 w-20 shrink-0 rounded-xl border border-sage object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 font-semibold text-forest">
                      {a.nom}
                    </h3>

                    {a.taille && (
                      <p className="mt-1 text-sm font-semibold text-emerald">
                        Taille : {a.taille}
                      </p>
                    )}

                    <p className="mt-1 text-sm text-gray-500">
                      Quantité : {a.quantite}
                    </p>

                    <p className="mt-1 text-sm font-bold text-emerald">
                      {formaterPrix(a.prix * a.quantite)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="my-6 space-y-3 border-t border-sage pt-5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span>{formaterPrix(sousTotal)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span>{formaterPrix(fraisLivraison)}</span>
            </div>
          </div>

          <div className="border-t border-sage pt-5">
            <div className="flex justify-between gap-3 text-lg font-bold text-forest">
              <span>Total</span>
              <span>{formaterPrix(totalPrix)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-sage/60 p-4">
            <p className="text-sm font-semibold text-forest">
              ♡ Merci de choisir {BOUTIQUE.nom} {BOUTIQUE.suffixe}
            </p>

            <p className="mt-1 text-xs text-gray-600">
              {BOUTIQUE.slogan}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
