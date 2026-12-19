interface AvatarProps {
  src?: string | null;
  name?: string | null;
  className: string; // rozmiar i ramka
  fallbackClassName?: string; // wygląd inicjału, gdy nie ma zdjęcia
}

export default function Avatar({
  src,
  name,
  className,
  fallbackClassName = "bg-slate-800 text-slate-400 font-bold",
}: AvatarProps) {
  if (src) {
    // Małe obrazki z CDN Discorda, optymalizacja next/image nic tu nie daje
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name ?? "Avatar"} className={`rounded-full ${className}`} />;
  }
  return (
    <div className={`rounded-full flex items-center justify-center ${className} ${fallbackClassName}`}>
      {name?.charAt(0).toUpperCase() || "?"}
    </div>
  );
}
