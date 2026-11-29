import { useEffect, useState } from "react";
import PersonIcon from "@mui/icons-material/Person";

/**
 * Reusable circular avatar with clean icon fallback when no photo URL
 * is available or when the image fails to load.
 */
export default function UserAvatar({
  src,
  alt = "Foto de perfil",
  size = 36,
  className = "",
  style = {},
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showImage = Boolean(src) && !hasError;

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setHasError(true)}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          objectFit: "cover",
          display: "block",
          ...style,
        }}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={alt}
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--accent-soft)",
        color: "var(--accent-primary)",
        flexShrink: 0,
        ...style,
      }}
    >
      <PersonIcon style={{ fontSize: Math.round(size * 0.56) }} />
    </span>
  );
}
