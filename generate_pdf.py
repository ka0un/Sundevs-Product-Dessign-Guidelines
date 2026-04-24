from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, Color, white, black
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, HRFlowable, KeepTogether
)
from reportlab.platypus.flowables import Flowable
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.lib import colors
import math, os

OUT = os.path.join(os.path.dirname(__file__), "sundevs-design-guidelines.pdf")

# ── Brand colours ──────────────────────────────────────────────────────────────
C_PRIMARY        = HexColor("#1D2534")
C_PRIMARY_HOVER  = HexColor("#2A3550")
C_PRIMARY_SOFT   = Color(29/255, 37/255, 52/255, 0.08)
C_ERROR          = HexColor("#C4305F")
C_ERROR_SOFT     = Color(196/255, 48/255, 95/255, 0.13)
C_SUCCESS        = HexColor("#077A47")
C_SUCCESS_SOFT   = Color(7/255, 122/255, 71/255, 0.14)
C_WARNING        = HexColor("#FFCC00")
C_WARNING_SOFT   = Color(255/255, 204/255, 0/255, 0.25)
C_BG             = HexColor("#EEF0F5")
C_SURFACE        = HexColor("#FFFFFF")
C_TEXT           = Color(29/255, 37/255, 52/255, 0.98)
C_TEXT_SEC       = Color(29/255, 37/255, 52/255, 0.60)
C_TEXT_TER       = Color(29/255, 37/255, 52/255, 0.42)
C_TEXT_DIS       = Color(29/255, 37/255, 52/255, 0.28)
C_BORDER         = Color(29/255, 37/255, 52/255, 0.10)
C_BORDER_STR     = Color(29/255, 37/255, 52/255, 0.20)

W, H = A4   # 595.28 x 841.89 pt
ML, MR, MT, MB = 50, 50, 48, 48
CW = W - ML - MR   # content width ≈ 495 pt

# ── Styles ─────────────────────────────────────────────────────────────────────
def S(name, **kw):
    base = dict(fontName="Helvetica", fontSize=10, leading=15,
                textColor=C_TEXT, spaceAfter=0, spaceBefore=0)
    base.update(kw)
    return ParagraphStyle(name, **base)

sTitle   = S("title",   fontName="Helvetica-Bold", fontSize=22, leading=28, textColor=C_PRIMARY, spaceAfter=4)
sSec     = S("sec",     fontName="Helvetica-Bold", fontSize=15, leading=20, textColor=C_PRIMARY, spaceAfter=2)
sSubSec  = S("subsec",  fontName="Helvetica-Bold", fontSize=11, leading=16, textColor=C_PRIMARY, spaceAfter=2)
sBody    = S("body",    fontSize=9,  leading=14, textColor=C_TEXT_SEC, spaceAfter=0)
sCaption = S("caption", fontSize=7.5, leading=11, textColor=C_TEXT_TER, spaceAfter=0)
sCode    = S("code",    fontName="Courier", fontSize=8, leading=12, textColor=C_TEXT_SEC, spaceAfter=0)
sTH      = S("th",      fontName="Helvetica-Bold", fontSize=7.5, leading=11,
             textColor=C_TEXT_TER, alignment=TA_LEFT)
sTD      = S("td",      fontSize=8.5, leading=13, textColor=C_TEXT)
sTDsec   = S("tdsec",   fontSize=8.5, leading=13, textColor=C_TEXT_SEC)
sTDcode  = S("tdcode",  fontName="Courier", fontSize=8, leading=12, textColor=C_TEXT_SEC)
sLabel   = S("label",   fontName="Helvetica-Bold", fontSize=7, leading=10,
             textColor=C_TEXT_TER, spaceAfter=0)
sDontH   = S("donth",   fontName="Helvetica-Bold", fontSize=8.5, leading=13, textColor=C_ERROR)
sDoH     = S("doh",     fontName="Helvetica-Bold", fontSize=8.5, leading=13, textColor=C_SUCCESS)
sDontB   = S("dontb",   fontSize=8, leading=13, textColor=C_TEXT_SEC)
sDoB     = S("dob",     fontSize=8, leading=13, textColor=C_TEXT_SEC)
sTOC     = S("toc",     fontSize=9,  leading=16, textColor=C_TEXT_SEC)
sTOCg    = S("tocg",    fontName="Helvetica-Bold", fontSize=7.5, leading=14,
             textColor=C_TEXT_TER)
sNumTag  = S("numtag",  fontName="Helvetica-Bold", fontSize=7, leading=10,
             textColor=C_TEXT_DIS)

# ── Custom flowables ───────────────────────────────────────────────────────────

class HRule(Flowable):
    def __init__(self, width=CW, color=C_BORDER, thickness=0.5):
        self.width = width; self.color = color; self.thickness = thickness
    def wrap(self, aw, ah): return self.width, self.thickness + 0.5
    def draw(self):
        self.canv.setStrokeColor(self.color)
        self.canv.setLineWidth(self.thickness)
        self.canv.line(0, 0, self.width, 0)

class ColorSwatch(Flowable):
    """Single colour chip: rect + name + hex + role"""
    def __init__(self, name, hex_val, role, show_border=False, w=110, h=70):
        self.name = name; self.hex_val = hex_val; self.role = role
        self.show_border = show_border; self._w = w; self._h = h
    def wrap(self, aw, ah): return self._w, self._h
    def draw(self):
        c = self.canv
        # resolve colour
        hv = self.hex_val.strip()
        if hv.startswith("#"):
            try: fill = HexColor(hv)
            except: fill = C_BG
        elif "rgba" in hv or "0." in hv:
            # extract opacity
            try:
                parts = hv.replace("rgba(","").replace(")","").split(",")
                r,g,b,a = float(parts[0])/255, float(parts[1])/255, float(parts[2])/255, float(parts[3])
                fill = Color(r,g,b,a)
            except: fill = C_BG
        else:
            fill = C_BG

        swatch_h = self._h - 32
        # draw swatch rect
        c.setFillColor(fill)
        if self.show_border:
            c.setStrokeColor(C_BORDER)
            c.setLineWidth(0.5)
            c.roundRect(0, 32, self._w, swatch_h, 4, fill=1, stroke=1)
        else:
            c.roundRect(0, 32, self._w, swatch_h, 4, fill=1, stroke=0)

        # label background
        c.setFillColor(C_SURFACE)
        c.roundRect(0, 0, self._w, 32, 4, fill=1, stroke=0)
        # re-draw bottom border if needed
        if self.show_border:
            c.setStrokeColor(C_BORDER)
            c.setLineWidth(0.5)
            c.rect(0, 0, self._w, 32, fill=0, stroke=1)

        # name
        c.setFont("Helvetica-Bold", 7.5)
        c.setFillColor(C_TEXT)
        c.drawString(6, 20, self.name)
        # hex
        c.setFont("Helvetica", 6.5)
        c.setFillColor(C_TEXT_TER)
        hex_str = self.hex_val if len(self.hex_val) <= 22 else self.hex_val[:22]+"…"
        c.drawString(6, 12, hex_str)
        # role
        role_str = self.role if len(self.role) <= 28 else self.role[:28]+"…"
        c.drawString(6, 4, role_str)

