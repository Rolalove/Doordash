import { Suspense } from "react";
import PageContent from "./pageContent";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PageContent />
    </Suspense>
  );
}
