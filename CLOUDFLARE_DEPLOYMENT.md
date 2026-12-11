# Cloudflare deployment checklist

## Required secrets

Create a new DeepSeek key before production. Store these values as Cloudflare Worker secrets, never as `NEXT_PUBLIC_` variables:

- `DEEPSEEK_API_KEY`
- `TURNSTILE_SECRET_KEY`

The only public value is `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Configure it as a Cloudflare build variable. Also set the following non-secret build variables:

- `TURNSTILE_ALLOWED_HOSTNAMES=petzname.com,www.petzname.com`
- `ALLOWED_ORIGINS=https://petzname.com,https://www.petzname.com`
- `GENERATION_RATE_LIMIT=12`
- `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN` (see Web Analytics below)

## Turnstile

Create a managed Turnstile widget for `petzname.com` and `www.petzname.com`. Add its site key as `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its secret key as `TURNSTILE_SECRET_KEY`. Production generation fails closed if the secret is missing or the token fails server-side verification.

## WAF rate limit

Create a Cloudflare WAF rate limiting rule before enabling traffic:

- Expression: `(http.request.uri.path eq "/api/generate-names" and http.request.method eq "POST")`
- Characteristics: IP
- Period: 10 minutes
- Requests: 12
- Mitigation: Managed Challenge; block repeat offenders for 1 hour

This rule enforces the 10-minute window. Each request is one naming round (two model calls: a brainstorm and a streamed selection); 12 rounds per 10 minutes leaves room for several feedback rounds while still stopping abuse. If you created the rule earlier with 5 requests, raise it to 12. The Worker also uses the `GENERATION_RATE_LIMITER` Rate Limiting binding declared in `wrangler.jsonc` (4 requests per IP per minute, shared across isolates) as a burst limit. `GENERATION_RATE_LIMIT` only applies to the in-memory fallback used by `next dev`.

## Deploy

1. Add `petzname.com` to Cloudflare and point the domain's DNS to Cloudflare.
2. In Workers & Pages, create the Worker project `petzname` and add the variables and secrets above.
3. Run `npm run preview` to test the Workers runtime locally.
4. Run `npm run deploy`, then attach `petzname.com` and `www.petzname.com` as custom domains.
5. Verify one successful generation and confirm requests without a valid Turnstile token return `403`.

## Web Analytics (real visitors)

Zone analytics (Analytics & Logs > Traffic) counts every request, including scanners and bots. Use Web Analytics for human page views.

1. Go to Analytics & Logs > Web Analytics > Add a site, enter `petzname.com`, and choose the manual JavaScript snippet (the site is served by a Worker, so do not also enable automatic injection, or visits are counted twice).
2. Copy the `token` value from the snippet (32 hex characters) and set it as the build variable `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN`.
3. Redeploy. `components/analytics/WebAnalytics.tsx` loads the beacon on every page only when the token is set. The privacy policy already describes it.

## Bot and scanner protection

Traffic review (Nov–Dec 2026): about two thirds of requests returned 4xx, mostly scanners probing `/.env*`, `/.aws/credentials`, `/secrets.json`, and non-standard ports. Bot traffic on ad pages can be treated as invalid traffic by AdSense, so set these up before ads go live.

Create these under Security > WAF > Custom rules (the free plan allows five), in this order:

1. **Block secret and CMS probes** — Action: Block
   ```
   (http.request.uri.path contains "/.env") or (http.request.uri.path contains "/.git") or (http.request.uri.path contains "/.aws") or (http.request.uri.path contains "secrets") or (http.request.uri.path contains "/wp-") or (http.request.uri.path contains "phpmyadmin") or (ends_with(http.request.uri.path, ".php"))
   ```
2. **Block non-standard ports** — Action: Block
   ```
   not (cf.edge.server_port in {80 443})
   ```
3. **Challenge scripted clients** — Action: Managed Challenge
   ```
   not cf.client.bot and ((http.user_agent eq "") or (ends_with(http.user_agent, "AppleWebKit/537.36")) or (http.user_agent contains "curl/") or (http.user_agent contains "python-requests") or (http.user_agent contains "Go-http-client"))
   ```
   The `AppleWebKit/537.36` ending matches the truncated user agent that made about 14.5k requests; real browsers append `Chrome/...` or `Safari/...` after it. `not cf.client.bot` keeps Googlebot, Bingbot and the AdSense crawler (Mediapartners-Google) unaffected.
4. **Block known scanner ranges** — Action: Block
   ```
   ip.src in {195.178.110.0/24}
   ```
   Add ranges only after confirming them in Security > Events. Do not block whole cloud provider ranges such as `34.0.0.0/8`; challenge them instead with rule 5.
5. **Challenge datacenter traffic** — Action: Managed Challenge
   ```
   (ip.src.asnum in {16509 14618 8075 396982 14061 24940 16276 63949 20473 31898 45102 37963 132203}) and not cf.client.bot
   ```
   These are the main cloud and hosting networks: AWS (16509, 14618), Microsoft Azure (8075), Google Cloud (396982), DigitalOcean (14061), Hetzner (24940), OVH (16276), Linode/Akamai (63949), Vultr (20473), Oracle Cloud (31898), Alibaba Cloud (45102, 37963) and Tencent Cloud (132203). Google's main network (15169) is left out on purpose because Googlebot and the AdSense crawler come from it, and `not cf.client.bot` lets every Cloudflare-verified crawler through.
   Use Managed Challenge, never Block: many real visitors (and the site owner) browse through VPNs and proxies hosted in these networks. A person passes the challenge once in the browser; scripts and headless scrapers usually do not. If visitors report frequent challenge pages, remove the ASN that triggers them (Security > Events shows it).

### AI crawlers

`app/robots.ts` refuses AI training crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended, Bytespider, Meta-ExternalAgent, Amazonbot and others) and keeps AI search and answer bots allowed, because those can cite the name guides and send visitors. robots.txt is only honoured by well-behaved crawlers, so enforce the same choice at the edge:

- Open **AI Crawl Control** (called AI Audit, or the "Block AI bots" switch under Security > Settings, in some dashboard versions).
- Set the training crawlers above to **Block**.
- Leave OAI-SearchBot, ChatGPT-User, PerplexityBot and Claude-User allowed, unless AI search traffic is not wanted.
- Never block Googlebot, Bingbot or Mediapartners-Google: search ranking and AdSense depend on them.

Also:

- Turn on **Security > Bots > Bot Fight Mode**.
- Keep the WAF rate limiting rule for `/api/generate-names` described above.
- After a week, check Security > Events and Analytics: the 4xx share should fall sharply. Adjust rules if a legitimate path is ever blocked.

## Canonical host and HTTPS

1. SSL/TLS > Edge Certificates: turn on **Always Use HTTPS**.
2. Rules > Redirect Rules > Create rule, "www to apex":
   - When: `http.host eq "www.petzname.com"`
   - Then: Dynamic redirect to `concat("https://petzname.com", http.request.uri.path)`, status `301`, preserve query string.

Both run at the edge, so redirects no longer invoke the Worker. Keep `www.petzname.com` attached and proxied so the rule can fire.

## Investigating 5xx responses

Workers & Pages > `petzname` > Logs (Observability). Filter by status code 500 and above and group by path:

- `/api/generate-names` returning `502` or `504` means DeepSeek failed or timed out; `503` means a secret is missing.
- Any other path returning 5xx is an application error; open the log entry for the stack trace.

## Search engines

After each content deploy:

1. Google Search Console: verify `petzname.com` as a Domain property (DNS TXT record), submit `https://petzname.com/sitemap.xml`, and use URL Inspection > Request indexing for the homepage and the main guides (`/dog-names`, `/cat-names`, `/puppy-names`, `/black-cat-names`).
2. Bing Webmaster Tools: import the site from Search Console and submit the same sitemap.
3. Review Pages (indexing) and Performance weekly. Request an AdSense review only after the new guides are indexed and Web Analytics shows a few weeks of steady human traffic.

## Testing the generator without DeepSeek

`DEEPSEEK_API_URL` overrides the chat completions endpoint. Point it at a local mock server to exercise the two-stage, streamed flow without spending tokens. Never set it in production.
