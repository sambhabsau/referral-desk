# Makes the sample PDFs and scans in documents/. They are already made, so you
# only need this to change them:  pip install pillow numpy, then python make-scans.py
# Uses Windows fonts. The right answers for each one are in cases.js.
import numpy as np
from PIL import Image, ImageFilter

from scan_tools import OUT, font, page, random, speckle


def clean_form():
    image, _ = page([
        "THORNBECK PRIMARY CARE", "Outpatient referral", "",
        "Patient name:  Adele Moreau", "Date of birth:  08/03/1976", "Patient phone:  312-555-0135", "",
        "Insurance:  Quillhaven Mutual", "Member ID:  QHM-8840615", "",
        "Diagnosis code:  K80.20", "Procedure ordered:  Endoscopic ultrasound", "",
        "Referring provider:  Dr. Helen Marsh", "Referring provider NPI:  9000000014",
    ])
    image.save(OUT / "scan-clean-form.png")


def poor_fax():
    image, _ = page([
        "MAPLEHOLT FAMILY MEDICINE", "FAX REFERRAL", "",
        "Patient: Stefan Dragomir", "DOB: 06/25/1953", "Phone: 847-555-0168",
        "Payer: Tallowmere Health PPO", "Member ID: THP-6185302",
        "Dx code: K22.70", "Order: Upper endoscopy (EGD)", "",
        "Referred by: Dr. Marcus Oyelaran", "NPI: 9000000126",
    ], "courbd.ttf", 34)
    # Rough, but every character must stay readable by a person, or the answers are unfair.
    small = image.rotate(1.6, fillcolor=255, resample=Image.Resampling.BICUBIC).resize((1054, 1360))
    small = speckle(small.filter(ImageFilter.GaussianBlur(0.6)), 42)
    small = small.point(lambda shade: 255 if shade > 145 else 0)  # faxes are pure black and white
    small.save(OUT / "scan-poor-fax.pdf", resolution=128)


def handwritten():
    rows = [
        ("Patient name", "Ivy Callahan"), ("Date of birth", "Dec 11, 1990"), ("Patient phone", "773 555 0144"),
        ("Insurance plan", "Copperlantern Health Plan"), ("Member ID", "CLH-27094418"),
        ("Diagnosis / ICD-10", "blood in stool, 3 wks"), ("Procedure", "colonoscopy"),
        ("Referring provider", "Dr. Ruth Castellane"), ("NPI", "9000000134"),
    ]
    image, pen = page(["Wrenfield Internal Medicine - referral form"], size=34)
    for row, (label, answer) in enumerate(rows):
        y = 260 + row * 125
        pen.text((110, y), label, font=font("arial.ttf", 26), fill=60)
        pen.line((430, y + 42, 1130, y + 42), fill=150, width=2)
        tilt = int(random.integers(-5, 6))
        pen.text((450, y - 16 + tilt), answer, font=font("Inkfree.ttf", 50), fill=30)
    image.save(OUT / "scan-handwritten.png")


def two_pages():
    cover, _ = page([
        "FAX", "", "To: Lakeside GI Associates, 312-555-0190", "From: Pellwick Family Medicine, 312-555-0104",
        "Attention: Kelly Donahue, referrals", "Pages: 2, including this one", "", "Please see the letter that follows.",
    ], size=34)
    letter, _ = page([
        "Dear colleagues,", "",
        "Please see Mr. Gordon Lisle, born 19 February 1945, for a colonoscopy.",
        "He has had dark stools for two weeks (K92.1).", "",
        "He is insured with Larkfield Mutual PPO, member ID LMP-3317826,",
        "and can be reached at home on 630-555-0193.", "",
        "With thanks,", "Dr. Ingrid Solheim", "NPI 9000000118",
    ], "times.ttf", 34)
    cover.save(OUT / "scan-two-pages.pdf", save_all=True, append_images=[letter], resolution=150)


