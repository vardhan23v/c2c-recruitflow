"""Authorized LinkedIn post discovery (reference worker).

Mirrors the spec: US geo filter, last-24h window, email regex extraction,
strict US-location / bench-marketing / role-mismatch rejection.
Runs only with a user-authorized session (see linkedin_login.py) and must
respect LinkedIn's terms and rate limits. The Next.js demo does not need it.
"""
import asyncio
import csv
import re
from datetime import datetime, timezone

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
BENCH_PHRASES = ["on my bench", "marketing my consultant", "candidate available", "available consultants"]
NON_USA = ["pune", "noida", "hyderabad", "bangalore", "india", "canada", "toronto"]


def is_relevant(text: str, target_role: str) -> tuple[bool, str]:
    t = text.lower()
    if any(p in t for p in BENCH_PHRASES):
        return False, "bench marketing"
    if any(n in t for n in NON_USA):
        return False, "non-US location"
    if target_role.split()[0].lower() not in t:
        return False, "role mismatch"
    return True, ""


async def main(role: str = "Java Developer") -> None:
    from playwright.async_api import async_playwright

    query = f"{role} C2C -hotlist -\"available consultants\" -Bench"
    url = (
        "https://www.linkedin.com/search/results/content/"
        f"?keywords={query}&datePosted=past-24h&origin=SWITCH_SEARCH_SERVER"
    )
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(storage_state="session.json")
        page = await context.new_page()
        await page.goto(url)
        for _ in range(6):
            await page.mouse.wheel(0, 3000)
            await page.wait_for_timeout(1200)
        cards = await page.query_selector_all("[data-id], .feed-shared-update-v2")
        rows = []
        for card in cards:
            text = (await card.inner_text()).strip()
            ok, _reason = is_relevant(text, role)
            emails = EMAIL_RE.findall(text)
            if not (ok and emails):
                continue
            rows.append({
                "recruiter_name": "", "recruiter_email": emails[0], "role": role,
                "post_url": "", "job_description": text[:2000],
                "email_sent_status": "pending",
                "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S"),
            })
        await browser.close()
    with open("recruiters.csv", "a", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()) if rows else
                                ["recruiter_name", "recruiter_email", "role", "post_url", "job_description", "email_sent_status", "timestamp"])
        writer.writerows(rows)
    print(f"Wrote {len(rows)} relevant recruiter(s) to recruiters.csv")


if __name__ == "__main__":
    asyncio.run(main())
