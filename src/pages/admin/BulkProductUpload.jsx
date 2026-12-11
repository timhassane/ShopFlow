import { useState } from "react";
import { supabase } from "../../../supabase.js";
import { BOUTIQUE } from "../../config";

const TAILLES_VETEMENTS = [
  "S", "M", "L", "XL", "XXL", "XXXL"
];

const TAILLES_CHAUSSURES = [
  "36", "37", "38", "39", "40",
  "41", "42", "43", "44", "45"
];

const categories = Array.isArray(BOUTIQUE.categories)
  ? BOUTIQUE.categories
  : [
      "Vêtements",
      "Chaussures",
      "Sacs",
      "Accessoires",
      "Produits cosmétiques",
    ];

const TYPES_PRODUITS = {
  Vêtements: ["T-shirts", "Polos", "Chemises", "Pantalons"],
  Chaussures: ["Baskets", "Sandales"],
  Sacs: ["Sacs à main", "Sacs à dos", "Sacoches"],
  Accessoires: ["Montres", "Ceintures", "Casquettes"],
  "Produits cosmétiques": ["Parfums", "Soins"],
};

export default function BulkProductUpload({ onSuccess }) {
  const [fichiers, setFichiers] = useState([]);
  const [nomCommun, setNomCommun] = useState("");
  const [prix, setPrix] = useState("");
  const [categorie, setCategorie] = useState(categories[0] || "");
  const [typeProduit, setTypeProduit] = useState("");
  const [description, setDescription] = useState("");
  const [tailles, setTailles] = useState([]);
  const [disponible, setDisponible] = useState(true);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const gererSelectionImages = (event) => {
    const selection = Array.from(event.target.files || []);

    setErreur("");
    setMessage("");

    if (selection.length > 20) {
      setErreur("Vous pouvez ajouter au maximum 20 produits à la fois.");
      event.target.value = "";
      return;
    }

    for (const fichier of selection) {
      if (!fichier.type.startsWith("image/")) {
        setErreur(`${fichier.name} n'est pas une image valide.`);
        event.target.value = "";
        return;
      }

      if (fichier.size > 5 * 1024 * 1024) {
        setErreur(`${fichier.name} dépasse la limite de 5 Mo.`);
        event.target.value = "";
        return;
      }
    }

    setFichiers(selection);
  };

  const basculerTaille = (taille) => {
    setTailles((anciennes) =>
      anciennes.includes(taille)
        ? anciennes.filter((t) => t !== taille)
        : [...anciennes, taille]
    );
  };

  const enregistrerProduits = async (event) => {
    event.preventDefault();

    setErreur("");
    setMessage("");

    if (fichiers.length === 0) {
      setErreur("Veuillez sélectionner au moins une image.");
      return;
    }

    if (!nomCommun.trim()) {
      setErreur("Veuillez saisir le nom commun des produits.");
      return;
    }

    if (!prix || Number(prix) < 0 || !Number.isFinite(Number(prix))) {
      setErreur("Veuillez saisir un prix valide.");
      return;
    }

    if (!categorie) {
      setErreur("Veuillez sélectionner une catégorie.");
      return;
    }

    if (!typeProduit) {
      setErreur("Veuillez sélectionner un type de produit.");
      return;
    }

    setChargement(true);

    const cheminsImages = [];

    try {
      const produits = [];

      for (const fichier of fichiers) {
        const extension =
          fichier.name.split(".").pop()?.toLowerCase() || "jpg";

        const chemin = `produits/${crypto.randomUUID()}.${extension}`;

        const { error: erreurUpload } = await supabase.storage
          .from("products-images")
          .upload(chemin, fichier, {
            upsert: false,
            contentType: fichier.type,
          });

        if (erreurUpload) {
          throw erreurUpload;
        }

        cheminsImages.push(chemin);

        const { data: urlData } = supabase.storage
          .from("products-images")
          .getPublicUrl(chemin);

        produits.push({
          nom: nomCommun.trim(),
          prix: Number(prix),
          categorie,
          type: typeProduit,
          image: urlData.publicUrl,
          description,
          tailles,
          disponible,
        });
      }

      const { error: erreurInsertion } = await supabase
        .from("products")
        .insert(produits);

      if (erreurInsertion) {
        throw erreurInsertion;
      }

      const nombreAjoute = produits.length;

      setFichiers([]);
      setNomCommun("");
      setPrix("");
      setTypeProduit("");
      setDescription("");
      setTailles([]);
      setDisponible(true);

      setMessage(
        `${nombreAjoute} produit(s) ajouté(s) avec succès !`
      );

      if (onSuccess) {
        await onSuccess(nombreAjoute);
      }
    } catch (error) {
      console.error("Erreur ajout groupé :", error);

      if (cheminsImages.length > 0) {
        await supabase.storage
          .from("products-images")
          .remove(cheminsImages);
      }

      setErreur(
        error.message || "Une erreur est survenue pendant l'ajout."
      );
    } finally {
      setChargement(false);
    }
  };

  const taillesDisponibles = [
    ...TAILLES_VETEMENTS,
    ...TAILLES_CHAUSSURES,
  ];

  return (
    <section className="mb-8 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Ajouter plusieurs produits
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Sélectionnez plusieurs photos et appliquez les mêmes
          informations à tous les produits.
        </p>
      </div>

      {erreur && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {erreur}
        </div>
      )}

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <form onSubmit={enregistrerProduits} className="space-y-5">
        {/* Photos */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Photos des produits (20 maximum)
          </label>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={gererSelectionImages}
            className="w-full rounded-lg border border-slate-300 p-3"
          />

          <p className="mt-1 text-xs text-slate-500">
            Chaque image doit peser 5 Mo maximum.
          </p>
        </div>

        {/* Liste des photos */}
        {fichiers.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-2 font-semibold text-slate-800">
              Photos sélectionnées : {fichiers.length}
            </h3>

            <ul className="space-y-1">
              {fichiers.map((fichier, index) => (
                <li
                  key={`${fichier.name}-${index}`}
                  className="text-sm text-slate-600"
                >
                  {index + 1}. {fichier.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Nom commun */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Nom commun des produits
          </label>

          <input
            type="text"
            value={nomCommun}
            onChange={(event) => setNomCommun(event.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3"
            placeholder="Exemple : Polo homme"
          />

          <p className="mt-1 text-xs text-slate-500">
            Ce nom sera appliqué à toutes les photos sélectionnées.
          </p>
        </div>

        {/* Prix */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Prix commun (FCFA)
          </label>

          <input
            type="number"
            min="0"
            value={prix}
            onChange={(event) => setPrix(event.target.value)}
            className="w-full rounded-lg border border-slate-300 p-3"
            placeholder="Exemple : 15000"
          />
        </div>

        {/* Catégorie */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Catégorie commune
          </label>

          <select
            value={categorie}
            onChange={(event) => {
              setCategorie(event.target.value);
              setTypeProduit("");
            }}
            className="w-full rounded-lg border border-slate-300 p-3"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        {/* Type de produit */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Type de produit
          </label>

          <select
            value={typeProduit}
            onChange={(event) => setTypeProduit(event.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 p-3"
          >
            <option value="">Choisir un type</option>

            {(TYPES_PRODUITS[categorie] || []).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        {/* Description */}
        <div>
          <label className="mb-2 block font-semibold text-slate-700">
            Description commune
          </label>

          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows="3"
            className="w-full rounded-lg border border-slate-300 p-3"
            placeholder="Description des produits..."
          />
        </div>

        {/* Tailles */}
        <div>
          <p className="mb-2 font-semibold text-slate-700">
            Tailles communes
          </p>

          <div className="flex flex-wrap gap-3">
            {taillesDisponibles.map((taille) => (
              <label
                key={taille}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2"
              >
                <input
                  type="checkbox"
                  checked={tailles.includes(taille)}
                  onChange={() => basculerTaille(taille)}
                />

                <span className="text-sm">{taille}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Disponibilité */}
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={disponible}
            onChange={(event) => setDisponible(event.target.checked)}
          />

          <span className="font-medium text-slate-700">
            Tous les produits sont disponibles
          </span>
        </label>

        {/* Bouton */}
        <button
          type="submit"
          disabled={chargement || fichiers.length === 0}
          className="w-full rounded-lg bg-blue-900 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {chargement
            ? "Enregistrement en cours..."
            : `Ajouter ${fichiers.length} produit(s)`}
        </button>
      </form>
    </section>
  );
}