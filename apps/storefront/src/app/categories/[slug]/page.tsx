import { redirect } from "next/navigation";

/** Nice category URLs for SEO that resolve to the one listing implementation. */
export default async function CategoryRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/products?category=${encodeURIComponent(slug)}`);
}
