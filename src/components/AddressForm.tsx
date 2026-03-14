import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCepLookup } from "@/hooks/useCepLookup";
import { Loader2 } from "lucide-react";

interface AddressFormProps {
  values: {
    cep: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  onChange: (field: string, value: string) => void;
}

const AddressForm = ({ values, onChange }: AddressFormProps) => {
  const { lookupCep, loading } = useCepLookup();
  const numberRef = useRef<HTMLInputElement>(null);

  const handleCepChange = async (cep: string) => {
    onChange("cep", cep);
    const clean = cep.replace(/\D/g, "");
    if (clean.length === 8) {
      const data = await lookupCep(cep);
      if (data) {
        onChange("street", data.logradouro);
        onChange("neighborhood", data.bairro);
        onChange("city", data.localidade);
        onChange("state", data.uf);
        if (data.complemento) onChange("complement", data.complemento);
        // Focus on number field
        setTimeout(() => numberRef.current?.focus(), 100);
      }
    }
  };

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <div className="relative">
        <Label>CEP</Label>
        <Input
          value={values.cep}
          onChange={(e) => handleCepChange(e.target.value)}
          placeholder="00000-000"
          maxLength={9}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-8 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>
      <div>
        <Label>Rua</Label>
        <Input
          value={values.street}
          onChange={(e) => onChange("street", e.target.value)}
          placeholder="Nome da rua"
        />
      </div>
      <div>
        <Label>Número</Label>
        <Input
          ref={numberRef}
          value={values.number}
          onChange={(e) => onChange("number", e.target.value)}
          placeholder="Nº"
        />
      </div>
      <div>
        <Label>Complemento</Label>
        <Input
          value={values.complement}
          onChange={(e) => onChange("complement", e.target.value)}
          placeholder="Apto, bloco..."
        />
      </div>
      <div>
        <Label>Bairro</Label>
        <Input
          value={values.neighborhood}
          onChange={(e) => onChange("neighborhood", e.target.value)}
          placeholder="Bairro"
        />
      </div>
      <div>
        <Label>Cidade</Label>
        <Input
          value={values.city}
          onChange={(e) => onChange("city", e.target.value)}
          placeholder="Cidade"
        />
      </div>
      <div>
        <Label>Estado</Label>
        <Input
          value={values.state}
          onChange={(e) => onChange("state", e.target.value)}
          placeholder="UF"
          maxLength={2}
        />
      </div>
    </div>
  );
};

export default AddressForm;
