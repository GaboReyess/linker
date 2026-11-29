import { supabase } from "./supabaseClient";

// Nombre del bucket en Supabase Storage (asegúrate de crearlo en Supabase)
const BUCKET_NAME = "profile.photos";

/**
 * Sube una imagen al storage de Supabase y devuelve la URL pública.
 * @param {File} file - Archivo de imagen a subir.
 * @param {string} userId - ID del usuario autenticado.
 * @returns {Promise<string|null>} - URL de la imagen subida o null en caso de error.
 */


/**
 * Elimina la imagen de perfil del usuario en Supabase Storage y borra la URL en la base de datos.
 * @param {string} userId - ID del usuario autenticado.
 * @returns {Promise<boolean>} - Devuelve `true` si se eliminó correctamente, `false` en caso de error.
 */
export async function deleteProfilePicture(userId) {
  if (!userId) return false;

  try {
    // Ruta de la imagen en el bucket
    const filePath = `${userId}/profile`;

    // Buscar archivos en el bucket (por si hay distintas extensiones)
    const { data, error: listError } = await supabase.storage
      .from(BUCKET_NAME)
      .list(userId);

    if (listError) throw listError;

    // Si no hay archivos, salir
    if (!data || data.length === 0) return false;

    // Obtener la ruta exacta del archivo (por si hay variaciones de extensión)
    const filesToDelete = data.map((file) => `${userId}/${file.name}`);

    // Eliminar archivos del storage
    const { error: deleteError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(filesToDelete);

    if (deleteError) throw deleteError;

    // Actualizar la base de datos para dejar el campo `photo_url` vacío
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ photo_url: null })
      .eq("id", userId);

    if (updateError) throw updateError;

    return true;
  } catch (error) {
    console.error("❌ Error eliminando imagen:", error.message);
    return false;
  }
}

export async function uploadProfilePicture(file, userId) {
  if (!file || !userId) return null;

  try {
    // Generar un nombre único basado en el userId y la extensión del archivo
    const fileExt = file.name.split(".").pop();
    const filePath = `${userId}/profile.${fileExt}`;

    // Subir imagen a Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, { upsert: true });

    if (error) throw error;

    // Obtener URL pública del archivo
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (error) {
    console.error("❌ Error subiendo imagen:", error.message);
    return null;
  }

  
}
