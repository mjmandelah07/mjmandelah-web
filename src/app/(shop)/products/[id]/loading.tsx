import { BackLink, DetailSkeleton } from "@/components/ui";

export default function ProductLoading() {
  return (
    <div>
      <BackLink href="/products">Back to products</BackLink>
      <DetailSkeleton />
    </div>
  );
}
