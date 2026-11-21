import os
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional, Tuple
from jose import jwt
from passlib.context import CryptContext
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from app.core.config import settings

# Argon2id password hashing (OWASP parameters recommended)
pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto",
    argon2__memory_cost=65536,
    argon2__time_cost=3,
    argon2__parallelism=4,
)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

# Cryptographic SHA-256 Integrity Digest
def compute_sha256(data: bytes) -> str:
    """Computes SHA-256 hash of original unencrypted binary stream."""
    hasher = hashlib.sha256()
    hasher.update(data)
    return hasher.hexdigest()

# AES-256-GCM Envelope Encryption
class VaultCryptography:
    def __init__(self, master_kek_hex: str):
        self.kek = bytes.fromhex(master_kek_hex)
        if len(self.kek) != 32:
            raise ValueError("Master KEK must be exactly 32 bytes (256 bits).")

    def encrypt_evidence_bytes(self, plaintext_bytes: bytes) -> Tuple[bytes, str, str]:
        """
        Encrypts file bytes using AES-256-GCM.
        Returns:
            - ciphertext (bytes)
            - iv_hex (96-bit GCM nonce as hex string)
            - tag_hex (128-bit GCM auth tag included in ciphertext or extracted)
        """
        # Unique 256-bit Data Encryption Key (DEK)
        dek = AESGCM.generate_key(bit_length=256)
        aesgcm = AESGCM(dek)
        
        # 96-bit random initialization vector
        iv = os.urandom(12)
        
        # In AESGCM.encrypt, the ciphertext returned includes the 16-byte authentication tag appended
        encrypted_data = aesgcm.encrypt(iv, plaintext_bytes, None)
        
        # Encrypt the DEK under master KEK (envelope encryption)
        kek_cipher = AESGCM(self.kek)
        kek_iv = os.urandom(12)
        encrypted_dek = kek_cipher.encrypt(kek_iv, dek, None)
        
        # Package DEK header into payload: [len(kek_iv): 1B][kek_iv][encrypted_dek] + [encrypted_data]
        envelope_payload = (
            bytes([len(kek_iv)]) + kek_iv +
            bytes([len(encrypted_dek)]) + encrypted_dek +
            encrypted_data
        )
        
        return envelope_payload, iv.hex(), "gcm_embedded"

    def decrypt_evidence_bytes(self, envelope_payload: bytes, iv_hex: str) -> bytes:
        """
        Decrypts envelope-encrypted evidence in memory.
        Plaintext is never written to disk during this operation.
        """
        iv = bytes.fromhex(iv_hex)
        
        # Unpack envelope header
        kek_iv_len = envelope_payload[0]
        offset = 1
        kek_iv = envelope_payload[offset:offset + kek_iv_len]
        offset += kek_iv_len
        
        enc_dek_len = envelope_payload[offset]
        offset += 1
        encrypted_dek = envelope_payload[offset:offset + enc_dek_len]
        offset += enc_dek_len
        
        encrypted_data = envelope_payload[offset:]
        
        # Decrypt DEK using master KEK
        kek_cipher = AESGCM(self.kek)
        dek = kek_cipher.decrypt(kek_iv, encrypted_dek, None)
        
        # Decrypt original data using DEK
        aesgcm = AESGCM(dek)
        plaintext = aesgcm.decrypt(iv, encrypted_data, None)
        return plaintext

vault_crypto = VaultCryptography(settings.VAULT_MASTER_KEY_HEX)
