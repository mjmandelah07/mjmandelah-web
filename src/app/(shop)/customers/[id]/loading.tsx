import { BackLink, DetailSkeleton } from "@/components/ui";

export default function CustomerLoading() {
  return (
    <div>
      <BackLink href="/customers">Back to customers</BackLink>
      <DetailSkeleton />
    </div>
  );
}
