import { Link } from "react-router-dom";
import { ShoppingBag, Search, User, Menu, X, Shield } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

const StoreHeader = () => {
  const { itemCount } = useCart();
  const { user, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="font-serif text-2xl tracking-tight">
          Loja
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link to="/products" className="hover:text-primary transition-colors">Produtos</Link>
          <Link to="/products?category=roupas" className="hover:text-primary transition-colors">Roupas</Link>
          <Link to="/products?category=acessorios" className="hover:text-primary transition-colors">Acessórios</Link>
          <Link to="/products?category=calcados" className="hover:text-primary transition-colors">Calçados</Link>
          <Link to="/products?category=casa-decoracao" className="hover:text-primary transition-colors">Casa</Link>
        </nav>

        <div className="flex items-center gap-4">
          <Link to="/products" className="hover:text-primary transition-colors">
            <Search className="h-5 w-5" />
          </Link>
          {isAdmin && (
            <Link to="/admin" className="hover:text-primary transition-colors hidden md:block" title="Admin">
              <Shield className="h-5 w-5" />
            </Link>
          )}
          <Link to={user ? "/account" : "/auth"} className="hover:text-primary transition-colors">
            <User className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative hover:text-primary transition-colors">
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {itemCount}
              </span>
            )}
          </Link>
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t bg-background animate-fade-in">
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-3 text-sm font-medium">
            <Link to="/products" onClick={() => setMenuOpen(false)} className="py-2">Todos os Produtos</Link>
            <Link to="/products?category=roupas" onClick={() => setMenuOpen(false)} className="py-2">Roupas</Link>
            <Link to="/products?category=acessorios" onClick={() => setMenuOpen(false)} className="py-2">Acessórios</Link>
            <Link to="/products?category=calcados" onClick={() => setMenuOpen(false)} className="py-2">Calçados</Link>
            <Link to="/products?category=casa-decoracao" onClick={() => setMenuOpen(false)} className="py-2">Casa & Decoração</Link>
            <Link to={user ? "/account" : "/auth"} onClick={() => setMenuOpen(false)} className="py-2">
              {user ? "Minha Conta" : "Entrar"}
            </Link>
            {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="py-2">Painel Admin</Link>}
          </nav>
        </div>
      )}
    </header>
  );
};

export default StoreHeader;
