import re
import unicodedata

class TextNormalizer:
    """
    Multilingual Text Normalizer for English, Hindi (Devanagari), and Hinglish (Romanized Hindi).
    Handles slang, elongated words ('karrrr' -> 'kar'), leetspeak, and script classification.
    """

    DEVANAGARI_RANGE = (0x0900, 0x097F)

    LEET_MAP = {
        "@": "a",
        "$": "s",
        "0": "o",
        "1": "i",
        "!": "i",
        "3": "e",
        "5": "s",
        "7": "t",
    }

    def detect_script_language(self, text: str) -> str:
        """Classifies text into 'hi' (Devanagari), 'hinglish' (Romanized Hindi), or 'en'."""
        if not text:
            return "en"

        devanagari_chars = sum(
            1 for char in text if self.DEVANAGARI_RANGE[0] <= ord(char) <= self.DEVANAGARI_RANGE[1]
        )
        total_alpha = sum(1 for char in text if char.isalpha())

        if total_alpha == 0:
            return "en"

        if devanagari_chars / total_alpha > 0.3:
            return "hi"

        # Heuristic markers for Romanized Hindi (Hinglish)
        hinglish_markers = {
            "tujhe", "tera", "teri", "meri", "karega", "karegi", "dekh", "dunga", "dungi",
            "kaha", "kyu", "kyun", "bata", "aana", "mat", "khol", "bheja", "tamasha", "izzat",
            "ganda", "kuttiya", "harami", "phone", "uthayegi", "uthayega", "photos", "leak"
        }
        words = set(re.findall(r"\b[a-zA-Z]{3,}\b", text.lower()))
        intersection = words.intersection(hinglish_markers)

        if len(intersection) >= 1:
            return "hinglish"

        return "en"

    def normalize(self, text: str) -> str:
        """Cleans repeated letters, de-obfuscates symbols, and normalizes whitespace."""
        if not text:
            return ""

        # Unicode NFKD normalization
        text = unicodedata.normalize("NFKD", text)

        # De-obfuscate common leetspeak
        cleaned_chars = []
        for ch in text:
            cleaned_chars.append(self.LEET_MAP.get(ch, ch))
        text = "".join(cleaned_chars)

        # Compress excessive repeated characters (e.g. 'pleaaaseeee' -> 'please')
        text = re.sub(r"(.)\1{2,}", r"\1\1", text)

        # Normalize whitespace
        text = re.sub(r"\s+", " ", text).strip()
        return text

normalizer = TextNormalizer()
