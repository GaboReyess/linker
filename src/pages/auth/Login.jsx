import { useState, useEffect } from "react";
import { supabase } from "../../services/supabaseClient";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Linker | Iniciar sesión";
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      onLogin(data);
    }

    setLoading(false);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light-subtle">
      <div
        className="card shadow-lg p-4"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <div
          className="text-center mb-3"
          style={{
            minHeight: "120px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src="icons/Linker-icon-light.png"
            alt="Linker Logo"
            style={{ width: "100px", display: "block" }}
            onError={(e) => (e.target.style.visibility = "hidden")}
          />
        </div>

        <h2 className="mb-3 text-center">Linker - Iniciar sesión</h2>
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              className="form-control border-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ transition: "0.3s" }}
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              className="form-control border-primary"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ transition: "0.3s" }}
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2"
            disabled={loading}
            style={{ transition: "0.3s", fontSize: "1.1rem" }}
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>
        <p className="mt-3 text-center">
          ¿No tienes cuenta?{" "}
          <a href="/register" className="text-primary fw-bold">
            Regístrate aquí
          </a>
        </p>
      </div>
    </div>
  );
}
