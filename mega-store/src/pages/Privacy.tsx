import { LegalPage } from '@/components/legal/LegalPage';
import { SITE } from '@/data/site';

export default function Privacy() {
  return (
    <LegalPage title="Política de privacidade" updatedAt="24 de agosto de 2026" canonical="/politica-de-privacidade">
      <h2>1. Quais dados coletamos</h2>
      <p>Coletamos os dados necessários para processar seu pedido: nome, e-mail, telefone, CPF, endereço de entrega e histórico de compras. Também registramos dados de navegação (produtos visualizados, buscas) para melhorar sua experiência.</p>

      <h2>2. Como usamos seus dados</h2>
      <p>Usamos seus dados para processar pedidos, calcular frete, prevenir fraudes, personalizar recomendações e enviar comunicações que você autorizou. Não vendemos dados pessoais a terceiros.</p>

      <h2>3. Compartilhamento</h2>
      <p>Compartilhamos apenas o necessário com transportadoras (para entrega) e processadores de pagamento (para cobrança), sob contratos de confidencialidade.</p>

      <h2>4. Seus direitos (LGPD)</h2>
      <p>Você pode, a qualquer momento:</p>
      <p><li>Acessar os dados que temos sobre você</li></p>
      <p><li>Corrigir dados incorretos</li></p>
      <p><li>Solicitar a exclusão da sua conta e dados</li></p>
      <p><li>Revogar consentimentos de marketing</li></p>

      <h2>5. Segurança</h2>
      <p>Utilizamos criptografia em trânsito (HTTPS) e controles de acesso para proteger seus dados. Senhas nunca são armazenadas em texto plano.</p>

      <h2>6. Cookies</h2>
      <p>Usamos cookies e armazenamento local para manter seu carrinho, preferências e sessão. Você pode limpar esses dados a qualquer momento nas configurações do navegador.</p>

      <h2>7. Contato</h2>
      <p>Dúvidas sobre privacidade: {SITE.email}</p>

      <p className="mt-4 rounded-lg border border-line bg-panel-2 p-3 text-[11.5px]">
        Este é um documento de demonstração para fins de exibição da interface. Não constitui uma política de privacidade juridicamente vinculante.
      </p>
    </LegalPage>
  );
}
