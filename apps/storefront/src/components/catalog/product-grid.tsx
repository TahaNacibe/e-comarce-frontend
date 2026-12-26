import { ProductCard, type CardData } from "./product-card";

const columnClasses: Record<number, string> = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
};

export function ProductGrid({ products, columns = 4 }: { products: CardData[]; columns?: number }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-8 ${columnClasses[columns] ?? columnClasses[3]}`}>
      {products.map((p, i) => <li key={p.id}><ProductCard product={p} priority={i < 4} /></li>)}
    </ul>
  );
}
