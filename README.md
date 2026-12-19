# PDFPilot AI

A polished PDF-to-summary SaaS starter built with Next.js, Tailwind CSS and the OpenAI Responses API.

## Features

- Drag-and-drop PDF upload
- AI-generated executive overview, takeaways, important details, risks and next steps
- Follow-up Q&A grounded in the uploaded PDF
- Export summary as Markdown
- Responsive, commercial-style interface
- Server-side API key handling (the key is never sent to the browser)
- Basic PDF type, signature and size validation

## 1. Requirements

- Node.js 20.9+
- npm
- An OpenAI API key with access to the model configured in `OPENAI_MODEL`

## 2. Run locally

```bash
npm install
cp .env.example .env.local
```

Open `.env.local` and add your API key:

```env
OPENAI_API_KEY=your_real_api_key
OPENAI_MODEL=gpt-6.3-astra
MAX_PDF_MB=4
```

Then run:

```bash
npm run dev
```

Open http://localhost:3000.

## 3. Push to GitHub

1. Create a new empty repository on GitHub.
2. Unzip this project.
3. Open a terminal inside the `pdfpilot` folder.
4. Run:

```bash
git init
git add .
git commit -m "Initial PDFPilot AI app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Do not commit `.env.local` or paste your API key into source code.

## 4. Deploy on Vercel

1. Import the GitHub repository into Vercel.
2. In Project Settings → Environment Variables, add `OPENAI_API_KEY`.
3. Add `OPENAI_MODEL` if you want to override the default.
4. Add `MAX_PDF_MB=4`.
5. Deploy.

## Important upload-size note

This starter defaults to 4 MB because common serverless platforms (including Vercel Functions) impose request-body limits. For larger PDFs, use a direct-to-object-storage upload flow (for example, S3 or Supabase Storage) and pass a short-lived file reference to a protected backend. Do not simply raise the limit above your hosting platform's request limit.

## Commercial launch checklist

This is a functional starter, not a complete production SaaS. Before accepting paying customers, add:

- Authentication, tenant isolation and role-based access
- Billing/subscriptions and usage quotas
- Rate limiting, bot protection and abuse monitoring
- Persistent document/job records with ownership checks
- Secure file lifecycle management and deletion workflows
- Privacy policy, terms, consent and data-retention controls
- Audit logs, monitoring, alerting and backups
- Malware scanning and stricter PDF validation
- Per-user limits, cost controls and model fallback
- Accessibility testing and browser/device QA

### File privacy and retention

PDFs are sent to the OpenAI API for processing. Uploaded files are retained by the provider until deleted or otherwise handled under the provider's applicable policies and your account settings. This demo does not yet automatically delete provider-side files. Build and test a deletion workflow before using confidential customer documents. Do not upload sensitive client material until your legal, security and data-processing requirements are reviewed.

## API endpoints

- `POST /api/summarize` — multipart form field `file`; returns `{ summary, fileId }`.
- `POST /api/ask` — JSON `{ fileId, question }`; returns `{ answer }`.

## Model configuration

The default model is `gpt-6.3-astra`. Confirm that the model is enabled for your API project. If not, set `OPENAI_MODEL` to a model available to your account that supports PDF input in the Responses API.

## License

Choose and add a commercial license before distributing this software.
