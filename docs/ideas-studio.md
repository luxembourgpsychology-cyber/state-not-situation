# Private ideas studio

`/ideas` is a private working collection, reached from the English footer and
the "More ways in" menu. A shared password opens a seven-day, signed,
HTTP-only session. Every collection/detail page checks the session on the
server. Direct links return to their intended page after signing in.

## Server configuration

- `IDEAS_STUDIO_SECRET`: a random secret of at least 32 characters, used with
  distinct domain labels for session signing and AES-256-GCM content encryption.
- `IDEAS_STUDIO_PASSWORD_HASH`: `scrypt:<32-character hex salt>:<128-character hex hash>`.
- `DATABASE_URL`: the site's existing database. Login uses its existing rate-limit
  table, with a separate `ideas:login:` namespace. No schema change is needed.

There is no production fallback password or key. Login fails closed when
configuration or the rate limiter is unavailable. Password attempts are limited
to eight per ten minutes per address across instances. Local development without
a database uses an in-memory limiter.

## Editing the private content

The GitHub repository is public. Keep the plaintext input JSON outside it.
Set the studio secret in the local environment, then run:

```sh
node --env-file=.env.local scripts/seal-ideas.mjs /absolute/path/to/private-ideas.json
```

Commit the sealed JSON, never the input file or environment configuration.
The browser receives concept content only after server authorization. Generic
components and illustrations contain no private concept text. Rotating the
password hash revokes existing sessions; rotating the secret also requires
resealing the content before deploying.

Pages have noindex/nofollow/noarchive and private, no-store headers. The studio
is excluded from robots and the sitemap and does not initialise site analytics.

## Interactive demonstrations, 3 December 2026

Each protected detail page can receive an `experiment` from the sealed content.
Prop-driven SVG/React demonstrations expose changes in wording, available
information, fictional perspective, reading order, review focus or deterministic
rule weights. The original mind map and development material remain in a native
disclosure beneath the demonstration. Company application and source notes are
part of the sealed content too. Generic renderers and type declarations contain
no private case copy.

Controls work through native buttons and range inputs. Pointer lighting and a
small magnetic response are decorative enhancements; they do not move a hit
target or convey information alone. Ambient motion has an explicit pause and
respects reduced-motion preferences. No model APIs, visitor profiling, scoring
of human traits or persistence of scenario interactions are involved.

The saved project brief is generated locally when the visitor chooses it.
Prices are outside this version.

## Independent challenge and revision

The collection now has seven concepts and task-based filters. Each detail page
states a proposed scope, inputs, handover and prototype status before the model;
an explicit start action also lets visitors enter the model directly.

Scene snapshots record current selections and actual outputs. Worked examples
and proposed project outlines are separate exports. The private enquiry composer
retains the selected project and scope and creates only an email draft or copyable
text. It does not send, store or confirm enquiries. The generic public session
form is no longer used as the studio's project path.

The context exercise begins with one role's information and preserves an initial
and revised reading. The narrative and edition models can receive disconfirming
information. Advice annotations follow a visitor's own passage mark. Rule choices
are subject to hard exclusions, including no feasible option. The seventh model
separates shared information from accepted responsibility and approval permission.

The reversible edition's PDF proof is stored inside the sealed data and downloaded
only after authorisation. It contains four imposed A4 landscape sides for an
eight-page reversible object; it is a print proof, not a completed physical reader
trial. No private PDF, case or commission copy is placed in public assets.
