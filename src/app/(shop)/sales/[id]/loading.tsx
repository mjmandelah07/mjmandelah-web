import { BackLink, DetailSkeleton } from "@/components/ui";

export default function SaleLoading() {
  return (
    <div>
      <BackLink href="/sales">Back to sales</BackLink>
      <DetailSkeleton />
    </div>
  );
}
