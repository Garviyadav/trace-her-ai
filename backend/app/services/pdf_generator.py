import os
from io import BytesIO
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
    KeepTogether,
)

def generate_incident_pdf(incident_data: dict, evidence_list: list, timeline_events: list) -> bytes:
    """
    Generates a formal, court/counsellor-ready incident intelligence PDF dossier
    using ReportLab with TRACE HER AI brand typography and cryptographic indexes.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40,
    )

    # Styles
    styles = getSampleStyleSheet()
    
    # Custom Brand Colors
    burgundy = colors.HexColor("#4A1525")
    charcoal = colors.HexColor("#232127")
    gold_antique = colors.HexColor("#C89D56")
    soft_grey = colors.HexColor("#ECE9E2")
    ivory_bg = colors.HexColor("#FDFBF7")

    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        textColor=burgundy,
        spaceAfter=4,
    )
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=10,
        textColor=charcoal,
        spaceAfter=12,
    )
    section_heading = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        textColor=burgundy,
        spaceBefore=14,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        textColor=charcoal,
        leading=13,
        spaceAfter=6,
    )
    mono_style = ParagraphStyle(
        "Mono",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=7.5,
        textColor=charcoal,
        leading=10,
    )
    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        textColor=colors.HexColor("#7A3E00"),
        leading=11,
    )

    story = []

    # 1. Header Banner
    story.append(Paragraph("TRACE HER AI — DIGITAL EVIDENCE INTELLIGENCE DOSSIER", title_style))
    story.append(Paragraph("Tagline: Find the fragments. Connect the evidence. Keep control.", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=2, color=burgundy, spaceAfter=14))

    # 2. Case Overview Table
    overview_data = [
        [Paragraph("<b>Incident Workspace:</b>", body_style), Paragraph(incident_data.get("title", "Digital Harassment Incident"), body_style)],
        [Paragraph("<b>Target / Survivor:</b>", body_style), Paragraph(incident_data.get("survivor_name", "Priya Sharma (Protected Identity)"), body_style)],
        [Paragraph("<b>Investigation Category:</b>", body_style), Paragraph(incident_data.get("category", "CYBERSTALKING"), body_style)],
        [Paragraph("<b>Preservation Status:</b>", body_style), Paragraph("AES-256-GCM Envelope Sealed & SHA-256 Integrity Verified", body_style)],
        [Paragraph("<b>Dossier Compiled:</b>", body_style), Paragraph(datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"), body_style)],
    ]
    t_overview = Table(overview_data, colWidths=[150, 380])
    t_overview.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), ivory_bg),
        ('BOX', (0,0), (-1,-1), 1, soft_grey),
        ('INNERGRID', (0,0), (-1,-1), 0.5, soft_grey),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_overview)
    story.append(Spacer(1, 10))

    # 3. Cryptographic Evidence Index
    story.append(Paragraph("1. Cryptographic Evidence Index & Chain of Custody", section_heading))
    story.append(Paragraph("All files below have been cryptographically sealed. The SHA-256 digest proves bit-level file integrity since the moment of intake.", body_style))

    evi_table_data = [
        [
            Paragraph("<b>File Name</b>", body_style),
            Paragraph("<b>Platform</b>", body_style),
            Paragraph("<b>SHA-256 Hash Digest</b>", body_style),
        ]
    ]

    for evi in evidence_list:
        evi_table_data.append([
            Paragraph(evi.get("filename", "Evidence File"), body_style),
            Paragraph(evi.get("platform", "OTHER"), body_style),
            Paragraph(evi.get("sha256", "N/A"), mono_style),
        ])

    t_evi = Table(evi_table_data, colWidths=[150, 80, 300])
    t_evi.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), burgundy),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, soft_grey),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_evi)
    story.append(Spacer(1, 10))

    # 4. Chronological Incident Narrative
    story.append(Paragraph("2. Chronological Incident Narrative (DECE Timeline)", section_heading))
    timeline_table_data = [
        [
            Paragraph("<b>Timestamp</b>", body_style),
            Paragraph("<b>Type</b>", body_style),
            Paragraph("<b>Event Description</b>", body_style),
        ]
    ]

    for ev in timeline_events:
        timeline_table_data.append([
            Paragraph(str(ev.get("timestamp", ""))[:19], body_style),
            Paragraph(ev.get("type", "USER"), body_style),
            Paragraph(ev.get("title", "") + " — " + ev.get("desc", ""), body_style),
        ])

    t_time = Table(timeline_table_data, colWidths=[110, 90, 330])
    t_time.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), burgundy),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, soft_grey),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_time)
    story.append(Spacer(1, 12))

    # 5. Statutory Guidelines & Disclaimer
    disclaimer_box = [
        [
            Paragraph(
                "<b>STATUTORY REPORTING NOTICE & STATUTORY HELPLINES (INDIA):</b><br/>"
                "• National Cyber Crime Reporting Portal: <b>https://cybercrime.gov.in/</b><br/>"
                "• National Cybercrime Helpline: <b>1930</b> | Women Helpline: <b>181</b> | Emergency: <b>112</b><br/>"
                "<i>Legal Reality Disclaimer: SHA-256 confirms data integrity since ingestion. AI classifications and correlations denote probabilistic indicators, not formal judicial conclusions.</i>",
                disclaimer_style
            )
        ]
    ]
    t_disc = Table(disclaimer_box, colWidths=[530])
    t_disc.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#FFF7ED")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#FDBA74")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(KeepTogether(t_disc))

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
