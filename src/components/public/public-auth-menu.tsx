import Link from "next/link";
import { LogIn, ShoppingCart, UserPlus } from "lucide-react";

import { logoutCustomer } from "@/features/auth/actions";
import { getCurrentUser } from "@/features/auth/dal";

export async function PublicAuthMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-white/85 transition-colors hover:text-mustard"
        >
          <LogIn className="size-4" aria-hidden="true" />
          Masuk
        </Link>
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 border border-white/30 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:border-mustard hover:text-mustard"
        >
          <UserPlus className="size-4" aria-hidden="true" />
          Daftar
        </Link>
      </>
    );
  }

  return (
    <>
      <Link
        href="/keranjang"
        className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-white/85 transition-colors hover:text-mustard"
      >
        <ShoppingCart className="size-4" aria-hidden="true" />
        Keranjang
      </Link>
      <span
        className="max-w-32 truncate px-2 py-2 text-sm font-semibold text-white"
        title={user.email}
      >
        {user.name}
      </span>
      <form action={logoutCustomer}>
        <button
          type="submit"
          className="border border-white/30 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:border-mustard hover:text-mustard"
        >
          Keluar
        </button>
      </form>
    </>
  );
}
