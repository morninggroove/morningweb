import { Hero } from "@/components/Hero";
import { Pending } from "@/components/PageShell";

export default function HomePage() {
  return (
    <>
      <Hero />
      <section>
        <div className="w">
          <Pending phase={3} />
        </div>
      </section>
    </>
  );
}
