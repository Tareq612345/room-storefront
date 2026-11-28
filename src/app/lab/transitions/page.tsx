/**
 * @file src/app/lab/transitions/page.tsx
 * @purpose Isolated Full-Screen Page Transition Playground (/lab/transitions/) paired with /lab/.
 */

import { TransitionsLabClient } from "@modules/animations-lab/components/TransitionsLabClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROOM Full-Screen Transitions Lab",
  robots: { index: false, follow: false },
};

export default function TransitionsLabPage() {
  return <TransitionsLabClient />;
}
