import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../supabase.js";
import { BOUTIQUE } from "../../config";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(false);

  async function connecter(e) {
    e.preventDefault();

    setErreur("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErreur("Adresse e-mail ou mot de passe incorrect.");
      setLoading(false);
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      setErreur("Vous ne disposez pas des droits administrateur.");
      setLoading(false);
      return;
    }

    navigate("/admin", { replace: true });
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{ backgroundColor: "var(--boutique-fond)" }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">

        {/* En-tête */}
        <div
          className="px-8 py-8 text-center text-white"
          style={{
            backgroundColor: "var(--boutique-principale)",
          }}
        >
          <h1 className="text-3xl font-bold">
            {BOUTIQUE.nom} {BOUTIQUE.suffixe}
          </h1>

          <div
            className="mx-auto mt-3 h-1 w-16 rounded-full"
            style={{
              backgroundColor: "var(--boutique-accent)",
            }}
          />

          <p className="mt-4 text-sm text-white/80">
            Espace administrateur
          </p>
        </div>

        {/* Formulaire */}
        <div className="p-8">

          <h2
            className="mb-2 text-center text-xl font-bold"
            style={{ color: "var(--boutique-principale)" }}
          >
            Bienvenue
          </h2>

          <p className="mb-8 text-center text-sm text-gray-500">
            Connectez-vous pour gérer votre boutique.
          </p>

          {erreur && (
            <p className="mb-5 rounded-xl bg-red-100 p-3 text-sm text-red-700">
              {erreur}
            </p>
          )}

          <form onSubmit={connecter} className="space-y-5">

            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--boutique-principale)" }}
              >
                Adresse e-mail
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full rounded-xl border border-gray-200 p-3 outline-none transition focus:ring-2"
                style={{
                  "--tw-ring-color": "var(--boutique-secondaire)",
                }}
                placeholder="admin@shopflow.com"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                style={{ color: "var(--boutique-principale)" }}
              >
                Mot de passe
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-gray-200 p-3 outline-none transition focus:ring-2"
                style={{
                  "--tw-ring-color": "var(--boutique-secondaire)",
                }}
                placeholder="Votre mot de passe"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl p-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: "var(--boutique-principale)",
              }}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>

          </form>
        </div>

        {/* Pied de page */}
        <div
          className="border-t px-8 py-4 text-center text-xs"
          style={{
            borderColor: "var(--boutique-accent)",
            color: "var(--boutique-texte)",
          }}
        >
          Administration sécurisée
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;