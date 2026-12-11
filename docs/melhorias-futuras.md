# Melhorias futuras do site da TZ Auto Wash

Planejadas, ainda não implementadas. Ficam registradas para não haver retrabalho quando chegar a vez delas.

## 1. Consulta de disponibilidade depois do orçamento

**O que o cliente vê:** depois de montar o orçamento no ícone TZ, um passo "Ver horários" mostra os dias e turnos livres. Ele escolhe um e o horário vai junto na mensagem do WhatsApp, como pedido de reserva (a TZ confirma).

**Como encaixa no que já existe:**
- A agenda do painel (`gerador/index.html`, módulo Agenda) já guarda os agendamentos em `painel/{uid}/dados`, que é privado. O site não pode ler isso.
- Caminho seguro: o painel publica só a ocupação, sem nomes nem telefones, num documento público separado, por exemplo `site/agenda` com `{ dias: { "2026-12-15": ["manha"], ... } }`, atualizado quando a agenda muda. O site lê como já lê `site/publico`.
- A duração vem do campo `tempo` de cada serviço em `dados.js`; serviços longos (polimento, vitrificação, PPF) ocupam o dia.
- A reserva continua sendo confirmada pela TZ no WhatsApp. Nada é marcado sozinho.
- Regra do Firestore: leitura pública só de `site/agenda`, escrita só pela conta dona (igual a `site/publico`).

## 2. Área do cliente

**O que o cliente vê:** uma página própria com orçamentos, histórico de serviços, certificados de vitrificação, fotos do carro e lembretes das próximas manutenções.

**Como encaixa no que já existe:**
- O painel já tem ficha do cliente com fotos, origem e lembretes de manutenção, e o gerador já cria os PDFs de orçamento.
- Login do cliente pelo Firebase Authentication (link por e-mail ou código por SMS), nunca com senha guardada pela TZ.
- Dados de cada cliente num caminho só dele, por exemplo `clientes/{uidDoCliente}/...`, com regra que só deixa ele ler e só a conta dona escrever. O painel copia para lá o que for do cliente (orçamentos enviados, serviços feitos, certificado, fotos escolhidas).
- Certificado de vitrificação em PDF, no mesmo visual do orçamento.
- Por ser dado pessoal, a área precisa de aviso de privacidade (LGPD), opção de o cliente pedir a exclusão e nenhuma informação no repositório público.

## 3. Vendas do painel no Meta Pixel (preparado)

O site já envia ao Pixel, com consentimento, os eventos PageView, ViewContent, AddToCart, InitiateCheckout, Contact e Lead, e a origem do visitante (UTM) vai na mensagem do orçamento. O próximo passo é mandar as vendas fechadas no painel (orçamento com status Executado) pela API de Conversões da Meta. Isso exige um servidor ou função na nuvem com o token da Meta, que não pode ficar no site nem no repositório público.
