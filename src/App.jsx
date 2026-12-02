import { products } from "./data/products";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProductCard from "./components/ProductCard";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-green-50">
      <Header nombreArticles={0} />
      <main className="max-w-6xl mx-auto p-4 flex-1 w-full">
        <h2 className="text-2xl font-bold my-6">Nos produits</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} produit={p} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
