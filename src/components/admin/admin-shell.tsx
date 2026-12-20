"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Home,
  LogOut,
  MessageCircle,
  Package,
  Receipt,
  SlidersHorizontal,
} from "lucide-react";

import { logout } from "@/features/auth/actions";
import type { CurrentUser } from "@/features/auth/dal";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigation = [
  {
    group: "Situs",
    items: [{ href: "/admin/beranda", label: "Beranda", icon: Home }],
  },
  {
    group: "Katalog",
    items: [
      { href: "/admin/produk", label: "Produk", icon: Package },
      { href: "/admin/filter", label: "Filter", icon: SlidersHorizontal },
    ],
  },
  {
    group: "Transaksi",
    items: [
      { href: "/admin/pesanan", label: "Pesanan", icon: Receipt },
      { href: "/admin/chat", label: "Chat", icon: MessageCircle },
    ],
  },
];

function getCurrent(pathname: string) {
  if (pathname.startsWith("/admin/beranda/produk-unggulan"))
    return { section: "Beranda", sub: "Produk unggulan" };
  if (pathname.startsWith("/admin/beranda/dokumentasi"))
    return { section: "Beranda", sub: "Dokumentasi" };
  if (pathname.startsWith("/admin/beranda")) return { section: "Beranda" };
  if (pathname.startsWith("/admin/filter/"))
    return { section: "Filter", sub: "Detail group" };
  if (pathname.startsWith("/admin/filter")) return { section: "Filter" };
  if (pathname === "/admin/produk/new")
    return { section: "Produk", sub: "Tambah produk" };
  if (/^\/admin\/produk\/.+\/edit$/.test(pathname))
    return { section: "Produk", sub: "Edit produk" };
  if (pathname.startsWith("/admin/produk")) return { section: "Produk" };
  if (/^\/admin\/pesanan\/.+/.test(pathname))
    return { section: "Pesanan", sub: "Detail pesanan" };
  if (pathname.startsWith("/admin/pesanan")) return { section: "Pesanan" };
  if (/^\/admin\/chat\/.+/.test(pathname)) return { section: "Chat", sub: "Percakapan" };
  if (pathname.startsWith("/admin/chat")) return { section: "Chat" };
  return { section: "Admin" };
}

export function AdminShell({
  user,
  children,
}: {
  user: CurrentUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const current = getCurrent(pathname);
  const initials = user.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <SidebarProvider>
      <Sidebar
        collapsible="icon"
        className="border-r border-[#8bbb92]/30 bg-[#092328] text-[#f7f3ec]"
      >
        <SidebarHeader className="px-4 pt-5 pb-4">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                asChild
                className="hover:bg-[#1a4241] data-[active=true]:bg-transparent"
              >
                <Link href="/admin/produk" className="gap-3">
                  <div className="flex aspect-square size-11 items-center justify-center border border-[#8bbb92]/35 bg-[#1a4241] text-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/bakul-souvenir-bs-logo.png"
                      alt=""
                      className="size-9 object-contain"
                    />
                  </div>
                  <div className="grid min-w-0 flex-1 text-left leading-tight">
                    <span className="truncate font-serif text-lg font-medium text-[#f7f3ec]">
                      Bakul Souvenir
                    </span>
                    <span className="truncate text-sm text-[#d8d2c6]">
                      Panel Admin
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className="px-2">
          {navigation.map((group) => (
            <SidebarGroup key={group.group} className="py-1">
              <SidebarGroupLabel className="px-3 text-[11px] font-medium tracking-[0.14em] text-[#8bbb92] uppercase">
                {group.group}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const isActive = pathname.startsWith(item.href);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={item.label}
                          className="min-h-11 border-l-2 border-transparent px-3 text-[#d8d2c6] hover:bg-[#1a4241] hover:text-[#f7f3ec] data-[active=true]:border-[#8bbb92] data-[active=true]:bg-[#12544f] data-[active=true]:text-white"
                        >
                          <Link href={item.href}>
                            <item.icon aria-hidden="true" />
                            <span>{item.label}</span>
                            {isActive ? (
                              <span
                                aria-hidden="true"
                                className="ml-auto size-1.5 bg-[#8bbb92] group-data-[collapsible=icon]:hidden"
                              />
                            ) : null}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </SidebarContent>

        <SidebarFooter className="border-t border-[#8bbb92]/30 px-4 py-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#f7f3ec] group-data-[collapsible=icon]:justify-center">
            <span className="size-2 shrink-0 bg-[#8bbb92]" />
            <span className="group-data-[collapsible=icon]:hidden">
              Sesi admin aktif
            </span>
          </div>
          <p className="mt-1 pl-4 text-xs text-[#d8d2c6] group-data-[collapsible=icon]:hidden">
            Panel pengelola katalog
          </p>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-card px-4">
          <SidebarTrigger className="-ml-1 text-foreground hover:bg-muted" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-5"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:block">
                <BreadcrumbLink asChild>
                  <Link href="/admin/produk" className="text-muted-foreground">
                    Admin
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem>
                {current.sub ? (
                  <BreadcrumbLink asChild>
                    <Link href={pathname.split("/").slice(0, 3).join("/")}>
                      {current.section}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="font-medium">
                    {current.section}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {current.sub ? (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-medium">
                      {current.sub}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              ) : null}
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-10 gap-2 px-2 hover:bg-muted"
                >
                  <span className="flex size-8 items-center justify-center bg-[#e0ebe1] text-xs font-semibold text-primary">
                    {initials || "A"}
                  </span>
                  <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                    {user.name}
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 rounded-none border-border bg-card">
                <DropdownMenuLabel className="space-y-0.5">
                  <span className="block truncate font-semibold">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <form action={logout}>
                  <DropdownMenuItem asChild>
                    <button
                      type="submit"
                      className="w-full cursor-pointer text-destructive focus:text-destructive"
                    >
                      <LogOut aria-hidden="true" />
                      Keluar
                    </button>
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-5 p-5 md:px-8 md:py-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
