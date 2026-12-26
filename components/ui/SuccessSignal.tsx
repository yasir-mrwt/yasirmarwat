"use client";

import dynamic from "next/dynamic";
import { Check } from "lucide-react";

const DotLottie = dynamic(
  () =>
    import("@lottiefiles/dotlottie-react").then(
      (module) => module.DotLottieReact,
    ),
  { ssr: false, loading: () => <Check aria-hidden="true" /> },
);

export function SuccessSignal() {
  return (
    <div className="success-signal" aria-hidden="true">
      <DotLottie src="/lottie/contact-us.json" autoplay loop={false} />
    </div>
  );
}
