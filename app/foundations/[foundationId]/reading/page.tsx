import { FoundationReadingShell } from "@/components/foundations/foundation-reading-shell";
import { foundationOrder } from "@/lib/curriculum/catalog";

type FoundationReadingPageProps = {
  params: Promise<{
    foundationId: string;
  }>;
};

export function generateStaticParams() {
  return foundationOrder.map((foundationId) => ({ foundationId }));
}

export default async function FoundationReadingPage({ params }: FoundationReadingPageProps) {
  const { foundationId } = await params;

  return <FoundationReadingShell foundationId={foundationId} />;
}
