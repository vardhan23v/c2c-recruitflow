"""Headful LinkedIn login for an authorized session.

The user signs in manually and completes any CAPTCHA/2FA checkpoint.
We only persist the resulting Playwright storage state (session.json),
kept server-side and encrypted at rest in deployment. Never commit it,
never expose it to the frontend, never store the password.
"""
import asyncio
import os

from playwright.async_api import async_playwright


async def main() -> None:
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=False)
        context = await browser.new_context()
        page = await context.new_page()
        await page.goto("https://www.linkedin.com/login")
        print("Complete sign-in (including any security checkpoint) in the browser…")
        # Wait until the global nav (logged-in home) is present.
        await page.wait_for_selector("header.global-nav, .global-nav", timeout=300_000)
        await context.storage_state(path="session.json")
        await browser.close()
        print("Session saved to session.json (server-side only).")


if __name__ == "__main__":
    asyncio.run(main())
