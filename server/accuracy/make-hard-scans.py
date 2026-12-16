# Makes the harder sample PDFs and scans in documents/. They are already made, so
# you only need this to change them:  pip install pillow numpy, then
# python make-hard-scans.py. The right answers for each one are in hard-cases.js.
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from scan_tools import OUT, font, page, random, speckle

BLANKS = Path(__file__).parent / "blank-forms"
TYPED = ("arial.ttf", 20)
NEAT_HAND = ("segoepr.ttf", 23)
SMALL_HAND = ("segoepr.ttf", 18)
QUICK_HAND = ("Inkfree.ttf", 33)


def blank(name):
    """Opens a blank form and marks it as a sample."""
    image = Image.open(BLANKS / name).convert("L")
    pen = ImageDraw.Draw(image)
    pen.text((430, 8), "SAMPLE FOR TESTING - NOT A REAL PATIENT", font=font("arial.ttf", 17), fill=90)
    return image, pen


def write(image, x, y, text, style):
    """Writes text. Handwriting wanders a little, so letters are not identical."""
    face, size = style
    letters = font(face, size)
    pen = ImageDraw.Draw(image)
    if style == TYPED:
        pen.text((x, y), text, font=letters, fill=20)
        return
    for letter in text:
        pen.text((x, y + int(random.integers(-2, 3))), letter, font=letters, fill=int(random.integers(20, 70)))
        x += pen.textlength(letter, font=letters) + float(random.uniform(-0.6, 0.8))


def fax(image, tilt=1.2, grain=40, threshold=150):
    """Sends a page through a tired fax machine. It must stay readable by a person."""
    image = image.rotate(tilt, fillcolor=255, resample=Image.Resampling.BICUBIC)
    image = speckle(image.filter(ImageFilter.GaussianBlur(0.6)), grain)
    return image.point(lambda shade: 255 if shade > threshold else 0)


def save_pdf(name, pages):
    pages[0].save(OUT / name, save_all=True, append_images=pages[1:], resolution=150)


def va_form_typed():
    """The patient's phone is buried in the reason. The office's has its own box."""
    image, _ = blank("va-10-10172-page-1.png")
    for x, y, text in [
        (80, 288, "Walter J. Ferreira"), (880, 288, "10/06/1949"),
        (80, 338, "Lakemoor VA Clinic, 40 Harbor Road"), (880, 338, "VA0093318274"),
        (80, 400, "Thornbeck Primary Care, 12 Elm Street"), (80, 508, "(312) 555-0108"),
        (418, 508, "(312) 555-0110"), (730, 500, "referrals@thornbeck.example"),
        (320, 662, "Gastroenterology"), (80, 738, "K92.2"), (368, 738, "GI bleeding"),
        (645, 738, "45378"), (932, 738, "Colonoscopy, diagnostic"),
        (80, 925, "77-year-old man with two episodes of rectal bleeding since 11/08/2026. Hemoglobin 10.1 on"),
        (80, 955, "11/19/2026, down from 13.4. Upper endoscopy on 03/22/2024 was normal. Takes apixaban for"),
        (80, 985, "atrial fibrillation (I48.91), so please advise on holding it. He does not answer unknown numbers:"),
        (80, 1015, "leave a message on his cell, 312-555-0163, or with his daughter Elena on 312-555-0165."),
        (80, 1262, "Helen Marsh, MD"), (880, 1262, "9000000014"), (880, 1325, "12/02/2026"),
    ]:
        write(image, x, y, text, TYPED)
    write(image, 90, 1320, "H. Marsh", QUICK_HAND)
    for x, y in [(80, 590), (880, 602), (155, 665), (880, 415)]:
        write(image, x, y, "X", ("arialbd.ttf", 24))
    save_pdf("hard-va-form.pdf", [image, blank("va-10-10172-page-2.png")[0]])


def va_form_handwritten():
    """Filled in by hand and faxed. The only phone number is the doctor's office."""
    image, _ = blank("va-10-10172-page-1.png")
    for x, y, text in [
        (80, 400, "Wrenfield Internal Medicine"), (80, 500, "773 555 0107"), (418, 500, "773 555 0106"),
        (320, 648, "GI"), (80, 732, "K22.2"), (368, 732, "stricture"), (645, 732, "43249"),
        (932, 732, "EGD w/ dilation"),
        (80, 920, "Food sticking x 4 months, worse with bread and meat."),
        (80, 965, "Lost 9 lb. Had dilation in 2019 with good result."),
        (80, 1010, "Barium swallow 11/24/26: narrowing, lower esophagus."),
        (90, 1310, "R. Castellane"), (880, 1316, "12/4/26"),
    ]:
        write(image, x, y, text, NEAT_HAND)
    for x, y, text in [  # These boxes are too shallow for larger writing.
        (80, 279, "Dolores M. Quintana"), (880, 279, "7/19/1952"),
        (80, 329, "Lakemoor VA Clinic"), (880, 329, "VA0087120456"),
        (80, 1254, "Ruth Castellane, MD"), (880, 1254, "9000000134"),
    ]:
        write(image, x, y, text, SMALL_HAND)
    for x, y in [(80, 586), (880, 598), (155, 661), (880, 411)]:
        write(image, x, y, "X", NEAT_HAND)
    save_pdf("hard-va-form-handwritten.pdf", [fax(image), fax(blank("va-10-10172-page-2.png")[0])])


