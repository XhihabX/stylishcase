import CmsPageClient from "./CmsPageClient";

export function generateStaticParams() {
  return [
    { slug: "about" },
    { slug: "contact" },
    { slug: "terms" },
    { slug: "privacy" },
    { slug: "return-policy" },
  ];
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  return <CmsPageClient slug={resolvedParams.slug} />;
}
