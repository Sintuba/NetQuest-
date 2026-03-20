import { FoundationDetailShell } from "@/components/foundations/foundation-detail-shell";
import { foundationOrder } from "@/lib/curriculum/catalog";

type FoundationDetailPageProps = {
  params: Promise<{
    foundationId: string;
  }>;
};

export function generateStaticParams() {
  return foundationOrder.map((foundationId) => ({ foundationId }));
}

export default async function FoundationDetailPage({ params }: FoundationDetailPageProps) {
  const { foundationId } = await params;

  return <FoundationDetailShell foundationId={foundationId} />;
}
