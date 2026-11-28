/**
 * @file src/app/lab/transition/page.tsx
 * @purpose Isolated Full-Screen Page Transition Sandbox (/lab/transition/) for testing Universe-to-Universe sweep wipes.
 */

import { TransitionLabClient } from "@modules/animations-lab/components/TransitionLabClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROOM Full-Screen Transition Lab",
  robots: { index: false, follow: false },
};

export default function TransitionLabPage() {
  return <TransitionLabClient />;
}
