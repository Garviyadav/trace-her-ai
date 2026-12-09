import re
from typing import List, Dict, Any

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import FeatureUnion
    _SKLEARN_AVAILABLE = True
except Exception:
    _SKLEARN_AVAILABLE = False


class MultilingualAbuseClassifier:
    """
    Multilingual Abuse Indicator Classifier for English, Hindi (Devanagari), and Hinglish.
    Combines:
    1. A calibrated TF-IDF (Word + char_wb n-gram) + LogisticRegression ML baseline model
       (as specified in AI_ML_ARCHITECTURE.md)
    2. Multilingual lexical/pattern indicator matching for high-recall explainability.

    Evaluates 7 research categories and explicitly frames outputs as risk indicators,
    not legal judgments.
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

    # Curated multilingual research seed corpus (English, Hinglish, Devanagari Hindi)
    _TRAINING_CORPUS = [
        # Threats & Intimidation
        ("dekh agar tu mera phone nahi uthayegi toh college me tera tamasha bana dunga", "Threats & Intimidation"),
        ("i will destroy your reputation and come to your hostel tomorrow", "Threats & Intimidation"),
        ("college ke bahar mil tu phir batata hoon tujhe sabak sikhaunga", "Threats & Intimidation"),
        ("jaan se maar dunga agar kisi ko bataya toh samajh gayi", "Threats & Intimidation"),
        ("tu dekh ab tera kya haal karta hoon barbaad kar dunga", "Threats & Intimidation"),
        ("तुझे कॉलेज के बाहर देख लूंगा अगर फोन नहीं उठाया", "Threats & Intimidation"),
        ("you will regret ignoring me i know where your parents live", "Threats & Intimidation"),
        ("chhodunga nahi tujhe zinda nahi bachegi", "Threats & Intimidation"),

        # Sexual Harassment
        ("send me your hot private pics right now baby", "Sexual Harassment"),
        ("gandi photos bhejo warna call karunga raat bhar", "Sexual Harassment"),
        ("rate kitna hai tera room pe aao akele", "Sexual Harassment"),
        ("send nudes or sexy video tonight", "Sexual Harassment"),
        ("tu bahut sexy lagti hai bistar pe aaja", "Sexual Harassment"),
        ("अपनी गंदी फोटो भेज अभी", "Sexual Harassment"),

        # Stalking & Surveillance
        ("insta pe block karke bach nahi sakti tu i know your department timings", "Stalking & Surveillance"),
        ("i saw you leaving the library at 5 pm in a blue kurti", "Stalking & Surveillance"),
        ("roz dekhta hoon tujhe bus stop pe tu akeli jaati hai", "Stalking & Surveillance"),
        ("why did you block my fourth account i am watching outside your gate", "Stalking & Surveillance"),
        ("pichhe khada tha tere metro station pe dekha tha tujhe", "Stalking & Surveillance"),
        ("हर जगह पीछा करूंगा ब्लॉक करने से कुछ नहीं होगा", "Stalking & Surveillance"),

        # Blackmail & Coercion
        ("maine teri saari photos save karke rakhi hai sabko bhej dunga", "Blackmail & Coercion"),
        ("pay 20000 rupees or i will leak your morphed photos to your faculty", "Blackmail & Coercion"),
        ("paise de warna tera video viral kar dunga group me", "Blackmail & Coercion"),
        ("family ko bhej dunga saare chats agar baat nahi maani", "Blackmail & Coercion"),
        ("meet me alone or i upload your private screenshots", "Blackmail & Coercion"),
        ("तेरी फोटो वायरल कर दूंगा पैसे भेज दे वरना", "Blackmail & Coercion"),

        # General Harassment & Slurs
        ("you are pathetic worthless and characterless girl", "General Harassment & Slurs"),
        ("kuttiya kamini aukaat me reh apni samjhi", "General Harassment & Slurs"),
        ("nobody respects a slut like you in this college", "General Harassment & Slurs"),
        ("bewaqoof ladki harami shakal dekh apni", "General Harassment & Slurs"),

        # Impersonation Indicators
        ("created a fake instagram profile using your name and festival photos", "Impersonation Indicators"),
        ("mera naam aur photo churake duplicate account bana diya", "Impersonation Indicators"),
        ("this fake account is messaging my friends pretending to be me", "Impersonation Indicators"),
        ("impersonation account bio me mera phone number daal diya", "Impersonation Indicators"),

        # Non-Abusive / Contextual
        ("please submit the semester assignment before friday evening", "Non-Abusive / Contextual"),
        ("hello maam can we reschedule the project review meeting", "Non-Abusive / Contextual"),
        ("kal subah 10 baje library me notes share kar dena please", "Non-Abusive / Contextual"),
        ("thank you for sending the pdf document for verification", "Non-Abusive / Contextual"),
        ("नमस्ते कृपया कल की मीटिंग का समय बता दें", "Non-Abusive / Contextual"),
        ("evidence screenshot preserved without text content", "Non-Abusive / Contextual"),
    ]

    PATTERNS = {
        "Threats & Intimidation": [
            r"\b(dekh lung[ai]|tamasha bana dung[ai]|jaan se maar|kill you|destroy you|destroy your|sabak sikh|phaswa dung[ai]|college me dekh|college ke bahar)\b",
            r"\b(barbaad kar|pachtayeg[ai]|chhodunga nahi|zinda nahi|regret ignoring)\b",
            r"(देख लूंगा|जान से मार|बर्बाद कर)",
        ],
        "Sexual Harassment": [
            r"\b(send nudes|naked|photos bhejo|gandi|choli|jism|sexy pic|sexy video|rate kitna|hot pic)\b",
            r"\b(bistar|bed pe|room pe aao)\b",
            r"(गंदी फोटो|सेक्सी)",
        ],
        "Stalking & Surveillance": [
            r"\b(i know where you live|department timings|dekha tha tujhe|following you|pichhe khada|outside your|block karke bach nahi|watching you|saw you leaving)\b",
            r"\b(roz dekhta|bus stop pe|tracking you|har jagah|block my)\b",
            r"(पीछा कर|ब्लॉक करने से)",
        ],
        "Blackmail & Coercion": [
            r"\b(photos save karke|leak kar dung[ai]|leak your|viral kar|send money|paise de|warna video|sabko dikha dung[ai]|sabko bhej)\b",
            r"\b(faculty ko bhej|family ko bhej|post kar dunga|morphed|extort|blackmail)\b",
            r"(वायरल कर दूंगा|पैसे भेज)",
        ],
        "General Harassment & Slurs": [
            r"\b(kuttiya|kamini|characterless|randi|slut|bitch|whore|worthless|ugly|aukaat|pathetic)\b",
            r"\b(bewaqoof|saali|harami)\b",
        ],
        "Impersonation Indicators": [
            r"\b(fake account|fake profile|fake instagram|mera naam|photo chura|impersonat|duplicate account|pretending to be)\b",
        ],
    }

    def __init__(self):
        self._ml_pipeline = None
        self._vectorizer = None
        self._clf = None
        if _SKLEARN_AVAILABLE:
            self._train_baseline()

    def _train_baseline(self):
        texts = [t for t, _ in self._TRAINING_CORPUS]
        labels = [lbl for _, lbl in self._TRAINING_CORPUS]

        self._vectorizer = FeatureUnion([
            ("word", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)),
            ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True)),
        ])
        X = self._vectorizer.fit_transform(texts)
        self._clf = LogisticRegression(
            C=2.5,
            max_iter=1000,
            class_weight="balanced",
            random_state=42,
        )
        self._clf.fit(X, labels)

    def classify(self, text: str) -> List[Dict[str, Any]]:
        if not text or not text.strip():
            return [{
                "category": "Non-Abusive / Contextual",
                "confidence": 0.85,
                "severity": "LOW",
                "rationale": "No readable text found for classification.",
            }]

        text_lower = text.lower()
        findings_map: Dict[str, Dict[str, Any]] = {}

        # 1. Lexical / Pattern Indicators
        for category, regex_list in self.PATTERNS.items():
            matched_terms = []
            for pattern in regex_list:
                matches = re.findall(pattern, text_lower)
                if matches:
                    matched_terms.extend(matches)

            if matched_terms:
                conf = min(0.96, 0.78 + (0.06 * len(matched_terms)))
                severity = "HIGH" if category in ["Threats & Intimidation", "Stalking & Surveillance", "Impersonation Indicators"] else "MEDIUM"
                if category == "Blackmail & Coercion":
                    severity = "CRITICAL"
                findings_map[category] = {
                    "category": category,
                    "confidence": round(conf, 2),
                    "severity": severity,
                    "rationale": f"Lexical & contextual indicator match: {', '.join(sorted(set(matched_terms))[:4])}.",
                }

        # 2. TF-IDF + LogisticRegression ML inference
        if self._vectorizer is not None and self._clf is not None:
            X_input = self._vectorizer.transform([text_lower])
            probs = self._clf.predict_proba(X_input)[0]
            classes = self._clf.classes_
            ranked = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)

            for cat, prob in ranked[:2]:
                if cat == "Non-Abusive / Contextual":
                    continue
                if prob >= 0.28:
                    severity = "CRITICAL" if cat == "Blackmail & Coercion" else ("HIGH" if prob >= 0.45 else "MEDIUM")
                    if cat in findings_map:
                        # Blend calibrated ML probability with lexical match
                        blended = min(0.97, max(findings_map[cat]["confidence"], float(prob) + 0.30))
                        findings_map[cat]["confidence"] = round(blended, 2)
                        findings_map[cat]["rationale"] += f" Confirmed by TF-IDF + LogisticRegression classifier (p={prob:.2f})."
                    else:
                        findings_map[cat] = {
                            "category": cat,
                            "confidence": round(min(0.92, float(prob) + 0.28), 2),
                            "severity": severity,
                            "rationale": f"ML semantic pattern signal detected via TF-IDF char/word n-grams (score={prob:.2f}).",
                        }

        if not findings_map:
            return [{
                "category": "Non-Abusive / Contextual",
                "confidence": 0.88,
                "severity": "LOW",
                "rationale": "No overt abusive, threatening, or extortion indicators detected in extracted content.",
            }]

        results = sorted(findings_map.values(), key=lambda x: x["confidence"], reverse=True)
        return results


abuse_classifier = MultilingualAbuseClassifier()
