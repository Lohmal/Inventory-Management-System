import Link from "next/link";
import { cn } from "@/lib/utils";

const Logo = ({ className }: { className?: string }) => (
  <Link href="/" className={cn("flex items-center gap-2.5 text-lg font-bold", className)}>
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <rect width="28" height="28" rx="6" className="fill-brand" />
      <path d="M6 13h16v2H6zM6 21h16v2H6z" fill="#fff" />
      <path d="M8 7h5v6H8zM16 16h4v5h-4z" className="fill-signal" />
      <path d="M15 9h5v4h-5zM8 17h6v4H8z" fill="#fff" opacity=".55" />
    </svg>
    IMS
  </Link>
);

export default Logo;
