import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Stars } from "@/components/ui/Stars";

// Página temporal de desarrollo. Eliminar antes de publicar.
export default function ComponentesDev() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <h1 className="text-3xl font-bold text-brand-950">Componentes base</h1>

      <Card className="space-y-4 p-6">
        <h2 className="font-semibold">Botones</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Crea tu perfil gratis</Button>
          <Button variant="secondary">Explorar profesionales</Button>
          <Button variant="ghost">Ver más</Button>
          <ButtonLink href="/">Enlace</ButtonLink>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">Pequeño</Button>
          <Button size="md">Mediano</Button>
          <Button size="lg">Grande</Button>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="font-semibold">Estrellas y etiquetas</h2>
        <Stars rating={4.6} count={23} />
        <Stars rating={3} count={4} />
        <Stars rating={0} count={0} />
        <div className="flex flex-wrap gap-2">
          <Badge>Electricista</Badge>
          <Badge tone="brand">Verificado</Badge>
          <Badge tone="success">Disponible</Badge>
          <Badge tone="sponsored">Patrocinado</Badge>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="font-semibold">Formulario</h2>
        <Input label="Nombre profesional" placeholder="Juan Pérez" />
        <Input
          label="WhatsApp"
          placeholder="+56 9 1234 5678"
          hint="Los clientes te escribirán a este número."
        />
        <Input label="Correo" defaultValue="correo-invalido" error="Ingresa un correo válido." />
      </Card>
    </main>
  );
}