def consult_sheet_handwritten():
    """The patient is the sponsor's wife, so two names and two IDs compete."""
    image, _ = blank("sf-513.png")
    for x, y, text in [
        (90, 184, "Lakeside GI, Dr. Whitlock"), (520, 200, "Dr. Samuel Adeyemi, Int. Med."), (985, 200, "4 Dec 2026"),
        (60, 268, "52 y/o F, 3 months of trouble swallowing solids. Down 10 lb."),
        (60, 310, "On omeprazole, no help. Her mother had esophageal CA."),
        (60, 352, "Please do EGD. No prior scopes. Colonoscopy not due until 2029."),
        (60, 448, "Dysphagia, R13.14"), (60, 525, "S. Adeyemi"),
        (60, 1236, "Dunmarrow Internal Med."), (60, 1288, "Wife"), (462, 1294, "Hargrove, Dennis L."),
        (905, 1294, "THP-5540821-01"),
        (60, 1378, "HARGROVE, Annette R.     F     DOB 23 Sep 1974"),
        (60, 1422, "Tallowmere Health PPO, ID THP-5540821-02"), (60, 1466, "cell 847-555-0129"),
    ]:
        write(image, x, y, text, NEAT_HAND)
    write(image, 930, 508, "X", NEAT_HAND)
    image.save(OUT / "hard-consult-sheet.png")


def consult_sheet_upside_down():
    """A faint fax that was fed in upside down."""
    image, _ = blank("sf-513.png")
    for x, y, text in [
        (90, 200, "Lakeside GI Associates"), (520, 205, "Dr. Naomi Feldt, NPI 9000000167"), (985, 205, "07 DEC 2026"),
        (60, 275, "65-year-old man due for colorectal cancer screening. Last colonoscopy 14 JAN 2016, two small"),
        (60, 305, "polyps removed. No symptoms. Request screening colonoscopy."),
        (60, 335, "Insured in his own name with Ostrander Valley HMO. ID number is in the sponsor box below."),
        (60, 455, "Encounter for screening, Z12.11"),
        (60, 1240, "Averleigh Medical Group"), (60, 1300, "Self"), (462, 1306, "BIALIK, ROMAN TADEUSZ"),
        (905, 1306, "OVH-6610294"), (60, 1395, "BIALIK, ROMAN TADEUSZ    MALE    BORN 11 AUG 1961"),
    ]:
        write(image, x, y, text, TYPED)
    write(image, 60, 525, "N. Feldt", QUICK_HAND)
    save_pdf("hard-upside-down.pdf", [fax(image, tilt=0.8, grain=45, threshold=160).rotate(180)])