class SwatchRow(Flowable):
    """Row of colour swatches"""
    def __init__(self, swatches, cols=4):
        self.swatches = swatches; self.cols = cols
        self.sw_w = int(CW / cols) - 4
        self.sw_h = 82
    def wrap(self, aw, ah):
        rows = math.ceil(len(self.swatches) / self.cols)
        return CW, rows * (self.sw_h + 6)
    def draw(self):
        for i, sw in enumerate(self.swatches):
            col = i % self.cols
            row = i // self.cols
            x = col * (self.sw_w + 4)
            y = (math.ceil(len(self.swatches)/self.cols) - 1 - row) * (self.sw_h + 6)
            # swatch rect top
            hv = sw["hex"].strip()
            if hv.startswith("#"):
                try: fill = HexColor(hv)
                except: fill = C_BG
            elif "rgba" in hv or ", 0." in hv or ",0." in hv:
                try:
                    p = hv.replace("rgba(","").replace(")","").split(",")
                    fill = Color(float(p[0])/255, float(p[1])/255, float(p[2])/255, float(p[3]))
                except: fill = C_BG
            else:
                fill = C_BG
            c = self.canv
            sh = self.sw_h - 34
            c.setFillColor(fill)
            border = sw.get("border", False)
            if border:
                c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
                c.roundRect(x, y+34, self.sw_w, sh, 4, fill=1, stroke=1)
            else:
                c.roundRect(x, y+34, self.sw_w, sh, 4, fill=1, stroke=0)
            # label area
            c.setFillColor(C_SURFACE)
            c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
            c.roundRect(x, y, self.sw_w, 34, 4, fill=1, stroke=1)
            c.setFont("Helvetica-Bold", 7.5); c.setFillColor(C_TEXT)
            c.drawString(x+5, y+22, sw["name"])
            c.setFont("Helvetica", 6.5); c.setFillColor(C_TEXT_TER)
            hx = sw["hex"] if len(sw["hex"])<=24 else sw["hex"][:24]+"…"
            c.drawString(x+5, y+13, hx)
            rl = sw["role"] if len(sw["role"])<=30 else sw["role"][:30]+"…"
            c.drawString(x+5, y+5, rl)

class SpacingBar(Flowable):
    def __init__(self, items):
        self.items = items
    def wrap(self, aw, ah): return CW, len(self.items) * 22 + 4
    def draw(self):
        c = self.canv
        for i, item in enumerate(self.items):
            y = (len(self.items) - 1 - i) * 22 + 4
            bar_max = CW * 0.55
            bar_w = bar_max * item["pct"] / 100
            # tag
            c.setFont("Helvetica-Bold", 8); c.setFillColor(C_PRIMARY)
            c.drawString(0, y+5, item["tag"])
            c.setFont("Helvetica", 7.5); c.setFillColor(C_TEXT_TER)
            c.drawString(20, y+5, item["px"])
            # bar
            c.setFillColor(C_PRIMARY_SOFT)
            c.roundRect(52, y+2, bar_max, 12, 3, fill=1, stroke=0)
            c.setFillColor(C_PRIMARY)
            c.roundRect(52, y+2, bar_w, 12, 3, fill=1, stroke=0)
            # use
            c.setFont("Helvetica", 7.5); c.setFillColor(C_TEXT_SEC)
            c.drawString(52 + bar_max + 8, y+5, item["use"])

class RadiusDemo(Flowable):
    def __init__(self, items):
        self.items = items
        self.cell_w = CW / len(items)
    def wrap(self, aw, ah): return CW, 70
    def draw(self):
        c = self.canv
        for i, item in enumerate(self.items):
            x = i * self.cell_w + 8
            r_val = min(int(item["value"].replace("px","").replace("999","36")), 36)
            c.setFillColor(C_PRIMARY_SOFT); c.setStrokeColor(C_PRIMARY)
            c.setLineWidth(1)
            c.roundRect(x, 22, self.cell_w-16, 36, r_val, fill=1, stroke=1)
            c.setFont("Helvetica-Bold", 8); c.setFillColor(C_PRIMARY)
            c.drawCentredString(x + (self.cell_w-16)/2, 10, item["name"])
            c.setFont("Helvetica", 7); c.setFillColor(C_TEXT_TER)
            c.drawCentredString(x + (self.cell_w-16)/2, 2, item["value"])

class ShadowDemo(Flowable):
    def __init__(self, items):
        self.items = items
    def wrap(self, aw, ah): return CW, 60
    def draw(self):
        c = self.canv
        cell_w = CW / len(self.items)
        for i, item in enumerate(self.items):
            x = i * cell_w + 10
            # approximate shadow with gray border + offset
            depths = {"XS":(0,1,4,0.12), "S":(0,2,8,0.14), "M":(0,4,14,0.16), "L":(0,6,20,0.20)}
            _, dy, blur, alpha = depths.get(item["name"], (0,2,8,0.14))
            # shadow approximation
            c.setFillColor(Color(0,0,0, alpha*0.6))
            c.roundRect(x+dy+2, 14-dy, cell_w-20, 32, 6, fill=1, stroke=0)
            # card
            c.setFillColor(C_SURFACE); c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
            c.roundRect(x, 16, cell_w-20, 32, 6, fill=1, stroke=1)
            c.setFont("Helvetica-Bold", 8); c.setFillColor(C_PRIMARY)
            c.drawCentredString(x+(cell_w-20)/2, 28, f"Shadow {item['name']}")
            c.setFont("Helvetica", 7); c.setFillColor(C_TEXT_TER)
            c.drawCentredString(x+(cell_w-20)/2, 4, item["use"])

class SizeScaleBar(Flowable):
    def __init__(self, items):
        self.items = items
    def wrap(self, aw, ah): return CW, 72
    def draw(self):
        c = self.canv
        x = 0
        for item in self.items:
            h_pt = int(item["px"].replace("px","")) * 0.9
            w_seg = CW / len(self.items)
            bar_x = x + (w_seg - min(w_seg-8, 80)) / 2
            bar_w = min(w_seg-8, 80)
            c.setFillColor(C_PRIMARY_SOFT); c.setStrokeColor(C_PRIMARY)
            c.setLineWidth(0.8)
            c.roundRect(bar_x, 72-h_pt, bar_w, h_pt, 5, fill=1, stroke=1)
            c.setFont("Helvetica-Bold", 8); c.setFillColor(C_PRIMARY)
            c.drawCentredString(bar_x+bar_w/2, 72-h_pt-10, item["tag"])
            c.setFont("Helvetica", 7); c.setFillColor(C_TEXT_TER)
            c.drawCentredString(bar_x+bar_w/2, 72-h_pt-18, item["px"])
            x += w_seg

class ButtonDemo(Flowable):
    def __init__(self, variants):
        self.variants = variants
    def wrap(self, aw, ah): return CW, 36
    def draw(self):
        c = self.canv
        fills = {
            "Primary":   (C_PRIMARY,      white,    None),
            "Secondary": (C_SURFACE,      C_PRIMARY, C_PRIMARY),
            "Tertiary":  (HexColor("#F2F3F6"), C_TEXT_SEC, None),
            "Error":     (C_ERROR,        white,    None),
            "Success":   (C_SUCCESS,      white,    None),
        }
        btn_w = (CW - 16) / len(self.variants)
        for i, v in enumerate(self.variants):
            x = i * (btn_w + 4)
            bg, txt, stroke = fills.get(v["label"], (C_PRIMARY, white, None))
            c.setFillColor(bg)
            if stroke:
                c.setStrokeColor(stroke); c.setLineWidth(1)
                c.roundRect(x, 8, btn_w-2, 22, 5, fill=1, stroke=1)
            else:
                c.roundRect(x, 8, btn_w-2, 22, 5, fill=1, stroke=0)
            c.setFont("Helvetica-Bold", 8); c.setFillColor(txt)
            c.drawCentredString(x+(btn_w-2)/2, 16, v["label"])

