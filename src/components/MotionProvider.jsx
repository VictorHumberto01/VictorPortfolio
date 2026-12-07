"use client";

import { LazyMotion } from "framer-motion";

// Components render with the lightweight `m.*` primitives; the animation
// features arrive in a separate chunk after hydration instead of blocking it.
const loadFeatures = () => import("@/lib/motionFeatures").then((r) => r.default);

export default function MotionProvider({ children }) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}
