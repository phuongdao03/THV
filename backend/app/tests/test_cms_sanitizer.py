import pytest

from app.modules.cms.sanitizer import sanitize_rich_text


@pytest.mark.parametrize("href", ["https://[", "//[invalid]", "unknown:example"])
def test_invalid_link_keeps_its_label_and_surrounding_text(href: str) -> None:
    source = f'<p>A <a href="{href}"><em>B</em></a> C</p>'
    assert sanitize_rich_text(source) == "<p>A <a><em>B</em></a> C</p>"


@pytest.mark.parametrize(
    "href", ["/guide", "#intro", "https://[::1]/", "mailto:a@example.test"]
)
def test_allowed_link_is_stable_when_edited_again(href: str) -> None:
    source = f'<a href="{href}" title="Example">A &amp; B</a>'
    clean = sanitize_rich_text(source)
    assert clean == f'<a href="{href}" rel="noopener noreferrer">A &amp; B</a>'
    assert sanitize_rich_text(clean) == clean