class InputDemo(Flowable):
    def __init__(self):
        pass
    def wrap(self, aw, ah): return CW, 110
    def draw(self):
        c = self.canv
        col_w = (CW - 12) / 2
        items = [
            ("Default",   "Placeholder text",  False, False, 0),
            ("Focused",   "Click to focus",     True,  False, 0),
            ("Error",     "invalid.email",      False, True,  0),
            ("Disabled",  "500.00 EUR",         False, False, 1),
        ]
        for i, (label, val, focused, error, disabled) in enumerate(items):
            col = i % 2; row = i // 2
            x = col * (col_w + 12); y = 55 - row * 55
            # label
            c.setFont("Helvetica-Bold", 7); c.setFillColor(C_TEXT_SEC)
            c.drawString(x, y+42, label)
            # input box
            if error:
                bc = C_ERROR; lw = 1.5
            elif focused:
                bc = C_PRIMARY; lw = 1.5
            else:
                bc = C_BORDER_STR; lw = 1
            bg = Color(0.95,0.95,0.97,0.5) if disabled else C_SURFACE
            c.setFillColor(bg); c.setStrokeColor(bc); c.setLineWidth(lw)
            c.roundRect(x, y+20, col_w, 20, 5, fill=1, stroke=1)
            # focus ring
            if focused:
                c.setFillColor(Color(29/255,37/255,52/255,0.07))
                c.roundRect(x-3, y+17, col_w+6, 26, 7, fill=1, stroke=0)
                c.setFillColor(C_SURFACE); c.setStrokeColor(C_PRIMARY); c.setLineWidth(1.5)
                c.roundRect(x, y+20, col_w, 20, 5, fill=1, stroke=1)
            c.setFont("Helvetica", 8)
            c.setFillColor(C_TEXT_TER if val.startswith("Place") else C_TEXT)
            c.drawString(x+7, y+27, val)
            if error:
                c.setFont("Helvetica", 7); c.setFillColor(C_ERROR)
                c.drawString(x, y+14, "Please enter a valid email address")

class BadgeDemo(Flowable):
    def __init__(self):
        pass
    def wrap(self, aw, ah): return CW, 56
    def draw(self):
        c = self.canv
        badges = [
            ("DEFAULT", C_BORDER_STR,   C_TEXT_SEC,  C_SURFACE),
            ("SUCCESS", C_SUCCESS_SOFT, C_SUCCESS,   C_SUCCESS_SOFT),
            ("ERROR",   C_ERROR_SOFT,   C_ERROR,     C_ERROR_SOFT),
            ("WARNING", C_WARNING_SOFT, C_WARNING,   C_WARNING_SOFT),
        ]
        # Soft row
        x = 0
        c.setFont("Helvetica-Bold", 7); c.setFillColor(C_TEXT_TER)
        c.drawString(0, 54, "SOFT (OUTLINE)")
        for label, stroke, txt, fill in badges:
            c.setFillColor(fill); c.setStrokeColor(stroke); c.setLineWidth(0.8)
            bw = c.stringWidth(label, "Helvetica-Bold", 7) + 14
            c.roundRect(x, 38, bw, 14, 7, fill=1, stroke=1)
            c.setFont("Helvetica-Bold", 7); c.setFillColor(txt)
            c.drawString(x+7, 42, label)
            x += bw + 8
        # Filled row
        fills_f = [
            ("DEFAULT", C_PRIMARY,  white),
            ("SUCCESS", C_SUCCESS,  white),
            ("ERROR",   C_ERROR,    white),
            ("WARNING", C_WARNING,  C_PRIMARY),
        ]
        x = 0
        c.setFont("Helvetica-Bold", 7); c.setFillColor(C_TEXT_TER)
        c.drawString(0, 34, "FILLED")
        for label, fill, txt in fills_f:
            c.setFillColor(fill)
            bw = c.stringWidth(label, "Helvetica-Bold", 7) + 14
            c.roundRect(x, 18, bw, 14, 7, fill=1, stroke=0)
            c.setFont("Helvetica-Bold", 7); c.setFillColor(txt)
            c.drawString(x+7, 22, label)
            x += bw + 8

class CRUDDemo(Flowable):
    def __init__(self, employees):
        self.employees = employees[:6]
    def wrap(self, aw, ah): return CW, 130
    def draw(self):
        c = self.canv
        table_w = CW * 0.60
        form_w  = CW - table_w - 8

        # Table panel
        cols = ["First Name","Last Name","Email","Phone","Occupation"]
        col_ws = [70, 70, 120, 80, table_w-340]
        col_ws[-1] = max(col_ws[-1], 50)

        # Header
        c.setFillColor(C_BG)
        c.roundRect(0, 112, table_w, 14, 2, fill=1, stroke=0)
        x = 4
        for i, (col, cw) in enumerate(zip(cols, col_ws)):
            c.setFont("Helvetica-Bold", 6.5); c.setFillColor(C_TEXT_TER)
            c.drawString(x, 119, col.upper())
            x += cw

        # Rows
        for ri, emp in enumerate(self.employees):
            y = 95 - ri*16
            if ri == 2:
                c.setFillColor(Color(29/255,37/255,52/255,0.06))
                c.rect(0, y-2, table_w, 14, fill=1, stroke=0)
            row_vals = [emp["firstName"], emp["lastName"], emp["email"], emp["phone"], emp["occupation"]]
            x = 4
            for vi, (val, cw) in enumerate(zip(row_vals, col_ws)):
                c.setFont("Helvetica", 7.5 if vi != 2 else 7)
                c.setFillColor(C_TEXT_SEC if vi == 2 else C_TEXT)
                txt = val if len(val) <= int(cw/5) else val[:int(cw/5)-1]+"…"
                c.drawString(x, y+3, txt)
                x += cw

        # Table border
        c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
        c.roundRect(0, 0, table_w, 126, 5, fill=0, stroke=1)

        # Form panel
        fx = table_w + 8
        c.setFillColor(C_SURFACE); c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
        c.roundRect(fx, 0, form_w, 126, 5, fill=1, stroke=1)

        c.setFont("Helvetica-Bold", 8.5); c.setFillColor(C_PRIMARY)
        c.drawString(fx+8, 113, "Eugenia Selvi")
        c.setStrokeColor(C_BORDER); c.setLineWidth(0.5)
        c.line(fx+8, 109, fx+form_w-8, 109)

        fields = [("First Name","Eugenia"),("Last Name","Selvi"),("Email","eugenia.selvi@…"),("Role","External")]
        for fi, (lbl, val) in enumerate(fields):
            fy = 96 - fi*24
            c.setFont("Helvetica-Bold", 6.5); c.setFillColor(C_TEXT_SEC)
            c.drawString(fx+8, fy, lbl)
            c.setFillColor(C_BG); c.setStrokeColor(C_BORDER_STR); c.setLineWidth(0.8)
            c.roundRect(fx+8, fy-14, form_w-16, 13, 3, fill=1, stroke=1)
            c.setFont("Helvetica", 7.5); c.setFillColor(C_TEXT)
            c.drawString(fx+12, fy-10, val)

        # Save / Cancel
        c.setFillColor(C_PRIMARY)
        c.roundRect(fx+8, 3, 50, 14, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 7); c.setFillColor(white)
        c.drawCentredString(fx+33, 8, "Save")
        c.setFillColor(C_SURFACE); c.setStrokeColor(C_BORDER); c.setLineWidth(0.8)
        c.roundRect(fx+62, 3, 40, 14, 4, fill=1, stroke=1)
        c.setFont("Helvetica-Bold", 7); c.setFillColor(C_TEXT_SEC)
        c.drawCentredString(fx+82, 8, "Cancel")

