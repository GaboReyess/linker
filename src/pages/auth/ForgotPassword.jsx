import { useState } from "react";
import { supabase } from "../../services/supabaseClient";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://linker-math.vercel.app/resetpassword",
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        "Se ha enviado un correo con instrucciones para restablecer tu contraseña."
      );
    }

    setLoading(false);
  };

  return (
    <div className="container text-center mt-5">
      <h2 className="fw-bold">🔑 Recuperar contraseña</h2>
      <p className="text-muted">
        Ingresa tu correo y te enviaremos un enlace para restablecer tu
        contraseña.
      </p>

      <form onSubmit={handleForgotPassword} className="mt-4">
        <div className="mb-3">
          <input
            type="email"
            className="form-control"
            placeholder="Tu correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? "Enviando..." : "Enviar enlace"}
        </button>
      </form>

      {message && <div className="alert alert-success mt-3">{message}</div>}
      {error && <div className="alert alert-danger mt-3">{error}</div>}

      <a href="/login" className="d-block mt-3">
        Volver al inicio
      </a>
    </div>
  );
}
