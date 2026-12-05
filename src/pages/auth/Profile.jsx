import { useEffect, useState } from "react";
import { supabase } from "../../services/supabaseClient";
import {
  uploadProfilePicture,
  deleteProfilePicture,
  validateProfileImageFile,
} from "../../services/supabaseStorage";
import { useTheme } from "../../context/ThemeProvider";
import { useProfile } from "../../context/profileContext";
import UserAvatar from "../../components/ui/UserAvatar";
import PageContainer from "../../components/ui/PageContainer";
import PageHeader from "../../components/ui/PageHeader";

export default function Profile() {
  const { theme } = useTheme();
  const { updateLocalProfile } = useProfile();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState({
    phone_number: "",
    name: "",
    lastname: "",
    photo_url: "",
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [fileToUpload, setFileToUpload] = useState(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    document.title = "Linker | Perfil";
    const fetchData = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setMessage("Error al obtener el usuario.");
        setLoading(false);
        return;
      }
      setUser(user);
      const { data, error } = await supabase
        .from("profiles")
        .select("phone_number, name, lastname, photo_url")
        .eq("id", user.id)
        .single();
      if (error && error.code !== "PGRST116") {
        setMessage("Error al obtener tu perfil.");
      } else if (data) {
        setProfile(data);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setMessage(null);
    let photoUrl = profile.photo_url;
    if (fileToUpload) {
      const fileError = validateProfileImageFile(fileToUpload);
      if (fileError) {
        setMessage(`Error: ${fileError}`);
        return;
      }
      const uploadedUrl = await uploadProfilePicture(fileToUpload, user.id);
      if (uploadedUrl) { photoUrl = uploadedUrl; }
      else { setMessage("Error al subir la imagen."); return; }
    }

    const sanitizedProfile = {
      name: (profile.name || "").trim().slice(0, 60),
      lastname: (profile.lastname || "").trim().slice(0, 60),
      phone_number: (profile.phone_number || "").trim().slice(0, 25),
      photo_url: photoUrl,
    };

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      ...sanitizedProfile,
    });
    if (error) {
      setMessage("Error al guardar los cambios del perfil. Intenta nuevamente.");
    } else {
      setProfile(sanitizedProfile);
      updateLocalProfile(sanitizedProfile);
      setSelectedImage(null);
      setFileToUpload(null);
      setMessage("Perfil actualizado con éxito.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const validationError = validateProfileImageFile(file);
    if (validationError) {
      setMessage(`Error: ${validationError}`);
      e.target.value = "";
      return;
    }
    setMessage(null);
    setFileToUpload(file);
    const reader = new FileReader();
    reader.onloadend = () => setSelectedImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = async () => {
    if (!profile.photo_url || !user?.id) return;
    const success = await deleteProfilePicture(user.id);
    if (success) {
      setProfile((prev) => ({ ...prev, photo_url: "" }));
      updateLocalProfile((prev) => ({ ...(prev || {}), photo_url: null }));
      setSelectedImage(null);
      await supabase.from("profiles").update({ photo_url: null }).eq("id", user.id);
      setMessage("Imagen eliminada con éxito.");
    } else {
      setMessage("Error al eliminar la imagen.");
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);
    if (!newPassword.trim()) { setPasswordError("Ingresa una nueva contraseña."); return; }
    if (newPassword.length < 6) { setPasswordError("La contraseña debe tener al menos 6 caracteres."); return; }
    if (newPassword !== confirmPassword) { setPasswordError("Las contraseñas no coinciden."); return; }
    setUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) { setPasswordError("No se pudo actualizar la contraseña. Intenta con una diferente."); }
    else { setPasswordMessage("Contraseña actualizada con éxito."); setNewPassword(""); setConfirmPassword(""); }
    setUpdatingPassword(false);
  };

  return (
    <PageContainer>
      <PageHeader title="Mi Perfil" />

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {/* Columna izquierda: Datos + Contraseña */}
          <div className="col-md-7">
            <div className="card p-4 shadow-sm mb-4" id="category-card">
              <h5 className="mb-3 fw-bold">Datos personales</h5>
              <form onSubmit={handleSave}>
                <div className="mb-3">
                  <label className="form-label">Correo electrónico</label>
                  <input type="email" className="form-control" value={user?.email || ""} disabled />
                  <small className="form-text text-muted">No se puede cambiar</small>
                </div>
                <div className="row">
                  <div className="col-sm-6 mb-3">
                    <label className="form-label">Nombre</label>
                    <input type="text" name="name" className="form-control" value={profile.name || ""} onChange={handleChange} maxLength={60} placeholder="Tu nombre" />
                  </div>
                  <div className="col-sm-6 mb-3">
                    <label className="form-label">Apellido</label>
                    <input type="text" name="lastname" className="form-control" value={profile.lastname || ""} onChange={handleChange} maxLength={60} placeholder="Tu apellido" />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Número de teléfono</label>
                  <input type="text" name="phone_number" className="form-control" value={profile.phone_number || ""} onChange={handleChange} maxLength={25} placeholder="+1 234 567 890" />
                </div>
                {message && (
                  <div className={`alert ${message.startsWith("Error") ? "alert-danger" : "alert-success"} py-2`}>
                    {message}
                  </div>
                )}
                <button type="submit" className="btn btn-primary w-100">Guardar cambios</button>
              </form>
            </div>

            <div className="card p-4 shadow-sm" id="category-card">
              <h5 className="mb-3 fw-bold">Cambiar contraseña</h5>
              <form onSubmit={handlePasswordUpdate}>
                <div className="mb-3">
                  <label className="form-label">Nueva contraseña</label>
                  <input type="password" className="form-control" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} maxLength={128} placeholder="Mínimo 6 caracteres" />
                </div>
                <div className="mb-3">
                  <label className="form-label">Confirmar contraseña</label>
                  <input type="password" className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} maxLength={128} placeholder="Repite la contraseña" />
                </div>
                {passwordError && <div className="alert alert-danger py-2">{passwordError}</div>}
                {passwordMessage && <div className="alert alert-success py-2">{passwordMessage}</div>}
                <button type="submit" className="btn btn-outline-primary w-100" disabled={updatingPassword}>
                  {updatingPassword ? "Actualizando..." : "Actualizar contraseña"}
                </button>
              </form>
            </div>
          </div>

          {/* Columna derecha: Foto */}
          <div className="col-md-5">
            <div className="card p-4 shadow-sm" id="category-card">
              <h5 className="mb-4 fw-bold text-center">Foto de perfil</h5>
              <div className="d-flex flex-column align-items-center">
                <div className="profile-photo-container mb-3">
                  <UserAvatar
                    src={selectedImage || profile.photo_url}
                    alt="Foto de perfil"
                    size={232}
                    style={{ width: "100%", height: "100%" }}
                  />
                </div>
                <div className="d-flex gap-2 flex-wrap justify-content-center">
                  <label className="btn btn-outline-primary btn-sm">
                    {profile.photo_url ? "Cambiar foto" : "Agregar foto"}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="d-none" onChange={handleFileChange} />
                  </label>
                  {(profile.photo_url || selectedImage) && (
                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleDeletePhoto}>
                      Quitar foto
                    </button>
                  )}
                </div>
                {selectedImage && (
                  <small className="text-muted mt-2 text-center">
                    Vista previa — guarda los cambios para aplicar
                  </small>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .profile-photo-container {
          width: 240px;
          height: 240px;
          max-width: 100%;
          border-radius: 50%;
          overflow: hidden;
          border: 4px solid ${theme === "dark" ? "#444" : "#e0e0e0"};
          transition: border-color 0.3s;
        }
        @media (max-width: 480px) {
          .profile-photo-container {
            width: 200px;
            height: 200px;
          }
        }
        .profile-photo-container:hover {
          border-color: ${theme === "dark" ? "#666" : "#bbb"};
        }
        .profile-photo-large {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
      `}</style>
    </PageContainer>
  );
}