# ── Page template ──────────────────────────────────────────────────────────────
def on_page(canv, doc):
    canv.saveState()
    # top rule
    canv.setStrokeColor(C_BORDER); canv.setLineWidth(0.4)
    canv.line(ML, H-MT+10, W-MR, H-MT+10)
    # header wordmark
    canv.setFont("Helvetica-Bold", 7.5); canv.setFillColor(C_PRIMARY)
    canv.drawString(ML, H-MT+14, "SUNDEVS")
    canv.setFont("Helvetica", 7.5); canv.setFillColor(C_TEXT_TER)
    canv.drawString(ML+50, H-MT+14, "UI Design Guidelines  ·  v1.0")
    # footer
    canv.line(ML, MB-8, W-MR, MB-8)
    canv.setFont("Helvetica", 7); canv.setFillColor(C_TEXT_TER)
    canv.drawString(ML, MB-16, "Sundevs Design System  ·  Satoshi / Lumo Tokens  ·  April 2026")
    canv.drawRightString(W-MR, MB-16, f"Page {doc.page}")
    canv.restoreState()

def on_cover(canv, doc):
    canv.saveState()
    # dark background
    canv.setFillColor(C_PRIMARY); canv.rect(0, 0, W, H, fill=1, stroke=0)
    # subtle grid
    canv.setStrokeColor(Color(1,1,1,0.03)); canv.setLineWidth(0.5)
    for gx in range(0, int(W), 40):
        canv.line(gx, 0, gx, H)
    for gy in range(0, int(H), 40):
        canv.line(0, gy, W, gy)
    # glow
    canv.setFillColor(Color(1,1,1,0.04))
    canv.ellipse(W*0.6, H*0.6, W*1.3, H*1.1, fill=1, stroke=0)

    # logo mark
    canv.setFillColor(white); canv.roundRect(ML, H-130, 36, 36, 7, fill=1, stroke=0)
    canv.setFillColor(C_PRIMARY); canv.setFont("Helvetica-Bold", 12)
    canv.drawCentredString(ML+18, H-118, "SD")

    # pill
    canv.setFillColor(Color(1,1,1,0.08)); canv.setStrokeColor(Color(1,1,1,0.12)); canv.setLineWidth(0.5)
    canv.roundRect(ML, H-175, 160, 18, 9, fill=1, stroke=1)
    canv.setFont("Helvetica-Bold", 7); canv.setFillColor(Color(1,1,1,0.7))
    canv.drawString(ML+12, H-165, "SUNDEVS PRODUCT DESIGN")

    # title
    canv.setFont("Helvetica-Bold", 52); canv.setFillColor(white)
    canv.drawString(ML, H-230, "UI Design")
    canv.setFillColor(Color(1,1,1,0.32))
    canv.drawString(ML, H-290, "Guidelines")

    # desc
    canv.setFont("Helvetica", 11); canv.setFillColor(Color(1,1,1,0.55))
    canv.drawString(ML, H-326, "A unified design language for building consistent,")
    canv.drawString(ML, H-342, "accessible, and refined product interfaces across")
    canv.drawString(ML, H-358, "the Sundevs platform.")

    # stats row
    stats = [("Satoshi","Primary typeface"),("3","Radius tokens"),("5","Spacing steps"),("12+","Color roles"),("4","Shadow levels")]
    canv.setStrokeColor(Color(1,1,1,0.07)); canv.setLineWidth(0.5)
    canv.line(ML, H-400, W-MR, H-400)
    sx = ML
    for val, lbl in stats:
        canv.setFont("Helvetica-Bold", 16); canv.setFillColor(white)
        canv.drawString(sx, H-424, val)
        canv.setFont("Helvetica", 8); canv.setFillColor(Color(1,1,1,0.38))
        canv.drawString(sx, H-436, lbl)
        sx += (W - ML - MR) / len(stats)

    # footer
    canv.line(ML, 50, W-MR, 50)
    canv.setFont("Helvetica", 8); canv.setFillColor(Color(1,1,1,0.25))
    canv.drawString(ML, 36, "Version 1.0  ·  Updated April 2026  ·  Built on Satoshi & Lumo Design Tokens")
    canv.restoreState()

# ── Helpers ────────────────────────────────────────────────────────────────────
def sp(pt=6): return Spacer(1, pt)
def hr(): return HRule()

def section_header(num, title, desc=None):
    elems = [
        sp(4),
        Paragraph(f'<font color="#AAAAAA" size="8">{str(num).zfill(2)}</font>  {title}', sSec),
        HRule(color=C_BORDER, thickness=0.5),
        sp(4),
    ]
    if desc:
        elems.append(Paragraph(desc, sBody))
        elems.append(sp(10))
    return elems

