export const NUMERO_VENDEUR = "2250506804174";

export function formaterPrix(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

export function genererMessage(panier, total, client) {
  const lignes = panier
    .map((a) => `- ${a.nom} x${a.quantite} : ${formaterPrix(a.prix * a.quantite)}`)
    .join("\n");

  let message =
    `Bonjour, je souhaite passer commande :\n\n` +
    `${lignes}\n\n` +
    `Total : ${formaterPrix(total)}\n\n` +
    `Nom : ${client.nom}\n` +
    `Téléphone : ${client.telephone}\n` +
    `Adresse de livraison : ${client.adresse}`;

  if (client.remarques.trim()) {
    message += `\nRemarques : ${client.remarques}`;
  }

  return message;
}

export function genererLien(message) {
  return `https://wa.me/${NUMERO_VENDEUR}?text=${encodeURIComponent(message)}`;
}