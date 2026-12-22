"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavButtonProps {
  href: string;
  icon: LucideIcon;
  label: string;
}

function NavButton({ href, icon: Icon, label }: NavButtonProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors lg:flex-row lg:justify-start lg:rounded-2xl lg:p-3 lg:text-[16px]",
        isActive
          ? "bg-primary/10 text-primary-strong"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0 lg:size-6" />
      <span className="mt-0.5 overflow-hidden whitespace-nowrap transition-all duration-200 lg:mt-0 lg:max-w-0 lg:opacity-0 lg:group-hover:ml-3.5 lg:group-hover:max-w-[160px] lg:group-hover:opacity-100">
        {label}
      </span>
    </Link>
  );
}

export { NavButton };
