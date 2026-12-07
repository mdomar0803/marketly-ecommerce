import ShopProducts from "@/components/shop/shop-products";
import ShopSidebar from "@/components/shop/shop-sidebar";

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category } = await searchParams;

  return (
    <>
      <div className="container flex flex-col gap-12 py-6 lg:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr]">
          <ShopSidebar />
          <ShopProducts initialCategory={category ?? null} />
        </div>
      </div>
    </>
  );
}
