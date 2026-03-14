import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { cepOrigem, cepDestino, peso, comprimento, altura, largura } = await req.json();

    if (!cepOrigem || !cepDestino) {
      throw new Error("CEP de origem e destino são obrigatórios");
    }

    const cleanOrigem = cepOrigem.replace(/\D/g, "");
    const cleanDestino = cepDestino.replace(/\D/g, "");
    const pesoKg = peso || "1";
    const comp = comprimento || "20";
    const alt = altura || "10";
    const larg = largura || "15";

    // Correios web service - calcular frete
    // Services: 04014 = SEDEX, 04510 = PAC
    const services = ["04014", "04510"];

    const results = await Promise.all(
      services.map(async (serviceCode) => {
        const params = new URLSearchParams({
          nCdEmpresa: "",
          sDsSenha: "",
          nCdServico: serviceCode,
          sCepOrigem: cleanOrigem,
          sCepDestino: cleanDestino,
          nVlPeso: pesoKg,
          nCdFormato: "1",
          nVlComprimento: comp,
          nVlAltura: alt,
          nVlLargura: larg,
          nVlDiametro: "0",
          sCdMaoPropria: "N",
          nVlValorDeclarado: "0",
          sCdAvisoRecebimento: "N",
          StrRetorno: "xml",
        });

        const url = `http://ws.correios.com.br/calculador/CalcPrecoPrazo.aspx?${params.toString()}`;

        try {
          const response = await fetch(url);
          const text = await response.text();

          const valorMatch = text.match(/<Valor>([^<]+)<\/Valor>/);
          const prazoMatch = text.match(/<PrazoEntrega>([^<]+)<\/PrazoEntrega>/);
          const erroMatch = text.match(/<Erro>([^<]+)<\/Erro>/);
          const msgErroMatch = text.match(/<MsgErro>([^<]*)<\/MsgErro>/);

          const valor = valorMatch ? valorMatch[1].replace(",", ".") : "0";
          const prazo = prazoMatch ? prazoMatch[1] : "0";
          const erro = erroMatch ? erroMatch[1] : "0";
          const msgErro = msgErroMatch ? msgErroMatch[1] : "";

          return {
            serviceCode,
            serviceName: serviceCode === "04014" ? "SEDEX" : "PAC",
            price: parseFloat(valor),
            deliveryDays: parseInt(prazo),
            error: erro !== "0" ? msgErro : null,
          };
        } catch (e) {
          return {
            serviceCode,
            serviceName: serviceCode === "04014" ? "SEDEX" : "PAC",
            price: 0,
            deliveryDays: 0,
            error: "Erro ao consultar Correios",
          };
        }
      })
    );

    return new Response(JSON.stringify({ services: results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Correios calc error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
