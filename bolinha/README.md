# Site do Bolinha Restaurante e Lanchonete

Site de uma página para o **Bolinha Restaurante e Lanchonete** (Douradina – PR). Ele apresenta o estabelecimento e leva os pedidos para o WhatsApp.

O site é **estático**: não tem servidor, banco de dados nem cadastro. Os pedidos são montados no navegador e enviados pelo WhatsApp. Nenhum dado do cliente fica guardado.

Tecnologias: Next.js 16 (exportação estática), React 19, Tailwind CSS 4 e ícones Lucide.

O visual é propositalmente simples: sem gradientes, efeito de vidro, sombras grandes, sobretítulos, chips, selos "ao vivo", emojis ou cartões com ícones coloridos. Mantenha assim ao editar.

## O que está pronto

- Cabeçalho fixo com menu, botão "Pedir pelo WhatsApp" e menu compacto no celular (fecha com Esc).
- Abertura com chamada, foto de destaque e resumo de atendimento e horários.
- Na seção de horários, uma frase diz se está aberto agora (calculado no horário de Brasília).
- Cardápio por categorias (Lanches, Porções e Bebidas):
  - **sem itens cadastrados** (situação atual), cada categoria tem um botão "Consultar pelo WhatsApp";
  - **com itens cadastrados**, o cliente adiciona itens, ajusta quantidades, revisa o pedido, escolhe delivery ou retirada/consumo no local, informa nome e endereço (só no delivery) e finaliza no WhatsApp com a mensagem pronta.
- Seções Sobre, Galeria, Horários e localização, Contato e Rodapé.
- Botão "Ver rota" (Google Maps) e mapa que só carrega quando o visitante toca em "Mostrar mapa".
- Acessibilidade:
  - link "Pular para o conteúdo";
  - foco visível e navegação por teclado;
  - rótulos para leitores de tela e textos alternativos nas fotos;
  - respeito ao "reduzir movimento" do sistema.
- Busca e compartilhamento:
  - título, descrição e imagem de compartilhamento;
  - dados estruturados do restaurante (endereço, telefone, horários) para o Google;
  - `sitemap.xml` e `robots.txt`.

## Onde editar o conteúdo

| O quê | Arquivo |
| --- | --- |
| Nome, endereço, telefone, mensagem do WhatsApp, Instagram, horários, faixa de preço | `src/content/site.ts` |
| Cardápio (itens e preços) | `src/content/cardapio.ts` (tem um exemplo comentado no topo) |
| Fotos e seus textos alternativos | `src/content/fotos.ts` |
| Links do menu | `src/content/navegacao.ts` |
| Cores e fontes | topo de `src/app/globals.css` |
| Logo provisório | `src/components/Logo.tsx` e `src/app/icon.svg` (ícone da aba) |

### Trocar as fotos provisórias

Todas as fotos atuais são **imagens ilustrativas de banco de imagens** (Unsplash). Elas aparecem com o selo "Imagem ilustrativa". Para trocar por uma foto real:

1. Coloque a foto na pasta `imagens/` com o mesmo nome (por exemplo, `imagens/destaque.jpg`). A lista de nomes está em `imagens/LEIA-ME.md`.
2. Rode `npm run images`. O comando gera versões leves em `public/fotos/` e atualiza a imagem de compartilhamento `public/og.jpg`.
3. Em `src/content/fotos.ts`, mude `provisoria` para `false` e descreva a foto no `alt`.

### Preencher o cardápio

Em `src/content/cardapio.ts`, adicione os itens dentro de `itens: [ ... ]` de cada categoria:

```ts
{ id: 'x-salada', nome: 'X-Salada', descricao: 'Pão, hambúrguer, queijo, alface e tomate.', preco: 22 },
```

- Use `preco: null` para mostrar "Consulte o preço".
- Use `disponivel: false` para mostrar "Indisponível no momento".

Assim que houver itens, o carrinho e o botão "Finalizar pedido" passam a aparecer sozinhos.

## Rodar no computador

Requisito: Node.js 20 ou mais recente.

```bash
cd bolinha
```

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:3000.

## Publicar

```bash
npm run build
```

O comando gera a pasta `out/`, um site pronto que funciona em qualquer hospedagem de arquivos.

Antes do build, defina o endereço final do site, que é usado nos links de compartilhamento, no sitemap e no robots:

```bash
NEXT_PUBLIC_SITE_URL=https://www.seudominio.com.br npm run build
```

Opções de hospedagem:

- **Vercel**: importe o repositório e defina **Root Directory = `bolinha`**. O restante é detectado sozinho. Cadastre `NEXT_PUBLIC_SITE_URL` em *Environment Variables*.
- **Netlify**: base directory `bolinha`, build command `npm run build`, publish directory `bolinha/out`.
- **Hospedagem comum (cPanel, FTP)**: rode `npm run build` e envie o conteúdo da pasta `out/` para a pasta pública (`public_html`).

Para conferir a versão final localmente, rode `npm run build` e depois `npm start`.
