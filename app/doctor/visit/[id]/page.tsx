import { Suspense } from "react";
import VisitView from "./VisitView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VisitView />
    </Suspense>
  );
}