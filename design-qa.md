# Testes e revisão visual

[Voltar ao projecto](README.md) · [Publicação](docs/publicacao.md)

A revisão cobre a página inicial, a escolha dos quatro serviços, o acesso à equipa e as ligações de instalação. As capturas foram feitas no navegador. Os dados apresentados no vídeo correspondem à gravação da app.

## Testes automáticos

```sh
npm ci
npm run build
npm test
```

| Conjunto | Casos | O que verifica |
| --- | ---: | --- |
| [Conteúdos da INUNDE](tests/inunde.test.mjs) | 4 | Ilustrações dos quatro serviços, doze parceiros, ligações das lojas, existência dos QR e assinatura SHA-256 do vídeo protegido. |
| [Privacidade e acesso](tests/privacy.test.mjs) | 7 | Consentimento, início único do Pixel, páginas de informação, contactos e respostas do Worker a pedidos normais, suspeitos e inválidos. |
| [Entrega de ficheiros](tests/sites-worker.test.mjs) | 4 | Ficheiros estáticos, navegação HTML, pedidos sem correspondência e estrutura do pacote do modelo Sites. |

Os testes de privacidade usam um documento em memória e respostas simuladas do serviço de verificação. Não enviam visitas à Meta. A validação real do domínio, das chaves e do Pixel exige a configuração do alojamento definitivo.

## Enquadramento das fotografias

O cartão da iEntrega reutilizava uma altura pensada para imagens horizontais. Numa fotografia vertical, o corte apanhava parte do rosto das duas pessoas e o limite inferior da encomenda. O cartão passou a usar uma proporção de 1,1 e um ponto de foco a 48% da altura da imagem.

| Primeiro recorte | Cartão revisto |
| :---: | :---: |
| <img src="docs/imagens/ientrega-antes.jpg" width="370" alt="Recorte horizontal que corta os rostos e parte da encomenda"> | <img src="docs/imagens/ientrega.jpg" width="330" alt="Cartão revisto com os rostos e a encomenda visíveis"> |

Os cartões da iComida e da iLoja também têm proporções próprias. Em ecrãs horizontais baixos, a imagem fica à esquerda e o texto à direita.

## Interacções verificadas

| Acção | Resultado observado |
| --- | --- |
| Observar o percurso e redimensionar a janela | Os traços avançam da iComida até ao iEvento. A curva passa pelos quatro ícones sem atravessar os nomes. |
| Deslocar a página até o percurso sair do ecrã | A animação entra em pausa e retoma quando o percurso volta a estar visível. |
| Activar o movimento reduzido | A linha continua visível e fica imóvel nos dois formatos. |
| Passar o rato por cada ícone e sair | Só o serviço seleccionado se move e volta à imagem inicial quando o rato sai. |
| Abrir um serviço e premir Esc | O diálogo fecha e o foco regressa ao botão que o abriu. |
| Descer e subir no computador | A moldura permanece visível e pára antes do rodapé. O vídeo pode ser pausado e retomado. |
| Abrir a página no formato móvel | A moldura fica no fluxo da página. Os quatro serviços podem ser abertos por toque. |
| Ler os dois códigos QR de uma captura | A descodificação com ZXing devolveu os mesmos endereços que os botões do Google Play e da App Store. |
| Abrir as perguntas frequentes | As respostas incluem o processo de encomenda, a entrega a terceiros e as formas de pagamento. |
| Alterar os cookies no rodapé | A opção é guardada entre visitas. Pode voltar-se a escolher apenas os cookies essenciais. |

## Cobertura visual

O teste da animação mediu o deslocamento do tracejado e a distância da curva ao centro de cada botão em 11 larguras entre 320 e 1920 px. Incluiu os dois lados das mudanças de disposição, a 620 e 621 px e a 900 e 901 px.

A referência de computador tem 1568 × 1003 px. A captura [inicio.jpg](docs/imagens/inicio.jpg) foi exportada pelo navegador a 1558 × 997 px e comparada à mesma largura. A revisão incluiu também janelas de 1366 × 768, 920 × 770, 812 × 375, 390 × 844 e 320 × 670 px.

Corrigiram-se a largura do título, o traçado da linha junto às fachadas e o recorte dos bailarinos. As máscaras de animação usam as dimensões originais dos ícones. Na revisão das ilustrações verificou-se o enquadramento da esplanada, do transporte amarelo e azul, do Mercado Central e do cantor de costas para o observador.

<details>
<summary>Preferências de cookies em ecrã pequeno</summary>

<img src="docs/imagens/cookies.jpg" width="300" alt="Preferências guardadas e opções para alterar a decisão">

</details>

A revisão móvel usou janelas de navegador. Não incluiu chamadas telefónicas, mensagens, compras, instalação em dispositivos físicos ou uma auditoria formal de conformidade com as WCAG.

final result: passed
