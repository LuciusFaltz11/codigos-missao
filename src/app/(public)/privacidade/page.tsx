import Link from "next/link";
import { PageShell } from "@/components/site/chrome";
import { CONTACT_EMAIL, CONTACT_NAME, CONTACT_WHATSAPP_DISPLAY, CONTACT_WHATSAPP_URL } from "@/lib/constants/contact";
import { getServerEnv } from "@/server/env";

export const metadata = { title: "Privacidade" };

export default function PrivacyPage() {
  const { policyVersion } = getServerEnv();

  return (
    <PageShell>
      <article className="mx-auto grid max-w-2xl gap-4 px-4 py-12 leading-8">
        <h1 className="font-display text-4xl">Política de privacidade</h1>
        <div className="hairline" />
        <p className="text-lead text-muted">
          Esta política explica como Códigos da Missão trata dados pessoais, com base na Lei nº 13.709/2018 (LGPD).
          Versão {policyVersion}, de 10 de dezembro de 2026. É a mesma versão gravada quando a pessoa aceita gerar o
          mapa.
        </p>

        <h2 className="font-display text-2xl">Quem trata os dados</h2>
        <p>
          A controladora é {CONTACT_NAME}, responsável pelo projeto Códigos da Missão. Pedidos sobre dados pessoais
          podem ser feitos pelo WhatsApp{" "}
          <a className="font-semibold text-wine hover:text-wine-deep" href={CONTACT_WHATSAPP_URL}>
            {CONTACT_WHATSAPP_DISPLAY}
          </a>{" "}
          ou pelo e-mail{" "}
          <a className="font-semibold text-wine hover:text-wine-deep" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          . Os mesmos canais estão na página de{" "}
          <Link className="font-semibold text-wine hover:text-wine-deep" href="/contato">
            contato
          </Link>
          .
        </p>

        <h2 className="font-display text-2xl">O que esta política cobre</h2>
        <p>
          Cobre o site, o formulário de nascimento, o formulário embutido no site da autora, a prévia gratuita, a
          compra da leitura, o PDF, os e-mails da leitura e os e-mails de conteúdo. Não cobre sites de terceiros
          abertos a partir daqui, como o ambiente de pagamento.
        </p>

        <h2 className="font-display text-2xl">Dados que tratamos</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Nome e e-mail, informados no formulário.</li>
          <li>Data, hora e local de nascimento, país, coordenadas, fuso e o instante em UTC usados no cálculo.</li>
          <li>Mapa, posições, casas, códigos ativados, leitura interpretada e o PDF gerado.</li>
          <li>Pedido, valor, moeda, status e identificador do pagamento. O cupom entra só quando a pessoa informa um.</li>
          <li>
            Registros de aceite de privacidade e de conteúdos por e-mail, com a data e a versão desta política. O
            descadastro gera um novo registro.
          </li>
          <li>Token de acesso à prévia e à leitura. O valor completo não fica exposto no banco: o que se guarda é um selo do token.</li>
          <li>Eventos internos de início e conclusão do formulário e de pedido, sem o conteúdo da leitura.</li>
          <li>Registros técnicos de webhook de pagamento e trilha de ações da equipe no painel, quando houver.</li>
        </ul>
        <p>
          O CEP, quando a pessoa usa a busca por CEP, serve apenas para identificar o município. Ele não é gravado
          numa coluna do cadastro. O que fica no registro de nascimento são as coordenadas confirmadas no servidor.
        </p>

        <h2 className="font-display text-2xl">O que não pedimos</h2>
        <p>
          Não pedimos CPF, endereço residencial, documento, cartão, senha da pessoa que gera o mapa, religião, saúde,
          orientação sexual ou dado biométrico. O número do cartão e os dados de Pix ficam com a InfinitePay. A
          leitura é simbólica: não é prontuário, diagnóstico nem decisão sobre crédito, emprego ou benefício.
        </p>

        <h2 className="font-display text-2xl">Para que usamos e a base legal</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Gerar o mapa e enviar conteúdos por e-mail, com base no consentimento marcado no formulário (art. 7º, I,
            da LGPD).
          </li>
          <li>
            Entregar a prévia, processar a compra, produzir a leitura, o PDF e o e-mail da leitura paga, para executar
            o pedido (art. 7º, V).
          </li>
          <li>
            Limitar tentativas, conferir o pagamento no servidor, usar verificação no formulário embutido e manter a
            trilha do painel, para proteger o site e o pedido (art. 7º, IX).
          </li>
        </ul>

        <h2 className="font-display text-2xl">O aceite no formulário</h2>
        <p>
          Nos dois formulários, o mapa só é gerado se a pessoa marcar: “Ao gerar seu mapa, você concorda em receber
          conteúdos por e-mail.” O texto inclui o link para esta política. Esse único aceite grava o consentimento de
          privacidade e o consentimento para conteúdos por e-mail, os dois com esta versão. Sem a marcação, o envio
          não segue.
        </p>

        <h2 className="font-display text-2xl">E-mails de conteúdo e descadastro</h2>
        <p>
          O e-mail com a leitura paga faz parte da entrega do pedido e pode ser enviado mesmo depois do descadastro.
          Os conteúdos da lista trazem um link para parar de recebê-los. Abrir esse link grava o e-mail na lista de
          descadastro, desliga o aceite de conteúdos e registra a revogação. Também é possível pedir o descadastro
          pelo WhatsApp ou pelo e-mail desta página. Voltar a receber a lista depende de um novo pedido.
        </p>

        <h2 className="font-display text-2xl">Com quem compartilhamos</h2>
        <p>Os dados vão a operadores na medida do serviço de cada um:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Supabase guarda o banco, o login da equipe e os arquivos do PDF.</li>
          <li>Vercel hospeda a aplicação.</li>
          <li>Geoapify recebe, no servidor, o nome da cidade ou a consulta usada para localizar o município. O navegador não recebe a chave nem as coordenadas.</li>
          <li>ViaCEP recebe o CEP somente quando a pessoa pede a busca por CEP.</li>
          <li>InfinitePay recebe o necessário para cobrar o pedido. O cartão não passa pelos servidores deste site.</li>
          <li>Resend envia o e-mail da leitura e os conteúdos.</li>
          <li>
            O modelo de linguagem configurado (OpenAI, Anthropic ou Gemini) recebe ponto, signo, grau, casa, código e
            textos editoriais. Não recebe nome, e-mail nem cidade.
          </li>
          <li>O cálculo astronômico roda no servidor. Ele usa as posições do mapa, não o pacote de contato.</li>
          <li>Cloudflare Turnstile pode receber um sinal de verificação no formulário embutido no site da autora, quando essa chave está configurada.</li>
        </ul>
        <p>
          A equipe com acesso ao painel vê os dados na medida da função: leitura de pedidos, reprocessamento, envio de
          conteúdos ou gestão de usuários. Não vendemos dados e não usamos anúncio comportamental.
        </p>

        <h2 className="font-display text-2xl">Transferência para outros países</h2>
        <p>
          Parte desses operadores pode tratar dados fora do Brasil, conforme a região da conta e a infraestrutura de
          cada um. A transferência se limita ao que o serviço precisa e segue o art. 33 da LGPD, em especial quando o
          país ou o mecanismo oferece grau de proteção adequado, quando a transferência é necessária para executar o
          pedido, ou quando a pessoa consente ao usar o serviço descrito aqui.
        </p>

        <h2 className="font-display text-2xl">Cookies</h2>
        <p>
          O site público não usa cookie de publicidade nem de medição de audiência. Há dois cookies funcionais: a
          sessão de quem entra no painel e o cookie <span className="font-semibold">cm_checkout_ref</span>, httpOnly,
          válido por 24 horas, só para reconhecer o pedido na volta do pagamento. O conteúdo pago da leitura não é
          guardado no navegador para ficar escondido na página.
        </p>

        <h2 className="font-display text-2xl">Cálculo e leitura automática</h2>
        <p>
          O mapa sai de cálculo astronômico a partir dos dados de nascimento. O texto da leitura paga é redigido por
          um modelo a partir dos códigos já calculados. Isso não produz efeito jurídico, não define crédito, emprego,
          saúde ou benefício e não substitui decisão humana sobre a pessoa. Quem quiser esclarecer um trecho pode
          escrever pelos contatos desta página.
        </p>

        <h2 className="font-display text-2xl">Crianças e adolescentes</h2>
        <p>
          A experiência é pensada para adultos. O formulário aceita data de nascimento desde 1900 e não pede
          confirmação de idade. Dado de criança ou adolescente deve ser tratado no interesse dessa pessoa, e pedido
          de acesso, correção ou exclusão é feito pelo responsável legal, pelos mesmos contatos. Não direcionamos
          conteúdo a crianças.
        </p>

        <h2 className="font-display text-2xl">Por quanto tempo</h2>
        <p>
          Não há prazo automático de apagamento. Os dados ficam enquanto forem necessários para entregar a leitura,
          manter o pedido, responder um direito da pessoa e guardar o que for preciso para uma contestação de
          pagamento. A exclusão pode ser pedida pelo contato. O que a lei exigir conservar, ou o que for necessário
          para defender um pedido já pago, pode permanecer pelo tempo correspondente.
        </p>

        <h2 className="font-display text-2xl">Segurança</h2>
        <p>
          O site usa conexão protegida. Chaves de pagamento, e-mail, mapa e modelo ficam no servidor. O acesso à
          prévia e à leitura depende do token da pessoa. O painel exige login e permissão por função. Nenhum desses
          cuidados elimina todo risco de incidente. Se um incidente puder gerar risco ou dano relevante, a comunicação
          segue o art. 48 da LGPD.
        </p>

        <h2 className="font-display text-2xl">Seus direitos</h2>
        <p>Pelos arts. 18 e 19 da LGPD, a pessoa pode pedir:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>confirmação de que tratamos dados dela e acesso a eles;</li>
          <li>correção de dado incompleto, inexato ou desatualizado;</li>
          <li>anonimização, bloqueio ou eliminação de dado desnecessário ou tratado fora desta política;</li>
          <li>informação sobre com quem compartilhamos;</li>
          <li>revogação do aceite e oposição a um tratamento baseado em outra hipótese, quando a lei permitir;</li>
          <li>eliminação dos dados tratados com consentimento, observada a guarda exigida por lei.</li>
        </ul>
        <p>
          O pedido pode ser feito pelo WhatsApp {CONTACT_WHATSAPP_DISPLAY} ou por {CONTACT_EMAIL}. A resposta sai de
          imediato ou em até 15 dias, contados do pedido. Podemos pedir uma confirmação simples de que o e-mail ou o
          número é de quem fez o pedido, para não entregar a leitura a outra pessoa.
        </p>

        <h2 className="font-display text-2xl">Atualização desta política</h2>
        <p>
          Quando o texto mudar de forma relevante, a versão publicada nesta página muda junto. Novos mapas passam a
          gravar a versão vigente no momento do aceite. Aceites anteriores permanecem ligados à versão que estava no
          ar quando foram marcados.
        </p>
      </article>
    </PageShell>
  );
}
