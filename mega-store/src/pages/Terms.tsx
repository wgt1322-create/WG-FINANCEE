import { LegalPage } from '@/components/legal/LegalPage';

export default function Terms() {
  return (
    <LegalPage title="Termos de uso" updatedAt="24 de agosto de 2026" canonical="/termos">
      <h2>1. Aceitação dos termos</h2>
      <p>Ao usar a Mega Store, você concorda com estes termos de uso e com nossa política de privacidade.</p>

      <h2>2. Cadastro e conta</h2>
      <p>Você é responsável por manter a confidencialidade da sua senha e por todas as atividades realizadas na sua conta.</p>

      <h2>3. Pedidos e pagamento</h2>
      <p>Os preços exibidos incluem impostos aplicáveis. O pedido é confirmado após a aprovação do pagamento. Nos reservamos o direito de cancelar pedidos em caso de indício de fraude ou erro de preço evidente.</p>

      <h2>4. Entrega</h2>
      <p>Os prazos de entrega são estimativas e podem variar conforme a região e a transportadora.</p>

      <h2>5. Trocas e devoluções</h2>
      <p>Consulte nossa página de trocas e devoluções para prazos e condições detalhadas.</p>

      <h2>6. Propriedade intelectual</h2>
      <p>Marcas, logotipos e conteúdo deste site são de propriedade da Mega Store ou de seus licenciadores.</p>

      <h2>7. Limitação de responsabilidade</h2>
      <p>A Mega Store não se responsabiliza por indisponibilidades temporárias do serviço decorrentes de manutenção ou fatores fora do nosso controle.</p>

      <p className="mt-4 rounded-lg border border-line bg-panel-2 p-3 text-[11.5px]">
        Este é um documento de demonstração para fins de exibição da interface. Não constitui termos de uso juridicamente vinculantes.
      </p>
    </LegalPage>
  );
}
