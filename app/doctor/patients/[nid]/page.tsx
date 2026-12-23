import { Suspense } from "react";
import ChartView from "./ChartView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ChartView />
    </Suspense>
  );
}