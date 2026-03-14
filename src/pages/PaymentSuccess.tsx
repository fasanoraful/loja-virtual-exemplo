import { useSearchParams, Link } from "react-router-dom";
import StoreLayout from "@/components/StoreLayout";
import { Button } from "@/components/ui/button";
import { Check, Clock } from "lucide-react";

const gatewayNames: Record<string, string> = {
  stripe: "Stripe",
  mercadopago: "Mercado Pago",
  pagseguro: "PagSeguro",
};

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const gateway = searchParams.get("gateway") || "stripe";
  const status = searchParams.get("status");
  const isPending = status === "pending";

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-20 text-center max-w-lg animate-fade-in">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isPending ? "bg-accent" : "bg-primary"
          }`}
        >
          {isPending ? (
            <Clock className="h-8 w-8 text-accent-foreground" />
          ) : (
            <Check className="h-8 w-8 text-primary-foreground" />
          )}
        </div>

        <h1 className="text-3xl font-serif mb-3">
          {isPending ? "Pagamento Pendente" : "Pagamento Confirmado!"}
        </h1>

        <p className="text-muted-foreground mb-2">
          {isPending
            ? "Seu pagamento está sendo processado. Você receberá uma confirmação por email assim que for aprovado."
            : "Seu pedido foi realizado com sucesso! Você receberá um email de confirmação em breve."}
        </p>

        <p className="text-sm text-muted-foreground mb-8">
          Processado via <span className="font-medium">{gatewayNames[gateway] || gateway}</span>
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/">
            <Button>Voltar à Loja</Button>
          </Link>
          <Link to="/products">
            <Button variant="outline">Continuar Comprando</Button>
          </Link>
        </div>
      </div>
    </StoreLayout>
  );
};

export default PaymentSuccess;
