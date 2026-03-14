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
    const { items, customerEmail, customerName, customerCpf, customerPhone } = await req.json();

    if (!items || !items.length || !customerEmail) {
      throw new Error("Missing required fields: items, customerEmail");
    }

    const token = Deno.env.get("PAGSEGURO_TOKEN");
    const email = Deno.env.get("PAGSEGURO_EMAIL");
    if (!token) throw new Error("PAGSEGURO_TOKEN is not configured");
    if (!email) throw new Error("PAGSEGURO_EMAIL is not configured");

    const origin = req.headers.get("origin") || "http://localhost:5173";

    // PagSeguro Checkout API (Lightbox/redirect)
    // Build XML for PagSeguro checkout
    const itemsXml = items
      .map(
        (item: { name: string; price: number; quantity: number }, i: number) =>
          `<item>
            <id>${i + 1}</id>
            <description>${escapeXml(item.name)}</description>
            <amount>${item.price.toFixed(2)}</amount>
            <quantity>${item.quantity}</quantity>
          </item>`
      )
      .join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <checkout>
      <currency>BRL</currency>
      <items>${itemsXml}</items>
      <sender>
        <name>${escapeXml(customerName || "Cliente")}</name>
        <email>${escapeXml(customerEmail)}</email>
        ${customerPhone ? `<phone><areaCode>${customerPhone.replace(/\D/g, "").substring(0, 2)}</areaCode><number>${customerPhone.replace(/\D/g, "").substring(2)}</number></phone>` : ""}
        ${customerCpf ? `<documents><document><type>CPF</type><value>${customerCpf.replace(/\D/g, "")}</value></document></documents>` : ""}
      </sender>
      <redirectURL>${origin}/payment-success?gateway=pagseguro</redirectURL>
    </checkout>`;

    const response = await fetch(
      `https://ws.pagseguro.uol.com.br/v2/checkout?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/xml; charset=UTF-8" },
        body: xml,
      }
    );

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(`PagSeguro API error [${response.status}]: ${responseText}`);
    }

    // Extract checkout code from XML response
    const codeMatch = responseText.match(/<code>([^<]+)<\/code>/);
    if (!codeMatch) {
      throw new Error("Could not extract checkout code from PagSeguro response");
    }

    const checkoutCode = codeMatch[1];
    const checkoutUrl = `https://pagseguro.uol.com.br/v2/checkout/payment.html?code=${checkoutCode}`;

    return new Response(
      JSON.stringify({ url: checkoutUrl, checkoutCode }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("PagSeguro checkout error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
