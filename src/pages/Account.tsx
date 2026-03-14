import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import StoreLayout from "@/components/StoreLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import AddressForm from "@/components/AddressForm";
import { toast } from "sonner";
import { User, Package, MapPin, LogOut } from "lucide-react";

type Tab = "perfil" | "pedidos" | "enderecos";

const Account = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("perfil");
  const [orders, setOrders] = useState<any[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [profileForm, setProfileForm] = useState({
    full_name: "", phone: "", cpf: "",
  });
  const [addressForm, setAddressForm] = useState({
    cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "",
  });

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (profile) {
      setProfileForm({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        cpf: profile.cpf || "",
      });
    }
    fetchOrders();
    fetchAddresses();
  }, [user, profile]);

  const fetchOrders = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setOrders(data || []);
  };

  const fetchAddresses = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id);
    setAddresses(data || []);
  };

  const saveProfile = async () => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update(profileForm)
      .eq("user_id", user.id);
    if (error) toast.error("Erro ao salvar perfil");
    else toast.success("Perfil atualizado!");
  };

  const saveAddress = async () => {
    if (!user) return;
    const { error } = await supabase.from("addresses").insert({
      user_id: user.id,
      ...addressForm,
    });
    if (error) toast.error("Erro ao salvar endereço");
    else {
      toast.success("Endereço salvo!");
      setAddressForm({ cep: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "" });
      fetchAddresses();
    }
  };

  const formatPrice = (price: number) =>
    price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const statusLabels: Record<string, string> = {
    pendente: "Pendente", pago: "Pago", em_separacao: "Em Separação",
    enviado: "Enviado", entregue: "Entregue", cancelado: "Cancelado",
  };

  if (!user) return null;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "perfil", label: "Perfil", icon: <User className="h-4 w-4" /> },
    { key: "pedidos", label: "Pedidos", icon: <Package className="h-4 w-4" /> },
    { key: "enderecos", label: "Endereços", icon: <MapPin className="h-4 w-4" /> },
  ];

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-serif">Minha Conta</h1>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-1" /> Sair
          </Button>
        </div>

        <div className="flex gap-1 mb-8 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === "perfil" && (
          <div className="max-w-lg space-y-4 animate-fade-in">
            <div>
              <Label>Email</Label>
              <Input value={user.email || ""} disabled className="bg-muted" />
            </div>
            <div>
              <Label>Nome completo</Label>
              <Input value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
            </div>
            <div>
              <Label>CPF</Label>
              <Input value={profileForm.cpf} onChange={(e) => setProfileForm({ ...profileForm, cpf: e.target.value })} />
            </div>
            <Button onClick={saveProfile}>Salvar Perfil</Button>
          </div>
        )}

        {tab === "pedidos" && (
          <div className="animate-fade-in">
            {orders.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3" />
                <p>Nenhum pedido realizado ainda.</p>
                <Link to="/products" className="text-primary hover:underline text-sm">Ver produtos</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="bg-card rounded-lg border p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-bold">{o.order_number}</span>
                        <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary`}>
                          {statusLabels[o.status] || o.status}
                        </span>
                      </div>
                      <span className="font-bold">{formatPrice(Number(o.total))}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(o.created_at).toLocaleString("pt-BR")} · {o.payment_gateway}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "enderecos" && (
          <div className="animate-fade-in">
            {addresses.length > 0 && (
              <div className="space-y-3 mb-8">
                {addresses.map((a) => (
                  <div key={a.id} className="bg-card rounded-lg border p-4 text-sm">
                    <p className="font-medium">{a.street}, {a.number}{a.complement ? ` - ${a.complement}` : ""}</p>
                    <p className="text-muted-foreground">{a.neighborhood} · {a.city}/{a.state} · CEP {a.cep}</p>
                  </div>
                ))}
              </div>
            )}
            <h3 className="font-serif text-lg mb-4">Adicionar Endereço</h3>
            <div className="max-w-lg">
              <AddressForm
                values={addressForm}
                onChange={(field, value) => setAddressForm((prev) => ({ ...prev, [field]: value }))}
              />
              <Button className="mt-4" onClick={saveAddress} disabled={!addressForm.cep || !addressForm.street}>
                Salvar Endereço
              </Button>
            </div>
          </div>
        )}
      </div>
    </StoreLayout>
  );
};

export default Account;
