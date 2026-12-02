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
      <div className="text-center my-16">
        <p className="mb-4 text-lg">Votre panier est vide.</p>
        <Link to="/boutique" className="underline">Retour à la boutique</Link>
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

  const classeChamp = "border rounded-lg p-2 w-full";

  return (
    <div className="my-6 grid md:grid-cols-2 gap-8">
      <form onSubmit={envoyer} className="space-y-4" noValidate>
        <h2 className="text-2xl font-bold">Vos informations</h2>

        <div>
          <label className="block text-sm font-semibold mb-1" htmlFor="nom">Nom complet *</label>
          <input id="nom" name="nom" value={client.nom} onChange={modifier} className={classeChamp} />
          {erreurs.nom && <p className="text-red-600 text-sm mt-1">{erreurs.nom}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1" htmlFor="telephone">Téléphone *</label>
          <input
            id="telephone" name="telephone" type="tel"
            value={client.telephone} onChange={modifier}
            placeholder="07 12 34 56 78" className={classeChamp}
          />
          {erreurs.telephone && <p className="text-red-600 text-sm mt-1">{erreurs.telephone}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1" htmlFor="adresse">Adresse de livraison *</label>
          <input
            id="adresse" name="adresse" value={client.adresse} onChange={modifier}
            placeholder="Quartier, commune, repère" className={classeChamp}
          />
          {erreurs.adresse && <p className="text-red-600 text-sm mt-1">{erreurs.adresse}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1" htmlFor="remarques">Remarques (facultatif)</label>
          <textarea
            id="remarques" name="remarques" rows="3"
            value={client.remarques} onChange={modifier} className={classeChamp}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white rounded-lg py-3 font-semibold hover:bg-green-700"
        >
          Commander via WhatsApp
        </button>
      </form>

      <div className="bg-white rounded-xl shadow p-4 h-fit">
        <h3 className="text-xl font-bold mb-4">Récapitulatif</h3>
        <ul className="space-y-2">
          {panier.map((a) => (
            <li key={a.id} className="flex justify-between text-sm">
              <span>{a.nom} x{a.quantite}</span>
              <span>{formaterPrix(a.prix * a.quantite)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t mt-4 pt-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Sous-total</span>
            <span>{formaterPrix(sousTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Livraison</span>
            <span>{formaterPrix(fraisLivraison)}</span>
          </div>
        </div>

        <p className="font-bold text-lg border-t mt-4 pt-4">
          Total : {formaterPrix(totalPrix)}
        </p>
      </div>
    </div>
  );
}

export default Checkout;