# Perplexica Deployment

## IMPORTANT: Tailscale-only binding

Always bind to Tailscale IP, never 0.0.0.0:

```bash
# Build
docker build -t perplexica-tavily:latest .

# Run (TAILSCALE ONLY)
docker run -d --name perplexica \
  -p 100.83.255.103:3000:3000 \
  -v /home/openclaw/.openclaw/workspace/perplexica/data:/home/perplexica/data \
  perplexica-tavily:latest

# Access via Tailscale
http://100.83.255.103:3000
```

## NEVER DO THIS:
```bash
# WRONG - exposes to public internet
-p 3000:3000
-p 0.0.0.0:3000:3000
```
