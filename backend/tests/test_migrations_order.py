import re
from pathlib import Path

LEGACY_ALLOWED_DUPLICATES = {"010", "011", "012", "013"}


def test_no_new_duplicate_migration_prefixes():
    migrations_dir = Path(__file__).resolve().parents[2] / "supabase" / "migrations"
    assert migrations_dir.is_dir(), "supabase/migrations directory missing"

    seen = {}
    for sql_file in sorted(migrations_dir.glob("*.sql")):
        match = re.match(r"^(\d+)_", sql_file.name)
        assert match, f"Migration file must start with numeric prefix: {sql_file.name}"
        prefix = match.group(1)
        seen.setdefault(prefix, []).append(sql_file.name)

    unexpected_dups = {
        prefix: files
        for prefix, files in seen.items()
        if len(files) > 1 and prefix not in LEGACY_ALLOWED_DUPLICATES
    }
    assert unexpected_dups == {}, f"Unexpected duplicate migration prefixes: {unexpected_dups}"
