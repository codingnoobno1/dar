import { CaseDraftForm } from "@/components/case-draft-form";
import { one } from "@/lib/format";
import { requireSession } from "@/lib/session";

export default async function NewCasePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const query = await searchParams;
  return <CaseDraftForm error={one(query.error)} />;
}
