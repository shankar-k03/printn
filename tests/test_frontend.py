"""Smoke tests for the static frontend served by FastAPI."""
from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_home_serves_app_shell():
    response = client.get("/")
    assert response.status_code == 200
    assert "POD Business AI" in response.text
    assert "/static/app.js" in response.text
    assert "/static/styles.css" in response.text


def test_static_assets_are_served():
    js = client.get("/static/app.js")
    css = client.get("/static/styles.css")
    assert js.status_code == 200 and "javascript" in js.headers["content-type"]
    assert css.status_code == 200 and "text/css" in css.headers["content-type"]


def test_static_route_does_not_expose_backend_files():
    assert client.get("/static/../backend/main.py").status_code in (404, 400)
