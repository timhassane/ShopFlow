import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../../supabase.js";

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
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">

        <h1 className="text-2xl font-bold text-center mb-2">
          Eliana Shop
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Espace administrateur
        </p>

        {erreur && (
          <p className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {erreur}
          </p>
        )}

        <form onSubmit={connecter} className="space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              Adresse e-mail
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="admin@elianashop.com"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Mot de passe
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
              placeholder="Votre mot de passe"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white rounded-lg p-3 hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default AdminLogin;