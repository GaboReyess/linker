import { useEffect, useState } from "react";
import { supabase } from "../../services/supabaseClient";
import { uploadProfilePicture, deleteProfilePicture } from "../../services/supabaseStorage";

export default function Profile() {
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
  const [fileToUpload, setFileToUpload] = useState(null); // Archivo seleccionado

  useEffect(() => {
    document.title = "Linker | Perfil";

    const fetchData = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("❌ Error obteniendo el usuario:", userError);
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
        console.error("❌ Error obteniendo perfil:", error);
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
    setMessage(null);

    let photoUrl = profile.photo_url;

    // Si hay una imagen nueva seleccionada, subirla
    if (fileToUpload) {
      const uploadedUrl = await uploadProfilePicture(fileToUpload, user.id);
      if (uploadedUrl) {
        photoUrl = uploadedUrl;
      } else {
        setMessage("Error al subir la imagen.");
        return;
      }
    }

    const dataToSave = {
      id: user.id,
      ...profile,
      photo_url: photoUrl,
    };

    const { error } = await supabase.from("profiles").upsert(dataToSave);

    if (error) {
      console.error("❌ Error al guardar perfil:", error);
      setMessage(`Error: ${error.message}`);
    } else {
      setProfile((prev) => ({ ...prev, photo_url: photoUrl }));
      setSelectedImage(null); // Limpiar la imagen seleccionada
      setFileToUpload(null); // Resetear el archivo de subida
      setMessage("Perfil actualizado con éxito.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileToUpload(file); // Guardar archivo seleccionado

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = async () => {
    if (!profile.photo_url) return;

    const success = await deleteProfilePicture(user.id);
    if (success) {
      setProfile((prev) => ({ ...prev, photo_url: "" }));
      setSelectedImage(null);
      await supabase.from("profiles").update({ photo_url: null }).eq("id", user.id);
      setMessage("Imagen eliminada con éxito.");
    } else {
      setMessage("Error al eliminar la imagen.");
    }
  };

  return (
    <div className="container mt-5 d-flex justify-content-center">
      <div className="card p-4 shadow-lg" id="category-card" style={{ maxWidth: "600px", width: "100%" }}>
        <h2 className="mb-4 text-center">Perfil del usuario</h2>

        {loading ? (
          <p className="text-center">Cargando...</p>
        ) : (
          <form onSubmit={handleSave}>
            {/* Imagen de perfil */}
            <div className="mb-4 text-center">
              <img
                src={selectedImage || profile.photo_url || "/default-avatar.png"}
                alt="Foto de perfil"
                className="rounded-circle shadow"
                style={{ width: "120px", height: "120px", objectFit: "cover" }}
              />
            </div>

            {/* Botones de imagen */}
            <div className="mb-3 text-center">
              <label className="btn btn-primary me-2">
                {profile.photo_url ? "Actualizar" : "Agregar"}
                <input type="file" accept="image/*" className="d-none" onChange={handleFileChange} />
              </label>
              {profile.photo_url && (
                <button type="button" className="btn btn-danger" onClick={handleDeletePhoto}>
                  Eliminar
                </button>
              )}
            </div>

            {/* Información del usuario */}
            <div className="mb-3">
              <label htmlFor="email" className="form-label">Correo electrónico</label>
              <input type="email" className="form-control" value={user.email} disabled />
            </div>

            <div className="mb-3">
              <label htmlFor="nombre" className="form-label">Nombre</label>
              <input type="text" name="name" className="form-control" value={profile.name || ""} onChange={handleChange} />
            </div>

            <div className="mb-3">
              <label htmlFor="apellido" className="form-label">Apellido</label>
              <input type="text" name="lastname" className="form-control" value={profile.lastname || ""} onChange={handleChange} />
            </div>

            <div className="mb-3">
              <label htmlFor="telefono" className="form-label">Número de teléfono</label>
              <input type="text" name="phone_number" className="form-control" value={profile.phone_number || ""} onChange={handleChange} />
            </div>

            {message && <div className="alert alert-info text-center">{message}</div>}

            <button type="submit" className="btn btn-primary w-100">
              Guardar cambios
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
