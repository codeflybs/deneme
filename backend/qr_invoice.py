"""Swiss QR-Bill invoice PDF generator.

Builds an A4 invoice PDF with header, line items table, totals and an embedded
Swiss QR-bill payment slip at the bottom (10.5 cm x 21 cm).
"""
from __future__ import annotations

import io
import base64
from datetime import datetime
from decimal import Decimal
from typing import Iterable, Optional

from qrbill import QRBill
from stdnum.ch import esr
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    Paragraph, Table, TableStyle, SimpleDocTemplate, Spacer, KeepTogether, Image,
)
from reportlab.lib.enums import TA_RIGHT, TA_LEFT
from svglib.svglib import svg2rlg


def _decode_logo(data_url: str) -> Optional[io.BytesIO]:
    """Decode data:image/...;base64,xxx into BytesIO. Returns None on failure."""
    if not data_url or not isinstance(data_url, str):
        return None
    try:
        if data_url.startswith("data:") and "base64," in data_url:
            b64 = data_url.split("base64,", 1)[1]
            return io.BytesIO(base64.b64decode(b64))
    except Exception:
        return None
    return None


def _fmt_money(value, currency: str = "CHF") -> str:
    d = Decimal(str(value or 0)).quantize(Decimal("0.01"))
    s = f"{d:,.2f}"
    s = s.replace(",", "'").replace(".", ".")  # Swiss thousands separator: 1'234.50
    return f"{currency} {s}"


def _fmt_date(d) -> str:
    if isinstance(d, datetime):
        return d.strftime("%d.%m.%Y")
    if isinstance(d, str):
        try:
            return datetime.fromisoformat(d.replace("Z", "+00:00")).strftime("%d.%m.%Y")
        except Exception:
            return d
    return ""


def _is_qr_iban(iban: str) -> bool:
    """Swiss QR-IBAN: institution-id (positions 5-9) within 30000–31999."""
    s = iban.replace(" ", "")
    if len(s) < 9 or not s[:2].upper() == "CH":
        return False
    inst = s[4:9]
    return inst.isdigit() and 30000 <= int(inst) <= 31999


def _mod10_recursive(digits: str) -> str:
    """Swiss Mod-10 recursive checksum (used by QR reference)."""
    return esr.calc_check_digit(digits)


def _make_qr_reference(seed: str) -> str:
    """Generate a 27-digit QRR reference from any seed string."""
    digits = "".join(ch for ch in seed if ch.isdigit())
    if not digits:
        digits = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    digits = digits.rjust(26, "0")[-26:]
    if int(digits) == 0:  # esr requires at least one non-zero digit before checksum
        digits = digits[:-1] + "1"
    return digits + esr.calc_check_digit(digits)


def _normalize_country(code: str | None) -> str:
    """Map common variants to valid ISO 3166-1 alpha-2 codes."""
    if not code:
        return "CH"
    c = str(code).strip().upper()
    # Common mistakes / non-ISO local codes
    aliases = {
        "FL": "LI",  # Swiss license plate code for Liechtenstein
        "SUI": "CH", "SWZ": "CH", "SCHWEIZ": "CH", "SWITZERLAND": "CH",
        "DEU": "DE", "GER": "DE", "DEUTSCHLAND": "DE", "GERMANY": "DE",
        "AUT": "AT", "OE": "AT", "ÖSTERREICH": "AT", "AUSTRIA": "AT",
        "ITA": "IT", "ITALIEN": "IT", "ITALY": "IT",
        "FRA": "FR", "FRANKREICH": "FR", "FRANCE": "FR",
        "GBR": "GB", "UK": "GB",
        "USA": "US",
    }
    if c in aliases:
        return aliases[c]
    if len(c) == 2:
        try:
            from iso3166 import countries  # type: ignore
            countries.get(c)
            return c
        except Exception:
            return "CH"
    return "CH"


def _qrbill_drawing(invoice: dict, settings: dict):
    """Generate the Swiss QR-bill payment slip as a reportlab Drawing."""
    creditor = {
        "name":   settings["companyName"],
        "line1":  settings["companyStreet"],
        "line2":  f"{settings['companyZip']} {settings['companyCity']}",
        "country": _normalize_country(settings.get("companyCountry")),
    }
    debtor = None
    if invoice.get("clientName"):
        debtor = {
            "name":   invoice["clientName"],
            "line1":  invoice.get("clientStreet") or "",
            "line2":  f"{invoice.get('clientZip','')} {invoice.get('clientCity','')}".strip(),
            "country": _normalize_country(invoice.get("clientCountry")),
        }
        if not debtor["line1"] or not debtor["line2"].strip():
            debtor = None

    iban = settings["iban"].replace(" ", "")
    reference = invoice.get("reference") or ""
    if _is_qr_iban(iban):
        # QR-IBAN strictly requires a QRR reference (27 digits)
        if not reference or not reference.replace(" ", "").isdigit() or len(reference.replace(" ", "")) != 27:
            reference = _make_qr_reference(invoice.get("number", "") or invoice.get("id", ""))

    bill = QRBill(
        account=iban,
        creditor=creditor,
        amount=str(Decimal(str(invoice["total"])).quantize(Decimal("0.01"))),
        currency=invoice.get("currency", "CHF"),
        debtor=debtor,
        additional_information=(invoice.get("number") or "")[:140] or None,
        language=settings.get("language", "de"),
        reference_number=reference or None,
    )
    svg_buf = io.StringIO()
    bill.as_svg(svg_buf)
    return svg2rlg(io.BytesIO(svg_buf.getvalue().encode("utf-8")))


