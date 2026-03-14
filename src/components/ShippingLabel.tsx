import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Printer, X } from "lucide-react";

interface ShippingLabelProps {
  order: any;
  storeInfo: any;
  onClose: () => void;
}

const ShippingLabel = ({ order, storeInfo, onClose }: ShippingLabelProps) => {
  const labelRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = labelRef.current;
    if (!content) return;

    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Etiqueta - ${order.order_number}</title>
        <style>
          @page { size: 100mm 140mm; margin: 0; }
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, Helvetica, sans-serif; }
          .label { width: 100mm; height: 140mm; border: 2px solid #000; padding: 4mm; display: flex; flex-direction: column; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 3mm; margin-bottom: 3mm; }
          .header h1 { font-size: 14pt; font-weight: bold; letter-spacing: 2px; }
          .header p { font-size: 7pt; margin-top: 1mm; }
          .section { margin-bottom: 3mm; }
          .section-title { font-size: 7pt; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; background: #000; color: #fff; padding: 1mm 2mm; margin-bottom: 2mm; }
          .section-content { padding: 0 2mm; font-size: 9pt; line-height: 1.5; }
          .section-content .name { font-size: 11pt; font-weight: bold; }
          .dest-section { flex: 1; border: 2px solid #000; padding: 3mm; }
          .dest-section .section-title { font-size: 8pt; }
          .dest-section .section-content .name { font-size: 13pt; }
          .order-info { display: flex; justify-content: space-between; border-top: 2px solid #000; padding-top: 2mm; margin-top: auto; font-size: 8pt; }
          .order-info strong { font-size: 9pt; }
          .barcode-area { text-align: center; border-top: 1px dashed #000; padding-top: 2mm; margin-top: 2mm; font-size: 7pt; color: #666; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        ${content.innerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const storeName = storeInfo?.name || "Minha Loja";
  const storeCnpj = storeInfo?.cnpj || "";
  const storePhone = storeInfo?.phone || "";
  const storeAddress = [
    storeInfo?.address_street,
    storeInfo?.address_number ? `Nº ${storeInfo.address_number}` : "",
  ].filter(Boolean).join(", ");
  const storeComplement = storeInfo?.address_complement || "";
  const storeNeighborhood = storeInfo?.address_neighborhood || "";
  const storeCityState = [storeInfo?.address_city, storeInfo?.address_state].filter(Boolean).join("/");
  const storeCep = storeInfo?.address_cep || "";

  const destAddress = [order.address_street, order.address_number ? `Nº ${order.address_number}` : ""].filter(Boolean).join(", ");
  const destComplement = order.address_complement || "";
  const destNeighborhood = order.address_neighborhood || "";
  const destCityState = [order.address_city, order.address_state].filter(Boolean).join("/");
  const destCep = order.address_cep || "";

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-lg border shadow-xl max-w-lg w-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-medium">Etiqueta de Envio — {order.order_number}</h3>
          <div className="flex gap-2">
            <Button size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-1" /> Imprimir
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="p-6 flex justify-center overflow-auto max-h-[75vh]">
          <div ref={labelRef}>
            <div className="label" style={{ width: "100mm", height: "140mm", border: "2px solid #000", padding: "4mm", display: "flex", flexDirection: "column", fontFamily: "Arial, sans-serif" }}>
              {/* Header */}
              <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: "3mm", marginBottom: "3mm" }}>
                <h1 style={{ fontSize: "14pt", fontWeight: "bold", letterSpacing: "2px", margin: 0 }}>CORREIOS</h1>
                <p style={{ fontSize: "7pt", marginTop: "1mm" }}>ENCOMENDA PAC / SEDEX</p>
              </div>

              {/* Remetente */}
              <div style={{ marginBottom: "3mm" }}>
                <div style={{ fontSize: "7pt", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px", background: "#000", color: "#fff", padding: "1mm 2mm", marginBottom: "2mm" }}>
                  REMETENTE
                </div>
                <div style={{ padding: "0 2mm", fontSize: "9pt", lineHeight: "1.5" }}>
                  <div style={{ fontSize: "11pt", fontWeight: "bold" }}>{storeName}</div>
                  {storeCnpj && <div>CNPJ: {storeCnpj}</div>}
                  <div>{storeAddress}{storeComplement ? ` — ${storeComplement}` : ""}</div>
                  <div>{storeNeighborhood}</div>
                  <div>{storeCityState}{storeCep ? ` — CEP: ${storeCep}` : ""}</div>
                  {storePhone && <div>Tel: {storePhone}</div>}
                </div>
              </div>

              {/* Destinatário */}
              <div style={{ flex: 1, border: "2px solid #000", padding: "3mm", display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: "8pt", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px", background: "#000", color: "#fff", padding: "1mm 2mm", marginBottom: "2mm" }}>
                  DESTINATÁRIO
                </div>
                <div style={{ padding: "0 2mm", fontSize: "9pt", lineHeight: "1.5", flex: 1 }}>
                  <div style={{ fontSize: "13pt", fontWeight: "bold" }}>{order.customer_name}</div>
                  {order.customer_cpf && <div>CPF: {order.customer_cpf}</div>}
                  <div>{destAddress}{destComplement ? ` — ${destComplement}` : ""}</div>
                  <div>{destNeighborhood}</div>
                  <div style={{ fontWeight: "bold" }}>{destCityState}{destCep ? ` — CEP: ${destCep}` : ""}</div>
                  {order.customer_phone && <div>Tel: {order.customer_phone}</div>}
                </div>
              </div>

              {/* Rodapé */}
              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #000", paddingTop: "2mm", marginTop: "3mm", fontSize: "8pt" }}>
                <div><strong style={{ fontSize: "9pt" }}>Pedido:</strong> {order.order_number}</div>
                <div><strong style={{ fontSize: "9pt" }}>Data:</strong> {new Date(order.created_at).toLocaleDateString("pt-BR")}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingLabel;
