from importlib import import_module

pytest = import_module("pytest")


@pytest.fixture(autouse=True)
def clear_api_rate_limit(monkeypatch):
    try:
        import main
    except ImportError:
        from backend import main

    if hasattr(main, "_rate_limit_store"):
        main._rate_limit_store.clear()
    monkeypatch.delenv("RENDER", raising=False)
    yield
    if hasattr(main, "_rate_limit_store"):
        main._rate_limit_store.clear()
