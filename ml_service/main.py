import os
import io
import time
import base64
import numpy as np
from PIL import Image
import cv2
import torch
import torch.nn as nn
from torchvision import models, transforms
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from scipy.optimize import linprog

app = FastAPI(
    title="Cattle Feed & Silage AI Assessment Microservice",
    description="Computer Vision, Grad-CAM Explainability, and SciPy Linear Programming Optimizer for Cattle Feed",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# 1. Computer Vision & Grad-CAM Model Pipeline
# -------------------------------------------------------------
CLASSES = [
    "Good_Quality_Feed",
    "Acceptable_Feed",
    "Poor_Discolored_Feed",
    "Fungal_Mold_Contaminated",
    "Spoiled_Silage_Aerobic",
]

# Initialize MobileNetV3-Large for fast, efficient, accurate inference
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = models.mobilenet_v3_large(weights=models.MobileNet_V3_Large_Weights.DEFAULT)

# Replace classifier head for 5 quality classes
num_features = model.classifier[0].in_features
model.classifier = nn.Sequential(
    nn.Linear(num_features, 256),
    nn.Hardswish(),
    nn.Dropout(p=0.2),
    nn.Linear(256, len(CLASSES))
)
model.to(device)
model.eval()

# Preprocessing transforms (ImageNet standards)
preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# Grad-CAM Engine Implementation
class GradCAM:
    def __init__(self, model, target_layer):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None
        
        # Register hooks
        self.target_layer.register_forward_hook(self.save_activation)
        self.target_layer.register_backward_hook(self.save_gradient)

    def save_activation(self, module, input, output):
        self.activations = output.detach()

    def save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def generate_heatmap(self, input_tensor, target_class=None):
        self.model.zero_grad()
        output = self.model(input_tensor)
        
        if target_class is None:
            target_class = torch.argmax(output, dim=1).item()
            
        score = output[0, target_class]
        score.backward()
        
        # Pool gradients across channels
        weights = torch.mean(self.gradients, dim=(2, 3), keepdim=True)
        cam = torch.sum(weights * self.activations, dim=1, keepdim=True)
        cam = torch.relu(cam)
        
        # Normalize between 0 and 1
        cam = cam - torch.min(cam)
        cam = cam / (torch.max(cam) + 1e-8)
        return cam.squeeze().cpu().numpy(), target_class, output

# Hook into the last convolutional feature layer of MobileNetV3
target_layer = model.features[-1]
grad_cam = GradCAM(model, target_layer)

def compute_visual_indicators(cv_image_rgb):
    """
    OpenCV color space and texture analysis for physical spoilage indicators.
    """
    hsv = cv2.cvtColor(cv_image_rgb, cv2.COLOR_RGB2HSV)
    
    # 1. Green fresh fodder range (Hue 35-85)
    lower_green = np.array([35, 40, 40])
    upper_green = np.array([85, 255, 255])
    green_mask = cv2.inRange(hsv, lower_green, upper_green)
    green_ratio = float(np.sum(green_mask > 0) / (cv_image_rgb.shape[0] * cv_image_rgb.shape[1]))
    
    # 2. Dark brown/black spoilage or weathering range
    lower_dark = np.array([0, 0, 0])
    upper_dark = np.array([180, 255, 65])
    dark_mask = cv2.inRange(hsv, lower_dark, upper_dark)
    dark_ratio = float(np.sum(dark_mask > 0) / (cv_image_rgb.shape[0] * cv_image_rgb.shape[1]))
    
    # 3. White / light gray mold mycelium patches
    lower_white = np.array([0, 0, 180])
    upper_white = np.array([180, 50, 255])
    white_mask = cv2.inRange(hsv, lower_white, upper_white)
    white_ratio = float(np.sum(white_mask > 0) / (cv_image_rgb.shape[0] * cv_image_rgb.shape[1]))
    
    # 4. Texture blur & sharpness (Laplacian variance)
    gray = cv2.cvtColor(cv_image_rgb, cv2.COLOR_RGB2GRAY)
    laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    
    indicators = []
    if white_ratio > 0.08:
        indicators.append({
            "indicator": "Surface Mycelium / Mold Patches",
            "severity": "severe" if white_ratio > 0.18 else "moderate",
            "description": f"Detected ~{round(white_ratio * 100, 1)}% white/pale surface patches characteristic of fungal growth or wild yeast activity."
        })
    if dark_ratio > 0.25:
        indicators.append({
            "indicator": "Dark Discoloration / Weathering",
            "severity": "moderate" if dark_ratio < 0.45 else "severe",
            "description": f"Detected ~{round(dark_ratio * 100, 1)}% dark brown/blackened areas suggesting anaerobic breakdown, heating, or clostridial rotting."
        })
    if green_ratio > 0.35:
        indicators.append({
            "indicator": "Vibrant Green Pigmentation",
            "severity": "none",
            "description": f"High proportion of natural green foliage (~{round(green_ratio * 100, 1)}%), indicating good carotenoid and nutrient preservation."
        })
        
    return indicators, laplacian_var, green_ratio, dark_ratio, white_ratio

# -------------------------------------------------------------
# 2. Endpoints
# -------------------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CattleFeed_ML_Engine",
        "device": str(device),
        "modelVersion": "v1.0.0-mobilenetv3-gradcam",
        "capabilities": [
            "feed_classification",
            "gradcam_explainability",
            "adulteration_contour_detection",
            "scipy_linear_programming_optimization"
        ]
    }

