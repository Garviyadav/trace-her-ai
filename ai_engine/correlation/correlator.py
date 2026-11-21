import math
from datetime import datetime
from typing import Dict, Any, List, Set

class CrossSourceCorrelator:
    """
    Implements the Cross-Source Evidence Correlation Function:
    S(A, B) = w1*U + w2*T + w3*M + w4*C

    Where:
        U: Username / handle similarity (Levenshtein + Prefix / Jaro-Winkler weighting)
        T: Temporal proximity exponential decay: exp(-delta_hours / tau)
        M: Semantic message intent similarity (Token Jaccard + Character N-gram overlap)
        C: Contextual entity Jaccard overlap
    """

    def __init__(
        self,
        w1: float = 0.35,
        w2: float = 0.20,
        w3: float = 0.30,
        w4: float = 0.15,
        tau_hours: float = 48.0,
    ):
        self.w1 = w1
        self.w2 = w2
        self.w3 = w3
        self.w4 = w4
        self.tau = tau_hours

    def _levenshtein_similarity(self, s1: str, s2: str) -> float:
        """Normalized Levenshtein similarity in [0, 1]."""
        if not s1 or not s2:
            return 0.0
        s1, s2 = s1.lower(), s2.lower()
        if s1 == s2:
            return 1.0

        len1, len2 = len(s1), len(s2)
        matrix = [[0] * (len2 + 1) for _ in range(len1 + 1)]

        for i in range(len1 + 1):
            matrix[i][0] = i
        for j in range(len2 + 1):
            matrix[0][j] = j

        for i in range(1, len1 + 1):
            for j in range(1, len2 + 1):
                cost = 0 if s1[i - 1] == s2[j - 1] else 1
                matrix[i][j] = min(
                    matrix[i - 1][j] + 1,
                    matrix[i][j - 1] + 1,
                    matrix[i - 1][j - 1] + cost
                )

        dist = matrix[len1][len2]
        max_len = max(len1, len2)
        base_sim = max(0.0, 1.0 - (dist / max_len))

        # Prefix bonus (Jaro-Winkler effect): handles often share root like 'shadow'
        prefix_len = 0
        for c1, c2 in zip(s1, s2):
            if c1 == c2:
                prefix_len += 1
            else:
                break
        prefix_bonus = min(4, prefix_len) * 0.05
        return min(1.0, base_sim + prefix_bonus)

    def compute_username_similarity(self, handles_a: List[str], handles_b: List[str]) -> float:
        """Compares social media handles and usernames."""
        if not handles_a or not handles_b:
            return 0.1
        best_sim = 0.0
        for ha in handles_a:
            clean_a = ha.replace("@", "")
            for hb in handles_b:
                clean_b = hb.replace("@", "")
                sim = self._levenshtein_similarity(clean_a, clean_b)
                if sim > best_sim:
                    best_sim = sim
        return best_sim

    def compute_temporal_proximity(self, time_a: datetime, time_b: datetime) -> float:
        """Computes exponential temporal decay: exp(-delta_hours / tau)."""
        if not time_a or not time_b:
            return 0.2
        delta_seconds = abs((time_a - time_b).total_seconds())
        delta_hours = delta_seconds / 3600.0
        return math.exp(-delta_hours / self.tau)

    def _char_ngrams(self, text: str, n: int = 3) -> Set[str]:
        text = text.lower().replace(" ", "")
        return set(text[i:i + n] for i in range(max(0, len(text) - n + 1)))

    def compute_semantic_similarity(self, text_a: str, text_b: str) -> float:
        """Computes combined word Jaccard and char 3-gram similarity for Hinglish."""
        if not text_a or not text_b:
            return 0.0
        
        words_a = set(text_a.lower().split())
        words_b = set(text_b.lower().split())
        word_jaccard = len(words_a.intersection(words_b)) / max(1, len(words_a.union(words_b)))

        # Character 3-gram overlap (captures phonetic stems and partial phrases)
        grams_a = self._char_ngrams(text_a, 3)
        grams_b = self._char_ngrams(text_b, 3)
        gram_jaccard = len(grams_a.intersection(grams_b)) / max(1, len(grams_a.union(grams_b)))

        return 0.4 * word_jaccard + 0.6 * gram_jaccard

    def compute_entity_overlap(self, entities_a: Set[str], entities_b: Set[str]) -> float:
        """Jaccard overlap of extracted named entities, URLs, or referenced phone numbers."""
        if not entities_a or not entities_b:
            return 0.0
        intersection = entities_a.intersection(entities_b)
        union = entities_a.union(entities_b)
        return len(intersection) / len(union)

    def calculate_score(
        self,
        evidence_a: Dict[str, Any],
        evidence_b: Dict[str, Any],
    ) -> Dict[str, Any]:
        u_score = self.compute_username_similarity(
            evidence_a.get("handles", []),
            evidence_b.get("handles", [])
        )
        t_score = self.compute_temporal_proximity(
            evidence_a.get("timestamp"),
            evidence_b.get("timestamp")
        )
        m_score = self.compute_semantic_similarity(
            evidence_a.get("text", ""),
            evidence_b.get("text", "")
        )
        c_score = self.compute_entity_overlap(
            set(evidence_a.get("entities", [])),
            set(evidence_b.get("entities", []))
        )

        composite_score = (
            (self.w1 * u_score) +
            (self.w2 * t_score) +
            (self.w3 * m_score) +
            (self.w4 * c_score)
        )
        composite_score = min(1.0, max(0.0, composite_score))

        return {
            "composite_score": round(composite_score, 3),
            "breakdown": {
                "username_similarity": round(u_score, 3),
                "temporal_proximity": round(t_score, 3),
                "semantic_message_sim": round(m_score, 3),
                "entity_overlap": round(c_score, 3),
            },
            "weights": {
                "w1_username": self.w1,
                "w2_temporal": self.w2,
                "w3_semantic": self.w3,
                "w4_entity": self.w4,
            },
            "disclaimer": "Score denotes probabilistic similarity. Does not establish legal identity proof without ISP/CDR verification.",
        }

cross_correlator = CrossSourceCorrelator()
