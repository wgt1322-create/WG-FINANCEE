import { LegalPage } from '@/components/legal/LegalPage';

export default function Returns() {
  return (
    <LegalPage title="Trocas e devoluções" updatedAt="24 de agosto de 2026" canonical="/trocas-e-devolucoes">
      <h2>Prazos</h2>
      <p>Você tem até <b>7 dias corridos</b> após o recebimento para desistir da compra (direito de arrependimento) e até <b>30 dias</b> para solicitar troca em caso de defeito de fabricação.</p>

      <h2>Como solicitar</h2>
      <p>Acesse Minha conta → Pedidos, escolha o pedido e clique em "Solicitar troca". A coleta é agendada gratuitamente no endereço de entrega.</p>

      <h2>Reembolso</h2>
      <p>Após a conferência do produto devolvido, o estorno é processado em até 2 dias úteis para pagamentos via Pix, e em até 2 faturas para pagamentos no cartão de crédito, conforme a operadora.</p>
    </LegalPage>
  );
}
