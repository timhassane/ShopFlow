import { Link, useLocation } from "react-router-dom";
import { BOUTIQUE } from "../config";

function Confirmation() {
  const { state } = useLocation();
  const lien = state?.lien;

  return (
    <div className="min-h-[70vh] bg-cream px-4 py-16 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-lg border border-sage p-8 md:p-12 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-sage flex items-center justify-center">
          <span className="text-4xl text-forest">✓</span>
        </div>

        <p className="text-emerald font-semibold uppercase tracking-[0.2em] text-xs mb-3">
          {BOUTIQUE.nom} {BOUTIQUE.suffixe}
        </p>

        <h1 className="text-3xl md:text-4xl font-bold text-forest mb-5">
          Votre commande est prête !
        </h1>

        <p className="text-dark leading-relaxed mb-4">
          WhatsApp s'est ouvert avec les détails de votre commande.
          <strong className="text-forest">
            {" "}Appuyez sur « Envoyer »
          </strong>{" "}
          dans la conversation pour transmettre votre commande au vendeur.
        </p>

        <div className="bg-sage/50 rounded-2xl p-5 mb-7 text-left">
          <h2 className="font-bold text-forest mb-2">
            Quelle est la prochaine étape ?
          </h2>

          <p className="text-sm text-dark leading-relaxed">
            Le vendeur vous confirmera votre commande, le délai de livraison
            et le mode de paiement proposé.
          </p>
        </div>

        {lien && (
          <a
            href={lien}
            target="_blank"
            rel="noreferrer"
            className="block w-full bg-forest hover:bg-emerald text-white rounded-xl px-6 py-4 font-semibold transition-colors mb-4"
          >
            Ouvrir WhatsApp
          </a>
        )}

        <Link
          to="/boutique"
          className="inline-block text-forest font-semibold hover:text-emerald transition-colors"
        >
          ← Continuer mes achats
        </Link>

        <p className="text-xs text-gray-400 mt-8">
          Merci de faire confiance à {BOUTIQUE.nom} {BOUTIQUE.suffixe}.
        </p>
      </div>
    </div>
  );
}

export default Confirmation;