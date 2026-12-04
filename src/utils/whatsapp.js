import { BOUTIQUE } from "../config";

export function formaterPrix(montant) {
  return montant.toLocaleString("fr-FR") + ` ${BOUTIQUE.devise}`;
}

export function genererMessage(panier, montants, client) {
  const { sousTotal, fraisLivraison, totalPrix } = montants;

  const lignes = panier
    .map((a) => {
      return (
        `- ${a.nom}` +
        (a.taille ? ` (Taille : ${a.taille})` : "") +
        ` x${a.quantite} : ${formaterPrix(a.prix * a.quantite)}\n` +
        `  Photo : ${a.image}`
      );
    })
    .join("\n\n");

  let message =
    `Bonjour, je souhaite passer commande chez ${BOUTIQUE.nom} ${BOUTIQUE.suffixe} :\n\n` +
    `${lignes}\n\n` +
    `Sous-total : ${formaterPrix(sousTotal)}\n` +
    `Livraison : ${formaterPrix(fraisLivraison)}\n` +
    `Total : ${formaterPrix(totalPrix)}\n\n` +
    `Nom : ${client.nom}\n` +
    `Téléphone : ${client.telephone}\n` +
    `Adresse de livraison : ${client.adresse}`;

  if (client.remarques.trim()) {
    message += `\nRemarques : ${client.remarques}`;
  }

  return message;
}

export function genererLien(message) {
  return `https://wa.me/${BOUTIQUE.whatsapp}?text=${encodeURIComponent(message)}`;
}