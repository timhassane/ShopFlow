import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../../supabase.js";

function ProtectedRoute({ children }) {
  const [autorise, setAutorise] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let actif = true;

    async function verifierAdmin() {
      const { data: sessionData } = await supabase.auth.getSession();

      const user = sessionData.session?.user;

      if (!user) {
        if (actif) {
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (actif) {
        setAutorise(!error && !!data);
        setLoading(false);
      }
    }

    verifierAdmin();

    return () => {
      actif = false;
    };
  }, []);

  if (loading) {
    return (
      <p className="text-center my-10">
        Vérification des accès...
      </p>
    );
  }

  if (!autorise) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default ProtectedRoute;