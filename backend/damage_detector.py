"""
Document Damage Detection Engine for Legacy Banking Documents.
Analyzes fading, stains, blur, folds, tears, speckles, and low-contrast regions.
"""
import cv2
import numpy as np
from typing import Dict, Any, List


class DamageDetector:
    def __init__(self):
        pass

    def analyze(self, image_bgr: np.ndarray) -> Dict[str, Any]:
        """
        Runs comprehensive damage diagnostics on input banking document scan.
        Returns numerical scores, damage categories, bounding boxes of affected areas,
        and recommended restoration operations.
        """
        h, w = image_bgr.shape[:2]
        gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

        # 1. Blur & Sharpness Analysis
        blur_metrics = self._detect_blur(gray)

        # 2. Fading & Contrast Analysis
        fading_metrics = self._detect_fading(gray)

        # 3. Stain & Ink Bleed Detection
        stain_metrics = self._detect_stains(image_bgr, gray)

        # 4. Folds, Creases & Edge Tear Detection
        fold_tear_metrics = self._detect_folds_and_tears(image_bgr, gray)

        # 5. Noise & Mould Speckle Detection
        noise_metrics = self._detect_noise(gray)

        # 6. Synthesize Overall Damage Score (0 to 100)
        overall_score = (
            0.25 * fading_metrics['fading_score'] +
            0.25 * stain_metrics['stain_score'] +
            0.25 * blur_metrics['blur_score'] +
            0.15 * fold_tear_metrics['fold_tear_score'] +
            0.10 * noise_metrics['noise_score']
        )
        overall_score = round(min(100.0, max(0.0, overall_score)), 1)

        if overall_score < 25:
            severity = "Low"
            status_color = "#10b981"  # Emerald
        elif overall_score < 50:
            severity = "Moderate"
            status_color = "#f59e0b"  # Amber
        elif overall_score < 75:
            severity = "Severe"
            status_color = "#f97316"  # Orange
        else:
            severity = "Critical"
            status_color = "#ef4444"  # Red

        # Collect detected defect regions for visual inspection
        defect_regions = []
        defect_regions.extend(stain_metrics['stain_boxes'])
        defect_regions.extend(fold_tear_metrics['fold_boxes'])

        # Recommend enhancement modes
        recommendations = []
        if fading_metrics['fading_score'] > 35:
            recommendations.append("Faded Text Recovery (CLAHE & Illumination Normalization)")
        if stain_metrics['stain_score'] > 30:
            recommendations.append("Stain & Bleed Removal (Morphological Filtering & Inpainting)")
        if blur_metrics['blur_score'] > 35:
            recommendations.append("NAFNet Deep Deblurring & Super-Resolution")
        if fold_tear_metrics['fold_tear_score'] > 25:
            recommendations.append("Deskew, Flattening & Boundary Inpainting")
        if not recommendations:
            recommendations.append("Comprehensive Banking Document Restoration (All-in-One)")

        return {
            "overall_damage_score": overall_score,
            "damage_severity": severity,
            "status_color": status_color,
            "metrics": {
                "fading": fading_metrics,
                "stains": stain_metrics,
                "blur": blur_metrics,
                "folds_tears": fold_tear_metrics,
                "noise": noise_metrics
            },
            "recommendations": recommendations,
            "defect_regions": defect_regions[:15]  # Cap to top 15 regions
        }

    def _detect_blur(self, gray: np.ndarray) -> Dict[str, Any]:
        """Calculates blur using Laplacian variance and frequency gradients."""
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()

        # Typical sharp document has laplacian_var > 300, blurry < 100
        # Map to blur score: 0 (sharp) to 100 (heavily blurred)
        if laplacian_var >= 400:
            blur_score = 5.0
        elif laplacian_var >= 150:
            blur_score = 25.0 - (laplacian_var - 150) / 250 * 20.0
        elif laplacian_var >= 50:
            blur_score = 60.0 - (laplacian_var - 50) / 100 * 35.0
        else:
            blur_score = min(100.0, 95.0 - laplacian_var)

        sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        grad_mag = np.mean(np.sqrt(sobelx**2 + sobely**2))

        return {
            "blur_score": round(float(blur_score), 1),
            "laplacian_variance": round(float(laplacian_var), 1),
            "edge_gradient_energy": round(float(grad_mag), 2),
            "is_degraded": bool(blur_score > 40)
        }

    def _detect_fading(self, gray: np.ndarray) -> Dict[str, Any]:
        """Calculates text fading and loss of dynamic contrast range."""
        p5 = np.percentile(gray, 5)
        p95 = np.percentile(gray, 95)
        dynamic_range = float(p95 - p5)

        # Lower dynamic range means low contrast / severe fading
        mean_val = float(np.mean(gray))
        std_val = float(np.std(gray))

        # Text documents should have wide spread (p95 - p5 > 130)
        if dynamic_range >= 160:
            fading_score = 10.0
        elif dynamic_range >= 100:
            fading_score = 45.0 - (dynamic_range - 100) / 60 * 35.0
        else:
            fading_score = min(100.0, 95.0 - (dynamic_range / 100) * 50.0)

        # If image is overly bright and low contrast, fading is elevated
        if mean_val > 215 and std_val < 35:
            fading_score = min(100.0, fading_score + 20.0)

        return {
            "fading_score": round(float(fading_score), 1),
            "contrast_dynamic_range": round(dynamic_range, 1),
            "mean_luminance": round(mean_val, 1),
            "luminance_std": round(std_val, 1),
            "is_faded": bool(fading_score > 35)
        }

    def _detect_stains(self, bgr: np.ndarray, gray: np.ndarray) -> Dict[str, Any]:
        """Detects moisture spots, coffee/tea stains, ink bleed, and blotches."""
        h, w = gray.shape

        # Lab color space: b channel captures yellowing/aging, a captures red/stamp bleed
        lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
        l_chan, a_chan, b_chan = cv2.split(lab)

        # Background estimation via large morphological closing
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (25, 25))
        bg_est = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
        diff = cv2.absdiff(bg_est, gray)

        # Threshold areas with non-text blotches
        _, stain_thresh = cv2.threshold(diff, 28, 255, cv2.THRESH_BINARY)
        # Filter small dots (keep blotches larger than text strokes)
        stain_clean = cv2.morphologyEx(stain_thresh, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))

        # Also detect yellowing variance
        yellow_dev = float(np.std(b_chan))

        stained_pixels = cv2.countNonZero(stain_clean)
        stain_area_pct = (stained_pixels / (h * w)) * 100.0

        stain_score = min(100.0, stain_area_pct * 8.0 + (yellow_dev * 1.5))

        # Find stain bounding boxes
        contours, _ = cv2.findContours(stain_clean, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        stain_boxes = []
        for c in contours:
            area = cv2.contourArea(c)
            if area > 120:  # Ignore tiny noise
                x, y, bw, bh = cv2.boundingRect(c)
                stain_boxes.append({
                    "type": "stain",
                    "label": "Stain / Bleed Spot",
                    "bbox": [int(x), int(y), int(bw), int(bh)],
                    "confidence": round(min(0.99, float(area) / 1000.0 + 0.5), 2)
                })

        return {
            "stain_score": round(float(stain_score), 1),
            "stained_area_percent": round(float(stain_area_pct), 2),
            "yellowing_variance": round(yellow_dev, 2),
            "stain_boxes": sorted(stain_boxes, key=lambda b: b['bbox'][2] * b['bbox'][3], reverse=True)[:8],
            "has_stains": bool(stain_score > 25)
        }

    def _detect_folds_and_tears(self, bgr: np.ndarray, gray: np.ndarray) -> Dict[str, Any]:
        """Detects straight fold lines, book gutter shadows, and torn document borders."""
        h, w = gray.shape

        # Edge detection with Canny
        edges = cv2.Canny(gray, 40, 120)

        # Hough lines for fold creases
        min_line_len = min(h, w) // 4
        lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=80,
                                minLineLength=min_line_len, maxLineGap=20)

        fold_boxes = []
        fold_count = 0
        if lines is not None:
            for line in lines:
                l = line[0] if hasattr(line, '__len__') and len(line) == 1 else line
                if hasattr(l, '__len__') and len(l) == 4:
                    x1, y1, x2, y2 = int(l[0]), int(l[1]), int(l[2]), int(l[3])
                else:
                    continue
                length = np.sqrt((x2 - x1)**2 + (y2 - y1)**2)
                if length >= min_line_len:
                    fold_count += 1
                    min_x, max_x = min(x1, x2), max(x1, x2)
                    min_y, max_y = min(y1, y2), max(y1, y2)
                    fold_boxes.append({
                        "type": "crease",
                        "label": "Fold / Crease Line",
                        "bbox": [int(min_x), int(min_y), int(max(10, max_x - min_x)), int(max(10, max_y - min_y))],
                        "confidence": 0.88
                    })

        # Tear detection along outer 5% margin
        margin_x = int(w * 0.05)
        margin_y = int(h * 0.05)
        border_mask = np.zeros_like(gray)
        border_mask[:margin_y, :] = 255
        border_mask[-margin_y:, :] = 255
        border_mask[:, :margin_x] = 255
        border_mask[:, -margin_x:] = 255

        border_edges = cv2.bitwise_and(edges, border_mask)
        border_defect_count = cv2.countNonZero(border_edges)
        border_tear_score = min(50.0, (border_defect_count / (2 * (h + w))) * 25.0)

        fold_score = min(100.0, fold_count * 18.0 + border_tear_score)

        return {
            "fold_tear_score": round(float(fold_score), 1),
            "crease_count": int(fold_count),
            "border_tear_severity": round(float(border_tear_score), 1),
            "fold_boxes": fold_boxes[:5],
            "has_tears_or_folds": bool(fold_score > 30)
        }

    def _detect_noise(self, gray: np.ndarray) -> Dict[str, Any]:
        """Measures salt-and-pepper noise and paper mould speckle."""
        # Median filter residual
        median = cv2.medianBlur(gray, 3)
        diff = cv2.absdiff(gray, median)
        noise_variance = float(np.var(diff))
        noise_score = min(100.0, (noise_variance / 25.0) * 80.0)

        return {
            "noise_score": round(float(noise_score), 1),
            "noise_variance": round(noise_variance, 2),
            "has_high_noise": bool(noise_score > 30)
        }