def table_style(header_bg=C_BG, row_alt=False):
    cmds = [
        ("BACKGROUND",    (0,0), (-1,0),  header_bg),
        ("FONTNAME",      (0,0), (-1,0),  "Helvetica-Bold"),
        ("FONTSIZE",      (0,0), (-1,0),  7.5),
        ("TEXTCOLOR",     (0,0), (-1,0),  C_TEXT_TER),
        ("FONTNAME",      (0,1), (-1,-1), "Helvetica"),
        ("FONTSIZE",      (0,1), (-1,-1), 8.5),
        ("TEXTCOLOR",     (0,1), (-1,-1), C_TEXT),
        ("ROWBACKGROUNDS",(0,1), (-1,-1), [C_SURFACE, C_BG] if row_alt else [C_SURFACE]),
        ("LINEBELOW",     (0,0), (-1,-2), 0.4, C_BORDER),
        ("TOPPADDING",    (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING",   (0,0), (-1,-1), 8),
        ("RIGHTPADDING",  (0,0), (-1,-1), 8),
        ("VALIGN",        (0,0), (-1,-1), "MIDDLE"),
        ("BOX",           (0,0), (-1,-1), 0.5, C_BORDER),
        ("ROWBACKGROUNDS",(0,0), (0,0),   [header_bg]),
    ]
    return TableStyle(cmds)

def dd_pair(topic, rule, donts, dos, dont_caption, do_caption):
    half = (CW - 8) / 2
    dont_rows = [[Paragraph("✕  DON'T", sDontH)]] + [[Paragraph(f"• {d}", sDontB)] for d in donts] + [[Paragraph(dont_caption, sCaption)]]
    do_rows   = [[Paragraph("✓  DO",    sDoH)]]   + [[Paragraph(f"• {d}", sDoB)] for d in dos]      + [[Paragraph(do_caption, sCaption)]]
    # pad to same length
    while len(dont_rows) < len(do_rows): dont_rows.insert(-1, [[Paragraph("", sDontB)]])
    while len(do_rows) < len(dont_rows): do_rows.insert(-1,   [[Paragraph("", sDoB)]])

    dont_inner = Table([[r[0]] for r in dont_rows], colWidths=[half-16],
        style=TableStyle([
            ("BACKGROUND", (0,0),(0,0),   Color(196/255,48/255,95/255,0.06)),
            ("BACKGROUND", (0,1),(0,-2),  Color(196/255,48/255,95/255,0.04)),
            ("BACKGROUND", (0,-1),(0,-1), Color(0,0,0,0)),
            ("TOPPADDING",    (0,0),(-1,-1), 5),
            ("BOTTOMPADDING", (0,0),(-1,-1), 4),
            ("LEFTPADDING",   (0,0),(-1,-1), 8),
            ("RIGHTPADDING",  (0,0),(-1,-1), 8),
            ("BOX",           (0,0),(-1,-1), 0.8, C_ERROR),
            ("LINEBELOW",     (0,0),(0,0),   0.4, C_ERROR),
        ]))
    do_inner = Table([[r[0]] for r in do_rows], colWidths=[half-16],
        style=TableStyle([
            ("BACKGROUND", (0,0),(0,0),   Color(7/255,122/255,71/255,0.06)),
            ("BACKGROUND", (0,1),(0,-2),  Color(7/255,122/255,71/255,0.04)),
            ("BACKGROUND", (0,-1),(0,-1), Color(0,0,0,0)),
            ("TOPPADDING",    (0,0),(-1,-1), 5),
            ("BOTTOMPADDING", (0,0),(-1,-1), 4),
            ("LEFTPADDING",   (0,0),(-1,-1), 8),
            ("RIGHTPADDING",  (0,0),(-1,-1), 8),
            ("BOX",           (0,0),(-1,-1), 0.8, C_SUCCESS),
            ("LINEBELOW",     (0,0),(0,0),   0.4, C_SUCCESS),
        ]))
    pair_table = Table([[dont_inner, do_inner]], colWidths=[half, half],
        style=TableStyle([("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),4),
                          ("TOPPADDING",(0,0),(-1,-1),0),("BOTTOMPADDING",(0,0),(-1,-1),0)]))
    return KeepTogether([
        Paragraph(topic, sSubSec),
        sp(3),
        Paragraph(rule, sBody),
        sp(6),
        pair_table,
        sp(14),
    ])

# ── Build story ────────────────────────────────────────────────────────────────
story = []

# ── 01 Color System ────────────────────────────────────────────────────────────
story += section_header(1, "Color System",
    "Colors are defined as semantic tokens — always use token names in code, never raw values. "
    "This ensures global changes propagate consistently and themes can be swapped without code changes.")

color_groups = [
    {
        "title": "Brand / Primary",
        "desc": "The dark navy is the cornerstone of all primary interactions.",
        "swatches": [
            {"name":"Primary",          "hex":"#1D2534",           "role":"Primary buttons, nav bg, headings"},
            {"name":"Primary Hover",    "hex":"#2A3550",           "role":"Hover & active states"},
            {"name":"Primary Soft",     "hex":"rgba(29,37,52,0.08)","role":"Subtle fills, hover bg"},
            {"name":"Primary Contrast", "hex":"#FFFFFF",           "role":"Text on primary backgrounds","border":True},
        ]
    },
    {
        "title": "Semantic",
        "desc": "Semantic colors communicate state and outcome. Always pair filled with soft variants.",
        "swatches": [
            {"name":"Error",        "hex":"#C4305F",                  "role":"Destructive actions"},
            {"name":"Error Soft",   "hex":"rgba(196,48,95,0.13)",     "role":"Error background fill"},
            {"name":"Success",      "hex":"#077A47",                  "role":"Completion, confirmation"},
            {"name":"Success Soft", "hex":"rgba(7,122,71,0.14)",      "role":"Success background fill"},
            {"name":"Warning",      "hex":"#FFCC00",                  "role":"Caution, advisory"},
            {"name":"Warning Soft", "hex":"rgba(255,204,0,0.25)",     "role":"Warning background fill"},
        ]
    },
    {
        "title": "Neutral",
        "desc": "All neutrals derive from the primary color at varying opacity — harmonious and brand-aligned.",
        "swatches": [
            {"name":"Background",     "hex":"#EEF0F5",              "role":"Page / app background"},
            {"name":"Surface",        "hex":"#FFFFFF",              "role":"Cards, panels, modals","border":True},
            {"name":"Text Primary",   "hex":"rgba(29,37,52,0.98)",  "role":"Body text, headings"},
            {"name":"Text Secondary", "hex":"rgba(29,37,52,0.65)",  "role":"Labels, supporting text"},
            {"name":"Text Tertiary",  "hex":"rgba(29,37,52,0.45)",  "role":"Placeholders, captions"},
            {"name":"Text Disabled",  "hex":"rgba(29,37,52,0.28)",  "role":"Disabled element text"},
            {"name":"Border",         "hex":"rgba(29,37,52,0.10)",  "role":"Dividers, card outlines"},
            {"name":"Border Strong",  "hex":"rgba(29,37,52,0.20)",  "role":"Input borders, emphasis"},
        ]
    },
]

for group in color_groups:
    story.append(Paragraph(group["title"], sSubSec))
    story.append(sp(2))
    story.append(Paragraph(group["desc"], sBody))
    story.append(sp(8))
    story.append(SwatchRow(group["swatches"], cols=4))
    story.append(sp(16))

# ── 02 Backgrounds ─────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(2, "Backgrounds & Gradients",
    "The page background uses a three-layer fixed gradient system derived from the Vaadin Lumo design tokens. "
    "The dark theme is directly inspired by Starpass (Vaadin's flagship admin demo) using deep navy hues "
    "(hsl 214-220, 22-35% saturation) layered with subtle radial glows.")

grad_data = [
    ["Layer","Name","Value","Description"],
    ["grad3","Top-right glow","radial-gradient(83% 132% at 76% 20%…)","Soft white bloom fading in top-right corner"],
    ["grad2","Bottom-left fill","radial-gradient(50% 80% at 25% 70%…)","Periwinkle-blue depth at 40% opacity"],
    ["grad1","Directional sweep","linear-gradient(to bottom right…)","Pale ice-blue (#EFF3FA) to cool mist (#E7F1F3)"],
    ["base","Solid fallback","rgb(221,227,238)","Shown if gradients fail or in forced-colors mode"],
]
story.append(Paragraph("Light Mode — Gradient Layers (stacked, front to back)", sLabel))
story.append(sp(4))
t = Table(grad_data, colWidths=[35,90,175,CW-35-90-175])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(16))

dark_data = [
    ["Layer","Name","Value","Description"],
    ["grad3","Top-right vignette","radial-gradient(83% 132% at 76% 20%…)","Deep black vignette deepening top-right corner"],
    ["grad2","Bottom-left depth","radial-gradient(50% 80% at 25% 70%…)","Dark navy-blue radial at 40% opacity"],
    ["grad1","Directional sweep","linear-gradient(to bottom right…)","Near-black navy (#12151C) to deep ink (#0B0F13)"],
    ["base","Solid fallback","rgb(22,26,34)","Dark navy fallback — hsl(220, 22%, 11%)"],
]
story.append(Paragraph("Dark Mode — Gradient Layers (stacked, front to back)", sLabel))
story.append(sp(4))
t2 = Table(dark_data, colWidths=[35,90,175,CW-35-90-175])
t2.setStyle(table_style(row_alt=True))
story.append(t2)
story.append(sp(16))

token_data = [
    ["Token","Applied to","Notes"],
    ["--bg","<html> element","background-attachment: fixed, stays anchored during scroll"],
    ["--view-background","Cards, panels, dialogs","Semi-transparent, layers over --bg for depth"],
    ["--view-glow","View-level highlight","Radial glow positioned at top-center of each panel"],
]
story.append(Paragraph("CSS Tokens", sLabel))
story.append(sp(4))
t3 = Table(token_data, colWidths=[110,120,CW-110-120])
t3.setStyle(table_style(row_alt=True))
story.append(t3)

# ── 03 Typography ──────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(3, "Typography",
    "Satoshi is chosen for its geometric precision, wide weight range, and distinctive character — "
    "qualities that balance authority with approachability. Use weight and size to create hierarchy, "
    "never relying on color alone.")

