import { revalidatePath, revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";

/**
 * Route Handler mutations cannot use `updateTag` (Server Actions only).
 * `{ expire: 0 }` expires the homework tag immediately so the next visit
 * renders the mutated homework instead of stale cached data.
 */
export function revalidateHomeworkPages(): void {
  revalidateTag(CACHE_TAGS.homework, { expire: 0 });
  revalidatePath("/", "page");
  revalidatePath("/sinif/[slug]", "page");
  revalidatePath("/panel", "page");
  revalidatePath("/admin", "page");
}
