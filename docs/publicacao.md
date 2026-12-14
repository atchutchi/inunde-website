# Publicação e manutenção

[Voltar ao projecto](../README.md) · [Testes](../design-qa.md)

## Demonstração na Vercel

[Abrir a demonstração da INUNDE](https://inunde-website.vercel.app/)

A publicação foi feita através da linha de comandos da Vercel. O projecto ainda não está ligado ao GitHub. Enviar alterações para a branch `main` actualiza o repositório, mas é preciso voltar a publicar para as ver na demonstração.

O ficheiro [vercel.json](../vercel.json) selecciona Vite, instala as dependências com `npm ci` e executa a compilação e os testes antes de servir `dist/client`. Um teste falhado interrompe a publicação. O cabeçalho `X-Robots-Tag` pede aos motores de pesquisa que não indexem esta demonstração. O endereço de demonstração não é o domínio oficial.

As páginas de privacidade, acessibilidade e termos têm ficheiros HTML independentes. Não é necessário reencaminhar todas as páginas para o documento inicial.

## Preparar a transferência para a Hostinger

A mudança de alojamento está prevista para depois da aquisição do serviço. Para reproduzir a compilação com Node.js 24, executar na raiz do repositório.

```sh
npm ci
npm run build
npm test
npm run preview -- --host 127.0.0.1
```

1. Confirmar qual é a raiz web do domínio e guardar uma cópia do conteúdo existente antes de o substituir.
2. Transferir o conteúdo de `dist/client/` para a raiz web. O ficheiro `index.html` fica directamente nessa pasta, ao lado de `assets/`, `app/`, `servicos/`, `privacidade/`, `acessibilidade/` e `termos/`.
3. Testar o endereço HTTPS e abrir cada uma das três páginas de informação directamente. Verificar a reprodução do MP4, o carregamento parcial do vídeo, as ligações das lojas, o telefone, o WhatsApp e as preferências de cookies.
4. Rever os textos legais com a INUNDE e confirmar a configuração do domínio antes de o divulgar. Manter a cópia anterior até a nova versão estar validada.

O servidor só precisa dos ficheiros estáticos para apresentar o site. Não enviar `.env`, `.dev.vars`, o repositório Git, as gravações originais ou a pasta `node_modules` para a raiz web.

## O que depende de configuração externa

| Integração | Estado na demonstração | Configuração para o domínio oficial |
| --- | --- | --- |
| Cookies | Preferência local válida por 180 dias | Pode ser revista em «Gerir cookies». |
| Meta Pixel | Desactivado | Definir o identificador público confirmado em `VITE_META_PIXEL_ID` antes da compilação. |
| Cloudflare Turnstile | O alojamento estático não executa o Worker | Configurar o widget, os segredos e a ligação do domínio ao Worker. |

### Meta Pixel

O [código de consentimento](../src/marketing.js) exige HTTPS, uma compilação de produção, um identificador numérico e autorização para marketing. Só aceita os nomes `inunde.app` e `www.inunde.app`. O único evento configurado é `PageView`. Não usar o identificador da página de Facebook ou da conta de anúncios no lugar do Pixel. Nunca guardar tokens em variáveis com prefixo `VITE_`, porque são incorporadas no código entregue ao navegador.

### Cloudflare

O [Worker de segurança](../cloudflare/entry.js) recebe os ficheiros compilados através da ligação `ASSETS` configurada em [wrangler.jsonc](../wrangler.jsonc). Um volume anormal de acessos à página inicial ou uma pontuação de automatização suspeita, quando disponível, pode exigir uma verificação. O servidor valida o resultado do Turnstile e emite um cookie assinado por 30 minutos. As páginas informativas continuam disponíveis.

O modo gerido precisa de `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET` e `ACCESS_SIGNING_KEY`. A chave de assinatura deve ser aleatória, independente e ter pelo menos 32 bytes. Usar a gestão de segredos do Worker. A validação local do pacote pode ser feita sem o publicar.

```sh
npx wrangler@4 deploy --dry-run
```

O Worker de segurança serve os seus próprios ficheiros estáticos. Se a Hostinger for a origem definitiva, rever essa ligação antes de configurar a Cloudflare para encaminhar pedidos. Copiar apenas os ficheiros do site não activa a protecção.

## Actualizar conteúdos

- [src/content.js](../src/content.js) contém contactos, redes sociais, serviços, parceiros, perguntas frequentes e destinos das lojas.
- Se o destino de uma loja mudar, substituir o código em [public/qr](../public/qr) e confirmar a leitura de uma captura da página.
- Ao substituir o vídeo, ocultar dados pessoais e de pagamento, rever a gravação inteira e só depois actualizar a assinatura em [tests/inunde.test.mjs](../tests/inunde.test.mjs).
- As imagens da documentação ficam em [docs/imagens](imagens). Não fazem parte do conteúdo entregue ao visitante.

## Referências

As informações da empresa têm como referência os [termos e a política de privacidade da INUNDE](https://inunde.app/privacy-policy/). A organização dos conteúdos foi informada pelas páginas de [privacidade da Foodora](https://www.foodora.no/contents/privacy.htm), [acessibilidade da Foodora](https://www.foodora.at/en/contents/accessibility-statement), [termos da Foodora](https://www.foodora.no/contents/terms-and-conditions.htm), [privacidade da Uber](https://tb-static.uber.com/prod/udam-documents/01480a84-2138-4f2d-a1d6-a4e73e41424a.pdf), [acessibilidade da Uber](https://www.uber.com/pt/pt-pt/about/accessibility/) e [termos da Uber](https://www.uber.com/pt/pt-pt/legal/general-terms-of-use/).

Para manutenção técnica, consultar a [validação do Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), os [limites de pedidos](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) e o [Meta Pixel](https://eventsmanager.facebook.com/business/tools/meta-pixel).
