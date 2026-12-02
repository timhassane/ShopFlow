import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formaterPrix, genererMessage, genererLien } from "../utils/whatsapp";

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

  if (panier.length === 0) {
    return (
      <div className="flex min-h-96 flex-col items-center justify-center text-center">
        <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#DCE9DF] text-4xl text-[#164B35]">
          ♡
        </div>

        <h2 className="mb-3 text-2xl font-bold text-[#164B35]">
          Votre panier est vide
        </h2>

        <p className="mb-6 text-gray-500">
          Ajoutez des articles avant de passer votre commande.
        </p>

        <Link
          to="/boutique"
          className="rounded-full bg-[#164B35] px-8 py-3 font-semibold text-white hover:bg-[#23865B]"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  function modifier(e) {
    setClient({ ...client, [e.target.name]: e.target.value });
  }

  function valider() {
    const nouvelles = {};

    if (client.nom.trim().length < 2) {
      nouvelles.nom = "Veuillez saisir votre nom.";
    }

    const tel = client.telephone.replace(/[\s.-]/g, "");

    if (!/^\+?\d{8,15}$/.test(tel)) {
      nouvelles.telephone = "Numéro invalide (8 à 15 chiffres).";
    }

    if (client.adresse.trim().length < 5) {
      nouvelles.adresse = "Veuillez indiquer votre adresse ou quartier.";
    }

    return nouvelles;
  }

  function envoyer(e) {
    e.preventDefault();

    const nouvelles = valider();
    setErreurs(nouvelles);

    if (Object.keys(nouvelles).length > 0) return;

    const message = genererMessage(
      panier,
      { sousTotal, fraisLivraison, totalPrix },
      client
    );

    const lien = genererLien(message);

    window.open(lien, "_blank");
    vider();
    navigate("/confirmation", { state: { lien } });
  }

  const classeChamp = "w-full rounded-xl border border-[#DCE9DF] bg-[#FAFAF5] px-4 py-3 outline-none transition focus:border-[#23865B] focus:ring-2 focus:ring-[#23865B]/10";

  return (
    <div className="min-h-screen bg-[#FAFAF5] py-8">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#23865B]">
          Eliana Shop
        </p>

        <h1 className="text-3xl font-bold text-[#164B35] md:text-4xl">
          Finaliser ma commande
        </h1>

        <p className="mt-2 text-gray-500">
          Quelques informations pour recevoir votre commande.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <form
          onSubmit={envoyer}
          className="space-y-6 rounded-3xl border border-[#DCE9DF] bg-white p-6 shadow-sm md:p-8 lg:col-span-2"
          noValidate
        >
          <div>
            <h2 className="text-xl font-bold text-[#164B35]">
              Informations personnelles
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Les champs marqués d'un * sont obligatoires.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#164B35]" htmlFor="nom">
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
              <p className="mt-2 text-sm text-red-600">{erreurs.nom}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#164B35]" htmlFor="telephone">
              Numéro de téléphone *
            </label>

            <input
              id="telephone"
              name="telephone"
              type="tel"
              value={client.telephone}
              onChange={modifier}
              placeholder="07 12 34 56 78"
              className={classeChamp}
            />

            {erreurs.telephone && (
              <p className="mt-2 text-sm text-red-600">{erreurs.telephone}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#164B35]" htmlFor="adresse">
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
              <p className="mt-2 text-sm text-red-600">{erreurs.adresse}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#164B35]" htmlFor="remarques">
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
            className="w-full rounded-full bg-[#164B35] px-6 py-4 font-semibold text-white transition duration-300 hover:bg-[#23865B] hover:shadow-lg"
          >
            Confirmer ma commande via WhatsApp →
          </button>

          <p className="text-center text-xs text-gray-500">
            Vous serez redirigé vers WhatsApp pour envoyer votre commande.
          </p>
        </form>

        <div className="rounded-3xl border border-[#DCE9DF] bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-6 text-xl font-bold text-[#164B35]">
            Résumé de la commande
          </h2>

          <div className="space-y-4">
            {panier.map((a) => (
              <div key={a.id} className="flex justify-between gap-3 text-sm">
                <span className="text-gray-600">
                  {a.nom} × {a.quantite}
                </span>

                <span className="whitespace-nowrap font-medium text-[#164B35]">
                  {formaterPrix(a.prix * a.quantite)}
                </span>
              </div>
            ))}
          </div>

          <div className="my-6 space-y-3 border-t border-[#DCE9DF] pt-5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span>{formaterPrix(sousTotal)}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span>{formaterPrix(fraisLivraison)}</span>
            </div>
          </div>

          <div className="border-t border-[#DCE9DF] pt-5">
            <div className="flex justify-between gap-3 text-lg font-bold text-[#164B35]">
              <span>Total</span>
              <span>{formaterPrix(totalPrix)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#DCE9DF]/60 p-4">
            <p className="text-sm font-semibold text-[#164B35]">
              ♡ Merci de choisir Eliana Shop
            </p>

            <p className="mt-1 text-xs text-gray-600">
              Nous sommes ravis de vous accompagner dans vos achats.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;