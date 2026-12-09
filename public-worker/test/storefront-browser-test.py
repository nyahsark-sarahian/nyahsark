import json
import mimetypes
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
ORIGIN = "https://shop.example.invalid"
CART_KEY = "nyahsark.cart.v1.catholic-christian"
HEBREW_CART_KEY = "nyahsark.cart.v1.hebrew-jewish"
WRONG_MEDIA = "/catalog-media/catholic-christian/jewish-photo/display"
ADMIN_CALLS = []
BIDI_CONTROLS = "\u061c\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069"

CATHOLIC = {
    "id": "art-001",
    "storefront_key": "CATHOLIC_CHRISTIAN",
    "storefront_slug": "catholic-art-001",
    "title": "Praying figure with golden rays",
    "description": "Visible without a price or cart button.",
    "category": "Devotional art",
    "base_price_cents": None,
    "offered_for_sale": False,
    "available_quantity": None,
    "photos": [{
        "asset_id": "legacy-a",
        "position": 0,
        "is_main": True,
        "alt": "Praying figure",
        "source_kind": "legacy_public",
        "mime_type": "image/jpeg",
        "width": None,
        "height": None,
        "byte_size": None,
        "state": "ready",
        "url": "/art-001-1.jpg",
        "thumbnail_url": "/art-001-1.jpg",
    }],
    "configurations": [],
}

SALE = {
    "id": "art-010",
    "storefront_key": "CATHOLIC_CHRISTIAN",
    "storefront_slug": "catholic-art-010",
    "title": "Sale-ready artwork",
    "description": "A server-backed sale fixture.",
    "category": "Decorative art",
    "base_price_cents": 10000,
    "offered_for_sale": True,
    "available_quantity": 1,
    "photos": [{
        "asset_id": "legacy-b",
        "position": 0,
        "is_main": True,
        "alt": "Sale artwork",
        "source_kind": "legacy_public",
        "mime_type": "image/jpeg",
        "width": None,
        "height": None,
        "byte_size": None,
        "state": "ready",
        "url": "/art-001-1.jpg",
        "thumbnail_url": "/art-001-1.jpg",
    }],
    "configurations": [{
        "id": "frame_a",
        "label": "Unframed",
        "enabled": True,
        "price_add_on_cents": 0,
        "packing_profile_id": "pack_a",
    }],
}

JEWISH_TITLE = "\u05d0\u05e8\u05d5\u05df \u05e7\u05d5\u05d3\u05e9"
JEWISH = {
    "id": "shared-art-001",
    "storefront_key": "HEBREW_JEWISH",
    "storefront_slug": "jewish-shared-001",
    "title": BIDI_CONTROLS + JEWISH_TITLE + BIDI_CONTROLS,
    "description": BIDI_CONTROLS + "\u05ea\u05d9\u05d0\u05d5\u05e8 \u05de\u05d0\u05d5\u05e9\u05e8 \u05dc\u05ea\u05e6\u05d5\u05d2\u05d4" + BIDI_CONTROLS,
    "category": BIDI_CONTROLS + "\u05d9\u05d5\u05d3\u05d0\u05d9\u05e7\u05d4" + BIDI_CONTROLS,
    "locale": "he",
    "direction": "rtl",
    "base_price_cents": 7200,
    "offered_for_sale": True,
    "available_quantity": 1,
    "photos": [{
        "asset_id": "jewish-photo",
        "position": 0,
        "is_main": True,
        "alt": BIDI_CONTROLS + "\u05ea\u05de\u05d5\u05e0\u05d4 \u05de\u05d0\u05d5\u05e9\u05e8\u05ea" + BIDI_CONTROLS,
        "source_kind": "managed",
        "mime_type": "image/webp",
        "width": 800,
        "height": 800,
        "byte_size": 12000,
        "state": "ready",
        "url": "/catalog-media/catholic-christian/jewish-photo/display",
        "thumbnail_url": "/catalog-media/catholic-christian/jewish-photo/thumb",
    }],
    "configurations": [{
        "id": "jewish_display",
        "label": "Display fixture",
        "enabled": True,
        "price_add_on_cents": 0,
        "packing_profile_id": "pack_jewish",
    }],
}

