import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(daftar) {
        daftar.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        daftar.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser memvalidasi token ke Supabase Auth sekaligus menyegarkan cookie sesi.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const alihkan = (tujuan: string) => {
    const url = request.nextUrl.clone();
    url.pathname = tujuan;
    url.search = "";
    const hasil = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => hasil.cookies.set(c));
    return hasil;
  };

  const areaTerlindung = path.startsWith("/dashboard") || path.startsWith("/admin");
  if (areaTerlindung && !user) return alihkan("/masuk");

  if (user && (path.startsWith("/admin") || path === "/masuk" || path === "/daftar")) {
    const { data: profil } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    const admin = profil?.role === "admin";
    if (path.startsWith("/admin") && !admin) return alihkan("/dashboard");
    if (path === "/masuk" || path === "/daftar") {
      if (path === "/daftar" && request.nextUrl.searchParams.get("tema") && !admin) {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard/undangan/baru";
        return NextResponse.redirect(url);
      }
      return alihkan(admin ? "/admin" : "/dashboard");
    }
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/masuk", "/daftar"],
};
