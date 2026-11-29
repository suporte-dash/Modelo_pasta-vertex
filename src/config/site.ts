export interface SiteColors {
  primaria: string;
  primariaHover: string;
  destaque: string;
  destaqueHover: string;
  fundo: string;
  fundoAlternativo: string;
  texto: string;
  textoSuave: string;
}

export interface SiteConfig {
  nomeEmpresa: string;
  cidade: string;
  endereco?: string;
  /** Tipo Schema.org: 'LocalBusiness' | 'AutoDealer' | 'Restaurant' | 'LegalService' | 'MedicalBusiness' etc. */
  tipoNegocio?: string;
  /** Número completo com DDI e DDD, somente dígitos (ex.: "5511999999999"). */
  whatsapp: string;
  mensagemPadrao: string;
  /** URL oficial do site (inicia como .pages.dev provisório e muda para o .com.br final). */
  siteUrl?: string;
  /** Chave Liga/Desliga: false = bloqueia robôs do Google no link de teste; true = libera indexação oficial. */
  emProducao?: boolean;
  cores: SiteColors;
  /** Opcional: URL do Formspree (ex.: "https://formspree.io/f/seu_id") para cópia por e-mail. */
  formspreeEndpoint?: string;
  seo: {
    tituloPadrao: string;
    descricaoPadrao: string;
    imagemOg: string;
  };
}

export const siteConfig: SiteConfig = {
  nomeEmpresa: 'Empresa Modelo Local',
  cidade: 'São Paulo - SP',
  endereco: 'Centro, São Paulo - SP',
  tipoNegocio: 'LocalBusiness',
  whatsapp: '5511999999999',
  mensagemPadrao: 'Olá! Vim pelo site e gostaria de solicitar um atendimento.',
  siteUrl: 'https://modelo-pasta-vertex.pages.dev',
  emProducao: false,
  cores: {
    primaria: '#0f766e',
    primariaHover: '#0d9488',
    destaque: '#16a34a',
    destaqueHover: '#15803d',
    fundo: '#ffffff',
    fundoAlternativo: '#f8fafc',
    texto: '#0f172a',
    textoSuave: '#475569',
  },
  formspreeEndpoint: undefined,
  seo: {
    tituloPadrao: 'Empresa Modelo Local | Atendimento Especializado',
    descricaoPadrao:
      'Soluções profissionais para você e sua empresa. Fale diretamente pelo WhatsApp e receba atendimento rápido.',
    imagemOg: '/images/og-cover.webp',
  },
};

/**
 * Gera a URL oficial do WhatsApp (wa.me) higienizando o número e codificando a mensagem.
 */
export function buildWhatsAppUrl(numero: string, mensagem?: string): string {
  const digitsOnly = numero.replace(/\D/g, '');
  const baseUrl = `https://wa.me/${digitsOnly}`;
  if (!mensagem) {
    return baseUrl;
  }
  return `${baseUrl}?text=${encodeURIComponent(mensagem)}`;
}