CATALOG_CALLS = []
MEDIA_DENIALS = []
JEWISH_ITEMS = []


def static_file(path):
    mapping = {
        "/": PUBLIC / "index.html",
        "/catholic": PUBLIC / "catholic" / "index.html",
        "/catholic/": PUBLIC / "catholic" / "index.html",
        "/jewish": PUBLIC / "jewish" / "index.html",
        "/jewish/": PUBLIC / "jewish" / "index.html",
        "/catholic/artwork": PUBLIC / "catholic" / "artwork.html",
        "/catholic/artwork.html": PUBLIC / "catholic" / "artwork.html",
        "/jewish/artwork": PUBLIC / "jewish" / "artwork.html",
        "/jewish/artwork.html": PUBLIC / "jewish" / "artwork.html",
        "/artwork": PUBLIC / "artwork.html",
        "/artwork.html": PUBLIC / "artwork.html",
    }
    if path in mapping:
        return mapping[path]
    file = (PUBLIC / path.lstrip("/")).resolve()
    if file != PUBLIC.resolve() and PUBLIC.resolve() not in file.parents:
        return None
    return file if file.is_file() else None


def serve(route):
    request = route.request
    parsed = urlsplit(request.url)
    path = parsed.path
    if path.startswith("/api/admin"):
        ADMIN_CALLS.append(path)
        route.fulfill(status=404, json={"error": "Not found"})
        return
    if path == "/api/catalog" or path.startswith("/api/catalog/") or path.startswith("/api/storefronts/"):
        CATALOG_CALLS.append(path)
    if path == "/api/storefronts/catholic-christian/catalog":
        route.fulfill(status=200, json={
            "items": [CATHOLIC, SALE],
            "total": 2,
            "page": 1,
            "pages": 1,
            "categories": ["Devotional art", "Decorative art"],
        })
        return
    if path in ["/api/storefronts/catholic-christian/catalog/art-001", "/api/storefronts/catholic-christian/catalog/catholic-art-001"]:
        route.fulfill(status=200, json={"item": CATHOLIC})
        return
    if path in ["/api/storefronts/catholic-christian/catalog/art-010", "/api/storefronts/catholic-christian/catalog/catholic-art-010"]:
        route.fulfill(status=200, json={"item": SALE})
        return
    if path == "/api/storefronts/hebrew-jewish/catalog":
        route.fulfill(status=200, json={
            "items": list(JEWISH_ITEMS),
            "total": len(JEWISH_ITEMS),
            "page": 1,
            "pages": 1,
            "categories": [JEWISH["category"]] if JEWISH_ITEMS else [],
        })
        return
    if path in ["/api/storefronts/hebrew-jewish/catalog/shared-art-001", "/api/storefronts/hebrew-jewish/catalog/jewish-shared-001"]:
        if JEWISH_ITEMS:
            route.fulfill(status=200, json={"item": JEWISH})
        else:
            route.fulfill(status=404, json={"error": "Not found"})
        return
    if path == "/api/catalog":
        route.fulfill(status=200, json={
            "items": [CATHOLIC, SALE],
            "total": 2,
            "page": 1,
            "pages": 1,
            "categories": ["Devotional art", "Decorative art"],
        })
        return
    if path == "/api/catalog/art-001":
        route.fulfill(status=200, json={"item": CATHOLIC})
        return
    if path == "/api/catalog/art-010":
        route.fulfill(status=200, json={"item": SALE})
        return
    if path == "/api/cart/quote":
        body = request.post_data_json
        assert body["items"] == [{"artwork_id": "art-010", "configuration_id": "frame_a", "quantity": 1}]
        route.fulfill(status=200, json={
            "quote_id": "incomplete_quote",
            "lines": [{
                "artwork_id": "art-010",
                "configuration_id": "frame_a",
                "title": "Sale-ready artwork",
                "configuration_label": "Unframed",
                "quantity": 1,
                "unit_price_cents": 10000,
                "line_total_cents": 10000,
            }],
            "merchandise_subtotal_cents": 10000,
            "shipping_cents": None,
            "handling_cents": None,
            "tax_cents": None,
            "grand_total_cents": None,
            "checkout_enabled": False,
            "missing_setup": ["Shipping quote required", "Checkout not yet available"],
        })
        return
    if path == WRONG_MEDIA:
        MEDIA_DENIALS.append(path)
        route.fulfill(status=404, json={"error": "Photo not found"})
        return
    file = static_file(path)
    if file is None:
        route.fulfill(status=404)
        return
    mime = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
    route.fulfill(status=200, content_type=mime, body=file.read_bytes())


def no_overflow(page):
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")


def visit(page, check_cart):
    CATALOG_CALLS.clear()
    ADMIN_CALLS.clear()
    JEWISH_ITEMS.clear()
    page.goto(ORIGIN + "/")
    page.locator("[data-storefront-choice]").nth(1).wait_for()
    assert page.locator("[data-storefront-choice='catholic-christian']").get_attribute("href") == "/catholic"
    assert page.locator("[data-storefront-choice='hebrew-jewish']").get_attribute("href") == "/jewish"
    assert page.locator(".gallery-card").count() == 0
    assert CATALOG_CALLS == []
    no_overflow(page)

    CATALOG_CALLS.clear()
    page.goto(ORIGIN + "/catholic/")
    page.locator(".gallery-card").first.wait_for()
    assert page.locator(".gallery-card").count() == 2
    assert "/api/storefronts/catholic-christian/catalog" in CATALOG_CALLS
    assert page.locator("#art-001").get_by_text("Display only", exact=True).count() >= 1
    assert page.locator("img[src*='jewish-photo']").count() == 0
    page.locator("#catalog-controls input[name='q']").fill("  golden  ")
    with page.expect_request(lambda request: (
        urlsplit(request.url).path == "/api/storefronts/catholic-christian/catalog"
        and parse_qs(urlsplit(request.url).query).get("q") == ["golden"]
    )):
        page.get_by_role("button", name="Apply").click()
    no_overflow(page)
    if check_cart:
        page.get_by_role("button", name="Add to cart").click()
        stored = page.evaluate(
            "([key]) => ({keys: Object.keys(localStorage).filter((name) => name.toLowerCase().includes('cart')), cart: JSON.parse(localStorage.getItem(key))})",
            [CART_KEY],
        )
        assert CART_KEY in stored["keys"]
        assert HEBREW_CART_KEY not in stored["keys"]
        assert stored["cart"] == [{"artwork_id": "art-010", "configuration_id": "frame_a", "quantity": 1}]
        page.goto(ORIGIN + "/jewish/")
        page.get_by_text("No approved merchandise is published in this storefront.").wait_for()
        jewish_cart = page.evaluate(
            "([catholic, hebrew]) => ({catholic: JSON.parse(localStorage.getItem(catholic)), hebrew: JSON.parse(localStorage.getItem(hebrew) || '[]')})",
            [CART_KEY, HEBREW_CART_KEY],
        )
        assert jewish_cart["catholic"] == [{"artwork_id": "art-010", "configuration_id": "frame_a", "quantity": 1}]
        assert jewish_cart["hebrew"] == []
        page.goto(ORIGIN + "/cart.html")
        page.get_by_text("Current merchandise prices and availability checked.").wait_for()
        assert page.locator("#subtotal").inner_text() == "$100.00"
        assert page.locator("#checkout").is_disabled()

    CATALOG_CALLS.clear()
    page.goto(ORIGIN + "/jewish/")
    page.get_by_text("No approved merchandise is published in this storefront.").wait_for()
    assert page.locator(".gallery-card").count() == 0
    assert CATALOG_CALLS == ["/api/storefronts/hebrew-jewish/catalog"]
    no_overflow(page)

    JEWISH_ITEMS.append(JEWISH)
    CATALOG_CALLS.clear()
    page.reload()
    page.get_by_role("heading", name=JEWISH_TITLE).wait_for()
    assert page.locator(".gallery-card").count() == 1
    assert CATALOG_CALLS == ["/api/storefronts/hebrew-jewish/catalog"]
    assert page.locator(".gallery-copy").get_attribute("lang") == "he"
    assert page.locator(".gallery-copy").get_attribute("dir") == "rtl"
    operational_directions = page.locator(".gallery-coming").evaluate_all(
        "elements => elements.map((element) => element.getAttribute('dir'))"
    )
    assert operational_directions and all(direction == "ltr" for direction in operational_directions)
    assert page.get_by_role("button", name="Add to cart").count() == 0
    assert page.get_by_text("Purchase is not available from this storefront yet.", exact=True).count() == 1
    assert page.locator(".gallery-image").get_attribute("href") == "/jewish/artwork.html?id=jewish-shared-001"
    assert page.locator(".gallery-image img").get_attribute("src") == "/catalog-media/hebrew-jewish/jewish-photo/display"
    page.locator("#catalog-controls input[name='q']").fill("  \u05d0\u05e8\u05d5\u05df  ")
    with page.expect_request(lambda request: (
        urlsplit(request.url).path == "/api/storefronts/hebrew-jewish/catalog"
        and parse_qs(urlsplit(request.url).query).get("q") == ["\u05d0\u05e8\u05d5\u05df"]
    )):
        page.get_by_role("button", name="Apply").click()
    operational = page.locator("#catalog-status, .gallery-coming, .purchase-controls").all_inner_texts()
    assert not any(any(mark in value for mark in "\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069") for value in operational)
    rendered = page.locator(".gallery-copy").inner_text() + page.locator(".gallery-image img").get_attribute("alt")
    assert not any(mark in rendered for mark in "\u061c\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069")
    no_overflow(page)

    CATALOG_CALLS.clear()
    page.goto(ORIGIN + "/jewish/artwork.html?id=jewish-shared-001")
    page.get_by_role("heading", name=JEWISH_TITLE).wait_for()
    assert CATALOG_CALLS == ["/api/storefronts/hebrew-jewish/catalog/jewish-shared-001"]
    assert page.locator(".item-copy").get_attribute("lang") == "he"
    assert page.locator(".item-copy").get_attribute("dir") == "rtl"
    assert page.get_by_role("button", name="Add to cart").count() == 0
    assert page.locator(".item-primary-image").get_attribute("src") == "/catalog-media/hebrew-jewish/jewish-photo/display"
    assert not any(mark in page.title() for mark in "\u061c\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069")
    no_overflow(page)

    CATALOG_CALLS.clear()
    page.goto(ORIGIN + "/catholic/artwork.html?id=catholic-art-001")
    page.get_by_role("heading", name="Praying figure with golden rays").wait_for()
    assert CATALOG_CALLS == ["/api/storefronts/catholic-christian/catalog/catholic-art-001"]
    no_overflow(page)

    CATALOG_CALLS.clear()
    page.goto(ORIGIN + "/artwork?id=art-001")
    page.get_by_role("heading", name="Praying figure with golden rays").wait_for()
    assert "/api/catalog/art-001" in CATALOG_CALLS
    assert page.locator(".item-primary-image").get_attribute("src").endswith("/art-001-1.jpg")
    denied = page.evaluate("async (path) => (await fetch(path)).status", WRONG_MEDIA)
    assert denied == 404
    assert MEDIA_DENIALS == [WRONG_MEDIA]
    assert ADMIN_CALLS == []
    no_overflow(page)


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        mobile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        page = mobile.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        mobile.route("**/*", serve)
        visit(page, True)
        assert not errors, errors
        mobile.close()

        MEDIA_DENIALS.clear()
        desktop = browser.new_context(viewport={"width": 1280, "height": 900})
        wide = desktop.new_page()
        wide.on("pageerror", lambda error: errors.append(str(error)))
        desktop.route("**/*", serve)
        visit(wide, False)
        assert not errors, errors
        desktop.close()
        browser.close()
    print(json.dumps({
        "pass": True,
        "viewports": ["390x844 touch", "1280x900 desktop"],
        "checks": [
            "equal dual selector",
            "scoped catholic catalog",
            "honest empty jewish catalog",
            "synthetic rtl jewish catalog and detail",
            "storefront-scoped search",
            "complete bidi-control scrubbing",
            "storefront-fixed catholic detail",
            "legacy artwork deep link",
            "wrong-store media denied",
            "single catholic cart key",
            "no horizontal overflow",
        ],
    }))


if __name__ == "__main__":
    main()
