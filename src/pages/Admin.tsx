import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import AddressForm from "@/components/AddressForm";
import ShippingLabel from "@/components/ShippingLabel";
import {
  LayoutDashboard, Package, ShoppingCart, Users, ArrowLeft,
  Plus, Edit2, Trash2, Settings, Tag, CreditCard, Loader2, Printer,
} from "lucide-react";

const formatPrice = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

type Tab = "dashboard" | "products" | "orders" | "customers" | "categories" | "payments" | "settings";

const statusLabels: Record<string, string> = {
  pendente: "Pendente", pago: "Pago", em_separacao: "Em Separação",
  enviado: "Enviado", entregue: "Entregue", cancelado: "Cancelado",
};

const statusColors: Record<string, string> = {
  pendente: "bg-warning/20 text-foreground",
  pago: "bg-primary/20 text-primary",
  em_separacao: "bg-accent/20 text-foreground",
  enviado: "bg-primary/10 text-primary",
  entregue: "bg-primary/20 text-primary",
  cancelado: "bg-destructive/20 text-destructive",
};

const Admin = () => {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [storeSettings, setStoreSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  // Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({
    name: "", description: "", price: "", promo_price: "", image_url: "",
    category_id: "", sku: "", stock: "0", active: true,
  });

  // Category form
  const [showCatForm, setShowCatForm] = useState(false);
  const [catForm, setCatForm] = useState({ name: "", slug: "" });
  const [editingCat, setEditingCat] = useState<any>(null);

  // Store settings form
  const [storeForm, setStoreForm] = useState<any>({});
  const [paymentForm, setPaymentForm] = useState<any>({});
  const [shippingForm, setShippingForm] = useState<any>({});
  const [labelOrder, setLabelOrder] = useState<any>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate("/");
      return;
    }
    if (user && isAdmin) fetchAll();
  }, [user, isAdmin, authLoading]);

  const fetchAll = async () => {
    setLoading(true);
    const [prodRes, catRes, ordRes, setRes] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("store_settings").select("*"),
    ]);
    setProducts(prodRes.data || []);
    setCategories(catRes.data || []);
    setOrders(ordRes.data || []);

    const settings: Record<string, any> = {};
    (setRes.data || []).forEach((s: any) => { settings[s.key] = s.value; });
    setStoreSettings(settings);
    setStoreForm(settings.store_info || {});
    setPaymentForm(settings.payment_gateway || {});
    setShippingForm(settings.shipping || {});
    setLoading(false);
  };

  // Product CRUD
  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm({ name: "", description: "", price: "", promo_price: "", image_url: "", category_id: categories[0]?.id || "", sku: "", stock: "0", active: true });
    setShowProductForm(true);
  };

  const openEditProduct = (p: any) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, description: p.description || "", price: String(p.price),
      promo_price: p.promo_price ? String(p.promo_price) : "", image_url: p.image_url || "",
      category_id: p.category_id || "", sku: p.sku || "", stock: String(p.stock), active: p.active,
    });
    setShowProductForm(true);
  };

  const saveProduct = async () => {
    const data = {
      name: productForm.name,
      description: productForm.description,
      price: parseFloat(productForm.price) || 0,
      promo_price: productForm.promo_price ? parseFloat(productForm.promo_price) : null,
      image_url: productForm.image_url || null,
      category_id: productForm.category_id || null,
      sku: productForm.sku,
      stock: parseInt(productForm.stock) || 0,
      active: productForm.active,
    };

    if (editingProduct) {
      const { error } = await supabase.from("products").update(data).eq("id", editingProduct.id);
      if (error) { toast.error("Erro ao atualizar produto"); return; }
      toast.success("Produto atualizado!");
    } else {
      const { error } = await supabase.from("products").insert(data);
      if (error) { toast.error("Erro ao criar produto"); return; }
      toast.success("Produto criado!");
    }
    setShowProductForm(false);
    fetchAll();
  };

  const deleteProduct = async (id: string) => {
    await supabase.from("products").delete().eq("id", id);
    toast.success("Produto removido!");
    fetchAll();
  };

  // Category CRUD
  const openNewCat = () => { setEditingCat(null); setCatForm({ name: "", slug: "" }); setShowCatForm(true); };
  const openEditCat = (c: any) => { setEditingCat(c); setCatForm({ name: c.name, slug: c.slug }); setShowCatForm(true); };

  const saveCat = async () => {
    if (editingCat) {
      await supabase.from("categories").update(catForm).eq("id", editingCat.id);
      toast.success("Categoria atualizada!");
    } else {
      await supabase.from("categories").insert(catForm);
      toast.success("Categoria criada!");
    }
    setShowCatForm(false);
    fetchAll();
  };

  const deleteCat = async (id: string) => {
    await supabase.from("categories").delete().eq("id", id);
    toast.success("Categoria removida!");
    fetchAll();
  };

  // Order status update
  const updateOrderStatus = async (orderId: string, status: string) => {
    await supabase.from("orders").update({ status: status as any }).eq("id", orderId);
    toast.success("Status atualizado!");
    fetchAll();
  };

  // Save settings
  const saveSettings = async (key: string, value: any) => {
    await supabase.from("store_settings").update({ value }).eq("key", key);
    toast.success("Configurações salvas!");
    fetchAll();
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: "products", label: "Produtos", icon: <Package className="h-4 w-4" /> },
    { key: "categories", label: "Categorias", icon: <Tag className="h-4 w-4" /> },
    { key: "orders", label: "Pedidos", icon: <ShoppingCart className="h-4 w-4" /> },
    { key: "customers", label: "Clientes", icon: <Users className="h-4 w-4" /> },
    { key: "payments", label: "Pagamentos", icon: <CreditCard className="h-4 w-4" /> },
    { key: "settings", label: "Configurações", icon: <Settings className="h-4 w-4" /> },
  ];

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) return null;

  const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
  const todayOrders = orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString()).length;
  const paidOrders = orders.filter(o => o.status !== "pendente" && o.status !== "cancelado");

  // Unique customers from orders
  const uniqueCustomers = Array.from(
    new Map(orders.map(o => [o.customer_email, o])).values()
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="font-serif text-lg">Painel Administrativo</h1>
          </div>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">Ver Loja</Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-1 mb-8 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div className="animate-fade-in">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Faturamento Total", value: formatPrice(totalRevenue) },
                { label: "Pedidos Hoje", value: todayOrders },
                { label: "Total de Pedidos", value: orders.length },
                { label: "Produtos Ativos", value: products.filter(p => p.active).length },
              ].map((stat) => (
                <div key={stat.label} className="bg-card rounded-lg border p-5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            <h2 className="font-serif text-lg mb-4">Pedidos Recentes</h2>
            <div className="bg-card rounded-lg border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-secondary/50">
                    <th className="text-left p-3 font-medium">Pedido</th>
                    <th className="text-left p-3 font-medium">Cliente</th>
                    <th className="text-left p-3 font-medium">Total</th>
                    <th className="text-left p-3 font-medium">Status</th>
                  </tr></thead>
                  <tbody>
                    {orders.slice(0, 10).map((o) => (
                      <tr key={o.id} className="border-b last:border-0">
                        <td className="p-3 font-medium">{o.order_number}</td>
                        <td className="p-3">{o.customer_name}</td>
                        <td className="p-3">{formatPrice(Number(o.total))}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[o.status] || ""}`}>
                            {statusLabels[o.status] || o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">Nenhum pedido ainda</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="animate-fade-in">
            {showProductForm ? (
              <div className="max-w-2xl">
                <h2 className="font-serif text-xl mb-6">{editingProduct ? "Editar Produto" : "Novo Produto"}</h2>
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div><Label>Nome</Label><Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} /></div>
                    <div><Label>SKU</Label><Input value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} /></div>
                    <div><Label>Preço</Label><Input type="number" step="0.01" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} /></div>
                    <div><Label>Preço Promocional</Label><Input type="number" step="0.01" value={productForm.promo_price} onChange={(e) => setProductForm({ ...productForm, promo_price: e.target.value })} /></div>
                    <div><Label>Estoque</Label><Input type="number" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} /></div>
                    <div>
                      <Label>Categoria</Label>
                      <select className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm" value={productForm.category_id} onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}>
                        <option value="">Sem categoria</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div><Label>URL da Imagem</Label><Input value={productForm.image_url} onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })} /></div>
                  <div><Label>Descrição</Label><textarea className="flex w-full rounded-md border bg-background px-3 py-2 text-sm min-h-[80px]" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} /></div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={productForm.active} onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })} className="accent-primary" />
                    <Label>Produto ativo</Label>
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button onClick={saveProduct} disabled={!productForm.name || !productForm.price}>Salvar</Button>
                    <Button variant="outline" onClick={() => setShowProductForm(false)}>Cancelar</Button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif text-xl">Produtos ({products.length})</h2>
                  <Button onClick={openNewProduct} size="sm"><Plus className="h-4 w-4 mr-1" /> Novo Produto</Button>
                </div>
                <div className="bg-card rounded-lg border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b bg-secondary/50">
                        <th className="text-left p-3 font-medium">Produto</th>
                        <th className="text-left p-3 font-medium">Preço</th>
                        <th className="text-left p-3 font-medium">Estoque</th>
                        <th className="text-left p-3 font-medium">Status</th>
                        <th className="text-right p-3 font-medium">Ações</th>
                      </tr></thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id} className="border-b last:border-0">
                            <td className="p-3">
                              <div className="flex items-center gap-3">
                                {p.image_url && <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded object-cover" />}
                                <div>
                                  <div className="font-medium">{p.name}</div>
                                  <div className="text-xs text-muted-foreground">{p.sku}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-3">
                              {p.promo_price ? (<><span className="line-through text-muted-foreground text-xs">{formatPrice(Number(p.price))}</span><br />{formatPrice(Number(p.promo_price))}</>) : formatPrice(Number(p.price))}
                            </td>
                            <td className="p-3">{p.stock}</td>
                            <td className="p-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.active ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {p.active ? "Ativo" : "Inativo"}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button onClick={() => openEditProduct(p)} className="p-1.5 hover:bg-secondary rounded"><Edit2 className="h-3.5 w-3.5" /></button>
                                <button onClick={() => deleteProduct(p.id)} className="p-1.5 hover:bg-destructive/10 rounded text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {products.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Nenhum produto cadastrado</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* CATEGORIES */}
        {tab === "categories" && (
          <div className="animate-fade-in">
            {showCatForm ? (
              <div className="max-w-md">
                <h2 className="font-serif text-xl mb-6">{editingCat ? "Editar Categoria" : "Nova Categoria"}</h2>
                <div className="space-y-4">
                  <div><Label>Nome</Label><Input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value, slug: e.target.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") })} /></div>
                  <div><Label>Slug</Label><Input value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} /></div>
                  <div className="flex gap-3">
                    <Button onClick={saveCat} disabled={!catForm.name || !catForm.slug}>Salvar</Button>
                    <Button variant="outline" onClick={() => setShowCatForm(false)}>Cancelar</Button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif text-xl">Categorias ({categories.length})</h2>
                  <Button onClick={openNewCat} size="sm"><Plus className="h-4 w-4 mr-1" /> Nova Categoria</Button>
                </div>
                <div className="bg-card rounded-lg border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b bg-secondary/50">
                      <th className="text-left p-3 font-medium">Nome</th>
                      <th className="text-left p-3 font-medium">Slug</th>
                      <th className="text-right p-3 font-medium">Ações</th>
                    </tr></thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id} className="border-b last:border-0">
                          <td className="p-3 font-medium">{c.name}</td>
                          <td className="p-3 text-muted-foreground">{c.slug}</td>
                          <td className="p-3 text-right">
                            <button onClick={() => openEditCat(c)} className="p-1.5 hover:bg-secondary rounded"><Edit2 className="h-3.5 w-3.5" /></button>
                            <button onClick={() => deleteCat(c.id)} className="p-1.5 hover:bg-destructive/10 rounded text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="animate-fade-in">
            <h2 className="font-serif text-xl mb-6">Pedidos ({orders.length})</h2>
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="bg-card rounded-lg border p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold">{o.order_number}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[o.status] || ""}`}>
                          {statusLabels[o.status] || o.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{o.customer_name} · {o.customer_email}</p>
                      <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("pt-BR")} · {o.payment_gateway} · {o.shipping_method}</p>
                      {o.address_street && (
                        <p className="text-xs text-muted-foreground mt-1">
                          📍 {o.address_street}, {o.address_number} - {o.address_city}/{o.address_state}
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-lg">{formatPrice(Number(o.total))}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Status:</span>
                    <select className="text-xs border rounded px-2 py-1 bg-background" value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value)}>
                      {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <Button size="sm" variant="outline" className="ml-auto" onClick={() => setLabelOrder(o)}>
                      <Printer className="h-3.5 w-3.5 mr-1" /> Etiqueta
                    </Button>
                  </div>
                </div>
              ))}
              {orders.length === 0 && <div className="text-center py-16 text-muted-foreground">Nenhum pedido ainda</div>}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div className="animate-fade-in">
            <h2 className="font-serif text-xl mb-6">Clientes ({uniqueCustomers.length})</h2>
            <div className="bg-card rounded-lg border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b bg-secondary/50">
                    <th className="text-left p-3 font-medium">Nome</th>
                    <th className="text-left p-3 font-medium">Email</th>
                    <th className="text-left p-3 font-medium">Telefone</th>
                    <th className="text-left p-3 font-medium">Total Gasto</th>
                    <th className="text-left p-3 font-medium">Pedidos</th>
                  </tr></thead>
                  <tbody>
                    {uniqueCustomers.map((c) => {
                      const custOrders = orders.filter(o => o.customer_email === c.customer_email);
                      const totalSpent = custOrders.reduce((s: number, o: any) => s + Number(o.total), 0);
                      return (
                        <tr key={c.customer_email} className="border-b last:border-0">
                          <td className="p-3 font-medium">{c.customer_name}</td>
                          <td className="p-3">{c.customer_email}</td>
                          <td className="p-3">{c.customer_phone || "—"}</td>
                          <td className="p-3">{formatPrice(totalSpent)}</td>
                          <td className="p-3">{custOrders.length}</td>
                        </tr>
                      );
                    })}
                    {uniqueCustomers.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Nenhum cliente ainda</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* PAYMENTS */}
        {tab === "payments" && (
          <div className="animate-fade-in max-w-lg">
            <h2 className="font-serif text-xl mb-6">Configuração de Pagamentos</h2>
            <div className="space-y-4">
              <div>
                <Label>Gateway Principal</Label>
                <select
                  className="flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm mt-1"
                  value={paymentForm.active || "mercadopago"}
                  onChange={(e) => setPaymentForm({ ...paymentForm, active: e.target.value })}
                >
                  <option value="stripe">Stripe</option>
                  <option value="mercadopago">Mercado Pago</option>
                  <option value="pagseguro">PagSeguro</option>
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Este será o único gateway disponível para os clientes no checkout.
                </p>
              </div>

              <div className="border rounded-lg p-4 space-y-3">
                <h3 className="font-medium text-sm">Gateways Disponíveis</h3>
                {[
                  { key: "stripe_enabled", label: "Stripe", desc: "Cartão de crédito internacional" },
                  { key: "mercadopago_enabled", label: "Mercado Pago", desc: "Pix, boleto, cartão" },
                  { key: "pagseguro_enabled", label: "PagSeguro", desc: "Pix, boleto, cartão, débito" },
                ].map((gw) => (
                  <label key={gw.key} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={paymentForm[gw.key] !== false}
                      onChange={(e) => setPaymentForm({ ...paymentForm, [gw.key]: e.target.checked })}
                      className="accent-primary"
                    />
                    <div>
                      <span className="text-sm font-medium">{gw.label}</span>
                      <span className="text-xs text-muted-foreground ml-2">{gw.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              <Button onClick={() => saveSettings("payment_gateway", paymentForm)}>Salvar Configurações</Button>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {tab === "settings" && (
          <div className="animate-fade-in max-w-2xl">
            <h2 className="font-serif text-xl mb-6">Configurações da Loja</h2>

            <div className="space-y-6">
              {/* Store Info */}
              <div className="bg-card rounded-lg border p-6">
                <h3 className="font-medium mb-4">Informações da Loja</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label>Nome da Loja</Label><Input value={storeForm.name || ""} onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })} /></div>
                  <div><Label>Email</Label><Input value={storeForm.email || ""} onChange={(e) => setStoreForm({ ...storeForm, email: e.target.value })} /></div>
                  <div><Label>Telefone</Label><Input value={storeForm.phone || ""} onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })} /></div>
                  <div><Label>CNPJ</Label><Input value={storeForm.cnpj || ""} onChange={(e) => setStoreForm({ ...storeForm, cnpj: e.target.value })} /></div>
                </div>

                <h4 className="font-medium mt-6 mb-3 text-sm">Endereço da Loja (origem para cálculo de frete)</h4>
                <AddressForm
                  values={{
                    cep: storeForm.address_cep || "",
                    street: storeForm.address_street || "",
                    number: storeForm.address_number || "",
                    complement: storeForm.address_complement || "",
                    neighborhood: storeForm.address_neighborhood || "",
                    city: storeForm.address_city || "",
                    state: storeForm.address_state || "",
                  }}
                  onChange={(field, value) => setStoreForm({ ...storeForm, [`address_${field}`]: value })}
                />

                <Button className="mt-4" onClick={() => saveSettings("store_info", storeForm)}>Salvar Informações</Button>
              </div>

              {/* Shipping */}
              <div className="bg-card rounded-lg border p-6">
                <h3 className="font-medium mb-4">Configurações de Frete</h3>
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <input type="checkbox" checked={shippingForm.correios_enabled !== false} onChange={(e) => setShippingForm({ ...shippingForm, correios_enabled: e.target.checked })} className="accent-primary" />
                    <span className="text-sm font-medium">Habilitar cálculo via Correios</span>
                  </label>
                  <div>
                    <Label>Frete grátis acima de (R$)</Label>
                    <Input type="number" step="0.01" value={shippingForm.free_shipping_threshold || ""} onChange={(e) => setShippingForm({ ...shippingForm, free_shipping_threshold: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div>
                    <Label>CEP de Origem</Label>
                    <Input value={shippingForm.default_origin_cep || ""} onChange={(e) => setShippingForm({ ...shippingForm, default_origin_cep: e.target.value })} placeholder="CEP do centro de distribuição" />
                  </div>
                  <Button onClick={() => saveSettings("shipping", shippingForm)}>Salvar Frete</Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {labelOrder && (
        <ShippingLabel
          order={labelOrder}
          storeInfo={storeSettings.store_info || {}}
          onClose={() => setLabelOrder(null)}
        />
      )}
    </div>
  );
};

export default Admin;
