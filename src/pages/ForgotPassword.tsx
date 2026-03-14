import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StoreLayout from "@/components/StoreLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, ArrowLeft } from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Email de recuperação enviado!", {
        duration: 8000,
        description: `Verifique sua caixa de entrada em ${email}`,
      });
    }
    setLoading(false);
  };

  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Link to="/auth" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Voltar para login
        </Link>

        <h1 className="text-3xl font-serif mb-2">Recuperar Senha</h1>
        <p className="text-muted-foreground mb-8">
          Informe seu email e enviaremos um link para redefinir sua senha.
        </p>

        {sent ? (
          <div className="text-center space-y-4 py-8">
            <Mail className="h-12 w-12 mx-auto text-primary" />
            <h2 className="text-xl font-medium">Email enviado!</h2>
            <p className="text-muted-foreground">
              Verifique sua caixa de entrada em <strong>{email}</strong> e clique no link para redefinir sua senha.
            </p>
            <Button variant="outline" onClick={() => setSent(false)} className="mt-4">
              Enviar novamente
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Enviando..." : "Enviar link de recuperação"}
            </Button>
          </form>
        )}
      </div>
    </StoreLayout>
  );
};

export default ForgotPassword;
