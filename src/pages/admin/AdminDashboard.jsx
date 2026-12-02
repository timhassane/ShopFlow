import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../supabase.js";

const formulaireInitial = {
  nom: "",
  prix: "",
  categorie: "",
  image: "",
  description: "",
  disponible: true,
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [formulaire, setFormulaire] = useState(formulaireInitial);
  const [editionId, setEditionId] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  // Nettoyage des aperçus temporaires
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  async function chargerProduits() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      setErreur(error.message);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    chargerProduits();
  }, []);

  function modifierChamp(e) {
    const { name, value, type, checked } = e.target;

    setFormulaire((ancien) => ({
      ...ancien,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function choisirImage(e) {
    const fichier = e.target.files?.[0];

    if (!fichier) return;

    setErreur("");
    setMessage("");

    if (!fichier.type.startsWith("image/")) {
      setErreur("Veuillez sélectionner un fichier image.");
      e.target.value = "";
      return;
    }

    if (fichier.size > 5 * 1024 * 1024) {
      setErreur("L'image ne doit pas dépasser 5 Mo.");
      e.target.value = "";
      return;
    }

    setImageFile(fichier);
    setImagePreview(URL.createObjectURL(fichier));
  }

  function reinitialiser() {
    setFormulaire(formulaireInitial);
    setEditionId(null);
    setImageFile(null);
    setImagePreview("");
  }

  async function envoyerImage() {
    if (!imageFile) {
      return formulaire.image;
    }

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const nomFichier = `${crypto.randomUUID()}.${extension}`;
    const chemin = `products/${nomFichier}`;

    const { error } = await supabase.storage
      .from("products-images")
      .upload(chemin, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw new Error(`Erreur lors de l'envoi de l'image : ${error.message}`);
    }

    const { data } = supabase.storage
      .from("products-images")
      .getPublicUrl(chemin);

    return data.publicUrl;
  }

  function extraireCheminImage(url) {
  if (!url) return null;

  const marqueur = "/storage/v1/object/public/products-images/";

  const position = url.indexOf(marqueur);

  if (position === -1) return null;

  return decodeURIComponent(
    url.substring(position + marqueur.length)
  );
}

  async function enregistrerProduit(e) {
    e.preventDefault();

    setErreur("");
    setMessage("");

    if (!formulaire.nom.trim() || !formulaire.categorie.trim()) {
      setErreur("Veuillez remplir les champs obligatoires.");
      return;
    }

    const prix = Number(formulaire.prix);

    if (!Number.isFinite(prix) || prix < 0) {
      setErreur("Veuillez saisir un prix valide.");
      return;
    }

    if (editionId === null && !imageFile) {
      setErreur("Veuillez sélectionner une image pour ce produit.");
      return;
    }

    if (editionId !== null && !imageFile && !formulaire.image) {
      setErreur("Ce produit doit posséder une image.");
      return;
    }

    setUploading(true);

    try {
      // Envoyer la nouvelle image si nécessaire
      const imageUrl = await envoyerImage();

      const produit = {
        nom: formulaire.nom.trim(),
        prix,
        categorie: formulaire.categorie.trim(),
        image: imageUrl,
        description: formulaire.description.trim(),
        disponible: formulaire.disponible,
      };

      let resultat;

      if (editionId !== null) {
        resultat = await supabase
          .from("products")
          .update(produit)
          .eq("id", editionId);
      } else {
        resultat = await supabase
          .from("products")
          .insert([produit]);
      }

      if (resultat.error) {
        throw new Error(resultat.error.message);
      }

    if (editionId !== null && imageFile) {
        const ancienChemin = extraireCheminImage(formulaire.image);
        const nouveauChemin = extraireCheminImage(imageUrl);

        if (ancienChemin && ancienChemin !== nouveauChemin) {
            const { error: suppressionError } = await supabase.storage
            .from("products-images")
            .remove([ancienChemin]);

            if (suppressionError) {
            console.error(
                "Impossible de supprimer l'ancienne image :",
                suppressionError.message
            );
            }
        }
    }

      setMessage(
        editionId !== null
          ? "Produit modifié avec succès !"
          : "Produit ajouté avec succès !"
      );

      reinitialiser();
      await chargerProduits();
    } catch (error) {
      setErreur(error.message);
    } finally {
      setUploading(false);
    }
  }

  function preparerModification(produit) {
    setEditionId(produit.id);

    setFormulaire({
      nom: produit.nom || "",
      prix: String(produit.prix ?? ""),
      categorie: produit.categorie || "",
      image: produit.image || "",
      description: produit.description || "",
      disponible: produit.disponible,
    });

    setImageFile(null);
    setImagePreview(produit.image || "");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function supprimerProduit(id) {
    const confirmation = window.confirm(
        "Voulez-vous vraiment supprimer ce produit ?"
    );

    if (!confirmation) return;

    const produit = products.find((p) => p.id === id);

    if (!produit) {
        setErreur("Produit introuvable.");
        return;
    }

    const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

    if (error) {
        setErreur(error.message);
        return;
    }

    const imageUtiliseeAilleurs = products.some(
        (p) => p.id !== id && p.image === produit.image
    );

    if (!imageUtiliseeAilleurs) {
        const chemin = extraireCheminImage(produit.image);

        if (chemin) {
        const { error: suppressionError } = await supabase.storage
            .from("products-images")
            .remove([chemin]);

        if (suppressionError) {
            console.error(
            "Erreur de suppression de l'image :",
            suppressionError.message
            );
        }
        }
    }

    setMessage("Produit supprimé avec succès !");
    await chargerProduits();
}

  async function deconnecter() {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            Administration Eliana Shop
          </h1>

          <p className="text-gray-500">
            Gestion de ta boutique
          </p>
        </div>

        <button
          onClick={deconnecter}
          className="bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Déconnexion
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-500">Nombre de produits</p>
          <p className="text-3xl font-bold">{products.length}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-gray-500">Produits disponibles</p>
          <p className="text-3xl font-bold">
            {products.filter((p) => p.disponible).length}
          </p>
        </div>
      </section>

      <section className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="text-xl font-bold mb-5">
          {editionId !== null ? "Modifier un produit" : "Ajouter un produit"}
        </h2>

        {message && (
          <p className="bg-green-100 text-green-700 p-3 rounded mb-4">
            {message}
          </p>
        )}

        {erreur && (
          <p className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {erreur}
          </p>
        )}

        <form onSubmit={enregistrerProduit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">
              Nom du produit *
            </label>

            <input
              name="nom"
              value={formulaire.nom}
              onChange={modifierChamp}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Ex : T-shirt noir"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-medium">
                Prix en FCFA *
              </label>

              <input
                type="number"
                name="prix"
                value={formulaire.prix}
                onChange={modifierChamp}
                min="0"
                step="1"
                required
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">
                Catégorie *
              </label>

              <input
                name="categorie"
                value={formulaire.categorie}
                onChange={modifierChamp}
                required
                className="w-full border rounded-lg p-3"
                placeholder="Ex : Vêtements"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Photo du produit *
            </label>

            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-black transition bg-gray-50">
                <div className="text-4xl mb-3">📸</div>

                <p className="font-semibold text-gray-800 mb-1">
                    Ajouter une photo du produit
                </p>

                <p className="text-sm text-gray-500 mb-4">
                    PNG, JPG ou WEBP — 5 Mo maximum
                </p>

                <label className="inline-block bg-black text-white px-6 py-3 rounded-xl cursor-pointer hover:bg-gray-800 transition">
                    Choisir une photo

                    <input
                    type="file"
                    accept="image/*"
                    onChange={choisirImage}
                    className="hidden"
                    />
                </label>
            </div>

            <p className="text-sm text-gray-500 mt-1">
              Formats image acceptés. Taille maximale : 5 Mo.
            </p>
          </div>

          {imagePreview && (
            <div>
              <p className="font-medium mb-2">
                Aperçu de l'image
              </p>

              <img
                src={imagePreview}
                alt="Aperçu du produit"
                className="w-40 h-40 object-cover rounded-lg border"
              />
            </div>
          )}

          <div>
            <label className="block mb-1 font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={formulaire.description}
              onChange={modifierChamp}
              rows="4"
              className="w-full border rounded-lg p-3"
              placeholder="Description du produit..."
            />
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="disponible"
              checked={formulaire.disponible}
              onChange={modifierChamp}
            />

            Produit disponible
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {uploading
                ? "Enregistrement en cours..."
                : editionId !== null
                  ? "Enregistrer les modifications"
                  : "Ajouter le produit"}
            </button>

            {editionId !== null && (
              <button
                type="button"
                onClick={reinitialiser}
                disabled={uploading}
                className="bg-gray-200 px-6 py-3 rounded-lg"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-bold mb-5">
          Gestion des produits
        </h2>

        {loading ? (
          <p>Chargement des produits...</p>
        ) : products.length === 0 ? (
          <p>Aucun produit enregistré.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-162.5">
              <thead>
                <tr className="border-b">
                  <th className="p-3">Produit</th>
                  <th className="p-3">Prix</th>
                  <th className="p-3">Catégorie</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((produit) => (
                  <tr key={produit.id} className="border-b">
                    <td className="p-3 font-medium">
                      {produit.nom}
                    </td>

                    <td className="p-3">
                      {Number(produit.prix).toLocaleString("fr-FR")} FCFA
                    </td>

                    <td className="p-3">
                      {produit.categorie}
                    </td>

                    <td className="p-3">
                      {produit.disponible ? "Disponible" : "Indisponible"}
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => preparerModification(produit)}
                          className="bg-blue-600 text-white px-3 py-2 rounded"
                        >
                          Modifier
                        </button>

                        <button
                          onClick={() => supprimerProduit(produit.id)}
                          className="bg-red-600 text-white px-3 py-2 rounded"
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDashboard;