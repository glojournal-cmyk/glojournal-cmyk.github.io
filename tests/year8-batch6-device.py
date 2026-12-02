import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

entry = "http://localhost:8080/preview/year8-batch6/"
rows = {q["id"]: q for q in json.loads(Path("preview/year8-batch6/candidates.json").read_text())}
with sync_playwright() as browser, tempfile.TemporaryDirectory() as profile:
    def open_app():
        context = browser.chromium.launch_persistent_context(profile,channel="chrome")
        context.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        page = context.new_page()
        page.on("pageerror", lambda error: print("PAGE ERROR", error, flush=True))
        page.goto(entry)
        return context, page

    def open_task(page, first=False):
        if first:
            page.locator("#topic").select_option(os.environ["BATCH6_TOPIC"])
        page.locator("#start").click()
        try:
            page.get_by_role("heading", name="Saved Year 8 test task").wait_for(timeout=30000)
        except Exception:
            print(page.url, page.locator("body").inner_text()[:3500], flush=True)
            raise

    context, page = open_app()
    open_task(page, True)
    page.get_by_role("button", name="Open or resume questions").click()
    seen = []
    for i in range(10):
        card = page.locator("[data-question-id]").first
        card.wait_for()
        question = card.get_attribute("data-question-id")
        assert question in rows and question not in seen, (i,question,seen)
        seen.append(question)
        answer=rows[question]["answer"]["accepted"][0]
        if rows[question]["format"]=="mc_single":
            card.get_by_role("button",name=answer,exact=True).click()
        else:
            card.locator("input,textarea").first.fill(answer)
            card.get_by_role("button", name="Submit",exact=True).first.click()
        if i < 9:
            card.get_by_role("button", name="Next question",exact=True).click()
            page.wait_for_function("old=>document.querySelector('[data-question-id]')?.dataset.questionId!==old",arg=question)
        else:
            card.get_by_role("button", name="Finish",exact=True).click()
        if i == 4:
            next_id=card.get_attribute("data-question-id")
            context.close()
            context, page = open_app()
            open_task(page)
            page.get_by_role("button", name="Open or resume questions").click()
            assert page.locator("[data-question-id]").first.get_attribute("data-question-id")==next_id
    page.wait_for_timeout(1000)
    context.close()
    context,page=open_app()
    open_task(page)
    body=page.locator("body").inner_text()
    assert "10/10 · Complete" in body and "Saved formal attempts: 10 · Correct: 10" in body,body
    context.close()
    print("Ten unique questions retained through two cold restarts with one dated completion.")
