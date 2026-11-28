/**
 * @file src/app/lab/page.tsx
 * @purpose Completely isolated UI & Animation Testing Lab (/lab/) separate from Storefront & Admin navigation.
 */

import { AnimationsLabClient } from "@modules/animations-lab/components/AnimationsLabClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROOM Animations & Elements Lab",
  robots: { index: false, follow: false },
};

export default function AnimationsLabPage() {
  return <AnimationsLabClient />;
}
