import StoreLayout from "@/components/StoreLayout";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const Privacy = () => {
  return (
    <StoreLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>

        <h1 className="text-3xl font-serif mb-8">Política de Privacidade e LGPD</h1>

        <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
          <p className="text-foreground font-medium">
            Última atualização: Março de 2026
          </p>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">1. Introdução</h2>
            <p>
              Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos suas informações pessoais, em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD - Lei nº 13.709/2018).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">2. Dados Coletados</h2>
            <p>Coletamos os seguintes dados pessoais:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Nome completo</li>
              <li>Endereço de e-mail</li>
              <li>CPF</li>
              <li>Telefone</li>
              <li>Endereço de entrega (CEP, rua, número, complemento, bairro, cidade, estado)</li>
              <li>Dados de navegação (cookies e informações do dispositivo)</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">3. Finalidade do Tratamento</h2>
            <p>Seus dados são utilizados para:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Processar e entregar pedidos</li>
              <li>Calcular frete e prazo de entrega</li>
              <li>Emitir notas fiscais</li>
              <li>Comunicação sobre status de pedidos</li>
              <li>Melhorar a experiência de navegação</li>
              <li>Cumprir obrigações legais e regulatórias</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">4. Base Legal</h2>
            <p>
              O tratamento de dados é realizado com base no consentimento do titular, na execução de contrato (processamento de pedidos), no cumprimento de obrigação legal e no legítimo interesse do controlador, conforme previsto na LGPD.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">5. Compartilhamento de Dados</h2>
            <p>
              Seus dados podem ser compartilhados com terceiros apenas quando necessário para:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Processamento de pagamentos (gateways de pagamento)</li>
              <li>Cálculo e realização de entregas (Correios e transportadoras)</li>
              <li>Cumprimento de obrigações legais</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">6. Armazenamento e Segurança</h2>
            <p>
              Seus dados são armazenados em servidores seguros com criptografia e medidas técnicas adequadas para proteção contra acesso não autorizado, destruição, perda ou alteração.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">7. Direitos do Titular</h2>
            <p>Conforme a LGPD, você tem direito a:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Confirmar a existência de tratamento de dados</li>
              <li>Acessar seus dados pessoais</li>
              <li>Corrigir dados incompletos ou desatualizados</li>
              <li>Solicitar anonimização, bloqueio ou eliminação de dados</li>
              <li>Solicitar portabilidade dos dados</li>
              <li>Revogar o consentimento a qualquer momento</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">8. Cookies</h2>
            <p>
              Utilizamos cookies essenciais para funcionamento do site, cookies de análise para entender o comportamento de navegação e cookies de preferências para lembrar suas escolhas. Você pode gerenciar os cookies através do banner de consentimento.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">9. Retenção de Dados</h2>
            <p>
              Seus dados são mantidos pelo período necessário para as finalidades descritas, respeitando prazos legais de retenção obrigatória (como documentos fiscais por 5 anos).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold text-foreground">10. Contato do Encarregado (DPO)</h2>
            <p>
              Para exercer seus direitos ou esclarecer dúvidas sobre o tratamento de dados, entre em contato pelo e-mail: <strong>privacidade@loja.com.br</strong>
            </p>
          </section>
        </div>
      </div>
    </StoreLayout>
  );
};

export default Privacy;
