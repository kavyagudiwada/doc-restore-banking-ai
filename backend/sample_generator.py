"""
High-Fidelity Sample Generator for Legacy Banking Documents.
Uses TrueType fonts for genuine typography:
- Dot-matrix style passbooks
- 1990s Cheques with authentic MICR bands
- Degraded PAN / KYC forms
- Cash deposit slips
"""
import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import random


class SampleDocumentGenerator:
    def __init__(self, output_dir: str = "backend/samples"):
        self.output_dir = output_dir
        os.makedirs(self.output_dir, exist_ok=True)
        # Fonts
        try:
            self.font_title = ImageFont.truetype("arialbd.ttf", 26)
            self.font_subtitle = ImageFont.truetype("arialbd.ttf", 18)
            self.font_body = ImageFont.truetype("arial.ttf", 16)
            self.font_body_bold = ImageFont.truetype("arialbd.ttf", 16)
            self.font_mono = ImageFont.truetype("consola.ttf", 17)
            self.font_mono_bold = ImageFont.truetype("consolab.ttf", 18)
            self.font_micr = ImageFont.truetype("consola.ttf", 22)
            self.font_small = ImageFont.truetype("arial.ttf", 13)
        except Exception:
            self.font_title = ImageFont.load_default()
            self.font_subtitle = ImageFont.load_default()
            self.font_body = ImageFont.load_default()
            self.font_body_bold = ImageFont.load_default()
            self.font_mono = ImageFont.load_default()
            self.font_mono_bold = ImageFont.load_default()
            self.font_micr = ImageFont.load_default()
            self.font_small = ImageFont.load_default()

    def generate_all_samples(self):
        samples_def = [
            ("faded_passbook.png", self.generate_faded_passbook),
            ("stained_cheque.png", self.generate_stained_cheque),
            ("degraded_kyc.png", self.generate_degraded_kyc),
            ("deposit_slip.png", self.generate_deposit_slip)
        ]
        result = {}
        for filename, gen_fn in samples_def:
            path = os.path.join(self.output_dir, filename)
            if not os.path.exists(path):
                img = gen_fn()
                cv2.imwrite(path, img)
            result[filename] = os.path.abspath(path)
        return result

    def generate_faded_passbook(self) -> np.ndarray:
        w, h = 1100, 750
        # Aged paper with warm yellowish hue
        base = np.full((h, w, 3), [220, 238, 248], dtype=np.uint8)

        # Subtle paper grain
        grain = np.random.normal(0, 4, (h, w, 3)).astype(np.int16)
        base = np.clip(base.astype(np.int16) + grain, 0, 255).astype(np.uint8)

        pil_img = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_img)

        # Outer border
        draw.rectangle([(25, 20), (1075, 730)], outline=(110, 100, 85), width=2)

        # Bank Header
        draw.text((360, 30), "STATE BANK OF INDIA", fill=(20, 30, 50), font=self.font_title)
        draw.text((410, 65), "SAVINGS BANK PASSBOOK", fill=(60, 65, 75), font=self.font_subtitle)
        draw.line([(40, 95), (1060, 95)], fill=(120, 110, 95), width=2)

        # Customer Header Block
        draw.text((50, 105), "ACCOUNT HOLDER : RAJESH KUMAR SHARMA", fill=(30, 35, 45), font=self.font_body_bold)
        draw.text((50, 130), "ACCOUNT NO      : 30891245678", fill=(15, 20, 35), font=self.font_mono_bold)
        draw.text((620, 105), "CIF NUMBER  : 894102934", fill=(30, 35, 45), font=self.font_body_bold)
        draw.text((620, 130), "IFSC CODE   : SBIN0001234", fill=(15, 20, 35), font=self.font_mono_bold)
        draw.text((620, 155), "BRANCH      : CONNAUGHT PLACE", fill=(40, 45, 55), font=self.font_body)
        draw.line([(40, 185), (1060, 185)], fill=(100, 90, 80), width=2)

        # Table Header
        draw.rectangle([(40, 195), (1060, 235)], fill=(225, 220, 205), outline=(90, 80, 70), width=1)
        headers = ["DATE", "PARTICULARS", "CHQ NO", "WITHDRAWALS (DR)", "DEPOSITS (CR)", "BALANCE"]
        col_x = [55, 175, 450, 570, 750, 910]
        for x, title in zip(col_x, headers):
            draw.text((x, 205), title, fill=(20, 25, 35), font=self.font_body_bold)

        # Transactions
        tx_data = [
            ("12/04/1994", "B/F BALANCE", "-", "-", "-", "15,420.50"),
            ("18/04/1994", "BY CLEARING", "241908", "-", "12,500.00", "27,920.50"),
            ("02/05/1994", "TO SELF CHQ", "014521", "4,000.00", "-", "23,920.50"),
            ("15/05/1994", "BY SALARY MAY", "-", "-", "18,250.00", "42,170.50"),
            ("29/05/1994", "ELECTRICITY BILL", "014522", "1,350.00", "-", "40,820.50"),
            ("11/06/1994", "TO CASH WITHDRAWAL", "-", "5,000.00", "-", "35,820.50"),
            ("30/06/1994", "HALF YEARLY INT", "-", "-", "645.00", "36,465.50"),
            ("14/07/1994", "BY CHEQUE DEPOSIT", "981204", "-", "25,000.00", "61,465.50"),
            ("28/07/1994", "TO LIC PREMIUM", "014523", "3,850.00", "-", "57,615.50")
        ]

        y_pos = 245
        for tx in tx_data:
            draw.line([(40, y_pos + 38), (1060, y_pos + 38)], fill=(195, 190, 180), width=1)
            for x, val in zip(col_x, tx):
                draw.text((x, y_pos + 8), val, fill=(35, 40, 55), font=self.font_mono)
            y_pos += 45

        # Teller Stamp (Red ink)
        draw.ellipse([(820, 540), (980, 700)], outline=(190, 45, 45), width=3)
        draw.ellipse([(830, 550), (970, 690)], outline=(190, 45, 45), width=1)
        draw.text((865, 580), "SBI DELHI", fill=(190, 45, 45), font=self.font_body_bold)
        draw.text((855, 610), "VERIFIED", fill=(190, 45, 45), font=self.font_subtitle)
        draw.text((850, 640), "30-JUL-1994", fill=(190, 45, 45), font=self.font_body_bold)

        img_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

        # Simulate Aging Degradation:
        # Fading: lower contrast and lighten ink
        img_faded = cv2.addWeighted(img_bgr, 0.78, np.full_like(img_bgr, 235), 0.22, 0)

        # Coffee stain over middle rows
        mask = np.zeros((h, w), dtype=np.float32)
        cv2.circle(mask, (320, 360), 95, 1.0, -1)
        mask = cv2.GaussianBlur(mask, (31, 31), 0)
        stain_color = np.array([140, 180, 210], dtype=np.float32)
        img_faded = np.clip(img_faded * (1.0 - 0.28 * mask[:, :, None]) + stain_color * (0.28 * mask[:, :, None]), 0, 255).astype(np.uint8)

        # Slight optical scanner blur
        img_faded = cv2.GaussianBlur(img_faded, (3, 3), 0.6)
        return img_faded

    def generate_stained_cheque(self) -> np.ndarray:
        w, h = 1150, 520
        # Light pastel green cheque security background
        base = np.full((h, w, 3), [225, 245, 230], dtype=np.uint8)

        pil_img = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_img)

        # Cheque Border
        draw.rectangle([(25, 20), (1125, 500)], outline=(60, 100, 75), width=2)

        # Bank Header
        draw.text((45, 30), "HDFC BANK LTD", fill=(10, 30, 80), font=self.font_title)
        draw.text((45, 65), "CONNAUGHT CIRCUS BRANCH, NEW DELHI - 110001", fill=(50, 60, 70), font=self.font_body)
        draw.text((45, 88), "RTGS / NEFT IFSC: HDFC0000128", fill=(30, 40, 50), font=self.font_body_bold)

        # Date Boxes
        draw.text((800, 35), "DATE", fill=(30, 35, 40), font=self.font_body_bold)
        date_digits = ["1", "8", "0", "6", "1", "9", "9", "8"]
        for i, d in enumerate(date_digits):
            draw.rectangle([(855 + i * 28, 28), (878 + i * 28, 62)], outline=(50, 60, 50), width=1)
            draw.text((861 + i * 28, 33), d, fill=(15, 20, 30), font=self.font_mono_bold)

        # A/C Payee Crossing
        draw.line([(30, 80), (140, 22)], fill=(20, 20, 20), width=2)
        draw.line([(50, 100), (160, 42)], fill=(20, 20, 20), width=2)
        draw.text((55, 50), "A/C PAYEE", fill=(20, 20, 20), font=self.font_body_bold)

        # Payee
        draw.text((45, 130), "PAY", fill=(20, 25, 30), font=self.font_body_bold)
        draw.text((120, 126), "M/S MODERN ENTERPRISES PVT LTD", fill=(10, 20, 60), font=self.font_subtitle)
        draw.text((940, 130), "OR BEARER", fill=(50, 55, 60), font=self.font_body_bold)
        draw.line([(100, 155), (930, 155)], fill=(70, 75, 80), width=1)

        # Amount in Words
        draw.text((45, 185), "RUPEES", fill=(20, 25, 30), font=self.font_body_bold)
        draw.text((150, 180), "One Lakh Twenty Five Thousand Only", fill=(10, 20, 60), font=self.font_subtitle)
        draw.line([(135, 210), (870, 210)], fill=(70, 75, 80), width=1)

        # Numerical Amount Box
        draw.rectangle([(885, 170), (1100, 225)], fill=(235, 250, 240), outline=(30, 70, 40), width=2)
        draw.text((900, 180), "Rs.  1,25,000/-", fill=(15, 20, 30), font=self.font_title)

        # Account Details
        draw.text((110, 260), "A/C NO.", fill=(30, 35, 40), font=self.font_body_bold)
        draw.rectangle([(190, 248), (470, 292)], outline=(50, 60, 50), width=1)
        draw.text((215, 255), "0145209001832", fill=(15, 20, 30), font=self.font_mono_bold)

        # Signatory
        draw.text((850, 320), "For MODERN METALS LTD", fill=(40, 45, 50), font=self.font_body)
        draw.line([(820, 385), (1080, 385)], fill=(50, 55, 60), width=1)
        draw.text((865, 395), "AUTHORISED SIGNATORY", fill=(50, 55, 60), font=self.font_body_bold)

        # Cheque MICR Strip
        draw.rectangle([(25, 430), (1125, 498)], fill=(248, 248, 242), outline=(80, 85, 90), width=1)
        draw.text((180, 450), '"045120"   400240012 :   014520 "   10', fill=(10, 15, 20), font=self.font_micr)

        img_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

        # Dark coffee stain over the center
        mask = np.zeros((h, w), dtype=np.float32)
        cv2.circle(mask, (550, 240), 110, 1.0, -1)
        mask = cv2.GaussianBlur(mask, (35, 35), 0)
        stain_color = np.array([125, 165, 200], dtype=np.float32)
        img_bgr = np.clip(img_bgr * (1.0 - 0.32 * mask[:, :, None]) + stain_color * (0.32 * mask[:, :, None]), 0, 255).astype(np.uint8)

        # Faint fold line
        cv2.line(img_bgr, (540, 20), (540, 500), (150, 175, 160), 2)
        img_bgr = cv2.GaussianBlur(img_bgr, (3, 3), 0.7)

        return img_bgr

    def generate_degraded_kyc(self) -> np.ndarray:
        w, h = 950, 600
        base = np.full((h, w, 3), [225, 230, 240], dtype=np.uint8)

        pil_img = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_img)

        draw.rectangle([(30, 25), (920, 575)], outline=(60, 80, 110), width=2)
        draw.text((310, 40), "INCOME TAX DEPARTMENT", fill=(10, 25, 65), font=self.font_title)
        draw.text((395, 75), "GOVT. OF INDIA", fill=(25, 45, 85), font=self.font_subtitle)
        draw.line([(45, 110), (905, 110)], fill=(70, 90, 120), width=2)

        # Photo Box
        draw.rectangle([(65, 140), (255, 360)], outline=(60, 70, 80), fill=(210, 218, 228), width=1)
        draw.text((120, 240), "[ PHOTO ]", fill=(80, 90, 105), font=self.font_body_bold)

        # Details
        draw.text((290, 140), "PERMANENT ACCOUNT NUMBER", fill=(45, 55, 75), font=self.font_body)
        draw.text((290, 168), "ABCDE1234F", fill=(10, 15, 30), font=self.font_title)

        draw.text((290, 220), "NAME", fill=(55, 65, 80), font=self.font_body)
        draw.text((290, 245), "SUNIL VIKRAM MEHTA", fill=(15, 20, 40), font=self.font_subtitle)

        draw.text((290, 290), "FATHER'S NAME", fill=(55, 65, 80), font=self.font_body)
        draw.text((290, 315), "VIKRAM NATH MEHTA", fill=(15, 20, 40), font=self.font_subtitle)

        draw.text((290, 360), "DATE OF BIRTH", fill=(55, 65, 80), font=self.font_body)
        draw.text((290, 385), "14/08/1972", fill=(15, 20, 40), font=self.font_subtitle)

        draw.text((65, 410), "SIGNATURE", fill=(55, 65, 80), font=self.font_body)
        draw.line([(65, 480), (255, 480)], fill=(40, 50, 60), width=1)
        draw.text((95, 440), "Sunil Mehta", fill=(15, 20, 60), font=self.font_subtitle)

        img_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

        # Photocopy aging: faded ink + noise
        img_bgr = cv2.addWeighted(img_bgr, 0.75, np.full_like(img_bgr, 230), 0.25, 0)
        cv2.line(img_bgr, (60, 70), (880, 550), (170, 175, 185), 2)
        img_bgr = cv2.GaussianBlur(img_bgr, (3, 3), 0.7)

        return img_bgr

    def generate_deposit_slip(self) -> np.ndarray:
        w, h = 1000, 580
        base = np.full((h, w, 3), [225, 235, 245], dtype=np.uint8)

        pil_img = Image.fromarray(cv2.cvtColor(base, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_img)

        draw.rectangle([(25, 20), (975, 560)], outline=(70, 85, 105), width=2)
        draw.text((340, 30), "PUNJAB NATIONAL BANK", fill=(25, 35, 70), font=self.font_title)
        draw.text((370, 65), "PAY-IN-SLIP / DEPOSIT SLIP", fill=(50, 65, 85), font=self.font_subtitle)
        draw.line([(40, 95), (960, 95)], fill=(100, 110, 125), width=1)

        draw.text((50, 110), "BRANCH: SECTOR 18, NOIDA", fill=(35, 45, 55), font=self.font_body_bold)
        draw.text((680, 110), "DATE: 12/03/1995", fill=(25, 30, 40), font=self.font_mono_bold)

        draw.text((50, 145), "ACCOUNT NO : 10450001004921", fill=(15, 20, 35), font=self.font_mono_bold)
        draw.text((680, 145), "IFSC: PUNB0014500", fill=(15, 20, 35), font=self.font_mono_bold)

        draw.text((50, 180), "NAME: ANIL KAPOOR", fill=(20, 25, 35), font=self.font_body_bold)
        draw.line([(40, 215), (960, 215)], fill=(100, 110, 125), width=1)

        # Denomination Table
        draw.rectangle([(50, 235), (550, 460)], outline=(60, 70, 80))
        draw.text((65, 245), "DENOMINATION", fill=(20, 25, 35), font=self.font_body_bold)
        draw.text((300, 245), "PIECES", fill=(20, 25, 35), font=self.font_body_bold)
        draw.text((420, 245), "AMOUNT (RS.)", fill=(20, 25, 35), font=self.font_body_bold)

        rows = [
            ("Rs. 500 x", "40", "20,000.00"),
            ("Rs. 100 x", "-", "-"),
            ("Rs.  50 x", "-", "-"),
            ("TOTAL", "", "Rs. 20,000.00")
        ]
        y = 285
        for r in rows:
            draw.line([(50, y + 28), (550, y + 28)], fill=(180, 190, 200), width=1)
            draw.text((65, y + 4), r[0], fill=(25, 30, 40), font=self.font_mono)
            draw.text((320, y + 4), r[1], fill=(25, 30, 40), font=self.font_mono)
            draw.text((420, y + 4), r[2], fill=(15, 20, 30), font=self.font_mono_bold)
            y += 40

        draw.text((50, 485), "AMOUNT IN WORDS: Twenty Thousand Only", fill=(15, 20, 35), font=self.font_body_bold)
        draw.text((680, 485), "CASHIER SIGNATURE", fill=(45, 55, 65), font=self.font_body)
        draw.line([(660, 475), (860, 475)], fill=(60, 70, 80), width=1)

        img_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
        img_bgr = cv2.GaussianBlur(img_bgr, (3, 3), 0.7)
        return img_bgr
