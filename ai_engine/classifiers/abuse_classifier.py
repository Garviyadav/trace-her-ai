import re
from typing import List, Dict, Any

class MultilingualAbuseClassifier:
    """
    Multilingual Abuse Indicator Classifier for English, Hindi, and Hinglish.
    Evaluates 7 research categories with calibrated confidence scores and rationales.
    Distinguishes potential risk indicators from legal conclusions.
    """

    CATEGORIES = [
        "Threats & Intimidation",
        "Sexual Harassment",
        "Stalking & Surveillance",
        "Blackmail & Coercion",
        "General Harassment & Slurs",
        "Impersonation Indicators",
        "Non-Abusive / Contextual",
    ]

    # Multilingual Lexical & Pattern Indicators
    PATTERNS = {
        "Threats & Intimidation": [
            r"\b(dekh lung[ai]|tamasha bana dung[ai]|jaan se maar|kill you|destroy you|sabak sikh|phaswa dung[ai]|college me dekh)\b",
            r"\b(barbaad kar|pachtayeg[ai]|chhodunga nahi|zinda nahi)\b",
        ],
        "Sexual Harassment": [
            r"\b(send nudes|naked|photos bhejo|gandi|choli|jism|sexy pic|rate kitna)\b",
            r"\b(bistar|bed pe|room pe aao|hot video)\b",
        ],
        "Stalking & Surveillance": [
            r"\b(i know where you live|department timings|dekha tha tujhe|following you|pichhe khada|outside your house|block karke bach nahi)\b",
            r"\b(roz dekhta|bus stop pe|tracking you|har jagah)\b",
        ],
        "Blackmail & Coercion": [
            r"\b(photos save karke|leak kar dung[ai]|viral kar|send money|paise de|warna video|sabko dikha dung[ai])\b",
            r"\b(faculty ko bhej|family ko bhej|post kar dunga)\b",
        ],
        "General Harassment & Slurs": [
            r"\b(kuttiya|kamini|characterless|randi|slut|bitch|whore|worthless|ugly|aukaat)\b",
            r"\b(bewaqoof|saali|harami)\b",
        ],
        "Impersonation Indicators": [
            r"\b(fake account|fake profile|mera naam use|photo churayi|impersonat|duplicate account|bio me likha)\b",
        ],
    }

    def classify(self, text: str) -> List[Dict[str, Any]]:
        text_lower = text.lower()
        findings = []

        for category, regex_list in self.PATTERNS.items():
            matched_terms = []
            for pattern in regex_list:
                matches = re.findall(pattern, text_lower)
                if matches:
                    matched_terms.extend(matches)

            if matched_terms:
                confidence = min(0.95, 0.75 + (0.08 * len(matched_terms)))
                severity = "HIGH" if category in ["Threats & Intimidation", "Blackmail & Coercion"] else "MEDIUM"
                if category == "Blackmail & Coercion":
                    severity = "CRITICAL"

                findings.append({
                    "category": category,
                    "confidence": round(confidence, 2),
                    "severity": severity,
                    "rationale": f"Detected recurring lexical indicators: {', '.join(set(matched_terms[:3]))}",
                })

        if not findings:
            findings.append({
                "category": "Non-Abusive / Contextual",
                "confidence": 0.85,
                "severity": "LOW",
                "rationale": "No overt abusive, threatening, or extortion keywords detected in current text segment.",
            })

        return findings

abuse_classifier = MultilingualAbuseClassifier()
