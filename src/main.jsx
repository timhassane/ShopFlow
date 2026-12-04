import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { BOUTIQUE } from "./config.js";

import "./index.css";

const root = document.documentElement;

root.style.setProperty(
  "--boutique-principale",
  BOUTIQUE.couleurs.principale
);

root.style.setProperty(
  "--boutique-secondaire",
  BOUTIQUE.couleurs.secondaire
);

root.style.setProperty(
  "--boutique-accent",
  BOUTIQUE.couleurs.accent
);

root.style.setProperty(
  "--boutique-fond",
  BOUTIQUE.couleurs.fond
);

root.style.setProperty(
  "--boutique-texte",
  BOUTIQUE.couleurs.texte
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </StrictMode>
);