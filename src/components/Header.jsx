import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Header() {
  const { totalArticles } = useCart();

  const style = ({ isActive }) =>
    `whitespace-nowrap transition-colors duration-200 ${
      isActive
        ? "text-white font-bold border-b-2 border-white pb-1"
        : "text-white/80 hover:text-white"
    }`;

  return (
    <header className="bg-forest text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-3 py-4 sm:px-4 md:flex md:items-center md:justify-between md:gap-6 md:py-5">

        {/* Logo */}
        <div className="flex justify-center md:justify-start">
          <Link to="/" className="text-2xl sm:text-3xl font-bold tracking-wide text-center">
            ELI<span className="text-sage">ANA</span>
            <span className="block text-[9px] tracking-[0.35em] font-normal text-white/70 mt-1">
              SHOP
            </span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="mt-4 flex items-center justify-center gap-3 sm:gap-5 md:mt-0 md:gap-6 text-xs sm:text-sm md:text-base font-medium">
          <NavLink to="/" end className={style}>
            Accueil
          </NavLink>

          <NavLink to="/boutique" className={style}>
            Boutique
          </NavLink>

          <NavLink to="/contact" className={style}>
            Contact
          </NavLink>

          {/* Panier */}
          <Link
            to="/panier"
            aria-label={`Voir le panier, ${totalArticles} article(s)`}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/10 transition-colors sm:h-10 sm:w-10"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.8}
              stroke="currentColor"
              className="h-6 w-6 sm:h-7 sm:w-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.085.836l.383 1.447m0 0L7.5 14.25a2.25 2.25 0 002.25 1.75h7.5a2.25 2.25 0 002.25-1.75l1.5-6.75H5.104zM9 21h.008v.008H9V21zm8 0h.008v.008H17V21z"
              />
            </svg>

            {totalArticles > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-forest">
                {totalArticles}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;