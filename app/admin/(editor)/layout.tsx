import { Suspense } from "react";
import { ActiveTabs, Tabs } from "@/components/admin/AdminTabs";
import { signOut } from "../auth-actions";
import { requireEditor } from "@/lib/admin/auth";

async function SignedIn() {
  const { email } = await requireEditor();
  return (
    <form
      action={signOut}
      className="m mu"
      style={{ display: "flex", gap: 14, alignItems: "center" }}
    >
      <span>{email}</span>
      <button type="submit" className="chip">
        Sign out
      </button>
    </form>
  );
}

// Admin pages: section tabs and the signed-in editor. Each page checks editor rights itself.
export default function EditorLayout({ children }: LayoutProps<"/admin">) {
  return (
    <section>
      <div className="w">
        <div className="sh">
          <h1 className="d">Admin</h1>
          <Suspense fallback={null}>
            <SignedIn />
          </Suspense>
        </div>
        <Suspense fallback={<Tabs />}>
          <ActiveTabs />
        </Suspense>
        {children}
      </div>
    </section>
  );
}
