import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import StoreLayout from "@/components/StoreLayout";
import AddressForm from "@/components/AddressForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, Loader2, Truck, Package } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

type Step = "dados" | "endereco" | "envio" | "pagamento";

const steps: { key: Step; label: string }[] = [
  { key: "dados", label: "Dados Pessoais" },
  { key: "endereco", label: "Endereço" },
  { key: "envio", label: "Envio" },
  { key: "pagamento", label: "Pagamento" },
];

const allGateways = [
  { value: "stripe", label: "Cartão de Crédito (Stripe)", desc: "Visa, Mastercard, Amex — até 12x" },
  { value: "mercadopago", label: "Mercado Pago", desc: "Pix, boleto, cartão — até 12x" },
  { value: "pagseguro", label: "PagSeguro", desc: "Pix, boleto, cartão, débito" },
];

interface ShippingOption {
  serviceCode: string;
  serviceName: string;
  price: number;
  deliveryDays: number;
  error: string | null;
}

const Checkout = () => {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>("dados");
  const [processing, setProcessing] = useState(false);
  const [activeGateway, setActiveGateway] = useState<string>("mercadopago");
  const [shippingCost, setShippingCost] = useState(0);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [originCep, setOriginCep] = useState("");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(0);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", cpf: "",
    cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "",
    shipping: "",
    payment: "",
  });

  useEffect(() => {
    if (user && profile) {
      setForm((prev) => ({
        ...prev,
        name: profile.full_name || prev.name,
        email: user.email || prev.email,
        phone: profile.phone || prev.phone,
        cpf: profile.cpf || prev.cpf,
      }));
    }
    // Fetch settings
    supabase.from("store_settings").select("*").then(({ data }) => {
      if (data) {
        const gwSetting = data.find((s) => s.key === "payment_gateway");
        if (gwSetting?.value) {
          const gw = (gwSetting.value as any).active || "mercadopago";
          setActiveGateway(gw);
          setForm((prev) => ({ ...prev, payment: gw }));
        }
        const shipSetting = data.find((s) => s.key === "shipping");
        if (shipSetting?.value) {
          setOriginCep((shipSetting.value as any).default_origin_cep || "");
          setFreeShippingThreshold((shipSetting.value as any).free_shipping_threshold || 0);
        }
      }
    });
  }, [user, profile]);

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Calculate shipping when moving to shipping step
  const calculateShipping = async () => {
    const cleanCep = form.cep.replace(/\D/g, "");
    if (cleanCep.length !== 8) {
      toast.error("CEP inválido. Volte e corrija o endereço.");
      return;
    }
    if (!originCep) {
      toast.error("CEP de origem não configurado. Configure nas configurações da loja.");
      return;
    }

    setLoadingShipping(true);
    try {
      const { data, error } = await supabase.functions.invoke("calculate-shipping", {
        body: {
          cepOrigem: originCep,
          cepDestino: cleanCep,
          peso: "1",
          comprimento: "20",
          altura: "10",
          largura: "15",
        },
      });

      if (error) throw new Error(error.message);

      if (data?.services) {
        const validOptions = (data.services as ShippingOption[]).filter((s) => !s.error && s.price > 0);
        
        // Add "Retirada na Loja" option
        const allOptions: ShippingOption[] = [
          ...validOptions,
          { serviceCode: "retirada", serviceName: "Retirada na Loja", price: 0, deliveryDays: 1, error: null },
        ];

        setShippingOptions(allOptions);

        // Auto-select cheapest Correios option
        if (validOptions.length > 0) {
          const cheapest = validOptions.reduce((a, b) => a.price < b.price ? a : b);
          
          // Check free shipping
          const isFree = freeShippingThreshold > 0 && total >= freeShippingThreshold;
          setForm((prev) => ({ ...prev, shipping: cheapest.serviceCode }));
          setShippingCost(isFree ? 0 : cheapest.price);
        } else {
          setForm((prev) => ({ ...prev, shipping: "retirada" }));
          setShippingCost(0);
        }
      }
    } catch (err: any) {
      console.error("Shipping calc error:", err);
      toast.error("Erro ao calcular frete. Usando valores padrão.");
      // Fallback options
      setShippingOptions([
        { serviceCode: "04510", serviceName: "PAC", price: 25, deliveryDays: 10, error: null },
        { serviceCode: "04014", serviceName: "SEDEX", price: 45, deliveryDays: 5, error: null },
        { serviceCode: "retirada", serviceName: "Retirada na Loja", price: 0, deliveryDays: 1, error: null },
      ]);
      setForm((prev) => ({ ...prev, shipping: "04510" }));
      setShippingCost(25);
    } finally {
      setLoadingShipping(false);
    }
  };

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  const currentIndex = steps.findIndex((s) => s.key === currentStep);

  const nextStep = () => {
    const next = steps[currentIndex + 1];
    if (next) {
      // When moving to shipping step, calculate real shipping
      if (next.key === "envio") {
        calculateShipping();
      }
      setCurrentStep(next.key);
    }
  };
  const prevStep = () => { const prev = steps[currentIndex - 1]; if (prev) setCurrentStep(prev.key); };

  const selectShipping = (option: ShippingOption) => {
    const isFree = freeShippingThreshold > 0 && total >= freeShippingThreshold;
    setForm((prev) => ({ ...prev, shipping: option.serviceCode }));
    setShippingCost(option.serviceCode === "retirada" ? 0 : (isFree ? 0 : option.price));
  };

  const handlePayment = async () => {
    setProcessing(true);
    const orderTotal = total + shippingCost;
    try {
      const cartItems = items.map((i) => ({
        name: i.product.name,
        price: i.product.promoPrice ?? i.product.price,
        quantity: i.quantity,
      }));

      const gateway = form.payment || activeGateway;
      const functionMap: Record<string, string> = {
        stripe: "create-stripe-checkout",
        mercadopago: "create-mercadopago-checkout",
        pagseguro: "create-pagseguro-checkout",
      };

      const { data, error } = await supabase.functions.invoke(functionMap[gateway], {
        body: {
          items: cartItems,
          customerEmail: form.email,
          customerName: form.name,
          customerCpf: form.cpf,
          customerPhone: form.phone,
        },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      if (data?.url) {
        const selectedOption = shippingOptions.find((o) => o.serviceCode === form.shipping);
        const shippingMethodName = selectedOption?.serviceName || form.shipping;

        const orderData = {
          user_id: user?.id || null,
          customer_name: form.name,
          customer_email: form.email,
          customer_phone: form.phone,
          customer_cpf: form.cpf,
          address_cep: form.cep,
          address_street: form.street,
          address_number: form.number,
          address_complement: form.complement,
          address_neighborhood: form.neighborhood,
          address_city: form.city,
          address_state: form.state,
          shipping_method: shippingMethodName,
          payment_method: gateway,
          payment_gateway: gateway,
          shipping_cost: shippingCost,
          subtotal: total,
          total: orderTotal,
          status: "pendente" as const,
          order_number: "",
        };

        const { data: orderResult } = await supabase.from("orders").insert(orderData).select().single();

        if (orderResult) {
          const orderItems = items.map((i) => ({
            order_id: orderResult.id,
            product_id: i.product.id,
            product_name: i.product.name,
            price: i.product.promoPrice ?? i.product.price,
            quantity: i.quantity,
            subtotal: (i.product.promoPrice ?? i.product.price) * i.quantity,
          }));
          await supabase.from("order_items").insert(orderItems);
        }

        clearCart();
        window.location.href = data.url;
      } else {
        throw new Error("URL de pagamento não recebida");
      }
    } catch (err: any) {
      console.error("Payment error:", err);
      toast.error(`Erro ao processar pagamento: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const activeGatewayInfo = allGateways.find((g) => g.value === activeGateway);
  const isFreeShipping = freeShippingThreshold > 0 && total >= freeShippingThreshold;

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-3xl font-serif mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-1 mb-10 overflow-x-auto">
          {steps.map((step, i) => (
            <div key={step.key} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${i <= currentIndex ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {i < currentIndex ? <Check className="h-3 w-3" /> : <span>{i + 1}</span>}
                <span className="hidden sm:inline">{step.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-4 h-px mx-1 ${i < currentIndex ? "bg-primary" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        {currentStep === "dados" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-serif text-xl mb-4">Dados Pessoais</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>Nome completo</Label><Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Seu nome" /></div>
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="seu@email.com" /></div>
              <div><Label>Telefone</Label><Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="(00) 00000-0000" /></div>
              <div><Label>CPF</Label><Input value={form.cpf} onChange={(e) => update("cpf", e.target.value)} placeholder="000.000.000-00" /></div>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={nextStep} disabled={!form.name || !form.email}>Continuar</Button>
            </div>
          </div>
        )}

        {currentStep === "endereco" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-serif text-xl mb-4">Endereço de Entrega</h2>
            <AddressForm values={form} onChange={update} />
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={prevStep}>Voltar</Button>
              <Button onClick={nextStep} disabled={!form.cep || !form.street}>Continuar</Button>
            </div>
          </div>
        )}

        {currentStep === "envio" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-serif text-xl mb-4">Forma de Envio</h2>

            {isFreeShipping && (
              <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-3 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
                <Package className="h-4 w-4" />
                Parabéns! Você ganhou <strong>frete grátis</strong> em compras acima de {formatPrice(freeShippingThreshold)}!
              </div>
            )}

            {loadingShipping ? (
              <div className="flex items-center justify-center py-12 gap-3 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Calculando frete com os Correios...</span>
              </div>
            ) : (
              <div className="space-y-3">
                {shippingOptions.map((opt) => {
                  const displayPrice = opt.serviceCode === "retirada" ? 0 : (isFreeShipping ? 0 : opt.price);
                  return (
                    <label
                      key={opt.serviceCode}
                      className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${form.shipping === opt.serviceCode ? "border-primary bg-primary/5" : "hover:border-muted-foreground/30"}`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping"
                          value={opt.serviceCode}
                          checked={form.shipping === opt.serviceCode}
                          onChange={() => selectShipping(opt)}
                          className="accent-primary"
                        />
                        <div>
                          <div className="font-medium text-sm flex items-center gap-2">
                            {opt.serviceCode === "retirada" ? <Package className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                            {opt.serviceName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {opt.serviceCode === "retirada"
                              ? "Disponível em 24h"
                              : `${opt.deliveryDays} dia${opt.deliveryDays > 1 ? "s" : ""} útei${opt.deliveryDays > 1 ? "s" : "l"}`}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {displayPrice === 0 ? (
                          <span className="text-sm font-medium text-green-600">Grátis</span>
                        ) : (
                          <span className="text-sm font-medium">{formatPrice(displayPrice)}</span>
                        )}
                        {isFreeShipping && opt.price > 0 && opt.serviceCode !== "retirada" && (
                          <div className="text-xs text-muted-foreground line-through">{formatPrice(opt.price)}</div>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={prevStep}>Voltar</Button>
              <Button onClick={nextStep} disabled={!form.shipping || loadingShipping}>Continuar</Button>
            </div>
          </div>
        )}

        {currentStep === "pagamento" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="font-serif text-xl mb-4">Forma de Pagamento</h2>

            {activeGatewayInfo && (
              <div className="p-4 rounded-lg border border-primary bg-primary/5">
                <div className="font-medium text-sm">{activeGatewayInfo.label}</div>
                <div className="text-xs text-muted-foreground">{activeGatewayInfo.desc}</div>
              </div>
            )}

            {/* Order summary */}
            <div className="bg-secondary/50 rounded-lg p-4 mt-6">
              <h3 className="font-medium text-sm mb-3">Resumo do Pedido</h3>
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm py-1">
                  <span>{item.product.name} x{item.quantity}</span>
                  <span>{formatPrice((item.product.promoPrice ?? item.product.price) * item.quantity)}</span>
                </div>
              ))}
              <div className="border-t mt-2 pt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Frete ({shippingOptions.find((o) => o.serviceCode === form.shipping)?.serviceName || "—"})</span>
                  <span>{shippingCost === 0 ? "Grátis" : formatPrice(shippingCost)}</span>
                </div>
                <div className="flex justify-between font-semibold text-base pt-1 border-t">
                  <span>Total</span>
                  <span>{formatPrice(total + shippingCost)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={prevStep}>Voltar</Button>
              <Button onClick={handlePayment} disabled={processing}>
                {processing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processando...</> : "Pagar Agora"}
              </Button>
            </div>

            <p className="text-xs text-muted-foreground text-center mt-4">
              Você será redirecionado para o ambiente seguro do gateway.
            </p>
          </div>
        )}
      </div>
    </StoreLayout>
  );
};

export default Checkout;