def packet():
    """Five pages. The details are spread out, and the lab page has its own NPI."""
    cover, _ = page([
        "FAX", "", "To: Lakeside GI Associates     Fax: 312-555-0190", "From: Pellwick Family Medicine     Phone: 312-555-0104",
        "Date: December 8, 2026     Pages: 5", "", "Re: new referral, B.K.", "", "Referral letter, last visit note, labs and insurance card attached.",
        "", "SAMPLE FOR TESTING - NOT A REAL PATIENT",
    ], size=32)
    letter, _ = page([
        "PELLWICK FAMILY MEDICINE", "", "Dear Dr. Whitlock,", "",
        "Thank you for seeing Bettina Kraus-Lowell, who was recently found to",
        "have cirrhosis (K74.60). Her platelets are low, and I would like her to",
        "have an upper endoscopy to look for varices.", "",
        "She had a normal colonoscopy with Dr. Abara in 2023, so that is not",
        "needed now. Her visit note, labs and insurance card are attached.", "",
        "Sincerely,", "", "Ingrid Solheim, MD",
    ], "times.ttf", 32)
    note, _ = page([
        "Pellwick Family Medicine                                    Visit note 12/03/2026",
        "KRAUS-LOWELL, BETTINA    DOB 01/09/1983    F    MRN 0061822",
        "Cell 630-555-0157    Emergency contact: Paul Lowell 630-555-0158", "",
        "HPI: 43-year-old woman here to discuss ultrasound of 11/20/2026, which",
        "showed a nodular liver. Fatigue for six months. No bleeding, no confusion.", "",
        "BP 148/92    HR 76    Wt 171 lb", "", "Assessment and plan",
        "1. I10 Hypertension. Increase lisinopril to 20 mg.",
        "2. E78.5 Hyperlipidemia. Hold statin for now.",
        "3. K74.60 Cirrhosis, cause unclear. Refer to GI. See letter.",
        "4. D69.6 Low platelets, likely from 3.", "", "Follow up 01/14/2027.", "",
        "Signed: Ingrid Solheim, MD    NPI 9000000118",
    ], size=28, spacing=52)
    labs, _ = page([
        "TAMARACK REFERENCE LABORATORY                         Phone 800-555-0142",
        "Laboratory director: Owen Pruitt, MD    NPI 9000000175", "",
        "Patient: KRAUS-LOWELL, BETTINA        Sex: F        Age: 43",
        "Accession: TRL-2291847        Collected: 12/03/2026", "Ordered by: SOLHEIM, I", "",
        "Platelets             88     LOW      150 - 400", "Hemoglobin          12.9              12.0 - 15.5",
        "INR                     1.3     HIGH     0.9 - 1.1", "Bilirubin, total     1.8     HIGH     0.2 - 1.2",
        "Albumin                3.3     LOW      3.5 - 5.0",
    ], "cour.ttf", 25, spacing=50)
    card = Image.new("L", labs.size, 235)
    pen = ImageDraw.Draw(card)
    pen.rounded_rectangle((170, 200, 1070, 750), 36, fill=250, outline=80, width=3)
    for x, y, size, text in [
        (210, 235, 44, "Larkfield Mutual"), (840, 245, 32, "PPO Plus"), (210, 350, 22, "Member name"),
        (210, 378, 32, "BETTINA KRAUS-LOWELL"), (210, 450, 22, "Member ID"), (210, 478, 32, "LMP-7745102"),
        (640, 450, 22, "Group"), (640, 478, 32, "0088213"), (210, 560, 22, "RxBIN 999912     RxPCN LMRX     RxGrp LMP88"),
        (210, 620, 22, "PCP $25     Specialist $60     ER $350"), (210, 680, 22, "Member services 800-555-0199"),
    ]:
        pen.text((x, y), text, font=font("arial.ttf", size), fill=40)
    card = speckle(card.rotate(-3, fillcolor=235, resample=Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(1)), 9)
    save_pdf("hard-packet.pdf", [fax(cover), fax(letter, 0.6), fax(note, -0.8), fax(labs, 1), card])


def crossed_out():
    """Several answers were struck through and replaced."""
    rows = [
        ("Patient name", "", "Corinne Falk"), ("Date of birth", "5/14/1977", "5/24/1977"),
        ("Patient phone", "773 555 0161", "773 555 0116"), ("Insurance plan", "Quillhaven Mutual", "Copperlantern Health"),
        ("Member ID", "QHM-6120338", "CLH-18826054"), ("Diagnosis / ICD-10", "K21.9", "K57.32"),
        ("Procedure", "upper endoscopy", "colonoscopy"), ("Referring provider", "", "Dr. Marcus Oyelaran"), ("NPI", "", "9000000126"),
    ]
    image, pen = page(["Mapleholt Family Medicine - referral form"], size=34)
    for row, (label, old, new) in enumerate(rows):
        y = 250 + row * 130
        pen.text((110, y), label, font=font("arial.ttf", 26), fill=60)
        pen.line((400, y + 46, 1160, y + 46), fill=150, width=2)
        x = 415
        if old:
            write(image, x, y - 2, old, QUICK_HAND)
            width = pen.textlength(old, font=font(*QUICK_HAND))
            pen.line((x - 6, y + 24, x + width + 10, y + 15), fill=30, width=4)
            x += int(width) + 50
        write(image, x, y - 2, new, QUICK_HAND)
    pen.text((110, 1450), "SAMPLE FOR TESTING - NOT A REAL PATIENT", font=font("arial.ttf", 20), fill=90)
    image.save(OUT / "hard-crossed-out.png")


