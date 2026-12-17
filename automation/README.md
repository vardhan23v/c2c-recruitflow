# Automation worker (Python 3.11+)

Reference implementation of the PDF pipeline, kept separate from the Next.js app.

| Module | Purpose |
|---|---|
| `linkedin_login.py` | Headful Playwright login; saves encrypted `session.json` server-side. User completes CAPTCHA/2FA manually — never bypassed. |
| `linkedin_scraper.py` | Authorized search (`"<Role> C2C"`, last 24h, US geo), email regex extraction, strict US / bench / mismatch filters. |

Rules mirrored in the web app (`lib/services.ts`): reject non-US indicators,
bench phrases ("on my bench", "marketing my consultant", "candidate available"),
and role mismatches vs candidate target roles.

```bash
pip install -r requirements.txt
python -m playwright install chromium
python linkedin_login.py   # once, headful
```

See runbook in the project README. The web demo never requires this service.
