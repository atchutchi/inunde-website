<p align="center">
  <img src="public/simbolo.png" width="72" alt="Símbolo da INUNDE">
</p>

<h1 align="center">INUNDE · Bissau na tua mão</h1>

<p align="center">
  Um percurso por Bissau para descobrir onde pedir comida, enviar uma encomenda, fazer compras e comprar bilhetes.
</p>

<p align="center">
  <strong><a href="https://inunde-website.vercel.app/">Ver a demonstração online</a></strong>
</p>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=com.bigtechnologies.inunde">Google Play</a> ·
  <a href="https://apps.apple.com/gw/app/inunde/id6444089011">App Store</a> ·
  <a href="design-qa.md">Testes e acessibilidade</a> ·
  <a href="docs/publicacao.md">Publicação</a>
</p>

![Página inicial no computador com a app à esquerda, quatro serviços ligados por um percurso ilustrado e os logótipos dos parceiros](docs/imagens/inicio.jpg)

## O projecto

Como apresentar quatro serviços a quem ainda não conhece a INUNDE? A página começa com uma escolha. Um restaurante, uma rua, uma loja e um palco representam quatro tarefas do dia a dia. Ao seleccionar uma delas, o visitante vê como funciona o serviço e encontra a ligação para instalar a app.

Os pedidos e os pagamentos são feitos na aplicação. O site permite explorar os serviços, ver uma demonstração, contactar a equipa e encontrar a loja de aplicações certa.

## Histórias de utilizador

| Quem visita o site | O que pretende fazer | Como verificamos que consegue |
| --- | --- | --- |
| Cliente que chega pela primeira vez | Descobrir o que pode pedir em Bissau | Cada ponto do percurso abre uma fotografia, uma descrição e uma ligação para obter a app. |
| Pessoa num computador | Instalar a app no telefone | Os dois códigos QR levam às fichas correspondentes para Android e iPhone. |
| Pessoa num telemóvel | Abrir a loja no próprio dispositivo | Os botões do Google Play e da App Store funcionam por toque. |
| Responsável de um restaurante ou loja | Falar com a equipa sobre uma parceria | A secção de parceiros oferece chamada e WhatsApp com o mesmo contacto. |
| Pessoa que navega com teclado | Escolher um serviço e regressar ao percurso | O foco é visível e a tecla Esc fecha a janela de detalhes. |

## Como foi construído

### 1. Desenhar a cidade em camadas

Seis fotografias de Bissau serviram de referência para os quatro cenários. Na iComida, a varanda branca e azul enquadra a esplanada. Na iEntrega, o transporte público amarelo e azul passa pelas casas do centro. A iLoja mostra o Mercado Central. No iEvento, vemos o público a partir do palco.

Cada ilustração é uma imagem WebP com fundo transparente. Os ícones vêm da aplicação e funcionam como botões HTML. No telemóvel, os botões mudam de posição para deixar visíveis a frente do transporte e o cantor.

| Esplanada | Centro de Bissau | Mercado Central | Concerto |
| :---: | :---: | :---: | :---: |
| <img src="public/cidade/restaurante.webp" width="180" alt="Esplanada sob uma varanda branca e azul"> | <img src="public/cidade/rua.webp" width="180" alt="Transporte público amarelo e azul numa rua do centro"> | <img src="public/cidade/loja.webp" width="180" alt="Banca de tecidos no Mercado Central de Bissau"> | <img src="public/cidade/palco.webp" width="180" alt="Cantor de vermelho diante do público com os telemóveis iluminados"> |
| iComida | iEntrega | iLoja | iEvento |

Em [City.jsx](src/City.jsx), o D3 Shape desenha uma única curva SVG que passa pelos quatro serviços. Os traços verdes avançam da iComida para a iEntrega, a iLoja e o iEvento. O CSS desloca o padrão exactamente um traço e um intervalo por ciclo. Assim, o movimento repete-se sem saltos.

Até 620 px de largura, o percurso muda de forma para contornar as ilustrações. A animação pára quando sai do ecrã e fica desactivada para quem prefere movimento reduzido.

O fundo preto e o texto branco dão contraste às ilustrações. O verde INUNDE `#44B57C` identifica as acções principais. A tipografia é Geist e os ícones de interface são da família Phosphor.

### 2. Dar movimento aos ícones da app

[serviceMotion.js](src/serviceMotion.js) separa as partes móveis de cada desenho em camadas de Canvas. O movimento começa quando o rato entra no botão. Ao sair, o navegador cancela a animação e volta a mostrar o desenho original.

| Serviço | Movimento | Pormenor da implementação |
| --- | --- | --- |
| iComida | A tampa sobe e revela a refeição. | A tampa roda sem deslocar a travessa. A escala muda durante a abertura para caber no círculo. |
| iEntrega | A mota avança pela estrada. | As rodas giram enquanto a marcação da estrada se desloca no sentido contrário. |
| iLoja | A cliente caminha com dois sacos. | Cada passo alterna o apoio dos pés e o balanço dos sacos. |
| iEvento | O par dança entre confetes. | As mãos seguem um ponto comum para que os bailarinos mantenham o contacto. |

