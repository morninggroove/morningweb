import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hardened } from "./lib/supabase/cookies";

// Runs before every /admin request: keeps the editor's session fresh and sends anyone without a
// session to the sign-in page. Pages and actions still check editor rights themselves.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, hardened(options)),
          );
        },
      },
    },
  );
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const path = request.nextUrl.pathname;
  const open = path === "/admin/login" || path.startsWith("/admin/auth/");

  if (!signedIn && !open) return NextResponse.redirect(new URL("/admin/login", request.url));
  // Signed-in editors skip the sign-in page; a signed-in non-editor is sent here with ?denied=1
  // and must be able to see that message (and sign in with another address).
  if (signedIn && path === "/admin/login" && !request.nextUrl.searchParams.has("denied")) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
