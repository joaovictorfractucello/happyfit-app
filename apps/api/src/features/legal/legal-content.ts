export type LegalContact = { name: string; email: string };

export type LegalDocument = {
  title: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
};

export const privacyPolicy = (contact: LegalContact): LegalDocument => ({
  title: "Política de privacidade",
  intro:
    "Esta página explica quais dados o HappyFit guarda, para que servem, com quem são compartilhados e como você apaga tudo.",
  sections: [
    {
      title: "Quem é o responsável",
      paragraphs: [
        `O HappyFit é um projeto pessoal. O responsável pelos seus dados (o controlador, na Lei Geral de Proteção de Dados) é ${contact.name}. Dúvidas e pedidos: ${contact.email}.`,
      ],
    },
    {
      title: "Quais dados guardamos e para quê",
      paragraphs: [
        "Nome, e-mail e senha: para criar e proteger a sua conta. Da senha guardamos só um código que não pode ser desfeito.",
        "Nascimento, sexo, altura, peso, atividade e objetivo: para calcular as suas metas. Informar é opcional.",
        "Refeições, água, sono, peso e abdômen: para mostrar o seu dia, os seus níveis e a sua evolução.",
        "Os aceites que você deu, com a data: para comprovar que você concordou.",
        "Registros de segurança, com o código da sua conta e o endereço de internet transformado em código: para impedir ataques. Eles não levam senha, foto, texto do prato nem dado de saúde.",
      ],
    },
    {
      title: "Dados de saúde",
      paragraphs: [
        "Metas, refeições, água, sono, peso e abdômen são dados de saúde. Só guardamos com o seu consentimento, pedido em uma tela separada no primeiro acesso.",
        "Você pode retirar esse consentimento quando quiser. Como o app não funciona sem esses dados, retirar significa excluir a conta.",
      ],
    },
    {
      title: "Inteligência artificial",
      paragraphs: [
        "Se você aceitar usar a IA, a foto ou o texto do prato é enviado ao Google Gemini, que estima os valores nutricionais. Seu nome e seu e-mail não vão junto. O HappyFit não guarda a foto.",
        "Usamos a versão gratuita do Gemini. Nela, o Google pode usar o que você enviar para melhorar os produtos dele, e pessoas podem ler esse conteúdo. Não fotografe rostos, documentos nem nada pessoal.",
        "A IA é opcional. Você pode retirar o aceite no Perfil, em Privacidade, e continuar usando o app digitando os valores. O que já foi enviado ao Google não pode ser apagado por nós.",
      ],
    },
    {
      title: "Com quem compartilhamos",
      paragraphs: [
        "Não vendemos dados e não mostramos anúncios.",
        "Usamos empresas que prestam serviço ao app: Vercel (servidor), Neon (banco de dados), Expo (entrega das atualizações do app; recebe dados técnicos do aparelho, sem seu nome, e-mail ou registros) e Google (envio de e-mails e, se você aceitar, IA).",
        "Quando você cria ou troca a senha, conferimos se ela já apareceu em vazamentos no serviço Have I Been Pwned. Só um pedaço de um código da senha é enviado, nunca a senha.",
      ],
    },
    {
      title: "Dados fora do Brasil",
      paragraphs: [
        "O servidor e o banco de dados ficam nos Estados Unidos. O conteúdo enviado à IA vai para servidores do Google fora do Brasil.",
      ],
    },
    {
      title: "Por quanto tempo",
      paragraphs: [
        "Guardamos os dados enquanto a conta existir. Ao excluir a conta, eles são apagados do banco na hora. Cópias de segurança do banco e registros de segurança expiram sozinhos depois.",
      ],
    },
    {
      title: "Seus direitos",
      paragraphs: [
        "No Perfil você corrige seu nome e suas metas, baixa um arquivo com todos os seus dados, retira o aceite da IA e exclui a conta.",
        `Para qualquer outro pedido, escreva para ${contact.email}. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).`,
      ],
    },
    {
      title: "Idade mínima",
      paragraphs: [
        "O HappyFit é só para maiores de 18 anos. Se a data de nascimento informada indicar menos que isso, a conta é bloqueada, e a data não é guardada. Uma conta bloqueada ainda pode baixar os dados e ser excluída.",
      ],
    },
    {
      title: "Mudanças nesta política",
      paragraphs: [
        "Se algo importante mudar, avisamos no app antes de a mudança valer. A data da versão fica no começo desta página.",
      ],
    },
  ],
});

export const termsOfUse = (contact: LegalContact): LegalDocument => ({
  title: "Termos de uso",
  intro: "Ao criar uma conta no HappyFit, você concorda com as regras desta página.",
  sections: [
    {
      title: "O que é o HappyFit",
      paragraphs: [
        "Um app gratuito para registrar comida, água e sono e acompanhar a sua evolução com a ajuda de um pinguim.",
      ],
    },
    {
      title: "Não substitui profissional de saúde",
      paragraphs: [
        "As metas, os valores nutricionais e as estimativas da IA são aproximados e podem estar errados. Confira antes de salvar.",
        "O app não faz diagnóstico nem dá orientação médica ou nutricional. Se você tem alguma doença, está grávida, tem ou já teve transtorno alimentar, ou quer mudar muito a alimentação, procure um profissional de saúde antes.",
      ],
    },
    {
      title: "Quem pode usar",
      paragraphs: [
        "Só maiores de 18 anos, que estejam no Brasil. Cada pessoa usa a própria conta e cuida da própria senha.",
      ],
    },
    {
      title: "O que não pode",
      paragraphs: [
        "Tentar acessar dados de outras pessoas, burlar limites, atacar o serviço ou enviar à IA conteúdo ilegal ou imagens de outras pessoas.",
        "Contas que fizerem isso podem ser bloqueadas.",
      ],
    },
    {
      title: "Inteligência artificial",
      paragraphs: [
        "A análise de pratos usa o Google Gemini, na versão gratuita, e só funciona se você aceitar. O Google pode usar as fotos e os textos para melhorar os produtos dele, e pessoas podem ler esse conteúdo. Há um limite de análises por dia, que pode mudar.",
      ],
    },
    {
      title: "Disponibilidade",
      paragraphs: [
        "O HappyFit é um projeto pessoal e gratuito. Ele pode ficar fora do ar, mudar ou ser encerrado. Se for encerrado, avisamos no app antes, para você baixar os seus dados.",
      ],
    },
    {
      title: "Encerrar a conta",
      paragraphs: [
        "Você pode excluir a conta quando quiser, no Perfil, em Privacidade. Os dados são apagados na hora e não dá para recuperar.",
      ],
    },
    {
      title: "Lei e contato",
      paragraphs: [
        `Estes termos seguem as leis do Brasil. O responsável é ${contact.name}. Contato: ${contact.email}.`,
      ],
    },
  ],
});
