import { useState } from "react";
import { useEffect } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    lastname: "",
    phone_number: "",
  });
  useEffect(() => {
    document.title = "Linker | Registro";
  }, []);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const { error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    const { data: loginData, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });

    if (loginError || !loginData.session?.user) {
      setError(
        "Usuario creado, pero no se pudo iniciar sesión automáticamente."
      );
      setLoading(false);
      return;
    }

    const userId = loginData.session.user.id;
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      name: form.name,
      lastname: form.lastname,
      phone_number: form.phone_number,
    });

    if (profileError) {
      setError(
        `Usuario autenticado, pero error al crear perfil: ${profileError.message}`
      );
      setLoading(false);
      return;
    }

    setSuccess("¡Registro y perfil completado! Redirigiendo...");
    setTimeout(() => navigate("/"), 1500);
    setLoading(false);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light-subtle">
      <div
        className="card shadow-lg p-4"
        style={{ maxWidth: "500px", width: "100%" }}
      >
        <div className="text-center mb-3">
          <img
            src="icons/Linker-icon-light.png"
            alt="Linker Logo"
            style={{ width: "100px" }}
          />
        </div>
        <h2 className="mb-3 text-center">Linker - Registro</h2>
        <form onSubmit={handleRegister}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Correo electrónico
            </label>
            <input
              type="email"
              name="email"
              className="form-control border-primary"
              value={form.email}
              onChange={handleChange}
              required
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              className="form-control border-primary"
              value={form.password}
              onChange={handleChange}
              required
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          <hr className="my-4" />
          <div className="mb-3">
            <label htmlFor="name" className="form-label">
              Nombre
            </label>
            <input
              type="text"
              name="name"
              className="form-control border-primary"
              value={form.name}
              onChange={handleChange}
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="lastname" className="form-label">
              Apellido
            </label>
            <input
              type="text"
              name="lastname"
              className="form-control border-primary"
              value={form.lastname}
              onChange={handleChange}
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="phone_number" className="form-label">
              Teléfono
            </label>
            <input
              type="text"
              name="phone_number"
              className="form-control border-primary"
              value={form.phone_number}
              onChange={handleChange}
              onFocus={(e) => e.target.classList.add("shadow")}
              onBlur={(e) => e.target.classList.remove("shadow")}
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <button
            type="submit"
            className="btn btn-primary w-100 fw-bold py-2"
            disabled={loading}
            style={{ transition: "0.3s", fontSize: "1.1rem" }}
          >
            {loading ? "Registrando..." : "Registrarse"}
          </button>
        </form>
        <p className="mt-3 text-center">
          ¿Ya tienes cuenta?{" "}
          <a href="/login" className="text-primary fw-bold">
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  );
}