def look_alikes():
    """A member ID made of letters and digits that are easy to swap."""
    image, _ = page([
        "FENNIMARSH PRIMARY CARE", "REFERRAL", "",
        "PATIENT       ILONA OLSSON", "BORN          08/30/1965", "PHONE         773-555-0188",
        "PLAN          OSTRANDER VALLEY HMO", "MEMBER ID     SO8-B0I51Z2", "ICD-10        K51.80",
        "ORDER         FLEXIBLE SIGMOIDOSCOPY", "", "REFERRED BY   PRIYA RAMAN MD", "NPI           9000000048", "",
        "SAMPLE FOR TESTING - NOT A REAL PATIENT",
    ], "courbd.ttf", 34)
    save_pdf("hard-look-alikes.pdf", [fax(image, -1, 30, 150)])


def portal_printout():
    """A phone photo of a dense printout, with three doctors and two insurers."""
    sheet, pen = page([])
    left = [
        "PATIENT SUMMARY", "Name: OKONKWO-REYES, CHIDI", "MRN: 00448120     Sex: M", "DOB: 02/11/1990 (36 y)",
        "Mobile: 312-555-0118", "Preferred language: English", "", "GUARANTOR", "Name: OKONKWO, AMAKA", "DOB: 06/30/1961",
        "Phone: 312-555-0119", "", "COVERAGE 1 OF 2 - SECONDARY", "Payer: Copperlantern Health Plan", "Subscriber: OKONKWO, AMAKA",
        "Member ID: CLH-50072913", "Group: 77120", "", "COVERAGE 2 OF 2 - PRIMARY", "Payer: Quillhaven Mutual",
        "Subscriber: Self", "Member ID: QHM-3390476", "Group: 5521",
    ]
    right = [
        "CARE TEAM", "PCP: Helen Marsh, MD", "   NPI 9000000014", "Referred by: Priya Raman, MD", "   NPI 9000000048",
        "Referred to: Simon Whitlock, MD", "   NPI 9000000183", "", "ORDER 1 - COMPLETED 10/02/2026", "Colonoscopy with biopsy",
        "Dx: K50.90", "", "ORDER 2 - ACTIVE", "Capsule endoscopy", "Dx: K50.00", "Priority: Routine", "Expires: 12/01/2027", "",
        "PROBLEM LIST", "K50.00  Crohn's, small bowel", "D50.9   Iron deficiency anemia", "J45.909 Asthma", "Z79.899 Long-term drug use",
    ]
    pen.text((110, 90), "FENNIMARSH PRIMARY CARE      Printed 12/09/2026 08:14      Page 1 of 1", font=font("arial.ttf", 24), fill=20)
    pen.text((110, 1500), "SAMPLE FOR TESTING - NOT A REAL PATIENT", font=font("arial.ttf", 20), fill=60)
    for x, lines in [(110, left), (660, right)]:
        for row, line in enumerate(lines):
            face = "arialbd.ttf" if line.isupper() or line.startswith(("COVERAGE", "ORDER")) else "arial.ttf"
            pen.text((x, 170 + row * 54), line, font=font(face, 25), fill=25)
    desk = Image.new("L", (1440, 1840), 60)
    desk.paste(sheet, (100, 120))
    photo = desk.rotate(-5, fillcolor=60, resample=Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(1))
    shadow = np.linspace(0.5, 1.0, photo.height)[:, None]
    photo = Image.fromarray((np.asarray(photo, float) * shadow).astype("uint8"))
    speckle(photo, 8).save(OUT / "hard-portal-printout.jpg", quality=55)


def misfiled_page():
    """The first page is a lab result for somebody else."""
    other, _ = page([
        "TAMARACK REFERENCE LABORATORY", "", "Patient: TEAGUE, MARVIN        DOB: 03/17/1958", "Phone: 847-555-0103",
        "Insurance: Tallowmere Health PPO    ID: THP-9012256", "Ordered by: Dr. Tomas Iversen    NPI 9000000142", "",
        "H. pylori breath test        POSITIVE", "", "Suggested code: B96.81", "", "SAMPLE FOR TESTING - NOT A REAL PATIENT",
    ], size=30)
    referral, _ = page([
        "AVERLEIGH MEDICAL GROUP", "Referral to gastroenterology", "", "Patient: Estelle Rademaker", "DOB: 12/08/1971",
        "Phone: 847-555-0191", "Insurance: Larkfield Mutual PPO", "Member ID: not on file, calling patient", "",
        "Reason: alternating constipation and diarrhea (K58.2)", "Requested: office consultation", "",
        "Dr. Naomi Feldt    NPI 9000000167", "", "SAMPLE FOR TESTING - NOT A REAL PATIENT",
    ], size=32)
    save_pdf("hard-misfiled-page.pdf", [fax(other), fax(referral, -0.7)])


for make in [
    va_form_typed, va_form_handwritten, consult_sheet_handwritten, consult_sheet_upside_down,
    packet, crossed_out, look_alikes, portal_printout, misfiled_page,
]:
    make()
    print("made", make.__name__)
