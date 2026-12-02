import optical_parser


def test_optical_parser_rejects_oversized_payload(monkeypatch):
    monkeypatch.setattr(optical_parser, "MAX_CSV_CHARS", 120)
    header = "student_name,subject,topic,correct,wrong,empty\n"
    row = "Ali Yilmaz,Matematik,Turev,10,2,3\n"
    result = optical_parser.parse_optical_csv(header + (row * 10))
    assert result["valid_count"] == 0
    assert result["error_count"] == 1
    assert "maximum allowed size" in result["errors"][0]["error"]


def test_optical_parser_caps_row_count(monkeypatch):
    monkeypatch.setattr(optical_parser, "MAX_CSV_ROWS", 3)
    header = "student_name,subject,topic,correct,wrong,empty\n"
    rows = "".join(f"Ogrenci {i},Matematik,Limit,8,2,0\n" for i in range(6))
    result = optical_parser.parse_optical_csv(header + rows)
    assert result["valid_count"] == 3
    assert result["error_count"] == 1
    assert "maximum allowed row count" in result["errors"][0]["error"]


def test_optical_parser_neutralizes_formula_injection():
    csv_text = (
        "student_name,subject,topic,correct,wrong,empty\n"
        "=CMD|' /C calc'!A0,+Matematik,-Turev,10,0,0\n"
        "@SUM(A1:A2),Fizik,Optik,8,4,0\n"
        "Ayşe Demir,Türkçe,Paragraf,15,2,3\n"
    )
    result = optical_parser.parse_optical_csv(csv_text)
    assert result["valid_count"] == 3
    assert result["error_count"] == 0

    first = result["records"][0]
    assert first["student_name"].startswith("'")
    assert first["subject"].startswith("'")
    assert first["topic"].startswith("'")

    second = result["records"][1]
    assert second["student_name"].startswith("'")
    assert second["subject"] == "Fizik"

    third = result["records"][2]
    assert third["student_name"] == "Ayşe Demir"
    assert third["subject"] == "Türkçe"


def test_optical_parser_handles_nul_bytes_without_crashing():
    csv_text = (
        "student_name,subject,topic,correct,wrong,empty\n"
        "Ali\x00 Yilmaz,Matematik,Turev,8,4,0\n"
    )
    result = optical_parser.parse_optical_csv(csv_text)
    assert result["valid_count"] == 1
    assert result["error_count"] == 0
    assert result["records"][0]["student_name"] == "Ali Yilmaz"
