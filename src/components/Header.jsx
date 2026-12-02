import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";


function Header({ nombreArticles = 0 }) {
  const { totalArticles } = useCart();
  const style = ({ isActive }) =>
    isActive ? "underline font-bold text-[#0E6600]" : "hover:underline";

 
  return (
    <header className="bg-linear-to-r from-lime-600 via-lime-300 to-red-400 text-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 p-4">
        <Link to="\" className="text-3xl font-bold">ELI<span className="text-[#0E6600]">ANA</span> </Link>
        
        <nav className="flex flex-wrap gap-3 items-center text-sm sm:text-base">

          <NavLink to="/" className={style}>Accueil</NavLink>
          <NavLink to="/boutique" className={style}>Boutique</NavLink>
          <NavLink to="/contact" className={style}>Contact</NavLink>
          <Link
            to="/panier"
            className="bg-white text-black rounded-full px-3 py-1 text-sm font-semibold"
          >
            Panier : {totalArticles}
          </Link>

        </nav>
      </div>
    </header>
  );
}

export default Header;