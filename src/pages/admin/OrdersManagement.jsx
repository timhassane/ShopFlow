import { useEffect, useState } from "react";
import { supabase } from "../../../supabase.js";
import { BOUTIQUE } from "../../config";

const statuts = [
  "En attente",
  "Confirmée",
  "Expédiée",
  "Livrée",
  "Annulée",
];

function OrdersManagement() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [commandeOuverte, setCommandeOuverte] = useState(null);
  const [modificationId, setModificationId] = useState(null);
  const [suppressionId, setSuppressionId] = useState(null);
  const [recherche, setRecherche] = useState("");
  const [filtreStatut, setFiltreStatut] = useState("Toutes");

  async function chargerCommandes() {
    setErreur("");

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErreur(error.message);
    } else {
      setCommandes(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    let actif = true;

    async function chargerAuDemarrage() {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (!actif) return;

      if (error) {
        setErreur(error.message);
      } else {
        setCommandes(data || []);
      }

      setLoading(false);
    }

    chargerAuDemarrage();

    return () => {
      actif = false;
    };
  }, []);

  async function modifierStatut(id, statut) {
    setErreur("");
    setMessage("");
    setModificationId(id);

    const { error } = await supabase
      .from("orders")
      .update({ statut })
      .eq("id", id);

    if (error) {
      setErreur(error.message);
    } else {
      setCommandes((anciennes) =>
        anciennes.map((commande) =>
          commande.id === id
            ? { ...commande, statut }
            : commande
        )
      );

      setMessage("Statut de la commande mis à jour.");
    }

    setModificationId(null);
  }

  async function supprimerCommande(commande) {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer définitivement la commande #${commande.id} de ${commande.client_nom} ?`
    );

    if (!confirmation) return;

    setErreur("");
    setMessage("");
    setSuppressionId(commande.id);

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", commande.id);

    if (error) {
      setErreur(
        `Impossible de supprimer la commande : ${error.message}`
      );
    } else {
      setCommandes((anciennes) =>
        anciennes.filter((c) => c.id !== commande.id)
      );

      if (commandeOuverte === commande.id) {
        setCommandeOuverte(null);
      }

      setMessage(`La commande #${commande.id} a été supprimée.`);
    }

    setSuppressionId(null);
  }

  function formaterPrix(prix) {
    return `${Number(prix || 0).toLocaleString("fr-FR")} ${BOUTIQUE.devise}`;
  }

  function formaterDate(date) {
    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function couleurStatut(statut) {
    const couleurs = {
      "En attente": "bg-amber-50 text-amber-700",
      "Confirmée": "bg-blue-50 text-blue-700",
      "Expédiée": "bg-purple-50 text-purple-700",
      "Livrée": "bg-emerald-50 text-emerald-700",
      "Annulée": "bg-red-50 text-red-700",
    };

    return couleurs[statut] || "bg-gray-100 text-gray-600";
  }

  function contacterClient(commande) {
    let telephone = String(commande.client_telephone || "").replace(/\D/g, "");

    if (telephone.startsWith("00")) {
      telephone = telephone.slice(2);
    }

    if (telephone.startsWith("0")) {
      telephone = `225${telephone.slice(0)}`;
    } else if (!telephone.startsWith("225")) {
      telephone = `225${telephone}`;
    }

    if (telephone.length < 12 || telephone.length > 13) {
      setErreur("Le numéro de téléphone de ce client est invalide.");
      return;
    }

    const nomBoutique = `${BOUTIQUE.nom} ${BOUTIQUE.suffixe}`.trim();

    const texte = `Bonjour ${commande.client_nom},

Nous vous contactons concernant votre commande n°${commande.id} passée auprès de ${nomBoutique}.

Montant total : ${formaterPrix(commande.total)}.

Nous sommes à votre disposition pour confirmer votre commande.

Merci pour votre confiance !`;

    const lien = `https://wa.me/${telephone}?text=${encodeURIComponent(texte)}`;

    window.open(lien, "_blank", "noopener,noreferrer");
  }

  function estAujourdhui(date) {
    const dateCommande = new Date(date);
    const aujourdHui = new Date();

    return (
      dateCommande.getDate() === aujourdHui.getDate() &&
      dateCommande.getMonth() === aujourdHui.getMonth() &&
      dateCommande.getFullYear() === aujourdHui.getFullYear()
    );
  }

  const commandesEnAttente = commandes.filter(
    (commande) => commande.statut === "En attente"
  ).length;

  const commandesAujourdhui = commandes.filter(
    (commande) => estAujourdhui(commande.created_at)
  ).length;

  const chiffreAffaires = commandes
    .filter((commande) => commande.statut === "Livrée")
    .reduce((total, commande) => total + Number(commande.total || 0), 0);

  const commandesFiltrees = commandes.filter((commande) => {
    const terme = recherche.toLowerCase().trim();

    const correspondRecherche =
      String(commande.id).includes(terme) ||
      (commande.client_nom || "").toLowerCase().includes(terme) ||
      (commande.client_telephone || "").toLowerCase().includes(terme);

    const correspondStatut =
      filtreStatut === "Toutes" || commande.statut === filtreStatut;

    return correspondRecherche && correspondStatut;
  });

  return (
    <section className="mb-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-5 md:px-8">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--boutique-secondaire)]">
            Ventes
          </p>

          <h2 className="text-xl font-bold text-[var(--boutique-principale)] md:text-2xl">
            Gestion des commandes
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Consultez et suivez les commandes de vos clients.
          </p>
        </div>

        <button
          onClick={chargerCommandes}
          disabled={loading}
          className="rounded-xl border border-[var(--boutique-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--boutique-principale)] transition hover:bg-[var(--boutique-accent)] disabled:opacity-50"
        >
          {loading ? "Chargement..." : "Actualiser ↻"}
        </button>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4 md:px-8">
        <div className="rounded-xl bg-[var(--boutique-accent)] p-4">
          <p className="text-sm text-[var(--boutique-principale)]">
            Total commandes
          </p>
          <p className="mt-2 text-2xl font-bold text-[var(--boutique-principale)]">
            {commandes.length}
          </p>
        </div>

        <div className="rounded-xl bg-blue-50 p-4">
          <p className="text-sm text-blue-700">Aujourd'hui</p>
          <p className="mt-2 text-2xl font-bold text-blue-800">
            {commandesAujourdhui}
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4">
          <p className="text-sm text-emerald-700">
            Chiffre d'affaires livré
          </p>
          <p className="mt-2 text-xl font-bold text-emerald-800">
            {formaterPrix(chiffreAffaires)}
          </p>
        </div>

        <div className="rounded-xl bg-amber-50 p-4">
          <p className="text-sm text-amber-700">En attente</p>
          <p className="mt-2 text-2xl font-bold text-amber-800">
            {commandesEnAttente}
          </p>
        </div>
      </div>

      {message && (
        <div className="mx-6 mb-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700 md:mx-8">
          {message}
        </div>
      )}

      {erreur && (
        <div className="mx-6 mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700 md:mx-8">
          {erreur}
        </div>
      )}

      <div className="grid gap-3 border-t border-gray-100 px-6 py-5 md:grid-cols-2 md:px-8">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[var(--boutique-principale)]">
            Rechercher une commande
          </label>

          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom, téléphone ou numéro..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[var(--boutique-secondaire)]"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[var(--boutique-principale)]">
            Filtrer par statut
          </label>

          <select
            value={filtreStatut}
            onChange={(e) => setFiltreStatut(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--boutique-secondaire)]"
          >
            <option value="Toutes">Toutes les commandes</option>

            {statuts.map((statut) => (
              <option key={statut} value={statut}>
                {statut}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="p-8 text-center text-sm text-gray-500">
          Chargement des commandes...
        </p>
      ) : commandesFiltrees.length === 0 ? (
        <div className="p-10 text-center">
          <p className="mb-3 text-4xl">📦</p>
          <p className="font-semibold text-[var(--boutique-principale)]">
            Aucune commande trouvée
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Essayez de modifier votre recherche ou votre filtre.
          </p>
        </div>
      ) : (
        <div className="space-y-4 px-6 pb-6 md:px-8">
          {commandesFiltrees.map((commande) => (
            <article
              key={commande.id}
              className="rounded-2xl border border-gray-100 p-5 transition hover:border-[var(--boutique-accent)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Commande #{commande.id}
                  </p>

                  <h3 className="mt-2 font-bold text-[var(--boutique-principale)]">
                    {commande.client_nom}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {formaterDate(commande.created_at)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-2 text-xs font-semibold ${couleurStatut(commande.statut)}`}
                >
                  {commande.statut}
                </span>
              </div>

              <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-400">Téléphone</p>
                  <p className="mt-1 font-medium text-gray-700">
                    {commande.client_telephone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Adresse</p>
                  <p className="mt-1 font-medium text-gray-700">
                    {commande.client_adresse}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-4">
                <div>
                  <p className="text-xs text-gray-400">
                    Montant total
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--boutique-principale)]">
                    {formaterPrix(commande.total)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => contacterClient(commande)}
                    className="rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1DA851]"
                  >
                    WhatsApp ↗
                  </button>

                  <button
                    onClick={() =>
                      setCommandeOuverte(
                        commandeOuverte === commande.id
                          ? null
                          : commande.id
                      )
                    }
                    className="rounded-lg bg-[var(--boutique-accent)] px-4 py-2.5 text-xs font-semibold text-[var(--boutique-principale)] transition hover:bg-[var(--boutique-principale)] hover:text-white"
                  >
                    {commandeOuverte === commande.id
                      ? "Masquer les détails"
                      : "Voir les détails"}
                  </button>

                  <select
                    value={commande.statut}
                    disabled={
                      modificationId === commande.id ||
                      suppressionId === commande.id
                    }
                    onChange={(e) =>
                      modifierStatut(commande.id, e.target.value)
                    }
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 outline-none focus:border-[var(--boutique-secondaire)] disabled:opacity-50"
                  >
                    {statuts.map((statut) => (
                      <option key={statut} value={statut}>
                        {statut}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => supprimerCommande(commande)}
                    disabled={
                      suppressionId === commande.id ||
                      modificationId === commande.id
                    }
                    className="rounded-lg bg-red-100 px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                  >
                    {suppressionId === commande.id
                      ? "Suppression..."
                      : "Supprimer"}
                  </button>
                </div>
              </div>

              {commandeOuverte === commande.id && (
                <div className="mt-5 space-y-5 rounded-xl bg-[var(--boutique-fond)] p-4">
                  <div>
                    <h4 className="mb-3 font-bold text-[var(--boutique-principale)]">
                      Articles commandés
                    </h4>

                    <div className="space-y-3">
                      {(Array.isArray(commande.articles)
                        ? commande.articles
                        : []
                      ).map((article, index) => (
                        <div
                          key={`${article.id}-${article.taille || "sans-taille"}-${index}`}
                          className="flex items-center justify-between gap-3 border-b border-gray-200 pb-3 last:border-0"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-700">
                              {article.nom}
                            </p>

                            {article.taille && (
                              <p className="mt-1 text-xs text-[var(--boutique-secondaire)]">
                                Taille : {article.taille}
                              </p>
                            )}

                            <p className="mt-1 text-xs text-gray-500">
                              Quantité : {article.quantite}
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-[var(--boutique-principale)]">
                            {formaterPrix(article.total)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-200 pt-4 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Sous-total</span>
                      <span>{formaterPrix(commande.sous_total)}</span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Livraison</span>
                      <span>{formaterPrix(commande.frais_livraison)}</span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-[var(--boutique-principale)]">
                      <span>Total</span>
                      <span>{formaterPrix(commande.total)}</span>
                    </div>
                  </div>

                  {commande.client_remarques && (
                    <div className="border-t border-gray-200 pt-4">
                      <h4 className="text-sm font-bold text-[var(--boutique-principale)]">
                        Remarques du client
                      </h4>

                      <p className="mt-2 text-sm text-gray-600">
                        {commande.client_remarques}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <div className="border-t border-gray-100 bg-[var(--boutique-fond)] px-6 py-4 md:px-8">
        <p className="text-xs text-gray-500">
          {commandesFiltrees.length} commande(s) affichée(s) sur {commandes.length}
        </p>
      </div>
    </section>
  );
}

export default OrdersManagement;