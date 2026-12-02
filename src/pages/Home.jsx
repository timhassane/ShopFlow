import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabase";
import ProductCard from "../components/ProductCard";

function Home() {
  const carouselRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    async function chargerProduits() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true })
        .limit(10);

      if (error) {
        setErreur(error.message);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    chargerProduits();
  }, []);

  function defiler(direction) {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const premiereCarte = carousel.querySelector(".carousel-item");

    if (!premiereCarte) return;

    const largeurCarte = premiereCarte.getBoundingClientRect().width;
    const espace = parseFloat(getComputedStyle(carousel).gap) || 0;

    carousel.scrollBy({
      left: direction * (largeurCarte + espace),
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel || products.length <= 1) return;

    const interval = setInterval(() => {
      const premiereCarte = carousel.querySelector(".carousel-item");

      if (!premiereCarte) return;

      const largeurCarte = premiereCarte.getBoundingClientRect().width;
      const espace = parseFloat(getComputedStyle(carousel).gap) || 0;
      const distance = largeurCarte + espace;

      const finAtteinte =
        carousel.scrollLeft + carousel.clientWidth >=
        carousel.scrollWidth - 5;

      if (finAtteinte) {
        carousel.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        carousel.scrollBy({
          left: distance,
          behavior: "smooth",
        });
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [products.length]);

  return (
    <div className="bg-[#FAFAF5]">
      <section className="relative my-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#164B35] via-[#1D6847] to-[#23865B] px-6 py-20 text-white md:px-16 md:py-28">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-emerald-200">
            Élégance • Style • Authenticité
          </p>

          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-6xl">
            Votre style,
            <br />
            votre identité.
          </h1>

          <p className="mb-9 max-w-lg text-base leading-relaxed text-white/80 md:text-lg">
            Découvrez notre sélection de vêtements et accessoires
            pour affirmer votre style avec élégance au quotidien.
          </p>

          <Link
            to="/boutique"
            className="inline-block rounded-full bg-white px-8 py-4 font-semibold text-[#164B35] transition duration-300 hover:bg-[#DCE9DF] hover:shadow-xl"
          >
            Découvrir la boutique →
          </Link>
        </div>
      </section>

      <section className="py-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#23865B]">
          Bienvenue chez Eliana Shop
        </p>

        <h2 className="text-3xl font-bold text-[#164B35] md:text-4xl">
          L'élégance à portée de main
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
          Trouvez les pièces qui correspondent à votre personnalité
          et composez un look qui vous ressemble.
        </p>
      </section>

      <section className="py-10">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#23865B]">
              Notre sélection
            </p>

            <h2 className="text-2xl font-bold text-[#164B35] md:text-3xl">
              Produits à la une
            </h2>
          </div>

          <Link
            to="/boutique"
            className="hidden font-semibold text-[#23865B] transition hover:text-[#164B35] sm:block"
          >
            Tout découvrir →
          </Link>
        </div>

        {loading ? (
          <p className="py-10 text-center text-[#164B35]">
            Chargement de nos produits...
          </p>
        ) : erreur ? (
          <p className="py-10 text-center text-red-600">
            Impossible de charger les produits : {erreur}
          </p>
        ) : products.length > 0 ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => defiler(-1)}
              aria-label="Produits précédents"
              className="absolute -left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#164B35] shadow-lg transition hover:bg-[#164B35] hover:text-white md:flex"
            >
              &#10094;
            </button>

            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-5"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              {products.map((p) => (
                <div
                  key={p.id}
                  className="carousel-item w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]"
                >
                  <ProductCard produit={p} />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => defiler(1)}
              aria-label="Produits suivants"
              className="absolute -right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#164B35] shadow-lg transition hover:bg-[#164B35] hover:text-white md:flex"
            >
              &#10095;
            </button>
          </div>
        ) : (
          <p className="py-10 text-center text-gray-500">
            Nos produits seront bientôt disponibles.
          </p>
        )}

        <div className="mt-6 text-center sm:hidden">
          <Link
            to="/boutique"
            className="inline-block rounded-full bg-[#164B35] px-7 py-3 font-semibold text-white transition hover:bg-[#23865B]"
          >
            Voir tous les produits
          </Link>
        </div>
      </section>

      <section className="my-12 grid gap-6 rounded-3xl bg-[#DCE9DF] p-8 text-center md:grid-cols-3 md:p-12">
        <div>
          <div className="mb-3 text-3xl">✦</div>
          <h3 className="font-bold text-[#164B35]">
            Style et élégance
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Des articles sélectionnés pour votre style.
          </p>
        </div>

        <div>
          <div className="mb-3 text-3xl">♡</div>
          <h3 className="font-bold text-[#164B35]">
            Service client
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Une équipe disponible pour vous accompagner.
          </p>
        </div>

        <div>
          <div className="mb-3 text-3xl">✓</div>
          <h3 className="font-bold text-[#164B35]">
            Commande facile
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            Contactez-nous simplement pour commander.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;