O toque abre os detalhes directamente. O site respeita a preferência do dispositivo por movimento reduzido.

### 3. Ajustar as fotografias ao conteúdo

No primeiro ensaio, uma altura fixa cortava os rostos da cliente e do estafeta. A solução foi definir proporções e pontos de foco por serviço. Na iEntrega vêem-se agora os rostos e a passagem da encomenda. Na iComida há espaço para a refeição e na iLoja preserva-se o enquadramento original do produto.

| iComida | iEntrega | iLoja |
| :---: | :---: | :---: |
| ![Prato de marisco com lima](docs/imagens/icomida.jpg) | ![Cliente entrega um pacote ao estafeta](docs/imagens/ientrega.jpg) | ![Uma comerciante coloca uma peça de tecido num saco](docs/imagens/iloja.jpg) |

[Ver a comparação do enquadramento antes e depois](design-qa.md#enquadramento-das-fotografias)

### 4. Adaptar a navegação ao dispositivo

No computador, [Phone.jsx](src/Phone.jsx) mantém o telemóvel à vista durante a deslocação. O vídeo em modo claro repete-se sem som e pode ser pausado. As partículas reagem à posição do rato. A gravação publicada tem cerca de 62 segundos e os dados pessoais foram ocultados antes da exportação.

Em ecrãs até 900 px, o vídeo acompanha o fluxo normal da página. Até 620 px, as ligações directas às lojas substituem os códigos QR.

| Escolher um serviço | Falar com a equipa | Instalar a app |
| :---: | :---: | :---: |
| <img src="docs/imagens/inicio-movel.jpg" width="246" alt="Percurso adaptado ao ecrã do telemóvel"> | <img src="docs/imagens/parceiros-movel.jpg" width="246" alt="Equipa, telefone, WhatsApp e perguntas frequentes"> | <img src="docs/imagens/descarga-movel.jpg" width="246" alt="Ligações de descarga e rodapé com redes sociais"> |

<details>
<summary>Ver a instalação no computador, com os dois códigos QR</summary>

![Demonstração da aplicação e códigos QR para Google Play e App Store](docs/imagens/instalacao.jpg)

</details>

## Arquitectura

| Área | Onde trabalhar |
| --- | --- |
| Navegação, cartões de serviço e parceiros | [App.jsx](src/App.jsx) e [content.js](src/content.js) |
| Percurso e composição responsiva | [City.jsx](src/City.jsx) e [styles.css](src/styles.css) |
| Telemóvel e efeitos | [Phone.jsx](src/Phone.jsx), [particles.js](src/particles.js) e [ActionLink.jsx](src/ActionLink.jsx) |
| Contactos e cinco redes sociais | [Networks.jsx](src/Networks.jsx) e [content.js](src/content.js) |
| Preferências de cookies | [CookieChoice.jsx](src/CookieChoice.jsx) e [marketing.js](src/marketing.js) |
| Páginas informativas | [Privacidade](privacidade/index.html), [Acessibilidade](acessibilidade/index.html) e [Termos](termos/index.html) |
| Protecção opcional no domínio | [Worker da Cloudflare](cloudflare/entry.js) e [configuração](wrangler.jsonc) |

O site usa React 19 e Vite 6. As imagens, o vídeo, a fonte e os doze logótipos dos parceiros são servidos pelo próprio site. A página não precisa de consultar o Firebase para apresentar os serviços.

## Executar localmente

Requisitos verificados com Node.js 24, npm e Git. Não são necessárias chaves de API para consultar a página.

```sh
git clone https://github.com/atchutchi/inunde-website.git
cd inunde-website
npm ci
npm run dev -- --host 127.0.0.1 --port 5187
```

Abre [a página local](http://127.0.0.1:5187/). Para testar a versão que será publicada, executa os comandos seguintes pela ordem indicada. Os testes verificam também os ficheiros gerados na compilação.

```sh
npm run build
npm test
npm run preview -- --host 127.0.0.1
```

O resultado estático fica em `dist/client/`. O [relatório de testes](design-qa.md) distingue os testes automáticos da verificação visual e das simulações de serviços externos.

## Privacidade e publicação

A escolha de cookies pode ser alterada no rodapé. O Meta Pixel fica desactivado na demonstração e no ambiente local. A integração com o Cloudflare Turnstile é independente do alojamento estático.

O [guia de publicação](docs/publicacao.md) explica como verificar a demonstração na Vercel e preparar a futura transferência para a Hostinger.

## Créditos

Identidade, ícones da aplicação e fotografia da equipa da **INUNDE**. As ilustrações de Bissau e parte das imagens de contexto foram criadas com apoio de geração de imagem. Os logótipos dos estabelecimentos pertencem aos respectivos titulares.

Desenvolvimento e direcção do projecto por [Atchutchi Ferreira](https://github.com/atchutchi).
