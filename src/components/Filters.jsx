function Filters({
  recherche, setRecherche,
  categorie, setCategorie,
  tri, setTri,
  categories,
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3 my-4">
      <input
        type="text"
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
        placeholder="Rechercher un produit..."
        className="border rounded-lg p-2 w-full"
      />

      <select
        value={categorie}
        onChange={(e) => setCategorie(e.target.value)}
        className="border rounded-lg p-2 w-full"
      >
        <option value="Toutes">Toutes les catégories</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        value={tri}
        onChange={(e) => setTri(e.target.value)}
        className="border rounded-lg p-2 w-full"
      >
        <option value="aucun">Trier par...</option>
        <option value="croissant">Prix croissant</option>
        <option value="decroissant">Prix décroissant</option>
      </select>
    </div>
  );
}

export default Filters;