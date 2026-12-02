import { Link, useLocation } from "react-router-dom";

function Confirmation() {
  const { state } = useLocation();
  const lien = state?.lien;

  return (
    <div className="max-w-xl mx-auto text-center my-12">
      <h2 className="text-2xl font-bold mb-4">Commande prête à être envoyée</h2>

      <p className="mb-2">
        WhatsApp s'est ouvert avec votre commande. <strong>Appuyez sur « Envoyer »</strong> dans
        la conversation pour la transmettre au vendeur.
      </p>
      <p className="text-gray-600 mb-6">
        Le vendeur confirmera ensuite votre commande, le délai de livraison et le mode de
        paiement (Wave, Orange Money, MTN Money ou paiement à la livraison).
      </p>

      {lien && (
        <a
          href={lien}
          target="_blank"
          rel="noreferrer"
          className="inline-block bg-green-600 text-white rounded-lg px-6 py-3 font-semibold mb-4"
        >
          WhatsApp ne s'est pas ouvert ? Cliquez ici
        </a>
      )}

      <div>
        <Link to="/boutique" className="underline">Continuer mes achats</Link>
      </div>
    </div>
  );
}

export default Confirmation;