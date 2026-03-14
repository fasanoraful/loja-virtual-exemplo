import { useParams, Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/StoreLayout";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ArrowLeft, Minus, Plus, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const ProductDetail = () => {
  const { id } = useParams();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [product, setProduct] = useState<any>(null);
  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("products")
        .select("*, categories(name, slug)")
        .eq("id", id)
        .single();
      setProduct(data);
      setCategory(data?.categories);
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <StoreLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </StoreLayout>
    );
  }

  if (!product) {
    return (
      <StoreLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-serif mb-4">Produto não encontrado</h1>
          <Link to="/products" className="text-primary hover:underline">Voltar aos produtos</Link>
        </div>
      </StoreLayout>
    );
  }

  const price = Number(product.price);
  const promoPrice = product.promo_price ? Number(product.promo_price) : undefined;
  const hasPromo = promoPrice != null;
  const image = product.image_url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop";

  const handleAdd = () => {
    const cartProduct = {
      id: product.id,
      name: product.name,
      description: product.description || "",
      price,
      promoPrice,
      image,
      category: product.category_id || "",
      sku: product.sku || "",
      stock: product.stock,
      active: product.active,
    };
    addItem(cartProduct, qty);
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-8">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          <div className="aspect-square overflow-hidden rounded-lg bg-secondary">
            <img src={image} alt={product.name} className="w-full h-full object-cover" />
          </div>

          <div className="flex flex-col justify-center">
            {category && (
              <span className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                {category.name}
              </span>
            )}
            <h1 className="text-3xl md:text-4xl font-serif mb-4">{product.name}</h1>

            <div className="flex items-baseline gap-3 mb-6">
              {hasPromo && (
                <span className="text-muted-foreground line-through text-lg">{formatPrice(price)}</span>
              )}
              <span className="text-2xl font-bold text-primary">
                {formatPrice(promoPrice ?? price)}
              </span>
            </div>

            <p className="text-muted-foreground mb-8 leading-relaxed">{product.description}</p>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium">Quantidade:</span>
              <div className="flex items-center border rounded-lg">
                <button className="p-2 hover:bg-secondary transition-colors" onClick={() => setQty(Math.max(1, qty - 1))}>
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-4 font-medium">{qty}</span>
                <button className="p-2 hover:bg-secondary transition-colors" onClick={() => setQty(Math.min(product.stock, qty + 1))}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-xs text-muted-foreground">{product.stock} em estoque</span>
            </div>

            <Button size="lg" onClick={handleAdd} className="w-full md:w-auto">
              <ShoppingBag className="mr-2 h-5 w-5" /> Adicionar ao Carrinho
            </Button>

            {product.sku && (
              <div className="mt-8 text-xs text-muted-foreground">
                <p>SKU: {product.sku}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
};

export default ProductDetail;
