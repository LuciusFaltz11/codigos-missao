import Link from "next/link";
import { PageShell } from "@/components/site/chrome";
import { CONTACT_EMAIL, CONTACT_WHATSAPP_DISPLAY, CONTACT_WHATSAPP_URL } from "@/lib/constants/contact";

export const metadata = { title: "Contato" };

export default function ContactPage() {
  return (
    <PageShell>
      <article className="mx-auto grid max-w-2xl gap-4 px-4 py-12 leading-8">
        <h1 className="font-display text-4xl">Contato</h1>
        <div className="hairline" />
        <p className="text-lead text-muted">
          Fale com Val Wilges sobre o projeto, a leitura ou um pedido sobre seus dados pessoais.
        </p>
        <ul className="grid gap-4">
          <li>
            <p className="text-sm text-muted">WhatsApp</p>
            <a className="font-semibold text-wine hover:text-wine-deep" href={CONTACT_WHATSAPP_URL}>
              {CONTACT_WHATSAPP_DISPLAY} — Val Wilges
            </a>
          </li>
          <li>
            <p className="text-sm text-muted">E-mail</p>
            <a className="font-semibold text-wine hover:text-wine-deep" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </li>
        </ul>
        <p>
          Pedidos de acesso, correção, exclusão ou revogação de aceite também podem ser feitos por esses canais. O
          tratamento dos dados está descrito na{" "}
          <Link className="font-semibold text-wine hover:text-wine-deep" href="/privacidade">
            política de privacidade
          </Link>
          .
        </p>
      </article>
    </PageShell>
  );
}
