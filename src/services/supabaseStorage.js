import { supabase } from "./supabaseClient";

const BUCKET_NAME = "profile.photos";
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_IMAGE_MIME_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function validateProfileImageFile(file) {
  if (!file) return "Selecciona una imagen válida.";
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_IMAGE_MIME_TYPES, file.type)) {
    return "Formato no permitido. Usa JPG, PNG, WEBP o GIF.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "La imagen supera el tamaño máximo permitido de 2 MB.";
  }
  return null;
}

/**
 * Elimina la imagen de perfil del usuario en Supabase Storage y borra la URL en la base de datos.
 * @param {string} userId - ID del usuario autenticado.
 * @returns {Promise<boolean>} - Devuelve `true` si se eliminó correctamente, `false` en caso de error.
 */
export async function deleteProfilePicture(userId) {
  if (!userId) return false;

  try {
    const { data, error: listError } = await supabase.storage
      .from(BUCKET_NAME)
      .list(userId);

    if (listError) throw listError;
    if (!data || data.length === 0) return false;

    const filesToDelete = data.map((file) => `${userId}/${file.name}`);

    const { error: deleteError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(filesToDelete);

    if (deleteError) throw deleteError;

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ photo_url: null })
      .eq("id", userId);

    if (updateError) throw updateError;

    return true;
  } catch {
    return false;
  }
}

/**
 * Sube una imagen al storage de Supabase y devuelve la URL pública.
 * @param {File} file - Archivo de imagen a subir.
 * @param {string} userId - ID del usuario autenticado.
 * @returns {Promise<string|null>} - URL de la imagen subida o null en caso de error.
 */
export async function uploadProfilePicture(file, userId) {
  if (!file || !userId) return null;
  if (validateProfileImageFile(file)) return null;

  try {
    const fileExt = ALLOWED_IMAGE_MIME_TYPES[file.type] || "png";
    const filePath = `${userId}/profile.${fileExt}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, { upsert: true, contentType: file.type });

    if (error) throw error;

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch {
    return null;
  }
}
