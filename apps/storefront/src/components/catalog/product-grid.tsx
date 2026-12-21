import { ProductCard, type CardData } from "./product-card";

export function ProductGrid({ products, columns = "default" }: { products: CardData[]; columns?: "default" | "four" }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-8 ${columns === "four" ? "md:grid-cols-4" : "md:grid-cols-3 xl:grid-cols-4"}`}>
      {products.map((p, i) => <li key={p.id}><ProductCard product={p} priority={i < 4} /></li>)}
    </ul>
  );
}
