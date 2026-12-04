"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

function NavButton({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={`flex flex-col text-center items-center p-2 transition-all ${
        isActive
          ? "text-primary-strong"
          : "text-muted-foreground hover:text-gray-400"
      }`}
    >
      {children}
    </Link>
  );
}

export { NavButton };
