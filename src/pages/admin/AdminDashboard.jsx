import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../supabase.js";
import { BOUTIQUE } from "../../config";
import OrdersManagement from "./OrdersManagement";

const formulaireInitial = {
  nom: "",
  prix: "",
  categorie: "",
  image: "",
  description: "",
  tailles: [],
  disponible: true,
};

const taillesVetements = ["S", "M", "L", "XL", "XXL", "XXXL"];
const taillesChaussures = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

const inputStyle =
  "w-full rounded-xl border border-gray-200 bg-[#FAFAF5] px-4 py-3 text-sm text-[#202820] outline-none transition focus:border-[#23865B] focus:ring-2 focus:ring-[#23865B]/10";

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

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  async function chargerProduits() {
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
  let actif = true;

  async function chargerAuDemarrage() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (!actif) return;

    if (error) {
      setErreur(error.message);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  chargerAuDemarrage();

  return () => {
    actif = false;
  };
}, []);

  function modifierChamp(e) {
    const { name, value, type, checked } = e.target;

    setFormulaire((ancien) => ({
      ...ancien,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function modifierTaille(taille) {
    setFormulaire((ancien) => ({
      ...ancien,
      tailles: ancien.tailles.includes(taille)
        ? ancien.tailles.filter((t) => t !== taille)
        : [...ancien.tailles, taille],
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
    setFormulaire({
      ...formulaireInitial,
      tailles: [],
    });
    setEditionId(null);
    setImageFile(null);
    setImagePreview("");
  }

  async function envoyerImage() {
    if (!imageFile) {
      return formulaire.image;
    }

    const extension =
      imageFile.name.split(".").pop()?.toLowerCase() || "jpg";

    const nomFichier = `${crypto.randomUUID()}.${extension}`;
    const chemin = `products/${nomFichier}`;

    const { error } = await supabase.storage
      .from("products-images")
      .upload(chemin, imageFile, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      throw new Error(
        `Erreur lors de l'envoi de l'image : ${error.message}`
      );
    }

    const { data } = supabase.storage
      .from("products-images")
      .getPublicUrl(chemin);

    return data.publicUrl;
  }

  function extraireCheminImage(url) {
    if (!url) return null;

    const marqueur =
      "/storage/v1/object/public/products-images/";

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
      const imageUrl = await envoyerImage();

      const produit = {
        nom: formulaire.nom.trim(),
        prix,
        categorie: formulaire.categorie.trim(),
        image: imageUrl,
        description: formulaire.description.trim(),
        tailles: formulaire.tailles,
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
      tailles: Array.isArray(produit.tailles)
        ? produit.tailles
        : [],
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

  const produitsDisponibles = products.filter(
    (p) => p.disponible
  ).length;

  const produitsEpuises = products.length - produitsDisponibles;

  return (
    <div className="min-h-screen bg-[#FAFAF5] -mx-4 -mt-4 px-4 py-6 md:-mx-4 md:px-8 md:py-10">
      <header className="mb-8 rounded-2xl bg-[#164B35] p-6 text-white shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200">
              {BOUTIQUE.nom} {BOUTIQUE.suffixe}
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">
              Administration
            </h1>

            <p className="mt-2 text-sm text-white/70">
              Gérez votre boutique en toute simplicité.
            </p>
          </div>

          <button
            onClick={deconnecter}
            className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#164B35]"
          >
            Déconnexion ↗
          </button>
        </div>
      </header>

      <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Nombre de produits
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCE9DF] text-xl text-[#164B35]">
              ◈
            </span>
          </div>

          <p className="text-3xl font-bold text-[#164B35]">
            {products.length}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Produits enregistrés
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Produits disponibles
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
              ✓
            </span>
          </div>

          <p className="text-3xl font-bold text-emerald-600">
            {produitsDisponibles}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Articles en stock
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Produits épuisés
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-red-500">
              !
            </span>
          </div>

          <p className="text-3xl font-bold text-red-500">
            {produitsEpuises}
          </p>

          <p className="mt-2 text-xs text-gray-400">
            Articles indisponibles
          </p>
        </div>
      </section>

      <OrdersManagement />

      {message && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">
          <span className="font-bold">✓</span>
          {message}
        </div>
      )}

      {erreur && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <span className="font-bold">!</span>
          {erreur}
        </div>
      )}

      <section className="mb-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-5 md:px-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#23865B]">
            Catalogue
          </p>

          <h2 className="text-xl font-bold text-[#164B35] md:text-2xl">
            {editionId !== null
              ? "Modifier un produit"
              : "Ajouter un produit"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Renseignez les informations de votre article.
          </p>
        </div>

        <form
          onSubmit={enregistrerProduit}
          className="space-y-6 p-6 md:p-8"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#202820]">
              Nom du produit *
            </label>

            <input
              name="nom"
              value={formulaire.nom}
              onChange={modifierChamp}
              required
              className={inputStyle}
              placeholder="Ex : T-shirt noir"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#202820]">
                Prix en {BOUTIQUE.devise} *
              </label>

              <input
                type="number"
                name="prix"
                value={formulaire.prix}
                onChange={modifierChamp}
                min="0"
                step="1"
                required
                className={inputStyle}
                placeholder="Ex : 25000"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#202820]">
                Catégorie *
              </label>

              <input
                name="categorie"
                value={formulaire.categorie}
                onChange={modifierChamp}
                required
                className={inputStyle}
                placeholder="Ex : Vêtements"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-[#FAFAF5] p-5">
            <div className="mb-4">
              <label className="block text-sm font-semibold text-[#202820]">
                Tailles disponibles
              </label>

              <p className="mt-1 text-xs text-gray-500">
                Cochez toutes les tailles proposées pour ce produit.
                Vous pouvez laisser cette section vide si le produit n'a pas de taille.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-3 text-sm font-semibold text-[#164B35]">
                  Vêtements
                </p>

                <div className="flex flex-wrap gap-3">
                  {taillesVetements.map((taille) => (
                    <label
                      key={taille}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                        formulaire.tailles.includes(taille)
                          ? "border-[#164B35] bg-[#DCE9DF] text-[#164B35]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-[#23865B]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formulaire.tailles.includes(taille)}
                        onChange={() => modifierTaille(taille)}
                        className="h-4 w-4 accent-[#164B35]"
                      />
                      {taille}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-[#164B35]">
                  Chaussures
                </p>

                <div className="flex flex-wrap gap-3">
                  {taillesChaussures.map((taille) => (
                    <label
                      key={taille}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                        formulaire.tailles.includes(taille)
                          ? "border-[#164B35] bg-[#DCE9DF] text-[#164B35]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-[#23865B]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formulaire.tailles.includes(taille)}
                        onChange={() => modifierTaille(taille)}
                        className="h-4 w-4 accent-[#164B35]"
                      />
                      {taille}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-5 text-xs font-medium text-[#23865B]">
              {formulaire.tailles.length} taille(s) sélectionnée(s)
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#202820]">
              Photo du produit *
            </label>

            <div className="rounded-2xl border-2 border-dashed border-[#DCE9DF] bg-[#FAFAF5] p-6 text-center transition hover:border-[#23865B] md:p-8">
              <div className="mb-3 text-4xl">📸</div>

              <p className="font-semibold text-[#164B35]">
                Ajoutez une belle photo
              </p>

              <p className="mb-5 mt-2 text-xs text-gray-500">
                PNG, JPG ou WEBP — 5 Mo maximum
              </p>

              <label className="inline-block cursor-pointer rounded-xl bg-[#164B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#23865B]">
                Choisir une photo

                <input
                  type="file"
                  accept="image/*"
                  onChange={choisirImage}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {imagePreview && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#202820]">
                Aperçu de l'image
              </p>

              <div className="inline-block overflow-hidden rounded-xl border border-gray-100 bg-[#FAFAF5] p-2">
                <img
                  src={imagePreview}
                  alt="Aperçu du produit"
                  className="h-48 w-40 rounded-lg object-cover"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#202820]">
              Description
            </label>

            <textarea
              name="description"
              value={formulaire.description}
              onChange={modifierChamp}
              rows="4"
              className={inputStyle}
              placeholder="Présentez les caractéristiques de votre produit..."
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#FAFAF5] p-4">
            <input
              type="checkbox"
              name="disponible"
              checked={formulaire.disponible}
              onChange={modifierChamp}
              className="h-5 w-5 accent-[#164B35]"
            />

            <span>
              <span className="block text-sm font-semibold text-[#164B35]">
                Produit disponible
              </span>
              <span className="text-xs text-gray-500">
                Afficher cet article comme disponible dans la boutique.
              </span>
            </span>
          </label>

          <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={uploading}
              className="rounded-xl bg-[#164B35] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#23865B] disabled:cursor-not-allowed disabled:opacity-50"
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
                className="rounded-xl bg-gray-100 px-7 py-3.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-200 disabled:opacity-50"
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-6 py-5 md:px-8">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#23865B]">
            Inventaire
          </p>

          <h2 className="text-xl font-bold text-[#164B35] md:text-2xl">
            Gestion des produits
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Consultez, modifiez ou supprimez vos articles.
          </p>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-gray-500">
            Chargement des produits...
          </p>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <p className="mb-2 text-3xl">🛍️</p>
            <p className="font-semibold text-[#164B35]">
              Aucun produit enregistré
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Ajoutez votre premier produit avec le formulaire ci-dessus.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#FAFAF5]">
                <tr className="text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Produit</th>
                  <th className="px-5 py-4">Prix</th>
                  <th className="px-5 py-4">Catégorie</th>
                  <th className="px-5 py-4">Tailles</th>
                  <th className="px-5 py-4">Disponibilité</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((produit) => (
                  <tr
                    key={produit.id}
                    className="border-b border-gray-100 transition hover:bg-[#FAFAF5]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={produit.image || "/images/default.jpg"}
                          alt={produit.nom}
                          onError={(e) => {
                            e.currentTarget.src = "/images/default.jpg";
                          }}
                          className="h-14 w-12 rounded-lg object-cover"
                        />

                        <span className="max-w-[180px] truncate text-sm font-semibold text-[#164B35]">
                          {produit.nom}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#164B35]">
                      {Number(produit.prix).toLocaleString("fr-FR")} {BOUTIQUE.devise}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {produit.categorie}
                    </td>

                    <td className="px-5 py-4">
                      {Array.isArray(produit.tailles) && produit.tailles.length > 0 ? (
                        <div className="flex max-w-[180px] flex-wrap gap-1">
                          {produit.tailles.map((taille) => (
                            <span
                              key={taille}
                              className="rounded-md bg-[#DCE9DF] px-2 py-1 text-xs font-semibold text-[#164B35]"
                            >
                              {taille}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Sans taille
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          produit.disponible
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {produit.disponible ? "Disponible" : "Épuisé"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => preparerModification(produit)}
                          className="rounded-lg bg-[#DCE9DF] px-3 py-2 text-xs font-semibold text-[#164B35] transition hover:bg-[#164B35] hover:text-white"
                        >
                          Modifier
                        </button>

                        <button
                          onClick={() => supprimerProduit(produit.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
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

        <div className="border-t border-gray-100 bg-[#FAFAF5] px-6 py-4">
          <p className="text-xs text-gray-500">
            {products.length} produit(s) enregistré(s)
          </p>
        </div>
      </section>

      <footer className="py-8 text-center">
        <p className="text-xs tracking-wide text-gray-400">
          {BOUTIQUE.nom.toUpperCase()} {BOUTIQUE.suffixe.toUpperCase()} · ESPACE ADMINISTRATION
        </p>
      </footer>
    </div>
  );
}

export default AdminDashboard;