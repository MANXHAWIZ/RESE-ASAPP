import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { googleReviewUrl } from "@/lib/google";
import { cleanEmployee } from "@/lib/slug";
import { ReviewCard } from "./review-card";

export const metadata = {
  title: "Déjanos tu opinión",
  robots: { index: false },
};

async function ReviewContent({ params, searchParams }: PageProps<"/r/[slug]">) {
  const { slug } = await params;
  const { e } = await searchParams;
  const business = await getStore().getBusinessBySlug(slug);
  if (!business) notFound();

  return (
    <ReviewCard
      slug={business.slug}
      businessName={business.name}
      googleUrl={googleReviewUrl(business)}
      employee={cleanEmployee(typeof e === "string" ? e : null)}
    />
  );
}

export default function ReviewPage(props: PageProps<"/r/[slug]">) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center bg-gradient-to-b from-emerald-50 to-zinc-100 px-4 py-10">
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-3xl bg-white/70" />}>
        <ReviewContent {...props} />
      </Suspense>
      <p className="mt-6 text-xs text-zinc-400">Con tecnología de Reseñas App</p>
    </main>
  );
}
