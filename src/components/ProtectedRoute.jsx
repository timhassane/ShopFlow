import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../../supabase.js";

function ProtectedRoute({ children }) {
  const [autorise, setAutorise] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let actif = true;

    async function verifierAdmin() {
      if (actif) {
        setLoading(true);
        setAutorise(false);
      }

      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      const user = sessionData?.session?.user;

      if (sessionError || !user) {
        if (actif) {
          setAutorise(false);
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

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAutorise(false);
        setLoading(false);
      }
    });

    return () => {
      actif = false;
      subscription.unsubscribe();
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