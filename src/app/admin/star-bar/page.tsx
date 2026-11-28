/**
 * @file src/app/admin/star-bar/page.tsx
 * @purpose Dedicated Isolated Admin Studio route (/admin/star-bar/) for customizing the 5-star morphed bar colors and 3 speeds for both effects.
 */

import { StarBarStudioClient } from "@modules/star-bar";
import { AdminAuthGuard } from "@shared/components/AdminAuthGuard";

export default function AdminStarBarStudioPage() {
  return (
    <AdminAuthGuard>
      <StarBarStudioClient />
    </AdminAuthGuard>
  );
}
