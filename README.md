# RICARDOPEREIRA — Redação na Prática

Landing page da mentoria **Redação na Prática** (Ricardo Pereira). Site estático: HTML, CSS e JavaScript, sem build.

## Estrutura do projeto

```
├── index.html          # Página principal (produção)
├── css/styles.css
├── js/main.js
├── images/             # Assets WebP
├── archives/           # Backups e versões antigas (não vão para o deploy)
└── .github/workflows/  # CI/CD GitHub Pages
```

## Deploy (GitHub Pages)

1. No repositório: **Settings → Pages → Build and deployment**
2. **Source:** GitHub Actions (não “Deploy from a branch”).
3. A cada `git push` na branch `main`, o workflow `.github/workflows/pages.yml` publica o site.

URL após ativar Pages: `https://luizmrfrog.github.io/RICARDOPEREIRA/`

## Desenvolvimento local

Abra `index.html` no navegador ou use um servidor simples:

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## Backups

Versões antigas ficam em [`archives/`](archives/README.md). Para criar um novo snapshot:

```bash
mkdir -p "archives/snapshot-$(date +%Y-%m-%d)"
cp -R index.html css js images "archives/snapshot-$(date +%Y-%m-%d)/"
```

## Atualizar o site

```bash
git add -A
git commit -m "Descrição da alteração"
git push origin main
```

O deploy roda automaticamente após o push.