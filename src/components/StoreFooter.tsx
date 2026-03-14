import { Link } from "react-router-dom";

const StoreFooter = () => {
  return (
    <footer className="border-t bg-secondary/50 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-serif text-xl mb-4">Loja</h3>
            <p className="text-sm text-muted-foreground">
              Produtos selecionados com qualidade e design para o seu dia a dia.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Navegação</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/products" className="hover:text-foreground transition-colors">Produtos</Link>
              <Link to="/cart" className="hover:text-foreground transition-colors">Carrinho</Link>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Categorias</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/products?category=roupas" className="hover:text-foreground transition-colors">Roupas</Link>
              <Link to="/products?category=acessorios" className="hover:text-foreground transition-colors">Acessórios</Link>
              <Link to="/products?category=calcados" className="hover:text-foreground transition-colors">Calçados</Link>
              <Link to="/products?category=casa-decoracao" className="hover:text-foreground transition-colors">Casa & Decoração</Link>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-sm uppercase tracking-wider">Institucional</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link to="/privacy" className="hover:text-foreground transition-colors">Política de Privacidade</Link>
              <Link to="/terms" className="hover:text-foreground transition-colors">Termos de Uso</Link>
              <span>contato@loja.com.br</span>
              <span>(11) 99999-0000</span>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          © 2026 Loja. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};

export default StoreFooter;