type_data = [["Scale","px","rem","Weight","Usage"]]
type_rows = [
    ("XXXL","32px","2rem","800–900","Display / hero titles"),
    ("XXL", "24px","1.5rem","700–800","Section headings, modal titles"),
    ("XL",  "20px","1.25rem","600–700","Card headings, sub-sections"),
    ("L",   "17px","1.0625rem","500–600","Large body, emphasized text"),
    ("M",   "15px","0.9375rem","400–500","Body text — default"),
    ("S",   "14px","0.875rem","400–500","Labels, helper text"),
    ("XS",  "12px","0.75rem","400–700","Captions, badges, metadata"),
]
for row in type_rows: type_data.append(list(row))
t = Table(type_data, colWidths=[40,40,60,60,CW-200])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(16))

# Type specimen
story.append(Paragraph("Type Specimen", sSubSec))
story.append(sp(8))
specimen_sizes = [(32,"800","Display Heading"), (24,"700","Section Heading"),
                  (17,"500","Large Body Text"), (12,"400","Caption / Metadata")]
for sz, wt, lbl in specimen_sizes:
    p = Paragraph(f'<font size="{min(sz,22)}" color="#1D2534"><b>{lbl}</b></font>  '
                  f'<font size="7" color="#999">{sz}px · {wt}</font>', sBody)
    story.append(p)
    story.append(sp(6))

# ── 04 Spacing ─────────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(4, "Spacing",
    "A five-step spacing scale derived from a 4px base unit. Always use tokens — "
    "never hardcode pixel values in component code.")

spacing_data = [["Token","px","rem","Visual","Usage"]]
bar_max = 100
for item in [("XS","4px","0.25rem",8,"Icon gap, inline tight"),
             ("S","8px","0.5rem",18,"Between related elements"),
             ("M","16px","1rem",40,"Default padding, gaps"),
             ("L","24px","1.5rem",60,"Card padding, section gaps"),
             ("XL","40px","2.5rem",90,"Major layout spacing")]:
    spacing_data.append([item[0], item[1], item[2],
        Table([[""]], colWidths=[bar_max*item[3]//100],
              style=TableStyle([("BACKGROUND",(0,0),(0,0),C_PRIMARY),
                                ("ROWHEIGHT",(0,0),(0,0),8),
                                ("TOPPADDING",(0,0),(-1,-1),0),
                                ("BOTTOMPADDING",(0,0),(-1,-1),0),
                                ("LEFTPADDING",(0,0),(-1,-1),0),
                                ("RIGHTPADDING",(0,0),(-1,-1),0)])),
        item[4]])
t = Table(spacing_data, colWidths=[35,35,50,bar_max,CW-35-35-50-bar_max])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(16))

usage_rules = [
    ["Context","Token","px","Note"],
    ["Section to section","--sp-xl","40px","Vertical gap between major content blocks"],
    ["Card to card","--sp-m","16px","Gap between sibling cards in a grid"],
    ["Inside card padding","--sp-l","24px","Consistent internal padding for all cards"],
    ["Form field rows","--sp-m","16px","Vertical gap between input rows"],
    ["Inline element gap","--sp-s","8px","Between icon and label, badge and text"],
]
t2 = Table(usage_rules, colWidths=[130,80,40,CW-250])
t2.setStyle(table_style(row_alt=True))
story.append(t2)

# ── 05 Border Radius ───────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(5, "Border Radius",
    "Four tokens cover all radius needs. Outer containers always have a larger or equal radius "
    "to inner elements. Never use arbitrary pixel values.")

radii_data = [["Token","Name","Value","Used for"]]
for r in [("--r-s","Small","5px","Badges, chips, tags"),
          ("--r-m","Medium","7px","Buttons, inputs, selects"),
          ("--r-l","Large","12px","Cards, panels, modals"),
          ("--r-full","Full","999px","Pills, avatars, toggles")]:
    radii_data.append(list(r))
t = Table(radii_data, colWidths=[80,70,60,CW-210])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(14))
story.append(RadiusDemo([
    {"name":"Small","value":"5px"},{"name":"Medium","value":"7px"},
    {"name":"Large","value":"12px"},{"name":"Full","value":"999px"},
]))

# ── 06 Shadows ─────────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(6, "Shadows",
    "All shadows use a single hue derived from the primary color. "
    "Two-layer shadows (offset + spread) create natural depth on white surfaces.")

shadow_table_data = [["Level","Used for","CSS Value"]]
for s in [("XS","Hover lift, tooltips","0 1px 4px -1px rgba(29,37,52,0.18)"),
          ("S","Dropdowns, popovers","0 2px 8px -1px rgba(29,37,52,0.14), 0 4px 16px -4px rgba(29,37,52,0.08)"),
          ("M","Cards, dialogs","0 4px 16px -2px rgba(29,37,52,0.16), 0 12px 32px -8px rgba(29,37,52,0.10)"),
          ("L","Modals, overlays","0 8px 32px -4px rgba(29,37,52,0.20), 0 24px 56px -16px rgba(29,37,52,0.14)")]:
    shadow_table_data.append(list(s))
t = Table(shadow_table_data, colWidths=[35,100,CW-135])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(14))
story.append(ShadowDemo([{"name":"XS","use":"Hover lift"},{"name":"S","use":"Dropdowns"},
                         {"name":"M","use":"Cards"},{"name":"L","use":"Modals"}]))

# ── 07 Component Sizes ─────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(7, "Component Sizes",
    "A unified height scale for all interactive controls — buttons, inputs, selects, and toggles. "
    "Using size tokens ensures consistent touch targets (minimum 30px) and visual alignment.")

