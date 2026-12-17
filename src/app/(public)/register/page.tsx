import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/components/auth/register-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const instant = false;

export const metadata: Metadata = {
  title: "Daftar",
  robots: { index: false, follow: false },
};

export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const query = await searchParams;
  const next = typeof query.next === "string" ? query.next : undefined;
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  return (
    <section className="page-wrap flex min-h-[70vh] items-center justify-center py-12 sm:py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <p className="eyebrow">Akun pelanggan</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Daftar
          </h1>
          <p className="mt-2 text-sm text-ink/60">
            Buat akun untuk memesan produk Bakul Souvenir.
          </p>
        </div>

        <Card className="border border-mustard/40">
          <CardHeader>
            <CardTitle className="font-heading text-xl text-ink">
              Buat akun baru
            </CardTitle>
            <CardDescription>
              Data nama dan email dipakai saat Anda memesan produk.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <RegisterForm next={next} />
            <p className="text-center text-sm text-ink/60">
              Sudah punya akun?{" "}
              <Link
                href={loginHref}
                className="font-semibold text-forest hover:underline"
              >
                Masuk
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
