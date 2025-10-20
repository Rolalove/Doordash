import { Suspense } from "react";
import PageContent from "./pageContent";
import { HeroSkeleton } from "./components/skeleton/HeroSkeleton";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div>
          <HeroSkeleton />
        </div>
      }
    >
      <PageContent />
    </Suspense>
  );
}