size_data = [["Token","px","rem","Used for"]]
for s in [("--sz-xs","26px","1.625rem","Compact/dense UI, tight lists"),
          ("--sz-s","30px","1.875rem","Secondary actions, small controls"),
          ("--sz-m","34px","2.125rem","Default — buttons, inputs, selects"),
          ("--sz-l","40px","2.5rem","Prominent actions, search bars"),
          ("--sz-xl","48px","3rem","Hero CTAs, key actions")]:
    size_data.append(list(s))
t = Table(size_data, colWidths=[70,45,65,CW-180])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(14))
story.append(SizeScaleBar([
    {"tag":"XS","px":"26px"},{"tag":"S","px":"30px"},{"tag":"M","px":"34px"},
    {"tag":"L","px":"40px"},{"tag":"XL","px":"48px"}]))

# ── 08 Buttons ─────────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(8, "Buttons",
    "The button hierarchy — Primary > Secondary > Tertiary — reflects decreasing visual weight. "
    "Place at most one Primary button per view. Use Error and Success variants only for "
    "confirming irreversible or critical actions.")

story.append(ButtonDemo([
    {"label":"Primary"},{"label":"Secondary"},{"label":"Tertiary"},
    {"label":"Error"},{"label":"Success"}
]))
story.append(sp(14))

btn_data = [["Variant","Style","When to use","Never"]]
for b in [
    ("Primary","Filled navy, white text","Main CTA, one per view","Multiple per screen"),
    ("Secondary","White bg, navy border + text","Alternative action","As the only button"),
    ("Tertiary","Soft gray bg","Low emphasis, inline","Primary actions"),
    ("Error","Filled red, white text","Destructive / irreversible","Everyday actions"),
    ("Success","Filled green, white text","Confirm / complete","Ambiguous completion"),
]:
    btn_data.append(list(b))
t = Table(btn_data, colWidths=[65,115,145,CW-325])
t.setStyle(table_style(row_alt=True))
story.append(t)

# ── 09 Input Fields ────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(9, "Input Fields",
    "Inputs use a 1.5px border at border-radius M (7px). Focus states show a 3px offset ring "
    "in primary color. Error states shift border color to semantic error. "
    "Never rely only on color to indicate error — pair with an error message.")

story.append(InputDemo())
story.append(sp(14))

input_rules = [
    ["State","Border","Background","Notes"],
    ["Default","1.5px Border Strong","Surface","Helper text below at Text Tertiary"],
    ["Focused","1.5px Primary + ring","Surface","3px focus ring at 8% primary opacity"],
    ["Error","1.5px Error","Surface","Must include icon + message — never color alone"],
    ["Disabled","1px Border","Muted bg 50%","Opacity 0.38–0.45, pointer-events: none"],
]
t = Table(input_rules, colWidths=[60,95,90,CW-245])
t.setStyle(table_style(row_alt=True))
story.append(t)

# ── 10 Badges ──────────────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(10, "Badges",
    "Badges label status, category, or count. Use soft badges in most contexts — "
    "reserve filled badges for high-visibility or standalone contexts. "
    "Always use uppercase text and limit to 1–2 words.")

story.append(BadgeDemo())
story.append(sp(14))

badge_rules = [
    ["Variant","Background","Border","Text","When"],
    ["Soft Default","Surface","Border Strong","Text Secondary","Neutral, informational"],
    ["Soft Success","Success 14%","Success","Success","Active, confirmed"],
    ["Soft Error","Error 13%","Error","Error","Failed, blocked"],
    ["Soft Warning","Warning 25%","Warning","Warning Text","Caution, needs attention"],
    ["Filled Primary","Primary","none","White","High authority, standalone"],
    ["Filled Success","Success","none","White","Confirmed milestone"],
    ["Filled Error","Error","none","White","Critical alert"],
]
t = Table(badge_rules, colWidths=[85,90,75,85,CW-335])
t.setStyle(table_style(row_alt=True))
story.append(t)

# ── 11 Notifications ───────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(11, "Notifications",
    "Notifications surface system feedback. Inline notifications appear inside content areas. "
    "Toast notifications appear in the top-right corner for transient global feedback.")

notif_data = [
    ["Type","Placement","Duration","Colour","Use for"],
    ["Info","Inline / Toast","Manual dismiss","Primary Soft","Neutral status, tips, updates"],
    ["Success","Toast (top-right)","4 seconds","Success Soft","Action confirmed, save complete"],
    ["Warning","Inline","Manual dismiss","Warning Soft","Risk, missing info, caution needed"],
    ["Error","Inline (near field)","Manual dismiss","Error Soft","Validation fail, destructive action"],
]
t = Table(notif_data, colWidths=[55,90,75,80,CW-300])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(14))

rules = [
    ("Always include an icon","The icon reinforces the semantic meaning independently of color — critical for colorblind users."),
    ("Lead with the outcome","Start the message with what happened: 'Changes saved' not 'The system has processed your request'."),
    ("Pair error with action","Every error notification should tell the user what to do next. Never display a naked error code."),
    ("Never auto-dismiss errors","Only success and info toasts may disappear automatically. Errors and warnings require manual dismissal."),
]
rule_data = [["Rule","Guidance"]] + [[r,g] for r,g in rules]
t2 = Table(rule_data, colWidths=[130, CW-130])
t2.setStyle(table_style(row_alt=True))
story.append(t2)

# ── 12 Grids & Layouts ─────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(12, "Grids & Layouts",
    "All layouts use a 12-column grid with token-based gutters. "
    "Choose a layout pattern based on content density, not personal preference.")

col_data = [
    ["Span","Columns","Use Case"],
    ["Full width","12 / 12","Tables, dashboards, full-bleed content"],
    ["Three-quarter","9 / 12","Main content area with narrow sidebar"],
    ["Two-thirds","8 / 12","Article body, form sections"],
    ["Half","6 / 12","Side-by-side cards, split views"],
    ["One-third","4 / 12","Feature cards, stat blocks"],
    ["Quarter","3 / 12","Narrow sidebars, icon tiles"],
]
t = Table(col_data, colWidths=[100,80,CW-180])
t.setStyle(table_style(row_alt=True))
story.append(t)
story.append(sp(16))

layout_data = [
    ["Pattern","Sidebar","Content","Best for"],
    ["Full Width","—","12 cols","Admin tables, data-heavy dashboards"],
    ["Sidebar + Content","3 cols","9 cols","Navigation-heavy management UIs"],
    ["Split","6 cols","6 cols","Master-detail, comparison views"],
    ["Content + Detail","8 cols","4 cols","Docs, content with auxiliary info"],
]
t2 = Table(layout_data, colWidths=[100,60,60,CW-220])
t2.setStyle(table_style(row_alt=True))
story.append(t2)

# ── 13 CRUD / Data Tables ──────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(13, "CRUD / Data Tables",
    "The master-detail layout pairs a scrollable data table with a contextual edit form. "
    "Clicking any row loads its values into the form panel. "
    "This pattern is used across all admin and management views in the Sundevs platform.")

