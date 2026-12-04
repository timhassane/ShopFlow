
import { Link } from "react-router-dom";
import { BOUTIQUE } from "../config";

function Footer() {
  const numeroWhatsApp = BOUTIQUE.whatsapp;

  return (
    <footer className="bg-forest text-white mt-10">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
          <div>
            <Link to="/" className="text-3xl font-bold tracking-wide">
              {BOUTIQUE.nom}
              <span className="block text-[9px] tracking-[0.35em] font-normal mt-1">
                {BOUTIQUE.suffixe}
              </span>
            </Link>

            <p className="text-white/70 text-sm leading-relaxed mt-5 max-w-xs">
              {BOUTIQUE.description}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-5">Navigation</h3>

            <div className="flex flex-col gap-3 text-sm text-white/70">
              <Link to="/" className="hover:text-white transition-colors">
                Accueil
              </Link>
              <Link to="/boutique" className="hover:text-white transition-colors">
                Boutique
              </Link>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact
              </Link>
              <Link to="/panier" className="hover:text-white transition-colors">
                Mon panier
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-5">Nous contacter</h3>

            <div className="text-sm text-white/70 space-y-4">
              <p>WhatsApp : {BOUTIQUE.telephone}</p>
              <p>{BOUTIQUE.horaires.semaine}</p>
              <p>De {BOUTIQUE.horaires.heureSemaine}</p>

              <a
                href={`https://wa.me/${numeroWhatsApp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-block bg-white text-forest px-5 py-2.5 rounded-xl font-semibold hover:bg-sage transition-colors"
              >
                Nous écrire
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 mt-10 pt-6 text-center">
          <p className="text-xs text-white/60">
            © {new Date().getFullYear()} {BOUTIQUE.nom} {BOUTIQUE.suffixe}.
            Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
