import Image from "next/image";

export default function ProjectImage({ src, alt, ...props }) {
  const url = src || "/images/placeholder.jpg";
  // The optimizer only accepts local files unless the remote host is configured.
  return <Image src={url} alt={alt || ""} unoptimized={!url.startsWith("/")} {...props} />;
}
