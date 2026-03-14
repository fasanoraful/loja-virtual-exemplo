import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import ProductCard from "@/components/ProductCard";
import StoreLayout from "@/components/StoreLayout";
import { ArrowRight, Loader2 } from "lucide-react";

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

const Index = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [prodRes, catRes] = await Promise.all([
        supabase.from("products").select("*").eq("active", true).order("created_at", { ascending: false }).limit(8),
        supabase.from("categories").select("*").eq("active", true).order("name"),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const featuredProducts = products.filter((p) => p.promo_price).slice(0, 4);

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
      {/* Hero */}
      <section className="relative bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 py-20 md:py-32">
          <div className="max-w-xl">
            <h1 className="text-4xl md:text-6xl font-serif mb-4 leading-tight">
              Design que inspira seu dia a dia
            </h1>
            <p className="text-lg opacity-90 mb-8">
              Produtos selecionados com qualidade, estilo e preço justo.
            </p>
            <Link to="/products">
              <Button size="lg" variant="secondary" className="font-medium">
                Ver Coleção <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-serif mb-8">Categorias</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat: any) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="bg-secondary hover:bg-secondary/80 rounded-lg p-6 text-center transition-colors"
            >
              <span className="font-medium text-sm">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      {featuredProducts.length > 0 && (
        <section className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-serif">Em Promoção</h2>
            <Link to="/products" className="text-sm font-medium text-primary hover:underline">Ver todos</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((p: any) => (
              <ProductCard key={p.id} product={adaptProduct(p)} />
            ))}
          </div>
        </section>
      )}

      {/* All Products */}
      <section className="container mx-auto px-4 py-8 pb-16">
        <h2 className="text-2xl font-serif mb-8">Novidades</h2>
        {products.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">
            Nenhum produto cadastrado ainda. Adicione produtos pelo painel administrativo.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((p: any) => (
              <ProductCard key={p.id} product={adaptProduct(p)} />
            ))}
          </div>
        )}
      </section>
    </StoreLayout>
  );
};

export default Index;
