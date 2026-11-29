import { useState, useEffect } from "react";
import { supabase } from "../../services/supabaseClient";
import { useNavigate } from "react-router-dom";
import { Tooltip } from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import { useTheme } from "../../context/ThemeProvider";

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    lastname: "",
    phone_number: "",
  });
  //Titulo de la pagina
  useEffect(() => {
    document.title = "Linker | Registro";
  }, []);

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  //Soporte de cambio de tema
  const { theme, toggleTheme } = useTheme();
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

  const buttonStyle = {
    width: "50px",
    height: "50px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background-color 0.3s",
  };

  const hoverStyle = {
    backgroundColor: theme === "dark" ? "#333" : "#e0e0e0",
  };

  const iconStyle = {
    color: theme === "dark" ? "#fff" : "#000",
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 ">
      <div
        className="card shadow-lg p-4"
        id="login-card"
        style={{ maxWidth: "500px", width: "100%" }}
      >
        {/* Botón de cambio de tema */}
        <Tooltip
          title={theme === "dark" ? "Modo claro" : "Modo oscuro"}
          placement="right"
        >
          <div
            onClick={toggleTheme}
            style={{ ...buttonStyle, marginBottom: "16px" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                hoverStyle.backgroundColor)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            {theme === "dark" ? (
              <LightModeIcon style={iconStyle} />
            ) : (
              <DarkModeIcon style={iconStyle} />
            )}
          </div>
        </Tooltip>
        <div className="text-center mb-3">
          <img
            src={
              theme === "dark"
                ? "icons/Linker-icon-dark.png"
                : "icons/Linker-icon-light.png"
            }
            alt="Linker Logo"
            className="logo"
            onError={(e) => (e.target.style.visibility = "hidden")}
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
              className="form-control"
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
              className="form-control"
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
              className="form-control"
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
              className="form-control"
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
              className="form-control"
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
      {/* Estilos personalizados */}
      <style>
        {`
          /* Estilos generales */
          .login-card {
            background-color: var(--card-bg);
            color: var(--text-color);
            transition: background 0.3s, color 0.3s;
          }
          .logo {
            width: 100px;
            display: block;
            margin: 0 auto;
          }
          .form-control {
            transition: box-shadow 0.3s;
          }
          .form-control:focus {
            box-shadow: 0 0 5px rgba(0, 123, 255, 0.5);
          }
          
          /* Botón de cambio de tema */
          .theme-toggle {
            position: absolute;
            top: 10px;
            right: 10px;
            background: transparent;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            transition: transform 0.3s ease;
          }
          .theme-toggle:hover {
            transform: scale(1.2);
          }

          /* Modo oscuro */
          .dark-mode {
            --card-bg: #333;
            --text-color: #fff;
            --bg-light-subtle: #222;
          }
          .dark-mode .form-control {
            background-color: #444;
            color: white;
            border-color: #555;
          }
          .dark-mode .btn-primary {
            background-color: #007bff;
            border-color: #007bff;
          }
          .dark-bg {
            background-color: var(--bg-light-subtle);
          }
        `}
      </style>
    </div>
  );
}