employees = [
    {"firstName":"Eula","lastName":"Lane","email":"eula.lane@jigrormo.ye","phone":"(762) 526-5961","occupation":"Insurance Clerk","role":"Internal"},
    {"firstName":"Barry","lastName":"Rodriquez","email":"barry.rodriquez@zun.mm","phone":"(267) 955-5124","occupation":"Mortarman","role":"External"},
    {"firstName":"Eugenia","lastName":"Selvi","email":"eugenia.selvi@capfad.vn","phone":"(680) 368-2192","occupation":"Beer Coil Cleaner","role":"External"},
    {"firstName":"Alejandro","lastName":"Miles","email":"alejandro.miles@dec.bn","phone":"(281) 301-2039","occupation":"Scale Attendant","role":"Internal"},
    {"firstName":"Cora","lastName":"Tesi","email":"cora.tesi@bivo.yt","phone":"(600) 616-7955","occupation":"Clinical Audiologist","role":"Internal"},
    {"firstName":"Marguerite","lastName":"Ishii","email":"marguerite.ishii@judbilo.gn","phone":"(882) 813-1374","occupation":"Parking Meter Collector","role":"External"},
]
story.append(CRUDDemo(employees))
story.append(sp(14))

crud_rules = [
    ["Rule","Detail"],
    ["Always show a selected state","Highlight the active row with --color-primary-10 background so users know which record they are editing."],
    ["Sticky column headers","Keep headers visible on scroll using position: sticky so column context is never lost in long lists."],
    ["Form mirrors table columns","The edit form should expose exactly the same fields shown in the table, plus any additional detail fields."],
    ["Inline validation on blur","Validate each field when the user leaves it, not on submit. Show the error message below the field immediately."],
    ["Empty state required","When no row is selected, the form panel must show a clear empty state — never blank white space."],
]
t = Table(crud_rules, colWidths=[130, CW-130])
t.setStyle(table_style(row_alt=True))
story.append(t)

# ── 14 Do's & Don'ts ──────────────────────────────────────────────────────────
story.append(PageBreak())
story += section_header(14, "Do's and Don'ts",
    "Concrete examples of correct and incorrect usage. Follow these patterns to maintain visual "
    "consistency, accessibility, and interaction quality across all Sundevs product surfaces.")

story.append(dd_pair(
    "Icons and Visual Indicators",
    "Use flat, single-color icons from the Vaadin icon set. Avoid colorful emoji characters in UI elements.",
    ["🟢 Online  ✅ Task complete  🔴 Error occurred","Emoji render at different sizes across OS versions","No consistent sizing or color control"],
    ["● Online  ● Task complete  ● Error occurred","Flat semantic-color dots — sharp, consistent, scalable","Full control over size and color via CSS tokens"],
    "Colorful emoji: inconsistent rendering, no size control",
    "Flat semantic dots: sharp, consistent, scalable"
))

story.append(dd_pair(
    "Action Buttons and Progressive Disclosure",
    "Expose at most two actions prominently. Group secondary and destructive actions under a contextual overflow menu.",
    ["Edit · Share · Archive · Export · Duplicate · Delete","Six visible actions overwhelm — user cannot identify primary task","Destructive action (Delete) at same visual weight as Edit"],
    ["Save changes  ···  (overflow: Share, Archive, Export…)","One primary CTA, secondary actions in overflow","Destructive action behind confirmation dialog"],
    "Too many primary-level buttons: hierarchy collapses",
    "One CTA + overflow: clear primary action, safe destructive path"
))

story.append(dd_pair(
    "Text Punctuation in UI Copy",
    "Use standard punctuation: commas, colons, and semicolons. Never use em dash characters (\\u2014) in visible UI text.",
    ["Search the list \\u2014 then filter by date \\u2014 then export","Select a file \\u2014 any format \\u2014 and upload"],
    ["Search the list, filter by date, then export","Select a file (any format is supported) and upload","Configure settings, save, then restart the service"],
    "Em dashes are hard to type and render inconsistently across platforms",
    "Comma-separated flow reads naturally and looks professional"
))

story.append(dd_pair(
    "Pure Black and White",
    "Never use #000000 or #FFFFFF directly. Pure extremes cause eye strain. Use brand-derived near-black and near-white tokens.",
    ["#000000 background with #FFFFFF text — harsh and unbranded","#FFFFFF surface with #000000 text — no warmth or brand character"],
    ["#1D2534 (near-black) — warm, authoritative, on-brand","#EEF0F5 (near-white) — cool, airy, brand-aligned"],
    "Pure extremes feel harsh, unbranded, and cause eye strain",
    "Near-black and cool near-white feel crafted and reduce fatigue"
))

story.append(dd_pair(
    "Font Weight Hierarchy",
    "Use at most two font weights in a single content block. Reserve 700+ for primary headings and critical labels only.",
    ["900 heading + 800 label + 700 body + 600 caption","Four competing weights — no clear hierarchy"],
    ["800 heading + 400 body + 400 caption (tertiary color)","Two weights only — weight signals heading, color signals hierarchy"],
    "Four different weights: everything competes, nothing stands out",
    "Two weights: bold heading, regular body — clean and scannable"
))

story.append(dd_pair(
    "Disabled Element Visibility",
    "Disabled elements must remain visible and recognizable. Aim for at least 3:1 contrast against the background.",
    ["Near-invisible button: rgba(29,37,52,0.03) background","User cannot tell the element exists or why it is unavailable"],
    ["Button at 38% opacity — shape and label still visible","38–45% opacity preserves form while signalling unavailability"],
    "Near-invisible disabled states leave users confused",
    "38–45% opacity: recognizable but clearly unavailable"
))

story.append(dd_pair(
    "Border Radius Consistency",
    "Only use the four defined radius tokens (5px, 7px, 12px, 9999px). Never apply a larger radius to an inner element than its container.",
    ["Modal: 3px, Button inside: 20px, Input inside: 0px","Arbitrary, inconsistent radii make UI feel unplanned"],
    ["Modal: 12px (--r-l), Button: 7px (--r-m), Badge: 5px (--r-s)","Tokens scale correctly — outer always >= inner"],
    "Arbitrary radii: fragmented, unplanned appearance",
    "Token-based radii: coherent, predictable, brand-consistent"
))

story.append(dd_pair(
    "Form Error States",
    "Never rely on color alone to communicate errors. Pair the error border with an icon and a plain-language message.",
    ["Red border with no message or icon","User cannot tell what is wrong or how to fix it"],
    ["Red border + warning icon + 'Please enter a valid email address'","Border, icon, and message together: scannable and actionable"],
    "Color alone: not accessible, gives no actionable guidance",
    "Border + icon + message: accessible, clear, immediately actionable"
))

# ── Build PDF ──────────────────────────────────────────────────────────────────
class SundevsDoc(SimpleDocTemplate):
    def __init__(self, filename):
        super().__init__(filename,
            pagesize=A4,
            leftMargin=ML, rightMargin=MR,
            topMargin=MT+10, bottomMargin=MB+10,
            title="Sundevs UI Design Guidelines",
            author="Sundevs",
            subject="UI Design Guidelines v1.0",
        )
        self._is_cover = True

    def handle_pageBegin(self):
        super().handle_pageBegin()

    def afterPage(self):
        pass

# Build with cover page first, then content
doc = SundevsDoc(OUT)

def build_doc(story):
    frames_used = [0]
    def page_fn(canv, doc):
        if doc.page == 1:
            on_cover(canv, doc)
        else:
            on_page(canv, doc)
    doc.build([PageBreak()] + story, onFirstPage=on_cover, onLaterPages=on_page)

build_doc(story)
print(f"PDF saved: {OUT}")
print(f"Pages: done")