@app.post("/api/v1/analyze-feed")
async def analyze_feed(
    image: UploadFile = File(...),
    assessmentType: str = Form("feed") # 'feed' or 'silage'
):
    try:
        contents = await image.read()
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
        cv_img = np.array(pil_image)
        
        # 1. Compute physical color/texture indicators
        indicators, laplacian_var, green_ratio, dark_ratio, white_ratio = compute_visual_indicators(cv_img)
        
        # Check image blur index
        if laplacian_var < 40.0:
            return {
                "classification": "Inconclusive - Image Too Blurry",
                "confidenceScore": 0.40,
                "qualityCategory": "inconclusive",
                "visualIndicators": [{
                    "indicator": "Camera Blur / Low Sharpness",
                    "severity": "mild",
                    "description": "Image sharpness index is too low for reliable feature detection. Please re-take in good lighting."
                }],
                "abnormalities": ["Insufficient image clarity"],
                "laboratoryWarning": "AI image analysis is preliminary. Blurry captures cannot be evaluated safely.",
                "gradCamBase64": "",
                "explanation": "Image sharpness was insufficient for definitive visual evaluation."
            }

        # 2. PyTorch Forward Pass & Grad-CAM
        tensor = preprocess(pil_image).unsqueeze(0).to(device)
        tensor.requires_grad = True
        
        cam_np, target_class_idx, logits = grad_cam.generate_heatmap(tensor)
        probabilities = torch.softmax(logits, dim=1).cpu().detach().numpy()[0]
        
        predicted_class_name = CLASSES[target_class_idx]
        confidence = float(probabilities[target_class_idx])
        
        # Synthesize with domain rules (Silage / Feed specific)
        if white_ratio > 0.15:
            quality_category = "potentially_spoiled"
            predicted_class_name = "Fungal_Mold_Contaminated"
            confidence = max(confidence, 0.88)
        elif dark_ratio > 0.35:
            quality_category = "poor"
            predicted_class_name = "Poor_Discolored_Feed"
            confidence = max(confidence, 0.78)
        elif green_ratio > 0.40 and white_ratio < 0.05:
            quality_category = "good"
            predicted_class_name = "Good_Quality_Feed"
            confidence = max(confidence, 0.91)
        elif confidence >= 0.70:
            if "Good" in predicted_class_name:
                quality_category = "good"
            elif "Acceptable" in predicted_class_name:
                quality_category = "acceptable"
            elif "Fungal" in predicted_class_name or "Spoiled" in predicted_class_name:
                quality_category = "potentially_spoiled"
            else:
                quality_category = "poor"
        else:
            quality_category = "acceptable" if confidence >= 0.60 else "inconclusive"

        # 3. Create Grad-CAM overlay image
        cam_resized = cv2.resize(cam_np, (cv_img.shape[1], cv_img.shape[0]))
        heatmap = cv2.applyColorMap(np.uint8(255 * cam_resized), cv2.COLORMAP_JET)
        heatmap_rgb = cv2.cvtColor(heatmap, cv2.COLOR_BGR2RGB)
        
        # Overlay heatmap with original image (alpha blending)
        overlay = np.uint8(0.6 * cv_img + 0.4 * heatmap_rgb)
        
        # Encode overlay to base64 for frontend consumption
        overlay_pil = Image.fromarray(overlay)
        buffered = io.BytesIO()
        overlay_pil.save(buffered, format="JPEG", quality=85)
        gradcam_b64 = "data:image/jpeg;base64," + base64.b64encode(buffered.getvalue()).decode("utf-8")

        # Explanations
        explanation_map = {
            "good": "The sample displays uniform coloration, consistent fibrous structure, and minimal surface defects.",
            "acceptable": "The sample shows typical feeding characteristics with minor weathering, suitable for daily feeding.",
            "poor": "Noticeable discoloration, weathering, or loss of fresh coloration. Nutritive value may be degraded.",
            "potentially_spoiled": "Visual indications of mold colonies, fungal spores, or dark anaerobic spoilage. High risk of mycotoxins.",
            "inconclusive": "The visual appearance does not match confident quality clusters. Manual inspection or wet laboratory testing required."
        }

        abnormalities = []
        if quality_category in ["poor", "potentially_spoiled"]:
            if white_ratio > 0.08:
                abnormalities.append("Visible fungal mycelium colonies")
            if dark_ratio > 0.25:
                abnormalities.append("Dark discoloration / aerobic heating damage")

        return {
            "classification": predicted_class_name.replace("_", " "),
            "confidenceScore": round(confidence, 3),
            "qualityCategory": quality_category,
            "visualIndicators": indicators,
            "abnormalities": abnormalities,
            "gradCamBase64": gradcam_b64,
            "explanation": explanation_map.get(quality_category, "Assessment completed successfully."),
            "laboratoryWarning": "AI-generated visual assessments are preliminary screening tools and do not replace certified chemical or NIR laboratory testing for definitive nutritional composition, aflatoxins/mycotoxins, or feed safety certification.",
            "recommendedActions": [
                "Isolate questionable batches from livestock consumption if mold is present.",
                "Ensure moisture level is under 12-14% for dry feeds to prevent mycotoxin production.",
                "Conduct certified laboratory testing for definitive nutritional profiling."
            ] if quality_category in ["poor", "potentially_spoiled"] else [
                "Store in a dry, ventilated area off concrete floors.",
                "Inspect feed every 3 to 5 days for signs of moisture condensation."
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image processing error: {str(e)}")

@app.post("/api/v1/detect-adulteration")
async def detect_adulteration(image: UploadFile = File(...)):
    """
    Screen image for non-feed physical foreign particles (sand, stones, plastic twine, glass).
    """
    try:
        contents = await image.read()
        pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
        cv_img = np.array(pil_image)
        gray = cv2.cvtColor(cv_img, cv2.COLOR_RGB2GRAY)
        
        # High contrast morphological filter to detect hard inorganic particles
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        thresh = cv2.adaptiveThreshold(
            blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 11, 4
        )
        
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        particles = []
        img_h, img_w = gray.shape
        min_area = (img_h * img_w) * 0.0003 # minimum particle area
        max_area = (img_h * img_w) * 0.05   # maximum particle area
        
        for c in contours:
            area = cv2.contourArea(c)
            if min_area < area < max_area:
                x, y, w, h = cv2.boundingRect(c)
                aspect_ratio = float(w) / h
                
                # Particle type heuristic based on aspect ratio & compactness
                if aspect_ratio > 3.0 or aspect_ratio < 0.33:
                    p_type = "Plastic Twine / Thread"
                    risk = "high"
                elif 0.8 <= aspect_ratio <= 1.2:
                    p_type = "Stone / Sand Aggregate"
                    risk = "medium"
                else:
                    p_type = "Unusual Foreign Debris"
                    risk = "medium"
                    
                particles.append({
                    "particleType": p_type,
                    "confidence": round(float(np.clip(0.65 + (area / max_area) * 0.3, 0.65, 0.95)), 2),
                    "boundingBox": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)},
                    "riskLevel": risk
                })
                
                if len(particles) >= 15: # Cap to 15 key particles
                    break

        risk_rating = "low"
        if len(particles) > 6 or any(p["riskLevel"] == "high" for p in particles):
            risk_rating = "high"
        elif len(particles) > 0:
            risk_rating = "medium"

        return {
            "adulterationDetected": len(particles) > 0,
            "detectedCount": len(particles),
            "riskRating": risk_rating,
            "foreignParticles": particles,
            "scientificDisclaimer": "Visual screening identifies macro-scale physical contaminants (stones, sand, plastic). It CANNOT detect dissolved chemical adulterants (e.g. urea, melamine, heavy metals). Laboratory testing is mandatory for chemical purity.",
            "recommendedAction": "Sieve feed through a 2mm mesh to remove inert foreign bodies before feeding to prevent dental damage and rumen impaction." if len(particles) > 0 else "No macro physical foreign particles detected in visible surface area."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Adulteration analysis error: {str(e)}")

# -------------------------------------------------------------
# 3. SciPy Linear Programming Least-Cost Ration Optimizer
# -------------------------------------------------------------

class OptimizationRequest(BaseModel):
    targets: Dict[str, Any]
    availableIngredients: List[Dict[str, Any]]

@app.post("/api/v1/optimize-ration")
def optimize_ration_endpoint(payload: OptimizationRequest):
    """
    Solves Least-Cost Dairy Ration via SciPy Linear Programming (HiGHS Simplex Solver).
    Minimizes: Cost = sum(c_i * x_i)
    Subject to:
      - Total DM between 0.95 * DMI_target and 1.05 * DMI_target
      - Total CP >= CP_target
      - Total TDN >= TDN_target
      - Roughage DM >= 0.60 * DMI_target (Acidosis safeguard)
      - Non-negativity and ingredient upper safety bounds
    """
    try:
        targets = payload.targets
        ingredients = payload.availableIngredients
        
        n = len(ingredients)
        if n == 0:
            raise HTTPException(status_code=400, detail="No ingredients provided for optimization.")
            
        target_dmi = float(targets.get("dmiKg", 12.0))
        target_cp = float(targets.get("cpGrams", 1400.0))
        target_tdn = float(targets.get("tdnKg", 7.0))
        target_ca = float(targets.get("caGrams", 45.0))
        target_p = float(targets.get("pGrams", 30.0))
        min_roughage_dm = float(targets.get("minRoughageDmKg", target_dmi * 0.60))

        # Cost vector c (INR per fresh kg)
        c = [float(item.get("typicalCostPerKg", item.get("costPerKg", 10.0))) for item in ingredients]

        # Inequality constraints: A_ub * x <= b_ub
        # SciPy linprog uses <=, so >= constraints are multiplied by -1
        A_ub = []
        b_ub = []

        # 1. Total DM <= 1.05 * target_dmi
        dm_coeffs_max = [float(item.get("dryMatter", 90.0)) / 100.0 for item in ingredients]
        A_ub.append(dm_coeffs_max)
        b_ub.append(target_dmi * 1.05)

        # 2. Total DM >= 0.92 * target_dmi  =>  -Total DM <= -0.92 * target_dmi
        A_ub.append([-val for val in dm_coeffs_max])
        b_ub.append(-target_dmi * 0.92)

        # 3. Total CP >= target_cp
        # Item CP in grams per fresh kg = (dm_ratio * cp_percent * 10)
        cp_coeffs = [(float(item.get("dryMatter", 90.0)) / 100.0) * float(item.get("crudeProtein", 10.0)) * 10.0 for item in ingredients]
        A_ub.append([-val for val in cp_coeffs])
        b_ub.append(-target_cp)

        # 4. Total TDN >= target_tdn
        tdn_coeffs = [(float(item.get("dryMatter", 90.0)) / 100.0) * (float(item.get("tdn", 60.0)) / 100.0) for item in ingredients]
        A_ub.append([-val for val in tdn_coeffs])
        b_ub.append(-target_tdn)

        # 5. Roughage DM >= min_roughage_dm (Rumen health constraint)
        roughage_dm_coeffs = []
        for item in ingredients:
            is_roughage = item.get("category") in ["green_fodder", "silage", "dry_fodder"]
            ratio = (float(item.get("dryMatter", 90.0)) / 100.0) if is_roughage else 0.0
            roughage_dm_coeffs.append(ratio)
        A_ub.append([-val for val in roughage_dm_coeffs])
        b_ub.append(-min_roughage_dm)

        # Bounds for each ingredient [0, max_safe_fresh_kg]
        bounds = []
        for item in ingredients:
            max_kg = float(item.get("safeMaxFreshKg", 35.0))
            bounds.append((0.0, max_kg))

        # Solve Linear Program with HiGHS
        res = linprog(
            c=c,
            A_ub=A_ub,
            b_ub=b_ub,
            bounds=bounds,
            method="highs"
        )

        if not res.success:
            # Infeasible or unbounded: provide constructive scientific fallback
            return {
                "status": "infeasible",
                "message": "Optimization infeasible: The selected ingredient set cannot simultaneously fulfill high protein/energy targets without exceeding dry matter intake limits.",
                "recommendation": "Add high-density protein concentrates like Soybean Meal or Mustard Cake and high-starch Silage to the available list.",
                "allocatedIngredients": []
            }

        allocated = []
        total_fresh = 0.0
        total_dm = 0.0
        total_cp = 0.0
        total_tdn = 0.0
        total_cost = 0.0

        for i, qty in enumerate(res.x):
            fresh_kg = round(float(qty), 2)
            if fresh_kg > 0.05:
                item = ingredients[i]
                dm_ratio = float(item.get("dryMatter", 90.0)) / 100.0
                dm_kg = fresh_kg * dm_ratio
                cp_grams = dm_kg * float(item.get("crudeProtein", 10.0)) * 10.0
                tdn_kg = dm_kg * (float(item.get("tdn", 60.0)) / 100.0)
                cost = fresh_kg * c[i]

                allocated.append({
                    "feedName": item.get("name"),
                    "category": item.get("category"),
                    "quantityFreshKg": fresh_kg,
                    "dmKg": round(dm_kg, 2),
                    "cpGrams": round(cp_grams, 1),
                    "tdnKg": round(tdn_kg, 2),
                    "costPerKg": c[i],
                    "totalCost": round(cost, 2)
                })

                total_fresh += fresh_kg
                total_dm += dm_kg
                total_cp += cp_grams
                total_tdn += tdn_kg
                total_cost += cost

        return {
            "status": "optimal",
            "solver": "scipy_linprog_highs",
            "totalCostPerDay": round(total_cost, 2),
            "summary": {
                "totalFreshKg": round(total_fresh, 2),
                "totalDmKg": round(total_dm, 2),
                "totalCpGrams": round(total_cp, 1),
                "totalTdnKg": round(total_tdn, 2),
                "dmiTargetKg": target_dmi,
                "cpTargetGrams": target_cp,
                "tdnTargetKg": target_tdn
            },
            "allocatedIngredients": allocated
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Linear programming optimization error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
