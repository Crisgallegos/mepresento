"use client";

import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Input } from "@/components/ui/Input";
import { validateCardActivationCode } from "@/lib/validation/panel";

export function LinkCardForm() {
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateCardActivationCode(code);
    if (validationError) {
      setError(validationError);
      setDemoSubmitted(false);
      document.getElementById("card-activation-code")?.focus();
      return;
    }

    setError(null);
    setDemoSubmitted(true);
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold text-brand-950">
        Vincular una tarjeta nueva
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Ingresa el código corto impreso en el reverso de tu tarjeta o en el
        empaque para asociarla a tu perfil.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="card-activation-code"
            name="activationCode"
            label="Código de activación"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            required
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              if (error) setError(null);
              setDemoSubmitted(false);
            }}
            error={error ?? undefined}
            hint="Ejemplo de formato: MP-7K4X9Q"
            placeholder="MP-7K4X9Q"
          />

          <Input
            id="card-label"
            name="cardLabel"
            label="Nombre para identificarla (opcional)"
            value={label}
            onChange={(event) => {
              setLabel(event.target.value);
              setDemoSubmitted(false);
            }}
            placeholder="Ej. Tarjeta billetera o sticker camioneta"
          />
        </div>

        <Button type="submit" variant="primary" size="md">
          <PlusCircle size={17} aria-hidden="true" />
          <span>Vincular tarjeta</span>
        </Button>
      </form>

      <div aria-live="polite" className="mt-4">
        {demoSubmitted && (
          <DemoNotice
            title="Código validado — Modo demostración: no se vinculó ninguna tarjeta"
            description={`El formato del código ${code.trim().toUpperCase()} es válido. Cuando conectemos el backend, aquí se verificará el código en Supabase y quedará asociada a tu perfil.`}
          />
        )}
      </div>
    </Card>
  );
}

