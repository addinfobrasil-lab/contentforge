# ContentForge — Micro-SaaS de Geração de Conteúdo com IA

## O que é
Ferramenta de IA que transforma 1 conteúdo (post, ideia ou produto) em 10+ posts prontos para Twitter/X, LinkedIn, Instagram, newsletter e YouTube. Resolve o problema real de criadores e profissionais de marketing que passam horas reformatando o mesmo conteúdo para cada plataforma.

## Arquitetura
- **index.html** (21.5KB): UI + core logic (geração de conteúdo, tabs, histórico, gamificação)
- **features.js** (62.3KB): 226 funções de qualidade organizadas em 14 categorias
- **server.js** (4.3KB): Backend Node.js com proxy Gemini, rate limiting e security headers
- **sw.js** (0.8KB): Service worker para PWA/offline
- **manifest.json** (0.9KB): PWA manifest
- **tests/contentforge.test.js**: 30+ testes unitários (Jest)

## Funcionalidades (200+)

### Geração de Conteúdo
Gerar com IA, variações, reescrever tom, expandir, resumir, traduzir, hashtags, título, meta description, CTA, emojis, perguntas, adaptar plataforma, formatação, lista numerada, bullet points, quote, thread, carrossel, script de vídeo

### Analytics & Insights
Engajamento, alcance, ROI, CAC, LTV, conversão, retenção, churn, NPS, crescimento, relatório, tendências, melhor horário, qualidade, keywords, legibilidade, tempo de leitura, sentimento, insights, viralização

### Social Media Management
Agendar, listar, cancelar, verificar due, publicar, drafts, fila, calendário, ICS export, relatório, conflitos, melhor horário, frequência ideal

### SEO & Otimização
Meta tags, sitemap, links quebrados, robots.txt, otimizar imagem, alt text, page speed, schema markup, mobile-friendly, canonical, duplicate content, breadcrumb, slug, HTTPS, hreflang, page authority, domain authority, indexação, XML sitemap, Core Web Vitals

### Colaboração
Workspace, membros, compartilhar, comentários, versionamento, diff, aprovação, tarefas

### Automação
Regras, webhooks, templates, recorrentes, workflows

### Personalização
Preferências, tema, idioma, templates, snippets, macros, layout

### Gamificação
XP, conquistas, streak, leaderboard, desafios, badges, nível

### Exportação & Importação
Markdown, JSON, CSV, HTML, TXT, importar arquivo/URL, backup, restore, download

### UI/UX
Toast, modal, loading, erro, sucesso, scroll, copiar, formatar data, debounce, throttle, ID único, validar email/URL, truncar

### Segurança & Privacidade
Sanitizar HTML, escape attr, validar input, hash, encrypt/decrypt, limpar dados, força senha, gerar senha, HTTPS

### Integrações
Buffer, Hootsuite, Zapier, Mailchimp, Notion, Google Sheets, Slack, Discord, status

### Acessibilidade
Screen reader, focus, trap focus, skip, high contrast, font size, reduced motion, contraste

### Performance
Lazy load, cache, limpar cache, medir performance, compress/decompress, conexão, otimizar bundle

## Segurança
- XSS prevention (escapeHtml em todos os innerHTML dinâmicos)
- Input validation (validateInput, validateEmail, validateURL)
- Safe storage (safeGet/safeSet com try/catch para quota exceeded)
- Rate limiting (30 req/min por IP)
- Security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- CSP (Content-Security-Policy)
- HSTS (Strict-Transport-Security)
- HTTPS enforcement (redirect HTTP→HTTPS)
- CSRF protection (token generation + validation)
- Path traversal protection
- API key protection (server-side proxy)
- Fetch com timeout (5s) e retry (3 tentativas)

## Como rodar
1. Instale Node.js (nodejs.org)
2. No terminal: `cd renda-app`
3. Defina a chave: `set GEMINI_API_KEY=sua_chave` (Windows) ou `export GEMINI_API_KEY=sua_chave` (Mac/Linux)
4. Rode: `node server.js`
5. Acesse: http://localhost:3000

## Como colocar no ar (grátis)
1. Crie conta no Vercel (vercel.com) ou Netlify (netlify.com)
2. Arraste a pasta renda-app ou conecte ao GitHub
3. Site publicado em minutos com URL própria

## Como monetizar de verdade
1. Integre uma API de IA real (OpenAI, Anthropic, Google Gemini) no lugar da simulação em generate()
2. Adicione checkout (Stripe, Hotmart, Kiwify) para as assinaturas
3. Adicione autenticação (Supabase, Firebase) para limitar uso por plano
4. Faça marketing: SEO, TikTok/Reels mostrando a ferramenta, comunidades de criadores

## Custos estimados
- Hospedagem: R$0 (Vercel/Netlify free tier)
- Domínio: ~R$40/ano
- API de IA: pago por uso (~R$0,02 por geração)
- Checkout: % por transação

## Projeção de receita
- 100 usuários Pro (R$79) = R$7.900/mês
- 50 usuários Business (R$199) = R$9.950/mês
- Total potencial: ~R$17.850/mês com ~150 clientes
- Custos de infraestrutura: <R$200/mês (servidor + API)

## Arquivos
- index.html: site completo (landing page + app + preços) - 21.5KB
- features.js: 226 funções de qualidade - 62.3KB
- server.js: backend Node.js com proxy Gemini - 4.3KB
- sw.js: service worker para PWA - 0.8KB
- manifest.json: PWA manifest - 0.9KB
- tests/contentforge.test.js: 30+ testes unitários (Jest)

## Melhorias aplicadas (v2.3)
- 226 funcionalidades de qualidade organizadas em 14+ categorias
- Safe storage (safeGet/safeSet) com try/catch para quota exceeded
- Fetch com timeout (5s) e retry (3 tentativas) em webhooks
- console.log removidos
- Encoding corrigido (ASCII-only, sem mojibake)
- 0 prompt()/alert() bloqueantes
- XSS prevention em todos os innerHTML
- Error handling em todas as funções críticas
- i18n (PT/EN/ES) com 40+ strings
- 4 temas customizáveis
- Push notifications (Web Push API)
- Acessibilidade WCAG 2.1
- CSP + HSTS + HTTPS enforcement
- CSRF protection
- Health check endpoint (/health)
- Graceful shutdown (SIGTERM/SIGINT)
- Structured logging
- Error tracking (uncaughtException, unhandledRejection)
- 30+ testes unitários (Jest)
- CI/CD (GitHub Actions)
- ESLint + Prettier + TypeScript config
