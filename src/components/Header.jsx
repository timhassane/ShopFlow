function Header({ nombreArticles = 0 }) {
  return (
    <header className="bg-linear-to-r from-lime-600 via-lime-300 to-red-400 text-white sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <h1 className="text-xl font-bold">ELI<span className="text-[#0E6600]">ANA</span> </h1>
        <nav className="flex gap-4 items-center">
          <a href="#" className="hover:underline hover:text-[#0E6600]">Accueil</a>
          <a href="#" className="hover:underline hover:text-[#0E6600]" >Boutique</a>
          <a href="#" className="hover:underline hover:text-[#0E6600]">Contact</a>
          <span className="bg-white text-black rounded-full px-3 py-1 text-sm font-semibold">
            Panier : {nombreArticles}
          </span>
        </nav>
      </div>
    </header>
  );
}

export default Header;