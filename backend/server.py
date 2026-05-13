from fastapi import FastAPI, APIRouter, HTTPException, Depends, Response
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta, timezone
import os
import logging
import uuid
import smtplib
import ssl
import asyncio
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from email.utils import formataddr
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional

from seed_data import DEFAULT_FAQS, DEFAULT_EMAIL_TEMPLATES
from seed_faqs_extended import EXTENDED_FAQS
from seed_faqs_part2 import EXTENDED_FAQS_2
from qr_invoice import build_invoice_pdf

ALL_DEFAULT_FAQS = DEFAULT_FAQS + EXTENDED_FAQS + EXTENDED_FAQS_2

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# ----------------------------------------------------------------------------
# Setup
# ----------------------------------------------------------------------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

SECRET_KEY = os.environ.get("JWT_SECRET", "redwork-ch-super-secret-change-in-prod-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

ADMIN_USER = os.environ.get("ADMIN_USERNAME", "admin")
ADMIN_PASS = os.environ.get("ADMIN_PASSWORD", "Blevh4np1@@")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/admin/login", auto_error=False)

app = FastAPI(title="redwork.ch API")
api_router = APIRouter(prefix="/api")

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")


# ----------------------------------------------------------------------------
# Models
# ----------------------------------------------------------------------------
def now_utc():
    return datetime.now(timezone.utc)


class LoginIn(BaseModel):
    username: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ----- Quote (Angebot einholen) -----
class QuoteIn(BaseModel):
    fullName: str
    email: EmailStr
    phone: Optional[str] = ""
    company: Optional[str] = ""
    serviceType: str
    projectDetails: str
    budget: str
    timeline: str
    contactMethod: str = "email"
    contactTime: str = "any"


class Quote(QuoteIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"  # new | in_progress | done | rejected
    createdAt: datetime = Field(default_factory=now_utc)


class QuoteUpdate(BaseModel):
    status: Optional[str] = None


# ----- Contact -----
class ContactIn(BaseModel):
    fullName: str
    email: EmailStr
    phone: Optional[str] = ""
    subject: str
    message: str


class Contact(ContactIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"
    createdAt: datetime = Field(default_factory=now_utc)


class ContactReplyIn(BaseModel):
    subject: str
    message: str


class ContactReply(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contactId: str
    subject: str
    message: str
    sentBy: str = "admin"
    emailSent: bool = False
    emailError: Optional[str] = None
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Project -----
class ProjectIn(BaseModel):
    title: str
    category: str
    img: str
    description: Optional[str] = ""
    url: Optional[str] = ""
    order: int = 0


class Project(ProjectIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Blog -----
class BlogIn(BaseModel):
    title: str
    category: str
    img: str
    excerpt: Optional[str] = ""
    content: Optional[str] = ""
    date: str
    order: int = 0


class Blog(BlogIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Testimonial -----
class TestimonialIn(BaseModel):
    name: str
    company: Optional[str] = ""
    text: str
    rating: int = 5
    order: int = 0


class Testimonial(TestimonialIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Service -----
class ServiceIn(BaseModel):
    title: str
    desc: str
    icon: str = "Smartphone"
    side: str = "left"
    order: int = 0


class Service(ServiceIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Site Settings -----
class HeroSlide(BaseModel):
    highlight: str
    word: str


class StatItem(BaseModel):
    number: str
    suffix: str = ""
    label: str


class SiteSettings(BaseModel):
    # Hero subtitle (use <y>...</y> to mark yellow highlights)
    heroSubtitle: str = (
        "Mit der <y>preisgekrönten</y> Webdesign- und Software-Agentur entdecken Sie\n"
        "die <y>Weltklasse-Standards</y> auf Ihrer Website!"
    )
    heroTagline: str = "Wir sind anders, seien Sie auch anders."
    heroSlides: List[HeroSlide] = [
        HeroSlide(highlight="Unternehmens", word="Webdesign"),
        HeroSlide(highlight="E-Commerce", word="Webdesign"),
        HeroSlide(highlight="Persönliches", word="Webdesign"),
        HeroSlide(highlight="Produkt", word="Webdesign"),
        HeroSlide(highlight="Reise", word="Webdesign"),
        HeroSlide(highlight="Stiftung", word="Webdesign"),
    ]
    # Badge (12 Monate Support)
    badgeEnabled: bool = True
    badgeNumber: str = "12"
    badgeUnit: str = "MONATE"
    badgeText1: str = "kostenloser"
    badgeText2: str = "Support"
    badgeFooter1: str = "für unsere Kunden"
    badgeFooter2: str = "inklusive!"
    # Buttons
    btnContactSmall: str = "Fragen Sie uns ?"
    btnContactLarge: str = "Schreiben Sie uns"
    btnQuoteSmall: str = "Haben Sie ein Projekt ?"
    btnQuoteLarge: str = "Angebot einholen"
    # Partner bar
    partners: List[str] = [
        "GOOGLE PARTNER", "BING ADS", "YANDEX PARTNER",
        "MICROSOFT GOLD PARTNER", "ADOBE SOLUTION PARTNER",
    ]
    # Rating
    ratingStars: str = "★★★★★"
    ratingText: str = "Sehen Sie sich unsere <b>168 Bewertungen</b> an !"
    # Stats bar
    stats: List[StatItem] = [
        StatItem(number="61.300.000", suffix="+", label="Geschriebene Codezeilen"),
        StatItem(number="415.000", suffix="+", label="Einzigartige Webseiten"),
        StatItem(number="860", suffix="+", label="Abgeschlossene Projekte"),
        StatItem(number="2.100", suffix="+", label="Zufriedene Kunden"),
    ]
    # Header / Navigation
    navItems: List[dict] = [
        {"label": "start", "href": "#top"},
        {"label": "leistungen", "href": "#leistungen"},
        {"label": "projekte", "href": "#projekte"},
        {"label": "blog", "href": "#blog"},
        {"label": "über uns", "href": "#ueber"},
        {"label": "kontakt", "href": "#kontakt"},
    ]
    # HowWeWork section
    howWeWorkTitle: str = "Wie wir arbeiten"
    howWeWorkSubtitle: str = "Unser bewährter 6-Schritte-Prozess für Ihren Projekterfolg"
    workSteps: List[dict] = [
        {"color": "#2196F3", "title": "Planung", "desc": "Der Wunsch des Projektinhabers wird gründlich analysiert; basierend auf Erwartungen und Zielen wird mit der Umsetzung begonnen.", "icon": "presentation"},
        {"color": "#FF6B35", "title": "Visuelles Design", "desc": "Allgemeines Konzeptdesign und Unterseitenlayouts werden festgelegt, grafisches Design und Skelettstruktur werden erstellt.", "icon": "palette"},
        {"color": "#22C55E", "title": "Programmierung", "desc": "Code-Entwicklung, Anpassung der Codestruktur an das Design, Dateneingabe und Implementierung werden durchgeführt.", "icon": "code"},
        {"color": "#EF4444", "title": "SEO-Optimierung", "desc": "On-Page- und Off-Page-Optimierung des Projekts wird durchgeführt, um die besten Ergebnisse zu erzielen.", "icon": "rocket"},
        {"color": "#A855F7", "title": "Tests & Qualität", "desc": "Umfassende Tests auf allen Geräten, Browsern und Bildschirmgrössen, um eine fehlerfreie Erfahrung zu gewährleisten.", "icon": "shield-check"},
        {"color": "#06B6D4", "title": "Veröffentlichung", "desc": "Das Projekt wird auf den Live-Server übertragen, Domain und Hosting werden konfiguriert und die Website wird live geschaltet.", "icon": "globe"},
    ]
    # Features section
    featuresTitle: str = "Unsere Stärken"
    featuresSubtitle: str = "Was uns als Agentur einzigartig macht"
    features: List[dict] = [
        {"title": "Originelles Design", "desc": "Wir gestalten Ihre Website mit ungewöhnlichem, völlig anderem Originaldesign und einzigartigem Inhalt."},
        {"title": "Vollständige Mobile-Kompatibilität", "desc": "Mit responsivem Code stellen wir sicher, dass Ihre Website auf allen Geräten einwandfrei aussieht."},
        {"title": "Sauberer Code", "desc": "Im Gegensatz zu komplizierten Codes auf Ihrer Website schreiben wir sehr einfachen und webfreundlichen Code."},
        {"title": "Geschwindigkeitsvorteil", "desc": "Mit der modernsten und schnellsten Programmierinfrastruktur bieten wir Geschwindigkeit, die Sie zufrieden stellt."},
        {"title": "Web-Optimierung", "desc": "Damit sich die Suchmaschinen Ihrer Website nähern, bieten wir technische Optimierung."},
        {"title": "SEO-Integration", "desc": "Wir integrieren grundlegende SEO-Regeln in Ihre Website und sorgen für bessere Rankings in Suchmaschinen."},
    ]
    # WhyUs section
    whyUsTitle: str = "Warum redwork.ch?"
    whyUsSubtitle: str = "12 starke Gründe, die uns zur richtigen Wahl machen"
    reasons: List[dict] = []
    # Promo Video
    promoVideoUrl: str = ""
    promoVideoTitle: str = "Lernen Sie uns in 90 Sekunden kennen"
    promoVideoSubtitle: str = "Ein kurzer Einblick in unsere Arbeitsweise"
    # Footer
    footerAbout: str = "redwork.ch ist Ihre Schweizer Premium-Agentur für Webdesign, Software-Entwicklung, SEO und digitales Marketing."
    footerAddress: str = "Bahnhofstrasse 1, 8001 Zürich, Schweiz"
    footerPhone: str = "+41 44 000 00 00"
    footerEmail: str = "info@redwork.ch"
    footerLinks: List[str] = [
        "Unternehmens-Webdesign", "AMP-Webdesign", "Persönliche Website", "Produktwebsite",
        "E-Commerce-Website", "Reise & Organisation", "Stiftung & Verein", "Web-Software",
        "Web-Beratung", "Social-Media-Beratung", "Logo-Design", "Corporate Identity",
        "Suchmaschinenoptimierung", "Social-Media-Werbung", "Google Adwords", "Marken & Patentregistrierung",
    ]
    footerCopyright: str = "© 2026 redwork.ch – Alle Rechte vorbehalten"
    footerSocial: dict = {"facebook": "", "instagram": "", "linkedin": "", "twitter": "", "youtube": ""}


# ----- FAQ -----
class FAQIn(BaseModel):
    category: str
    question: str
    answer: str
    order: int = 0
    published: bool = True


class FAQ(FAQIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Email Template -----
class EmailTemplateIn(BaseModel):
    name: str
    category: Optional[str] = "Allgemein"
    subject: str
    body: str
    order: int = 0


class EmailTemplate(EmailTemplateIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Invoice Settings -----
class InvoiceSettings(BaseModel):
    companyName: str = ""
    companyStreet: str = ""
    companyZip: str = ""
    companyCity: str = ""
    companyCountry: str = "CH"
    companyVat: str = ""
    companyEmail: str = ""
    companyPhone: str = ""
    iban: str = ""
    currency: str = "CHF"
    defaultVatRate: float = 8.1
    paymentTerms: str = "Zahlbar innert 30 Tagen via beigefügtem QR-Code."
    nextInvoiceNumber: int = 1
    invoicePrefix: str = "RW-"
    language: str = "de"


# ----- Company (multi-tenant invoicing) -----
class CompanyIn(BaseModel):
    name: str
    street: str = ""
    zip: str = ""
    city: str = ""
    country: str = "CH"
    vat: str = ""
    email: str = ""
    phone: str = ""
    website: str = ""
    iban: str = ""
    currency: str = "CHF"
    defaultVatRate: float = 8.1
    paymentTerms: str = "Zahlbar innert 30 Tagen via beigefügtem QR-Code."
    nextInvoiceNumber: int = 1
    nextOfferNumber: int = 1
    invoicePrefix: str = "RG-"
    offerPrefix: str = "OF-"
    language: str = "de"
    logo: str = ""        # data:image/png;base64,...
    isDefault: bool = False
    color: str = "#0f172a"  # accent color for PDF header


class Company(CompanyIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


# ----- Product catalog -----
class ProductCategoryIn(BaseModel):
    name: str
    order: int = 0


class ProductCategory(ProductCategoryIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))


class ProductIn(BaseModel):
    name: str
    description: str = ""
    categoryId: Optional[str] = None
    unitPrice: float = 0.0
    currency: str = "CHF"
    unit: str = "Stk"  # Stk/h/Tag/Pauschal
    sku: str = ""
    active: bool = True
    order: int = 0


class Product(ProductIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=now_utc)


class SendDocPayload(BaseModel):
    to: Optional[EmailStr] = None
    subject: Optional[str] = None
    message: Optional[str] = None
    cc: Optional[str] = ""


# ----- Invoice -----
class InvoiceItem(BaseModel):
    description: str
    quantity: float = 1.0
    unitPrice: float = 0.0


class InvoiceIn(BaseModel):
    type: str = "invoice"  # 'invoice' | 'offer'
    companyId: Optional[str] = None
    title: Optional[str] = ""
    intro: Optional[str] = ""
    notes: Optional[str] = ""
    clientName: str
    clientStreet: Optional[str] = ""
    clientZip: Optional[str] = ""
    clientCity: Optional[str] = ""
    clientCountry: Optional[str] = "CH"
    clientEmail: Optional[str] = ""
    issueDate: Optional[str] = ""
    dueDate: Optional[str] = ""
    items: List[InvoiceItem] = []
    vatRate: Optional[float] = None
    currency: Optional[str] = "CHF"
    reference: Optional[str] = ""
    status: str = "draft"


class Invoice(InvoiceIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    number: str = ""
    subtotal: float = 0.0
    vatAmount: float = 0.0
    total: float = 0.0
    sentAt: Optional[datetime] = None
    sentTo: Optional[str] = None
    createdAt: datetime = Field(default_factory=now_utc)


# ----------------------------------------------------------------------------
# Auth helpers
# ----------------------------------------------------------------------------
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


async def require_admin(token: Optional[str] = Depends(oauth2_scheme)):
    if not token:
        raise HTTPException(status_code=401, detail="Nicht authentifiziert")
    username: Optional[str] = None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        role = payload.get("role")
        if role != "admin" or username != ADMIN_USER:
            raise HTTPException(status_code=401, detail="Ungültiges Token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Ungültiges Token")
    return {"username": username}


# ----------------------------------------------------------------------------
# Helpers
# ----------------------------------------------------------------------------
def clean(d):
    if d and "_id" in d:
        d.pop("_id")
    return d


# ----------------------------------------------------------------------------
# Routes : Auth
# ----------------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "redwork.ch API läuft"}


@api_router.post("/admin/login", response_model=TokenOut)
async def admin_login(payload: LoginIn):
    if payload.username != ADMIN_USER or payload.password != ADMIN_PASS:
        raise HTTPException(status_code=401, detail="Benutzername oder Passwort ungültig")
    token = create_access_token({"sub": ADMIN_USER, "role": "admin"})
    return TokenOut(access_token=token, user={"username": ADMIN_USER, "role": "admin"})


@api_router.get("/admin/me")
async def admin_me(user=Depends(require_admin)):
    return user


# ----------------------------------------------------------------------------
# Routes : Quote (Angebot)
# ----------------------------------------------------------------------------
@api_router.post("/quotes", response_model=Quote)
async def create_quote(payload: QuoteIn):
    q = Quote(**payload.dict())
    await db.quotes.insert_one(q.dict())
    return q


@api_router.get("/admin/quotes", response_model=List[Quote])
async def list_quotes(user=Depends(require_admin)):
    items = await db.quotes.find().sort("createdAt", -1).to_list(1000)
    return [Quote(**clean(i)) for i in items]


@api_router.patch("/admin/quotes/{quote_id}")
async def update_quote(quote_id: str, payload: QuoteUpdate, user=Depends(require_admin)):
    update = {k: v for k, v in payload.dict().items() if v is not None}
    res = await db.quotes.update_one({"id": quote_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(404, "Anfrage nicht gefunden")
    return {"ok": True}


@api_router.delete("/admin/quotes/{quote_id}")
async def delete_quote(quote_id: str, user=Depends(require_admin)):
    await db.quotes.delete_one({"id": quote_id})
    return {"ok": True}


# ----------------------------------------------------------------------------
# Routes : Contact
# ----------------------------------------------------------------------------
@api_router.post("/contacts", response_model=Contact)
async def create_contact(payload: ContactIn):
    c = Contact(**payload.dict())
    await db.contacts.insert_one(c.dict())
    return c


@api_router.get("/admin/contacts", response_model=List[Contact])
async def list_contacts(user=Depends(require_admin)):
    items = await db.contacts.find().sort("createdAt", -1).to_list(1000)
    return [Contact(**clean(i)) for i in items]


@api_router.patch("/admin/contacts/{cid}")
async def update_contact(cid: str, payload: QuoteUpdate, user=Depends(require_admin)):
    update = {k: v for k, v in payload.dict().items() if v is not None}
    await db.contacts.update_one({"id": cid}, {"$set": update})
    return {"ok": True}


@api_router.delete("/admin/contacts/{cid}")
async def delete_contact(cid: str, user=Depends(require_admin)):
    await db.contacts.delete_one({"id": cid})
    await db.contact_replies.delete_many({"contactId": cid})
    return {"ok": True}


# ----- Contact replies -----
def _send_email_smtp(to_email: str, to_name: str, subject: str, body: str) -> tuple[bool, Optional[str]]:
    """Send email via SMTP. Returns (success, error_message). Skips silently if SMTP not configured."""
    smtp_host = os.environ.get("SMTP_HOST", "").strip()
    smtp_user = os.environ.get("SMTP_USER", "").strip()
    smtp_password = os.environ.get("SMTP_PASSWORD", "").strip()
    smtp_from = os.environ.get("SMTP_FROM", "").strip() or smtp_user
    smtp_from_name = os.environ.get("SMTP_FROM_NAME", "redwork.ch").strip()
    smtp_port = int(os.environ.get("SMTP_PORT", "587") or "587")
    use_tls = os.environ.get("SMTP_USE_TLS", "true").lower() == "true"

    if not smtp_host or not smtp_from:
        return False, "SMTP not configured"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = formataddr((smtp_from_name, smtp_from))
    msg["To"] = formataddr((to_name, to_email))

    text_part = MIMEText(body, "plain", "utf-8")
    html_body = f"""<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.6;">
<div style="max-width:600px;margin:0 auto;padding:24px;">
<div style="white-space:pre-wrap;font-size:15px;">{body.replace('<','&lt;').replace('>','&gt;')}</div>
<hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;">
<p style="font-size:12px;color:#64748b;">Diese Nachricht wurde von {smtp_from_name} gesendet.</p>
</div></body></html>"""
    html_part = MIMEText(html_body, "html", "utf-8")
    msg.attach(text_part)
    msg.attach(html_part)

    try:
        if smtp_port == 465:
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=20) as server:
                if smtp_user:
                    server.login(smtp_user, smtp_password)
                server.sendmail(smtp_from, [to_email], msg.as_string())
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
                server.ehlo()
                if use_tls:
                    server.starttls(context=ssl.create_default_context())
                    server.ehlo()
                if smtp_user:
                    server.login(smtp_user, smtp_password)
                server.sendmail(smtp_from, [to_email], msg.as_string())
        return True, None
    except Exception as e:
        logger.exception("SMTP send failed")
        return False, str(e)


def _smtp_configured() -> bool:
    return bool(os.environ.get("SMTP_HOST", "").strip()
                and (os.environ.get("SMTP_FROM", "").strip() or os.environ.get("SMTP_USER", "").strip()))


def _send_mail_with_attachment(to_email: str, subject: str, body: str,
                                attachment: Optional[tuple] = None,
                                reply_to: Optional[str] = None,
                                cc: Optional[str] = None) -> None:
    """Send mail with optional binary attachment. attachment=(filename, bytes, mime)."""
    smtp_host = os.environ.get("SMTP_HOST", "").strip()
    smtp_user = os.environ.get("SMTP_USER", "").strip()
    smtp_password = os.environ.get("SMTP_PASSWORD", "").strip()
    smtp_from = os.environ.get("SMTP_FROM", "").strip() or smtp_user
    smtp_from_name = os.environ.get("SMTP_FROM_NAME", "redwork.ch").strip()
    smtp_port = int(os.environ.get("SMTP_PORT", "587") or "587")
    use_tls = os.environ.get("SMTP_USE_TLS", "true").lower() == "true"

    if not smtp_host or not smtp_from:
        raise RuntimeError("SMTP not configured")

    msg = MIMEMultipart("mixed")
    msg["Subject"] = subject
    msg["From"] = formataddr((smtp_from_name, smtp_from))
    msg["To"] = to_email
    if reply_to:
        msg["Reply-To"] = reply_to
    recipients = [to_email]
    if cc:
        msg["Cc"] = cc
        recipients.extend([x.strip() for x in cc.split(",") if x.strip()])

    body_alt = MIMEMultipart("alternative")
    body_alt.attach(MIMEText(body, "plain", "utf-8"))
    html_body = (
        '<div style="font-family:Arial,sans-serif;color:#0f172a;line-height:1.55;font-size:14px;">'
        + body.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br>")
        + "</div>"
    )
    body_alt.attach(MIMEText(html_body, "html", "utf-8"))
    msg.attach(body_alt)

    if attachment:
        fname, payload_bytes, mime = attachment
        maintype, subtype = (mime.split("/", 1) + ["octet-stream"])[:2]
        part = MIMEBase(maintype, subtype)
        part.set_payload(payload_bytes)
        encoders.encode_base64(part)
        part.add_header("Content-Disposition", f'attachment; filename="{fname}"')
        msg.attach(part)

    if smtp_port == 465:
        context = ssl.create_default_context()
        with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context, timeout=30) as server:
            if smtp_user:
                server.login(smtp_user, smtp_password)
            server.sendmail(smtp_from, recipients, msg.as_string())
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=30) as server:
            server.ehlo()
            if use_tls:
                server.starttls(context=ssl.create_default_context())
                server.ehlo()
            if smtp_user:
                server.login(smtp_user, smtp_password)
            server.sendmail(smtp_from, recipients, msg.as_string())


@api_router.get("/admin/contacts/{cid}/replies", response_model=List[ContactReply])
async def list_contact_replies(cid: str, user=Depends(require_admin)):
    contact = await db.contacts.find_one({"id": cid})
    if not contact:
        raise HTTPException(404, "Nachricht nicht gefunden")
    items = await db.contact_replies.find({"contactId": cid}).sort("createdAt", 1).to_list(1000)
    return [ContactReply(**clean(i)) for i in items]


@api_router.post("/admin/contacts/{cid}/reply", response_model=ContactReply)
async def reply_to_contact(cid: str, payload: ContactReplyIn, user=Depends(require_admin)):
    contact = await db.contacts.find_one({"id": cid})
    if not contact:
        raise HTTPException(404, "Nachricht nicht gefunden")
    if not payload.message.strip() or not payload.subject.strip():
        raise HTTPException(400, "Betreff und Nachricht dürfen nicht leer sein")

    # Send via SMTP in a thread to avoid blocking the event loop
    sent, err = await asyncio.to_thread(
        _send_email_smtp,
        contact["email"],
        contact.get("fullName", ""),
        payload.subject,
        payload.message,
    )

    reply = ContactReply(
        contactId=cid,
        subject=payload.subject,
        message=payload.message,
        sentBy=user.get("username", "admin"),
        emailSent=sent,
        emailError=err if not sent else None,
    )
    await db.contact_replies.insert_one(reply.dict())

    # Auto-update status to "done" when at least one email was successfully delivered
    new_status = "done" if sent else "in_progress"
    await db.contacts.update_one({"id": cid}, {"$set": {"status": new_status}})

    return reply


@api_router.delete("/admin/contacts/{cid}/replies/{rid}")
async def delete_contact_reply(cid: str, rid: str, user=Depends(require_admin)):
    await db.contact_replies.delete_one({"id": rid, "contactId": cid})
    return {"ok": True}


@api_router.get("/admin/email-config")
async def email_config(user=Depends(require_admin)):
    """Tells the UI whether SMTP is configured so it can show a hint."""
    host = os.environ.get("SMTP_HOST", "").strip()
    sender = (os.environ.get("SMTP_FROM", "") or os.environ.get("SMTP_USER", "")).strip()
    return {"configured": bool(host and sender), "from": sender if sender else None}


# ----------------------------------------------------------------------------
# Generic CRUD factory
# ----------------------------------------------------------------------------
def make_crud(collection_name: str, ModelIn, Model, prefix: str):
    @api_router.get(f"/{prefix}", response_model=List[Model])
    async def list_items():
        items = await db[collection_name].find().sort("order", 1).to_list(1000)
        return [Model(**clean(i)) for i in items]

    @api_router.post(f"/admin/{prefix}", response_model=Model)
    async def create_item(payload: ModelIn, user=Depends(require_admin)):
        item = Model(**payload.dict())
        await db[collection_name].insert_one(item.dict())
        return item

    @api_router.put(f"/admin/{prefix}/{{item_id}}", response_model=Model)
    async def update_item(item_id: str, payload: ModelIn, user=Depends(require_admin)):
        existing = await db[collection_name].find_one({"id": item_id})
        if not existing:
            raise HTTPException(404, "Nicht gefunden")
        merged = {**clean(existing), **payload.dict()}
        merged["id"] = item_id
        await db[collection_name].update_one({"id": item_id}, {"$set": payload.dict()})
        return Model(**merged)

    @api_router.delete(f"/admin/{prefix}/{{item_id}}")
    async def delete_item(item_id: str, user=Depends(require_admin)):
        await db[collection_name].delete_one({"id": item_id})
        return {"ok": True}


make_crud("projects", ProjectIn, Project, "projects")
make_crud("blogs", BlogIn, Blog, "blogs")
make_crud("testimonials", TestimonialIn, Testimonial, "testimonials")
make_crud("services", ServiceIn, Service, "services")


# ----------------------------------------------------------------------------
# Routes : Site Settings
# ----------------------------------------------------------------------------
SETTINGS_KEY = "main"


async def _get_settings() -> dict:
    doc = await db.site_settings.find_one({"key": SETTINGS_KEY})
    if not doc:
        defaults = SiteSettings().dict()
        defaults["key"] = SETTINGS_KEY
        await db.site_settings.insert_one(defaults)
        return defaults
    return clean(doc)


@api_router.get("/site-settings", response_model=SiteSettings)
async def get_site_settings():
    doc = await _get_settings()
    doc.pop("key", None)
    return SiteSettings(**doc)


@api_router.put("/admin/site-settings", response_model=SiteSettings)
async def update_site_settings(payload: SiteSettings, user=Depends(require_admin)):
    data = payload.dict()
    await db.site_settings.update_one(
        {"key": SETTINGS_KEY}, {"$set": data}, upsert=True
    )
    return payload


# ----------------------------------------------------------------------------
# Routes : FAQ
# ----------------------------------------------------------------------------
@api_router.get("/faqs", response_model=List[FAQ])
async def list_faqs_public():
    items = await db.faqs.find({"published": True}).sort([("category", 1), ("order", 1)]).to_list(2000)
    return [FAQ(**clean(i)) for i in items]


@api_router.get("/faqs/categories")
async def list_faq_categories():
    cats = await db.faqs.distinct("category", {"published": True})
    return sorted(cats)


# Public list of email templates (used for the public contact page hint - admin only)
@api_router.get("/email-templates", response_model=List[EmailTemplate])
async def list_templates_for_admin_dropdown(user=Depends(require_admin)):
    items = await db.email_templates.find().sort([("category", 1), ("order", 1), ("name", 1)]).to_list(500)
    return [EmailTemplate(**clean(i)) for i in items]


# Force re-seed FAQs (admin only) — useful nach Erweiterung des Seed-Bestands
@api_router.post("/admin/seed/faqs/reseed")
async def reseed_faqs(user=Depends(require_admin)):
    """Löscht alle FAQs ohne createdAt-Modifikation und seedet neu."""
    await db.faqs.delete_many({})
    inserted = 0
    for d in ALL_DEFAULT_FAQS:
        obj = FAQ(**d)
        await db.faqs.insert_one(obj.dict())
        inserted += 1
    return {"ok": True, "inserted": inserted}


@api_router.get("/admin/faqs", response_model=List[FAQ])
async def list_faqs_admin(user=Depends(require_admin)):
    items = await db.faqs.find().sort([("category", 1), ("order", 1)]).to_list(2000)
    return [FAQ(**clean(i)) for i in items]


@api_router.post("/admin/faqs", response_model=FAQ)
async def create_faq(payload: FAQIn, user=Depends(require_admin)):
    obj = FAQ(**payload.dict())
    await db.faqs.insert_one(obj.dict())
    return obj


@api_router.put("/admin/faqs/{fid}", response_model=FAQ)
async def update_faq(fid: str, payload: FAQIn, user=Depends(require_admin)):
    existing = await db.faqs.find_one({"id": fid})
    if not existing:
        raise HTTPException(404, "FAQ nicht gefunden")
    merged = {**clean(existing), **payload.dict(), "id": fid}
    await db.faqs.update_one({"id": fid}, {"$set": payload.dict()})
    return FAQ(**merged)


@api_router.delete("/admin/faqs/{fid}")
async def delete_faq(fid: str, user=Depends(require_admin)):
    await db.faqs.delete_one({"id": fid})
    return {"ok": True}


# ----------------------------------------------------------------------------
# Routes : Email reply templates
# ----------------------------------------------------------------------------
@api_router.get("/admin/email-templates", response_model=List[EmailTemplate])
async def list_email_templates(user=Depends(require_admin)):
    items = await db.email_templates.find().sort([("category", 1), ("order", 1), ("name", 1)]).to_list(500)
    return [EmailTemplate(**clean(i)) for i in items]


@api_router.post("/admin/email-templates", response_model=EmailTemplate)
async def create_email_template(payload: EmailTemplateIn, user=Depends(require_admin)):
    obj = EmailTemplate(**payload.dict())
    await db.email_templates.insert_one(obj.dict())
    return obj


@api_router.put("/admin/email-templates/{tid}", response_model=EmailTemplate)
async def update_email_template(tid: str, payload: EmailTemplateIn, user=Depends(require_admin)):
    existing = await db.email_templates.find_one({"id": tid})
    if not existing:
        raise HTTPException(404, "Vorlage nicht gefunden")
    merged = {**clean(existing), **payload.dict(), "id": tid}
    await db.email_templates.update_one({"id": tid}, {"$set": payload.dict()})
    return EmailTemplate(**merged)


@api_router.delete("/admin/email-templates/{tid}")
async def delete_email_template(tid: str, user=Depends(require_admin)):
    await db.email_templates.delete_one({"id": tid})
    return {"ok": True}


# ----------------------------------------------------------------------------
# Routes : Invoice settings
# ----------------------------------------------------------------------------
INVOICE_SETTINGS_KEY = "main"


async def _get_invoice_settings() -> dict:
    doc = await db.invoice_settings.find_one({"key": INVOICE_SETTINGS_KEY})
    if not doc:
        defaults = InvoiceSettings().dict()
        defaults["key"] = INVOICE_SETTINGS_KEY
        await db.invoice_settings.insert_one(defaults)
        return defaults
    return clean(doc)


@api_router.get("/admin/invoice-settings", response_model=InvoiceSettings)
async def get_invoice_settings(user=Depends(require_admin)):
    doc = await _get_invoice_settings()
    doc.pop("key", None)
    return InvoiceSettings(**doc)


@api_router.put("/admin/invoice-settings", response_model=InvoiceSettings)
async def update_invoice_settings(payload: InvoiceSettings, user=Depends(require_admin)):
    await db.invoice_settings.update_one(
        {"key": INVOICE_SETTINGS_KEY}, {"$set": payload.dict()}, upsert=True
    )
    return payload


# ----------------------------------------------------------------------------
# Routes : Companies (multi-company invoicing)
# ----------------------------------------------------------------------------
async def _ensure_default_company():
    """If no companies exist, create one from invoice_settings (or empty)."""
    count = await db.companies.count_documents({})
    if count > 0:
        return
    settings = await _get_invoice_settings()
    company = Company(
        name=settings.get("companyName") or "Hauptfirma",
        street=settings.get("companyStreet", ""),
        zip=settings.get("companyZip", ""),
        city=settings.get("companyCity", ""),
        country=settings.get("companyCountry", "CH"),
        vat=settings.get("companyVat", ""),
        email=settings.get("companyEmail", ""),
        phone=settings.get("companyPhone", ""),
        iban=settings.get("iban", ""),
        currency=settings.get("currency", "CHF"),
        defaultVatRate=float(settings.get("defaultVatRate", 8.1)),
        paymentTerms=settings.get("paymentTerms", ""),
        nextInvoiceNumber=int(settings.get("nextInvoiceNumber", 1)),
        invoicePrefix=settings.get("invoicePrefix", "RG-"),
        language=settings.get("language", "de"),
        isDefault=True,
    )
    await db.companies.insert_one(company.dict())


async def _get_company(company_id: Optional[str]) -> dict:
    await _ensure_default_company()
    doc = None
    if company_id:
        doc = await db.companies.find_one({"id": company_id})
    if not doc:
        doc = await db.companies.find_one({"isDefault": True}) or await db.companies.find_one({})
    if not doc:
        raise HTTPException(400, "Keine Firma konfiguriert. Bitte unter Rechnungs-Einstellungen anlegen.")
    return clean(doc)


def _company_to_qr_settings(c: dict) -> dict:
    """Adapt Company dict to legacy 'settings' shape used by qr_invoice."""
    return {
        "companyName": c.get("name", ""),
        "companyStreet": c.get("street", ""),
        "companyZip": c.get("zip", ""),
        "companyCity": c.get("city", ""),
        "companyCountry": c.get("country", "CH"),
        "companyVat": c.get("vat", ""),
        "companyEmail": c.get("email", ""),
        "companyPhone": c.get("phone", ""),
        "companyWebsite": c.get("website", ""),
        "iban": c.get("iban", ""),
        "currency": c.get("currency", "CHF"),
        "defaultVatRate": c.get("defaultVatRate", 8.1),
        "paymentTerms": c.get("paymentTerms", ""),
        "language": c.get("language", "de"),
        "logo": c.get("logo", ""),
        "color": c.get("color", "#0f172a"),
    }


@api_router.get("/admin/companies", response_model=List[Company])
async def list_companies(user=Depends(require_admin)):
    await _ensure_default_company()
    items = await db.companies.find().sort([("isDefault", -1), ("name", 1)]).to_list(200)
    return [Company(**clean(i)) for i in items]


@api_router.post("/admin/companies", response_model=Company)
async def create_company(payload: CompanyIn, user=Depends(require_admin)):
    obj = Company(**payload.dict())
    if obj.isDefault:
        await db.companies.update_many({}, {"$set": {"isDefault": False}})
    await db.companies.insert_one(obj.dict())
    return obj


@api_router.put("/admin/companies/{cid}", response_model=Company)
async def update_company(cid: str, payload: CompanyIn, user=Depends(require_admin)):
    existing = await db.companies.find_one({"id": cid})
    if not existing:
        raise HTTPException(404, "Firma nicht gefunden")
    if payload.isDefault:
        await db.companies.update_many({"id": {"$ne": cid}}, {"$set": {"isDefault": False}})
    await db.companies.update_one({"id": cid}, {"$set": payload.dict()})
    merged = {**clean(existing), **payload.dict(), "id": cid}
    return Company(**merged)


@api_router.delete("/admin/companies/{cid}")
async def delete_company(cid: str, user=Depends(require_admin)):
    count = await db.companies.count_documents({})
    if count <= 1:
        raise HTTPException(400, "Mindestens eine Firma muss vorhanden sein.")
    await db.companies.delete_one({"id": cid})
    return {"ok": True}


# ----------------------------------------------------------------------------
# Routes : Product Catalog
# ----------------------------------------------------------------------------
@api_router.get("/admin/product-categories", response_model=List[ProductCategory])
async def list_categories(user=Depends(require_admin)):
    items = await db.product_categories.find().sort([("order", 1), ("name", 1)]).to_list(500)
    return [ProductCategory(**clean(i)) for i in items]


@api_router.post("/admin/product-categories", response_model=ProductCategory)
async def create_category(payload: ProductCategoryIn, user=Depends(require_admin)):
    obj = ProductCategory(**payload.dict())
    await db.product_categories.insert_one(obj.dict())
    return obj


@api_router.put("/admin/product-categories/{cid}", response_model=ProductCategory)
async def update_category(cid: str, payload: ProductCategoryIn, user=Depends(require_admin)):
    existing = await db.product_categories.find_one({"id": cid})
    if not existing:
        raise HTTPException(404, "Kategorie nicht gefunden")
    await db.product_categories.update_one({"id": cid}, {"$set": payload.dict()})
    return ProductCategory(id=cid, **payload.dict())


@api_router.delete("/admin/product-categories/{cid}")
async def delete_category(cid: str, user=Depends(require_admin)):
    await db.product_categories.delete_one({"id": cid})
    await db.products.update_many({"categoryId": cid}, {"$set": {"categoryId": None}})
    return {"ok": True}


@api_router.get("/admin/products", response_model=List[Product])
async def list_products(user=Depends(require_admin)):
    items = await db.products.find().sort([("order", 1), ("name", 1)]).to_list(2000)
    return [Product(**clean(i)) for i in items]


@api_router.post("/admin/products", response_model=Product)
async def create_product(payload: ProductIn, user=Depends(require_admin)):
    obj = Product(**payload.dict())
    await db.products.insert_one(obj.dict())
    return obj


@api_router.put("/admin/products/{pid}", response_model=Product)
async def update_product(pid: str, payload: ProductIn, user=Depends(require_admin)):
    existing = await db.products.find_one({"id": pid})
    if not existing:
        raise HTTPException(404, "Produkt nicht gefunden")
    await db.products.update_one({"id": pid}, {"$set": payload.dict()})
    merged = {**clean(existing), **payload.dict(), "id": pid}
    return Product(**merged)


@api_router.delete("/admin/products/{pid}")
async def delete_product(pid: str, user=Depends(require_admin)):
    await db.products.delete_one({"id": pid})
    return {"ok": True}


# ----------------------------------------------------------------------------
# Routes : Invoices
# ----------------------------------------------------------------------------
def _calc_totals(items: List[InvoiceItem], vat_rate: float):
    subtotal = sum(float(i.quantity) * float(i.unitPrice) for i in items)
    vat_amount = subtotal * (vat_rate / 100.0)
    total = subtotal + vat_amount
    return round(subtotal, 2), round(vat_amount, 2), round(total, 2)


async def _next_doc_number(company: dict, doc_type: str) -> tuple[str, int]:
    is_offer = doc_type == "offer"
    field = "nextOfferNumber" if is_offer else "nextInvoiceNumber"
    prefix = (company.get("offerPrefix") if is_offer else company.get("invoicePrefix")) or ("OF-" if is_offer else "RG-")
    next_n = int(company.get(field) or 1)
    number = f"{prefix}{datetime.utcnow().year}-{next_n:05d}"
    await db.companies.update_one({"id": company["id"]}, {"$set": {field: next_n + 1}})
    return number, next_n


# Legacy helper retained for backward-compat (not used by new flow)
async def _next_invoice_number(settings: dict) -> str:
    prefix = settings.get("invoicePrefix") or "RW-"
    next_n = int(settings.get("nextInvoiceNumber") or 1)
    number = f"{prefix}{datetime.utcnow().year}-{next_n:05d}"
    await db.invoice_settings.update_one(
        {"key": INVOICE_SETTINGS_KEY}, {"$set": {"nextInvoiceNumber": next_n + 1}}
    )
    return number


@api_router.get("/admin/invoices", response_model=List[Invoice])
async def list_invoices(user=Depends(require_admin)):
    items = await db.invoices.find().sort("createdAt", -1).to_list(2000)
    return [Invoice(**clean(i)) for i in items]


@api_router.get("/admin/invoices/{iid}", response_model=Invoice)
async def get_invoice(iid: str, user=Depends(require_admin)):
    doc = await db.invoices.find_one({"id": iid})
    if not doc:
        raise HTTPException(404, "Rechnung nicht gefunden")
    return Invoice(**clean(doc))


@api_router.post("/admin/invoices", response_model=Invoice)
async def create_invoice(payload: InvoiceIn, user=Depends(require_admin)):
    company = await _get_company(payload.companyId)
    vat_rate = payload.vatRate if payload.vatRate is not None else float(company.get("defaultVatRate", 8.1))
    subtotal, vat_amount, total = _calc_totals(payload.items, vat_rate)
    number, _ = await _next_doc_number(company, payload.type)
    inv = Invoice(
        **payload.dict(),
        number=number,
        subtotal=subtotal, vatAmount=vat_amount, total=total,
    )
    inv.companyId = company["id"]
    inv.vatRate = vat_rate
    if not inv.currency:
        inv.currency = company.get("currency", "CHF")
    await db.invoices.insert_one(inv.dict())
    return inv


@api_router.put("/admin/invoices/{iid}", response_model=Invoice)
async def update_invoice(iid: str, payload: InvoiceIn, user=Depends(require_admin)):
    existing = await db.invoices.find_one({"id": iid})
    if not existing:
        raise HTTPException(404, "Rechnung nicht gefunden")
    company = await _get_company(payload.companyId or existing.get("companyId"))
    vat_rate = payload.vatRate if payload.vatRate is not None else float(company.get("defaultVatRate", 8.1))
    subtotal, vat_amount, total = _calc_totals(payload.items, vat_rate)
    update = {
        **payload.dict(),
        "companyId": company["id"],
        "subtotal": subtotal, "vatAmount": vat_amount, "total": total, "vatRate": vat_rate,
    }
    await db.invoices.update_one({"id": iid}, {"$set": update})
    merged = {**clean(existing), **update, "id": iid}
    return Invoice(**merged)


@api_router.delete("/admin/invoices/{iid}")
async def delete_invoice(iid: str, user=Depends(require_admin)):
    await db.invoices.delete_one({"id": iid})
    return {"ok": True}


@api_router.get("/admin/invoices/{iid}/pdf")
async def invoice_pdf(iid: str, user=Depends(require_admin)):
    doc = await db.invoices.find_one({"id": iid})
    if not doc:
        raise HTTPException(404, "Rechnung nicht gefunden")
    company = await _get_company(doc.get("companyId"))
    if not company.get("iban") or not company.get("name"):
        raise HTTPException(400, "Bitte zuerst Firma vollständig ausfüllen (IBAN, Firmenname).")
    qr_settings = _company_to_qr_settings(company)
    try:
        pdf_bytes = await asyncio.to_thread(build_invoice_pdf, clean(doc), qr_settings)
    except Exception as e:
        logger.exception("PDF generation failed")
        raise HTTPException(500, f"PDF konnte nicht erstellt werden: {e}")
    is_offer = doc.get("type") == "offer"
    label = "Offerte" if is_offer else "Rechnung"
    filename = f"{label}-{doc.get('number', iid)}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{filename}"'},
    )


@api_router.post("/admin/invoices/{iid}/send")
async def send_invoice(iid: str, payload: SendDocPayload, user=Depends(require_admin)):
    doc = await db.invoices.find_one({"id": iid})
    if not doc:
        raise HTTPException(404, "Rechnung nicht gefunden")
    to_email = payload.to or doc.get("clientEmail")
    if not to_email:
        raise HTTPException(400, "Keine E-Mail-Adresse beim Kunden hinterlegt.")
    company = await _get_company(doc.get("companyId"))
    if not company.get("iban") or not company.get("name"):
        raise HTTPException(400, "Bitte zuerst Firma vollständig ausfüllen (IBAN, Firmenname).")
    if not _smtp_configured():
        raise HTTPException(400, "SMTP ist nicht konfiguriert. Bitte SMTP_HOST, SMTP_USER, SMTP_PASSWORD und SMTP_FROM in backend/.env setzen.")

    qr_settings = _company_to_qr_settings(company)
    try:
        pdf_bytes = await asyncio.to_thread(build_invoice_pdf, clean(doc), qr_settings)
    except Exception as e:
        logger.exception("PDF generation failed")
        raise HTTPException(500, f"PDF konnte nicht erstellt werden: {e}")

    is_offer = doc.get("type") == "offer"
    label = "Offerte" if is_offer else "Rechnung"
    number = doc.get("number") or iid
    filename = f"{label}-{number}.pdf"
    subject = payload.subject or f"{label} {number} – {company.get('name','')}"
    greeting = (doc.get("clientName") or "Sehr geehrte Damen und Herren").split()[0]
    default_msg = (
        f"Sehr geehrte/r {greeting},\n\n"
        f"im Anhang erhalten Sie {('unsere Offerte' if is_offer else 'unsere Rechnung')} Nr. {number}.\n"
        f"{('Wir freuen uns auf Ihr positives Feedback.' if is_offer else 'Bitte begleichen Sie den Betrag innert der angegebenen Frist via beigefügtem QR-Code.')}\n\n"
        f"Bei Fragen stehen wir Ihnen jederzeit gerne zur Verfügung.\n\n"
        f"Freundliche Grüsse\n{company.get('name','')}"
    )
    body = payload.message or default_msg

    try:
        await asyncio.to_thread(
            _send_mail_with_attachment,
            to_email, subject, body,
            (filename, pdf_bytes, "application/pdf"),
            company.get("email") or None,
            (payload.cc or "").strip() or None,
        )
    except Exception as e:
        logger.exception("SMTP send failed")
        raise HTTPException(500, f"E-Mail konnte nicht gesendet werden: {e}")

    await db.invoices.update_one({"id": iid}, {"$set": {
        "sentAt": now_utc(), "sentTo": to_email,
        "status": doc.get("status") if doc.get("status") in ("paid",) else "sent",
    }})
    return {"ok": True, "sentTo": to_email}


# ----------------------------------------------------------------------------
# Stats endpoint
# ----------------------------------------------------------------------------
@api_router.get("/admin/stats")
async def admin_stats(user=Depends(require_admin)):
    return {
        "quotes": await db.quotes.count_documents({}),
        "newQuotes": await db.quotes.count_documents({"status": "new"}),
        "contacts": await db.contacts.count_documents({}),
        "newContacts": await db.contacts.count_documents({"status": "new"}),
        "projects": await db.projects.count_documents({}),
        "blogs": await db.blogs.count_documents({}),
        "testimonials": await db.testimonials.count_documents({}),
        "services": await db.services.count_documents({}),
    }


# ----------------------------------------------------------------------------
# Seed default content
# ----------------------------------------------------------------------------
DEFAULT_PROJECTS = [
    {"title": "Alpenblick Boutique", "category": "E-Commerce", "img": "https://images.unsplash.com/photo-1707836885254-79b6e3d7b18d?w=800&q=80", "description": "Online-Shop für Schweizer Premium-Mode", "order": 1},
    {"title": "Schweizer Beratung GmbH", "category": "Unternehmenswebsite", "img": "https://images.unsplash.com/photo-1637502875124-eb4a9843a2fa?w=800&q=80", "description": "Kompletter Webauftritt mit CMS", "order": 2},
    {"title": "Klima-Service Zürich", "category": "Service-Plattform", "img": "https://images.unsplash.com/photo-1519222970733-f546218fa6d7?w=800&q=80", "description": "Buchungssystem und Termine", "order": 3},
    {"title": "Berner Architektur", "category": "Portfolio", "img": "https://images.pexels.com/photos/18105/pexels-photo.jpg?w=800&q=80", "description": "Modernes Architektur-Portfolio", "order": 4},
    {"title": "Genfer Tour Operator", "category": "Reise-Plattform", "img": "https://images.unsplash.com/photo-1597740985671-2a8a3b80502e?w=800&q=80", "description": "Reisebuchungs-Plattform", "order": 5},
    {"title": "Basel Akademie", "category": "Bildungsplattform", "img": "https://images.pexels.com/photos/8968807/pexels-photo-8968807.jpeg?w=800&q=80", "description": "Online-Lernplattform", "order": 6},
]

DEFAULT_BLOGS = [
    {"title": "Was ist Webdesign und warum ist es wichtig?", "category": "Webdesign", "img": "https://images.unsplash.com/photo-1547658719-da2b51169166?w=600&q=80", "excerpt": "Erfahren Sie, warum gutes Webdesign der Schlüssel zum Online-Erfolg ist.", "date": "15. März 2026", "order": 1},
    {"title": "Die besten Webdesign-Trends für 2026", "category": "Webdesign", "img": "https://images.unsplash.com/photo-1559028012-481c04fa702d?w=600&q=80", "excerpt": "Die wichtigsten Designtrends, die Sie kennen sollten.", "date": "10. März 2026", "order": 2},
    {"title": "Wie erstellt man ein professionelles Webdesign?", "category": "Webdesign", "img": "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&q=80", "excerpt": "Schritt-für-Schritt-Anleitung zur Erstellung professioneller Websites.", "date": "05. März 2026", "order": 3},
    {"title": "SEO-Strategien für nachhaltigen Erfolg", "category": "SEO", "img": "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=600&q=80", "excerpt": "Effektive SEO-Methoden für Ihre Website.", "date": "01. März 2026", "order": 4},
    {"title": "React vs. Next.js – Welches ist besser?", "category": "Softwareentwicklung", "img": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80", "excerpt": "Ein detaillierter Vergleich beider Frameworks.", "date": "25. Februar 2026", "order": 5},
]

DEFAULT_TESTIMONIALS = [
    {"name": "Hans Müller", "company": "Müller GmbH, Zürich", "text": "redwork.ch ist hervorragend in der Erstellung professioneller Webseiten. Sie bringen Branding und Webentwicklung perfekt zusammen. Alle unsere Anforderungen wurden mehr als erfüllt.", "order": 1, "rating": 5},
    {"name": "Klaus Schmidt", "company": "Schmidt & Partner, Bern", "text": "Von Anfang an spürten wir die Begeisterung des Teams für unser Projekt. Sehr aufmerksam, modern, technisch versiert. Unsere Besucher lieben die neue Website.", "order": 2, "rating": 5},
    {"name": "Maria Weber", "company": "Weber Solutions, Basel", "text": "Ich suchte eine Agentur, die Webdesign UND Marketing übernimmt. redwork.ch hat beides auf höchstem Niveau geliefert. Wirklich professionelles Team.", "order": 3, "rating": 5},
    {"name": "Anna Becker", "company": "Becker Industries, Genf", "text": "Ich war sehr zufrieden, ich empfehle es jedem. Meine Wünsche wurden ohne Zögern und sogar darüber hinaus erfüllt. Freundlicher Kundenservice ist ein großes Plus.", "order": 4, "rating": 5},
    {"name": "Michael Wagner", "company": "Wagner AG, Luzern", "text": "Innovative und schnelle Lösungen, vollständig professioneller Service. Ich empfehle es nachdrücklich. Die 12 Monate kostenloser Support sind großartig!", "order": 5, "rating": 5},
    {"name": "Sabine Fischer", "company": "Fischer Media, Lausanne", "text": "Vielen Dank für all Ihre Dienste. Der Wert, den sie ihren Kunden geben, ist unbezahlbar. Eine sehr empfehlenswerte Agentur.", "order": 6, "rating": 5},
]

DEFAULT_SERVICES = [
    {"title": "Webdesign", "desc": "Modern, funktional, mobiltauglich, originell, benutzerfreundlich, ökonomisch, innovativ, professionell und konversionsorientierte Webdesign-Projekte.", "icon": "Smartphone", "side": "left", "order": 1},
    {"title": "Softwareentwicklung", "desc": "PHP, MySQL, Java, jQuery, JavaScript, Node.js, MongoDB, .NET – die Programmiersprache Ihrer Wahl, wir setzen Ihre Vision in die Realität um.", "icon": "Code", "side": "right", "order": 2},
    {"title": "SEO-Optimierung", "desc": "Während der Projektentwicklungsphase berücksichtigen wir grundlegende und moderne SEO-Regeln und entwickeln Ihr Projekt nach diesen Richtlinien.", "icon": "Search", "side": "left", "order": 3},
    {"title": "Werbemanagement", "desc": "Google Ads, Facebook, Instagram – überlassen Sie das Optimierungs- und Verwaltungsmanagement Ihrer Werbung den Experten. Wir erreichen Ihre Zielgruppe.", "icon": "Megaphone", "side": "right", "order": 4},
    {"title": "Logo & Corporate Identity", "desc": "Professionelle, kreative, originelle und einprägsame Corporate Identity, Logos, Embleme, Kataloge, Broschüren, Geschäftspapiere und Plakate.", "icon": "Award", "side": "left", "order": 5},
    {"title": "Web-Beratung", "desc": "Wir bieten professionelle Lösungen für Ihre IT-Bedürfnisse als zuverlässiger Geschäftspartner und unterstützen Ihre IT-Aktivitäten in Ihrem Kerngeschäft.", "icon": "MessageSquare", "side": "right", "order": 6},
]


@app.on_event("startup")
async def seed_default_content():
    seeders = [
        ("projects", DEFAULT_PROJECTS, Project),
        ("blogs", DEFAULT_BLOGS, Blog),
        ("testimonials", DEFAULT_TESTIMONIALS, Testimonial),
        ("services", DEFAULT_SERVICES, Service),
        ("faqs", ALL_DEFAULT_FAQS, FAQ),
        ("email_templates", DEFAULT_EMAIL_TEMPLATES, EmailTemplate),
    ]
    for col, defaults, Model in seeders:
        count = await db[col].count_documents({})
        if count == 0:
            for d in defaults:
                obj = Model(**d)
                await db[col].insert_one(obj.dict())
            logger.info(f"Seeded {len(defaults)} entries to {col}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# ----------------------------------------------------------------------------
# App configuration
# ----------------------------------------------------------------------------
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
