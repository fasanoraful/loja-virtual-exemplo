import StoreLayout from "@/components/StoreLayout";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Terms = () => {
  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>

        <h1 className="text-3xl font-serif mb-8">Termos de Uso</h1>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <p className="text-foreground font-medium">
            Última atualização: Março de 2026
          </p>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">1. Aceitação dos Termos</h2>
            <p>
              Ao acessar e utilizar este site, você concorda com estes Termos de Uso. Caso não concorde, por favor não utilize nossos serviços.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">2. Cadastro e Conta</h2>
            <p>
              Para realizar compras, é necessário criar uma conta com informações verdadeiras e atualizadas. Você é responsável por manter a confidencialidade de sua senha e por todas as atividades realizadas em sua conta.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">3. Produtos e Preços</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Os preços podem ser alterados sem aviso prévio</li>
              <li>As imagens dos produtos são ilustrativas e podem variar</li>
              <li>A disponibilidade está sujeita ao estoque</li>
              <li>Reservamo-nos o direito de limitar quantidades por pedido</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">4. Pedidos e Pagamento</h2>
            <p>
              O pedido só é confirmado após a aprovação do pagamento. Aceitamos os meios de pagamento indicados no checkout. Em caso de não aprovação, o pedido será automaticamente cancelado.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">5. Entrega</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Os prazos de entrega são estimativas e podem variar</li>
              <li>O frete é calculado com base no CEP de destino e no peso/dimensões dos produtos</li>
              <li>O cliente é responsável por fornecer endereço correto e completo</li>
              <li>Em caso de ausência na entrega, seguem-se as regras dos Correios/transportadora</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">6. Trocas e Devoluções</h2>
            <p>
              Conforme o Código de Defesa do Consumidor (Lei nº 8.078/90):
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Você tem até 7 dias corridos após o recebimento para solicitar a devolução (direito de arrependimento)</li>
              <li>O produto deve estar em sua embalagem original, sem sinais de uso</li>
              <li>Produtos com defeito podem ser trocados em até 30 dias</li>
              <li>O frete de devolução por defeito é por nossa conta</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">7. Propriedade Intelectual</h2>
            <p>
              Todo o conteúdo do site (textos, imagens, logotipos, layout) é de propriedade exclusiva da loja e protegido pela legislação de direitos autorais. É proibida a reprodução sem autorização.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">8. Responsabilidades do Usuário</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Fornecer informações verdadeiras e atualizadas</li>
              <li>Não utilizar o site para fins ilícitos</li>
              <li>Não tentar acessar áreas restritas do sistema</li>
              <li>Manter seus dados de acesso em sigilo</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">9. Limitação de Responsabilidade</h2>
            <p>
              Não nos responsabilizamos por danos indiretos, incidentais ou consequenciais decorrentes do uso ou incapacidade de uso do site, incluindo interrupções temporárias do serviço.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">10. Alterações nos Termos</h2>
            <p>
              Reservamo-nos o direito de modificar estes Termos a qualquer momento. As alterações entram em vigor imediatamente após a publicação no site.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">11. Foro</h2>
            <p>
              Para resolução de quaisquer controvérsias, fica eleito o foro da comarca da sede da empresa, com exclusão de qualquer outro, por mais privilegiado que seja.
            </p>
          </section>
        </div>
      </div>
    </StoreLayout>
  );
};

export default Terms;
