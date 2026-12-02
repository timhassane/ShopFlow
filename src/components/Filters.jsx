import { useEffect, useRef, useState } from "react";

function CustomSelect({ valeur, options, onChange, placeholder }) {
  const [ouvert, setOuvert] = useState(false);
  const selectRef = useRef(null);

  useEffect(() => {
    function fermerMenu(e) {
      if (selectRef.current && !selectRef.current.contains(e.target)) {
        setOuvert(false);
      }
    }

    function gererClavier(e) {
      if (e.key === "Escape") {
        setOuvert(false);
      }
    }

    document.addEventListener("mousedown", fermerMenu);
    document.addEventListener("keydown", gererClavier);

    return () => {
      document.removeEventListener("mousedown", fermerMenu);
      document.removeEventListener("keydown", gererClavier);
    };
  }, []);

  const optionSelectionnee = options.find(
    (option) => option.value === valeur
  );

  return (
    <div className="relative w-full" ref={selectRef}>
      <button
        type="button"
        onClick={() => setOuvert(!ouvert)}
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        className={`w-full flex items-center justify-between bg-white border rounded-sm px-4 py-4 text-sm text-left transition-all duration-300 ${
          ouvert
            ? "border-forest ring-1 ring-forest"
            : "border-gray-200 hover:border-forest"
        }`}
      >
        <span className={optionSelectionnee ? "text-dark" : "text-gray-400"}>
          {optionSelectionnee?.label || placeholder}
        </span>

        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className={`w-4 h-4 text-forest transition-transform duration-300 ${
            ouvert ? "rotate-180" : ""
          }`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m19.5 8.25-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>

      <div
        className={`absolute z-30 top-full left-0 mt-2 w-full bg-white border border-sage shadow-lg rounded-sm overflow-hidden origin-top transition-all duration-200 ${
          ouvert
            ? "opacity-100 scale-100 visible"
            : "opacity-0 scale-95 invisible pointer-events-none"
        }`}
      >
        <ul role="listbox" className="py-2 max-h-60 overflow-y-auto">
          {options.map((option) => (
            <li key={option.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={valeur === option.value}
                onClick={() => {
                  onChange(option.value);
                  setOuvert(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 text-sm text-left transition-colors duration-200 ${
                  valeur === option.value
                    ? "bg-sage/50 text-forest font-semibold"
                    : "text-dark hover:bg-cream hover:text-forest"
                }`}
              >
                {option.label}

                {valeur === option.value && (
                  <span className="text-forest">✓</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Filters({
  recherche,
  setRecherche,
  categorie,
  setCategorie,
  tri,
  setTri,
  categories,
}) {
  const optionsCategories = [
    { value: "Toutes", label: "Toutes les catégories" },
    ...categories.map((c) => ({
      value: c,
      label: c,
    })),
  ];

  const optionsTri = [
    { value: "aucun", label: "Trier par..." },
    { value: "croissant", label: "Prix croissant" },
    { value: "decroissant", label: "Prix décroissant" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-8">
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-forest">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-4.34-4.34m0 0A7.5 7.5 0 1 0 6.05 5.05a7.5 7.5 0 0 0 10.61 10.61Z"
            />
          </svg>
        </span>

        <input
          type="text"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher un produit..."
          className="w-full bg-white border border-gray-200 rounded-sm pl-12 pr-4 py-4 text-sm text-dark placeholder:text-gray-400 outline-none transition-all duration-300 focus:border-forest focus:ring-1 focus:ring-forest"
        />
      </div>

      <CustomSelect
        valeur={categorie}
        options={optionsCategories}
        onChange={setCategorie}
        placeholder="Toutes les catégories"
      />

      <CustomSelect
        valeur={tri}
        options={optionsTri}
        onChange={setTri}
        placeholder="Trier par..."
      />
    </div>
  );
}

export default Filters;