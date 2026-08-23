# Brasil Sound — Site

Site estático (uma página) de aluguel de equipamentos para eventos no Rio de Janeiro.

## Estrutura

```
index.html          → página única (Hero, Simulador, Sobre, Serviços, Kits, Portfólio, FAQ, Contato)
css/                → reset.css, layout.css, animations.css
js/                 → main.js (UI) + módulos Three.js + three.min.js (local, sem CDN)
assets/images/      → fotos do portfólio (WebP otimizado + JPG de fallback)
robots.txt          → permite indexação e aponta o sitemap
sitemap.xml         → URL única para o Google (Search Console)
.htaccess           → cache, compressão e headers de segurança (Apache)
.gitignore          → exclui a pasta Dados SEO/ do versionamento
```

> **Dados SEO/** — pasta de consulta interna (planilha de palavras-chave, atualizada com frequência).
> É usada só como referência e **não deve ser enviada ao servidor**.

## Stack

- HTML/CSS puro + JavaScript vanilla (sem build, sem framework, sem backend).
- Three.js 0.158.0 **servido localmente** (`js/three.min.js`) — o site funciona sem internet no servidor.
- Todos os leads (simulador, formulário, CTAs) abrem o WhatsApp. O número é **centralizado** na constante `WHATSAPP` em `js/utils.js` — para trocar o número, edite só lá (o `main.js` reescreve os links automaticamente).
- SEO: meta tags, Open Graph, Schema.org (LocalBusiness), `robots.txt` e `sitemap.xml` já configurados para `https://www.brasilsound.com.br`.
- Imagens do portfólio em WebP com fallback JPG e `srcset` responsivo (~75 KB vs ~1 MB antes).

## Como testar localmente

Para visualizar, use um servidor local (evita restrições de arquivos locais):

```
npx serve .
```

ou

```
python -m http.server 8080
```

Acesse `http://localhost:8080`.

## Como publicar

### Opção 1 — Hospedagem tradicional (Hostinger, Locaweb, etc.)
1. Compre o domínio `brasilsound.com.br` (Registro.br) e aponte o DNS para o host.
2. Envie o conteúdo da pasta `Site/` (exceto `Dados SEO/` e `README.md`) para a pasta `public_html` via FTP.
3. O certificado SSL/HTTPS é gerado automaticamente pela maioria dos hosts.

### Opção 2 — Grátis (Cloudflare Pages)
1. Crie o repositório com o conteúdo da pasta `Site/` (GitHub).
2. No Cloudflare Pages, conecte o repositório — **não precisa de comando de build** (é estático).
3. Aponte o domínio `brasilsound.com.br` para o Cloudflare e ative o HTTPS.

### Opção 3 — Grátis (GitHub Pages)
1. Suba a pasta para um repositório no GitHub.
2. Em Settings → Pages → source: `main` branch, pasta `/`.
3. Aponte o domínio em Settings → Pages → Custom domain.

## Checklist antes de publicar

- [ ] Domínio registrado: `brasilsound.com.br`
- [ ] Certificado SSL ativo (HTTPS)
- [ ] Confirmar o número do WhatsApp em `js/utils.js` (`WHATSAPP`)
- [ ] Testar simulador e formulário (abrem o WhatsApp)
- [ ] Verificar as fotos do portfólio (`assets/images/` — WebP + JPG)
- [ ] Subir `robots.txt` e `sitemap.xml` (raiz)
- [ ] Não enviar a pasta `Dados SEO/` para o servidor
- [ ] Registrar no Google Search Console e enviar `sitemap.xml`
- [ ] Se hospedar em Apache, manter o `.htaccess`; se usar Nginx/Cloudflare, aplicar os headers equivalentes no painel