"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccountStore } from "../stores/useAccountStore";

export default function AccountNavigation() {
  const currentUser = useAccountStore((state) => state.currentUser);
  const pathname = usePathname();
  const links = currentUser
    ? [{ label: "Profile", href: "/account/profile" }]
    : [
        { label: "Signin", href: "/account/signin" },
        { label: "Signup", href: "/account/signup" },
      ];
  return (
    <nav id="wd-account-navigation" className="flex flex-col min-w-32">
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`px-3 py-2 border-l-4 hover:bg-gray-100 ${
              active ? "text-red-700 font-semibold border-red-700" : "text-blue-700 border-transparent"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
