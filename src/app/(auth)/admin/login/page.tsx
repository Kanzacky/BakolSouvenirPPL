import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Masuk Admin",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-5 py-10 text-foreground">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center border border-[#8bbb92]/35 bg-foreground text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bakul-souvenir-bs-logo.png"
              alt=""
              className="size-9 object-contain"
            />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-lg leading-tight font-medium text-foreground">
              Bakul Souvenir
            </span>
            <span className="block text-sm text-muted-foreground">
              Panel Admin
            </span>
          </span>
        </div>

        <Card className="border-border bg-card shadow-[0_2px_6px_rgb(9_35_40/0.045)]">
          <CardHeader className="space-y-2">
            <CardTitle className="flex items-center gap-2 font-serif text-2xl font-medium tracking-tight">
              <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
              Masuk ke akun admin
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              Gunakan email dan password yang diberikan administrator.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Halaman ini khusus pengelola toko. Tidak ada pendaftaran publik.
        </p>
      </div>
    </main>
  );
}
