"""Curated Retrieval-Augmented Generation (RAG) medical knowledge base.

Only uses verified public health guidance from WHO, MedlinePlus, NHS, CDC,
and National Health Portal of India (NHP). Never fabricates citations.
"""

import re
from typing import Dict, List

MEDICAL_KNOWLEDGE_DOCS: List[Dict[str, str]] = [
    {
        "id": "hypertension-bp",
        "topic": "Blood Pressure & Hypertension",
        "keywords": "blood pressure bp hypertension systolic diastolic mmhg heart artery",
        "summary": (
            "Blood pressure measures the force of blood pushing against artery walls. "
            "Systolic (top number) reflects pressure during heartbeats (typical normal < 120 mmHg), "
            "and diastolic (bottom number) reflects pressure between beats (typical normal < 80 mmHg). "
            "Persistent readings at or above 130/80 or 140/90 mmHg (depending on guideline) require medical evaluation."
        ),
        "precautions": "Seek urgent care if high BP is accompanied by chest pain, shortness of breath, severe headache, or vision changes.",
        "source": "WHO / MedlinePlus / NHS",
    },
    {
        "id": "diabetes-hba1c",
        "topic": "Diabetes & HbA1c Testing",
        "keywords": "diabetes blood sugar glucose hba1c a1c insulin prediabetes fasting",
        "summary": (
            "Diabetes occurs when blood glucose remains elevated because the body produces insufficient insulin "
            "or cannot use insulin effectively. HbA1c reflects average blood glucose over 2–3 months: "
            "below 5.7% is typically normal, 5.7%–6.4% indicates prediabetes, and 6.5% or higher suggests diabetes."
        ),
        "precautions": "Targets depend on age and medical history; confirm diagnosis and treatment plans with a licensed clinician.",
        "source": "CDC / MedlinePlus",
    },
    {
        "id": "lipid-cholesterol",
        "topic": "Cholesterol & Lipid Panel",
        "keywords": "cholesterol ldl hdl triglycerides lipid panel heart plaque",
        "summary": (
            "A lipid panel measures LDL ('bad' cholesterol that can build up in arteries), "
            "HDL ('good' cholesterol that helps clear excess cholesterol), and triglycerides (blood fats). "
            "Healthy diet, physical activity, and prescribed lipid-lowering therapy help manage cardiovascular risk."
        ),
        "precautions": "Interpret lipid values alongside overall cardiovascular risk with your doctor.",
        "source": "MedlinePlus / NHS",
    },
    {
        "id": "thyroid-tsh",
        "topic": "Thyroid Function & TSH",
        "keywords": "thyroid tsh hypothyroidism hyperthyroidism metabolism hormone",
        "summary": (
            "TSH (Thyroid-Stimulating Hormone) regulates metabolism, energy, and body temperature. "
            "Elevated TSH is commonly associated with an underactive thyroid (hypothyroidism), while low TSH "
            "is commonly associated with an overactive thyroid (hyperthyroidism). Reference ranges vary by lab and pregnancy/post-partum status."
        ),
        "precautions": "Never start or adjust thyroid hormone doses without clinician review of your lab's reference range.",
        "source": "MedlinePlus / NHS",
    },
    {
        "id": "cbc-iron-ferritin",
        "topic": "Hemoglobin, Ferritin & Anemia",
        "keywords": "hemoglobin ferritin iron anemia cbc fatigue red blood cells",
        "summary": (
            "Hemoglobin carries oxygen in red blood cells, and ferritin reflects stored iron in the body. "
            "Low hemoglobin or ferritin can indicate iron-deficiency anemia, often causing fatigue, weakness, or dizziness."
        ),
        "precautions": "Reference ranges vary by age, sex, and lab; consult a doctor before taking high-dose iron supplements.",
        "source": "WHO / MedlinePlus",
    },
    {
        "id": "vitamin-d",
        "topic": "Vitamin D & Bone Health",
        "keywords": "vitamin d 25-oh calcium bone immune deficiency insufficiency",
        "summary": (
            "Vitamin D supports calcium absorption, bone strength, and immune function. "
            "25-OH Vitamin D levels below 20–30 ng/mL are commonly classified as deficient or insufficient depending on lab cutoffs."
        ),
        "precautions": "Excessive vitamin D supplementation can cause high calcium levels; follow clinician-recommended dosing.",
        "source": "MedlinePlus / NHS",
    },
    {
        "id": "fever-infection",
        "topic": "Fever & Infection Awareness",
        "keywords": "fever temperature infection chills hydration 100.4 38",
        "summary": (
            "A fever (typically 100.4°F / 38°C or higher) is a common immune response to infection. "
            "Rest, fluids, and monitoring temperature help manage mild viral fevers."
        ),
        "precautions": "Seek prompt medical care for fever lasting >2–3 days, very high temperature, infant fever, stiff neck, confusion, or breathing difficulty.",
        "source": "CDC / NHS",
    },
    {
        "id": "medication-safety",
        "topic": "Medication Safety, Antibiotics & Interactions",
        "keywords": "antibiotic antibiotics painkiller nsaid medicine side effect interaction missed dose",
        "summary": (
            "Antibiotics treat bacterial infections and do not cure viral illnesses like the common cold or flu. "
            "Painkillers/NSAIDs and prescription medicines can interact with other drugs or stomach/kidney conditions."
        ),
        "precautions": "Never share prescriptions or change doses without consulting your prescribing doctor or pharmacist.",
        "source": "WHO / MedlinePlus",
    },
    {
        "id": "nutrition-lifestyle",
        "topic": "Nutrition & Preventive Healthcare",
        "keywords": "nutrition diet healthy eating hydration water exercise preventive",
        "summary": (
            "Preventive health relies on a balanced diet (vegetables, fruits, whole grains, lean proteins, healthy fats), "
            "adequate hydration, regular physical activity (at least 150 minutes/week of moderate activity for adults), and routine screenings."
        ),
        "precautions": "Dietary needs differ for diabetes, kidney disease, pregnancy, and infants; consult a doctor or dietitian.",
        "source": "WHO / National Health Portal of India (NHP)",
    },
    {
        "id": "mental-wellbeing",
        "topic": "Mental & Emotional Wellbeing",
        "keywords": "mental health stress anxiety depression sleep insomnia burnout wellbeing",
        "summary": (
            "Mental wellbeing is supported by consistent sleep, physical activity, relaxation/breathing techniques, and social support. "
            "Persistent anxiety, low mood, or sleep disruption can be effectively managed with professional support."
        ),
        "precautions": "Seek prompt professional help—or contact emergency/crisis services immediately—if experiencing thoughts of self-harm.",
        "source": "WHO / NHS",
    },
    {
        "id": "women-child-health",
        "topic": "Women's & Child Healthcare",
        "keywords": "women maternal post-partum pregnancy child baby vaccination immunization",
        "summary": (
            "Maternal care includes post-partum thyroid and iron monitoring, while child health focuses on growth tracking, "
            "nutrition, and timely routine immunizations."
        ),
        "precautions": "Follow your pediatrician's or OB-GYN's schedule and seek urgent care for infant fever, poor feeding, or breathing distress.",
        "source": "WHO / National Health Portal of India (NHP)",
    },
    {
        "id": "first-aid-emergency",
        "topic": "First Aid & Emergency Awareness",
        "keywords": "first aid burn cut bleeding choking chest pain stroke heart attack emergency",
        "summary": (
            "Minor cuts should be washed with clean water and covered; minor burns should be cooled under cool running water for 10–20 minutes. "
            "Urgent warning signs include chest pain, difficulty breathing, sudden weakness/slurred speech, or uncontrolled bleeding."
        ),
        "precautions": "Call local emergency services immediately for life-threatening or severe symptoms.",
        "source": "NHS / CDC",
    },
    {
        "id": "digital-health-abdm",
        "topic": "Healthcare Systems, ABHA & DPDP Privacy",
        "keywords": "abha abdm dpdp privacy fhir nhcx digital health consent",
        "summary": (
            "ABHA (Ayushman Bharat Health Account) is India's 14-digit digital health ID for consent-based record sharing. "
            "India's DPDP Act 2023 requires explicit, unbundled user consent, revocability, minor protection, and audit logging."
        ),
        "precautions": "Only share Consent Access Tokens with trusted clinicians and revoke access when no longer needed.",
        "source": "National Health Portal of India (NHP)",
    },
]


def retrieve_medical_knowledge(query: str, top_k: int = 2) -> List[Dict[str, str]]:
    """Retrieve the top matching curated medical knowledge entries for a query."""
    q = (query or "").strip().lower()
    if not q:
        return []
    tokens = {t for t in re.split(r"[^a-z0-9]+", q) if len(t) >= 2}
    scored = []
    for doc in MEDICAL_KNOWLEDGE_DOCS:
        kw_tokens = set(doc["keywords"].split())
        overlap = len(tokens & kw_tokens)
        phrase_hits = sum(1 for kw in kw_tokens if len(kw) >= 4 and kw in q)
        score = overlap * 2 + phrase_hits
        if score >= 2:
            scored.append((score, doc))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [doc for _, doc in scored[:top_k]]
