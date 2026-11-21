import re
from typing import List, Dict, Any

class EntityExtractor:
    """
    Deterministic rule-based and pattern extractor for digital evidence artifacts:
    - Usernames (@handle, insta handles)
    - Indian and international phone numbers
    - Email addresses
    - URLs and web endpoints
    - Timestamps and clock headers
    """

    HANDLE_PATTERN = re.compile(r"@([a-zA-Z0-9_\.]{3,30})")
    PHONE_PATTERN = re.compile(r"(\+?91[\s\-]?)?[6789]\d{9}|\b\d{5}[\s\-]?\d{5}\b")
    EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b")
    URL_PATTERN = re.compile(r"https?://(?:[-\w.]|(?:%[\da-fA-F]{2}))+[^\s]*")
    TIMESTAMP_PATTERN = re.compile(
        r"(\b\d{1,2}:\d{2}\s*(?:AM|PM|am|pm)?\b)|(\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b)|(Yesterday|Today)\s+at\s+\d{1,2}:\d{2}",
        re.IGNORECASE
    )

    def extract_entities(self, text: str) -> List[Dict[str, Any]]:
        results = []
        if not text:
            return results

        # 1. Handles / Usernames
        for match in self.HANDLE_PATTERN.finditer(text):
            results.append({
                "type": "USERNAME",
                "value": f"@{match.group(1)}",
                "normalized": match.group(1).lower(),
                "confidence": 0.98,
                "start": match.start(),
                "end": match.end(),
            })

        # 2. Phone Numbers
        for match in self.PHONE_PATTERN.finditer(text):
            raw_phone = match.group(0).replace(" ", "").replace("-", "")
            results.append({
                "type": "PHONE",
                "value": match.group(0).strip(),
                "normalized": raw_phone,
                "confidence": 0.95,
                "start": match.start(),
                "end": match.end(),
            })

        # 3. Emails
        for match in self.EMAIL_PATTERN.finditer(text):
            results.append({
                "type": "EMAIL",
                "value": match.group(0),
                "normalized": match.group(0).lower(),
                "confidence": 0.99,
                "start": match.start(),
                "end": match.end(),
            })

        # 4. URLs
        for match in self.URL_PATTERN.finditer(text):
            results.append({
                "type": "URL",
                "value": match.group(0),
                "normalized": match.group(0).lower(),
                "confidence": 0.99,
                "start": match.start(),
                "end": match.end(),
            })

        # 5. Visible Timestamps
        for match in self.TIMESTAMP_PATTERN.finditer(text):
            results.append({
                "type": "TIMESTAMP",
                "value": match.group(0),
                "normalized": match.group(0).strip(),
                "confidence": 0.92,
                "start": match.start(),
                "end": match.end(),
            })

        return results

entity_extractor = EntityExtractor()
