import { Link } from "react-router-dom";
import { Product } from "@/data/products";

const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const ProductCard = ({ product }: { product: Product }) => {
  const hasPromo = product.promoPrice != null;

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block animate-fade-in"
    >
      <div className="aspect-square overflow-hidden rounded-lg bg-secondary mb-3">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <h3 className="font-medium text-sm mb-1 group-hover:text-primary transition-colors">
        {product.name}
      </h3>
      <div className="flex items-center gap-2">
        {hasPromo && (
          <span className="text-muted-foreground line-through text-xs">
            {formatPrice(product.price)}
          </span>
        )}
        <span className={`font-semibold text-sm ${hasPromo ? "text-primary" : ""}`}>
          {formatPrice(product.promoPrice ?? product.price)}
        </span>
      </div>
    </Link>
  );
};

export default ProductCard;