def hidden_digits():
    lines = [
        "AVERLEIGH MEDICAL GROUP", "Referral", "",
        "Patient name: Paula Esteban", "DOB: 09/07/1968", "Phone: 312-555-0152",
        "Payer: Ostrander Valley HMO", "Member ID: OVH-5937716",
        "Diagnosis code: K58.0", "Procedure: Colonoscopy", "",
        "Referring provider: Dr. Naomi Feldt", "NPI: 9000000167",
    ]
    image, pen = page(lines, size=34)
    y = 110 + 7 * 58
    left = 110 + pen.textlength("Member ID: OVH-59", font=font("arial.ttf", 34))
    right = 110 + pen.textlength("Member ID: OVH-59377", font=font("arial.ttf", 34))
    pen.ellipse((left - 6, y - 14, right + 8, y + 52), fill=35)  # an ink blot over four digits
    image.save(OUT / "scan-hidden-digits.png")


def phone_photo():
    letter, _ = page([
        "Dunmarrow Internal Medicine", "Office 312-555-0102", "",
        "Dear Dr. Whitlock,", "",
        "Kindly arrange an upper endoscopy for Raymond Tisdale,", "date of birth 4/16/1957, to check for varices.",
        "Diagnosis code K70.30.", "",
        "Cell 847-555-0177. Quillhaven Mutual, ID QHM-4096631.", "",
        "Dr. Tomas Iversen, NPI 9000000142",
    ], "times.ttf", 40)
    # Shrink and skew the page onto a dark desk, then add a shadow and grain.
    desk = Image.new("L", (1400, 1800), 70)
    desk.paste(letter, (80, 100))
    photo = desk.rotate(4, fillcolor=70, resample=Image.Resampling.BICUBIC)
    photo = photo.transform(photo.size, Image.Transform.AFFINE, (1, 0.05, -40, 0.02, 1, -15), Image.Resampling.BICUBIC, fillcolor=70)
    shadow = np.linspace(1.0, 0.55, photo.width)[None, :]
    photo = Image.fromarray((np.asarray(photo, float) * shadow).astype("uint8"))
    speckle(photo.filter(ImageFilter.GaussianBlur(0.9)), 9).save(OUT / "scan-phone-photo.jpg", quality=60)


def tick_boxes():
    image, pen = page([
        "FENNIMARSH PRIMARY CARE", "",
        "Patient: Helene Strand      DOB: 05/28/1984", "Phone: 773-555-0109",
        "Plan: Larkfield Mutual PPO      ID: LMP-5528190", "ICD-10: K52.9", "", "Service requested (tick one):",
    ], size=32)
    options = ["Colonoscopy", "Upper endoscopy (EGD)", "Flexible sigmoidoscopy", "Capsule endoscopy", "Esophageal manometry"]
    for row, option in enumerate(options):
        y = 600 + row * 66
        pen.rectangle((130, y, 164, y + 34), outline=20, width=3)
        pen.text((190, y), option, font=font("arial.ttf", 32), fill=20)
        if option == "Flexible sigmoidoscopy":
            pen.line((134, y + 14, 147, y + 30, 174, y - 10), fill=10, width=7)
    pen.text((110, 1000), "Referring provider: Dr. Priya Raman      NPI: 9000000048", font=font("arial.ttf", 32), fill=20)
    image.save(OUT / "scan-tick-boxes.png")


def subscriber_table():
    image, pen = page(["MAPLEHOLT FAMILY MEDICINE", "Referral and insurance information"], size=34)
    rows = [
        ("", "Policy holder", "Patient"), ("Name", "Rafael Vega", "Marisol Vega"),
        ("Date of birth", "03/15/1977", "10/02/1979"), ("Relationship", "Self", "Spouse"),
        ("Phone", "630-555-0181", "630-555-0184"), ("Member ID", "CLH-74401953-01", "CLH-74401953-02"),
    ]
    for row, cells in enumerate(rows):
        for column, cell in enumerate(cells):
            x, y = 110 + column * 340, 290 + row * 70
            pen.rectangle((x, y, x + 340, y + 70), outline=90, width=2)
            pen.text((x + 14, y + 18), cell, font=font("arial.ttf", 28), fill=20)
    below = ["Plan: Copperlantern Health Plan", "Diagnosis code: K21.00", "Procedure ordered: Upper endoscopy (EGD)",
             "Referring provider: Dr. Colin Abara", "NPI: 9000000101"]
    for row, line in enumerate(below):
        pen.text((110, 790 + row * 58), line, font=font("arial.ttf", 32), fill=20)
    image.save(OUT / "scan-subscriber-table.png")


for make in [clean_form, poor_fax, handwritten, two_pages, hidden_digits, phone_photo, tick_boxes, subscriber_table]:
    make()
    print("made", make.__name__)
