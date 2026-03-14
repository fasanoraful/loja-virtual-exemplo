import { useState, useEffect, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import ProductCard from "@/components/ProductCard";
import StoreLayout from "@/components/StoreLayout";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";

const Products = () => {
  const [searchParams] = useSearchParams();
  const categorySlug = searchParams.get("category");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [prodRes, catRes] = await Promise.all([
        supabase.from("products").select("*, categories(name, slug)").eq("active", true),
        supabase.from("categories").select("*").eq("active", true).order("name"),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    let result = products;
    if (categorySlug) {
      result = result.filter((p: any) => p.categories?.slug === categorySlug);
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      result = result.filter((p: any) => p.name.toLowerCase().includes(s));
    }
    return result;
  }, [categorySlug, search, products]);

  const currentCategory = categorySlug
    ? categories.find((c: any) => c.slug === categorySlug)
    : null;

  // Adapt products to ProductCard format
  const adaptProduct = (p: any) => ({
    id: p.id,
    name: p.name,
    description: p.description || "",
    price: Number(p.price),
    promoPrice: p.promo_price ? Number(p.promo_price) : undefined,
    image: p.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop",
    category: p.category_id || "",
    sku: p.sku || "",
    stock: p.stock,
    active: p.active,
  });

  if (loading) {
    return (
      <StoreLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif">
              {currentCategory ? currentCategory.name : "Todos os Produtos"}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {filtered.length} produto{filtered.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar produtos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <Link
            to="/products"
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !categorySlug ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            Todos
          </Link>
          {categories.map((cat: any) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                categorySlug === cat.slug ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">Nenhum produto encontrado.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {filtered.map((p: any) => (
              <ProductCard key={p.id} product={adaptProduct(p)} />
            ))}
          </div>
        )}
      </div>
    </StoreLayout>
  );
};

export default Products;