def build_invoice_pdf(invoice: dict, settings: dict) -> bytes:
    """Return a bytes-PDF representing the invoice with Swiss QR-bill at the bottom."""
    buf = io.BytesIO()

    styles = getSampleStyleSheet()
    h_right = ParagraphStyle("h_right", parent=styles["Normal"], alignment=TA_RIGHT, fontSize=9, leading=12)
    h_small = ParagraphStyle("h_small", parent=styles["Normal"], fontSize=9, leading=12)
    h_title = ParagraphStyle("h_title", parent=styles["Normal"], fontSize=18, leading=22, spaceAfter=4, fontName="Helvetica-Bold")
    h_label = ParagraphStyle("h_label", parent=styles["Normal"], fontSize=8, textColor=colors.HexColor("#64748b"), spaceAfter=2)

    # Build invoice content (top portion). Reserve ~10.5cm at the bottom for QR-bill.
    bottom_reserve = 10.5 * cm + 0.5 * cm
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=2 * cm, rightMargin=2 * cm,
        topMargin=2 * cm, bottomMargin=bottom_reserve,
        title=f"{'Offerte' if invoice.get('type')=='offer' else 'Rechnung'} {invoice.get('number','')}",
        author=settings.get("companyName", "redwork.ch"),
    )
    story = []

    # Logo (optional)
    logo_buf = _decode_logo(settings.get("logo", ""))
    logo_flowable = None
    if logo_buf:
        try:
            logo_flowable = Image(logo_buf, width=4 * cm, height=2 * cm, kind="proportional")
        except Exception:
            logo_flowable = None

    # Header: company on left, invoice meta on right
    company_lines = [
        f"<b>{settings.get('companyName','')}</b>",
        settings.get("companyStreet", ""),
        f"{settings.get('companyZip','')} {settings.get('companyCity','')}",
    ]
    if settings.get("companyVat"):
        company_lines.append(f"MwSt-Nr: {settings['companyVat']}")
    if settings.get("companyEmail"):
        company_lines.append(settings["companyEmail"])
    if settings.get("companyPhone"):
        company_lines.append(settings["companyPhone"])
    if settings.get("companyWebsite"):
        company_lines.append(settings["companyWebsite"])

    is_offer = invoice.get("type") == "offer"
    doc_title = "OFFERTE" if is_offer else "RECHNUNG"
    invoice_meta = [
        f"<b>{doc_title}</b>",
        f"Nr.: {invoice.get('number','-')}",
        f"Datum: {_fmt_date(invoice.get('issueDate') or datetime.utcnow())}",
    ]
    if not is_offer:
        invoice_meta.append(f"Fällig: {_fmt_date(invoice.get('dueDate'))}")
    if invoice.get("reference"):
        invoice_meta.append(f"Referenz: {invoice['reference']}")

    if logo_flowable:
        # 3-column header: logo | company | meta
        header_data = [[
            logo_flowable,
            Paragraph("<br/>".join([l for l in company_lines if l]), h_small),
            Paragraph("<br/>".join(invoice_meta), h_right),
        ]]
        header = Table(header_data, colWidths=[4.5 * cm, 5.5 * cm, 7 * cm])
    else:
        header_data = [[
            Paragraph("<br/>".join([l for l in company_lines if l]), h_small),
            Paragraph("<br/>".join(invoice_meta), h_right),
        ]]
        header = Table(header_data, colWidths=[10 * cm, 7 * cm])
    header.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP")]))
    story.append(header)
    story.append(Spacer(1, 0.6 * cm))

    # Bill-to
    bill_to_lines = [f"<b>{invoice.get('clientName','')}</b>"]
    if invoice.get("clientStreet"):
        bill_to_lines.append(invoice["clientStreet"])
    if invoice.get("clientZip") or invoice.get("clientCity"):
        bill_to_lines.append(f"{invoice.get('clientZip','')} {invoice.get('clientCity','')}".strip())
    story.append(Paragraph("Rechnung an:", h_label))
    story.append(Paragraph("<br/>".join(bill_to_lines), h_small))
    story.append(Spacer(1, 0.6 * cm))

    if invoice.get("title"):
        story.append(Paragraph(f"<b>{invoice['title']}</b>", h_title))
    if invoice.get("intro"):
        story.append(Paragraph(invoice["intro"], h_small))
        story.append(Spacer(1, 0.3 * cm))

    # Items table
    currency = invoice.get("currency", "CHF")
    table_data = [["#", "Beschreibung", "Menge", "Einzelpreis", "Total"]]
    for i, it in enumerate(invoice.get("items", []), start=1):
        qty = Decimal(str(it.get("quantity", 1)))
        price = Decimal(str(it.get("unitPrice", 0)))
        line_total = (qty * price).quantize(Decimal("0.01"))
        table_data.append([
            str(i),
            Paragraph(it.get("description", ""), h_small),
            f"{qty.normalize()}",
            _fmt_money(price, currency),
            _fmt_money(line_total, currency),
        ])
    items_table = Table(table_data, colWidths=[0.8 * cm, 9 * cm, 2 * cm, 2.7 * cm, 2.7 * cm], repeatRows=1)
    items_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
        ("TEXTCOLOR",  (0, 0), (-1, 0), colors.white),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 6),
        ("TOPPADDING", (0, 0), (-1, 0), 6),
        ("ALIGN", (2, 1), (-1, -1), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LINEBELOW", (0, 0), (-1, 0), 0.6, colors.HexColor("#0f172a")),
        ("LINEBELOW", (0, 1), (-1, -1), 0.3, colors.HexColor("#cbd5e1")),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 0.3 * cm))

    # Totals
    subtotal = Decimal(str(invoice.get("subtotal", 0))).quantize(Decimal("0.01"))
    vat_rate = Decimal(str(invoice.get("vatRate", 0)))
    vat_amount = Decimal(str(invoice.get("vatAmount", 0))).quantize(Decimal("0.01"))
    total = Decimal(str(invoice.get("total", 0))).quantize(Decimal("0.01"))

    totals_data = [
        ["Zwischensumme", _fmt_money(subtotal, currency)],
        [f"MwSt ({vat_rate}%)", _fmt_money(vat_amount, currency)],
        ["Total", _fmt_money(total, currency)],
    ]
    totals_table = Table(totals_data, colWidths=[5 * cm, 4 * cm], hAlign="RIGHT")
    totals_table.setStyle(TableStyle([
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("LINEABOVE", (0, 2), (-1, 2), 0.6, colors.HexColor("#0f172a")),
        ("FONTNAME", (0, 2), (-1, 2), "Helvetica-Bold"),
        ("BACKGROUND", (0, 2), (-1, 2), colors.HexColor("#f1f5f9")),
        ("TOPPADDING", (0, 2), (-1, 2), 6),
        ("BOTTOMPADDING", (0, 2), (-1, 2), 6),
    ]))
    story.append(totals_table)
    story.append(Spacer(1, 0.5 * cm))

    if invoice.get("notes"):
        story.append(Paragraph("<b>Hinweise:</b>", h_label))
        story.append(Paragraph(invoice["notes"], h_small))
        story.append(Spacer(1, 0.3 * cm))

    payment_terms = settings.get("paymentTerms") or "Zahlbar innert 30 Tagen via beigefügtem QR-Code."
    story.append(Paragraph(payment_terms, h_small))

    # Render top half via SimpleDocTemplate to a temporary buffer, then merge with QR-bill on canvas.
    # Simpler approach: use the SimpleDocTemplate and add QR-bill via afterFlowable callback.

    is_offer = invoice.get("type") == "offer"

    if is_offer:
        # For offers: no QR-bill, give back the bottom area as content
        # We rebuild doc with default bottom margin
        doc2 = SimpleDocTemplate(
            buf, pagesize=A4,
            leftMargin=2 * cm, rightMargin=2 * cm,
            topMargin=2 * cm, bottomMargin=2 * cm,
            title=f"Offerte {invoice.get('number','')}",
            author=settings.get("companyName", "redwork.ch"),
        )
        # Append signature block for offers
        story.append(Spacer(1, 1 * cm))
        story.append(Paragraph("<b>Gültigkeit:</b> 30 Tage ab Ausstellungsdatum.", h_small))
        story.append(Spacer(1, 0.5 * cm))
        story.append(Paragraph("Wir freuen uns auf Ihre Auftragserteilung.", h_small))
        doc2.build(story)
        return buf.getvalue()

    qrbill_drawing = _qrbill_drawing(invoice, settings)

    def _draw_qrbill(canv: canvas.Canvas, _doc):
        qrbill_drawing.scale(1, 1)
        qrbill_drawing.drawOn(canv, 0, 0)

    doc.build(story, onFirstPage=_draw_qrbill, onLaterPages=_draw_qrbill)
    return buf.getvalue()
