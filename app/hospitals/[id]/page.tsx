import { Suspense } from "react";
import HospitalView from "./HospitalView";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <HospitalView />
    </Suspense>
  );
}