import { PageFade } from "@/components/PageFade";

// Re-mounts on every navigation, so each new page fades in (prototype: #app.fo transition).
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageFade>{children}</PageFade>;
}
