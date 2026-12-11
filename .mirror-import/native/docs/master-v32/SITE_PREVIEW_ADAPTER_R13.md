# R13 isolated development Preview

`npm run build:preview` copies the exact maintained `dist/` into generated,
ignored `preview-dist/`. It excludes the Sites Worker, hidden metadata, QA
routes and any existing access probe. It never rewrites `dist/` or the Sites
authorization adapter. Normal `npm run build` remains the Sites Worker build.

The generated access probe identifies an isolated browser-local Preview save
namespace. It is distinct from the earlier standalone Beta namespace and the
legacy Site namespace. It is not a signed-in identity or a server session.
Vercel deployment protection remains a platform concern; this script does not
change project protection, aliases, production routing or account settings.

The builder refuses `VERCEL_ENV=production` or any non-preview Vercel
environment before touching output. The generated `preview-provenance.json`
records the deployed Git commit and exact release runtime digest. Deploy with
per-deployment build command `npm run build:preview`, output `preview-dist`,
framework `null`, and target Preview. Do not promote this standalone adapter to
the official Sites address or Beta production.

The meaningful adapter test builds from an isolated copy of the complete
runtime, compares all copied file hashes, confirms source bytes are unchanged,
checks exclusion of server/private/QA files, verifies save namespace separation,
and proves a production attempt is refused without modifying prior output.
GitHub CI runs the adapter after the normal Sites build. A successful build is
not evidence that a deployment or a hosted gameplay session has passed.
