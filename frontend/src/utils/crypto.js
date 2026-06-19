// Zero-Knowledge Encryption Functions using browser-native Web Crypto API

// Key derivation from master password
export async function deriveMasterKey(password, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 600000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// Encrypt before sending to server
export async function encryptEntry(plaintext, masterKey) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv }, masterKey, enc.encode(plaintext)
  );
  return { iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(ciphertext)) };
}

// Decrypt after fetching from server
export async function decryptEntry(encryptedData, masterKey) {
  const dec = new TextDecoder();
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(encryptedData.iv) },
    masterKey,
    new Uint8Array(encryptedData.ciphertext)
  );
  return dec.decode(decrypted);
}

// Custom client-side password strength analyzer (zxcvbn-style scoring)
export function analyzePassword(password) {
  if (!password) {
    return {
      score: 0,
      label: "Too Short",
      color: "bg-red-500",
      textColor: "text-red-500",
      suggestions: ["Enter a password to check its strength."],
    };
  }

  const suggestions = [];
  let score = 0;

  // Length checks
  if (password.length < 8) {
    suggestions.push("Password must be at least 8 characters long.");
    return {
      score: 0,
      label: "Weak",
      color: "bg-red-500",
      textColor: "text-red-500",
      suggestions,
    };
  }

  // Length-based scoring increments
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  // Character variety checks
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  let varietyCount = 0;
  if (hasLower) varietyCount++;
  if (hasUpper) varietyCount++;
  if (hasDigit) varietyCount++;
  if (hasSpecial) varietyCount++;

  if (varietyCount >= 3) score += 1;
  if (varietyCount === 4 && password.length >= 10) score += 1;

  // Common pattern penalties
  const lowercasePwd = password.toLowerCase();
  const commonSequences = [
    "123456", "12345678", "password", "qwerty", "admin123", "securevault",
    "abcdef", "111111", "123123", "password123", "letmein"
  ];

  for (const seq of commonSequences) {
    if (lowercasePwd.includes(seq)) {
      score = Math.max(1, score - 2);
      suggestions.push(`Avoid common patterns like "${seq}".`);
      break;
    }
  }

  // Double check repeated characters
  const repeatedCharRegex = /(.)\1{2,}/; // 3 or more of same character
  if (repeatedCharRegex.test(password)) {
    score = Math.max(1, score - 1);
    suggestions.push("Avoid repeating the same character consecutive times.");
  }

  // Detail suggestions
  if (!hasUpper) suggestions.push("Add uppercase letters.");
  if (!hasDigit) suggestions.push("Add numbers.");
  if (!hasSpecial) suggestions.push("Add special characters (e.g. $, @, !, #).");
  if (password.length < 12) suggestions.push("Make it longer for extra security.");

  // Map final score (capped at 4) to label & theme styling
  const finalScore = Math.min(4, Math.max(1, score));
  let label = "Weak";
  let color = "bg-red-500";
  let textColor = "text-red-400";

  switch (finalScore) {
    case 1:
      label = "Weak";
      color = "bg-red-500";
      textColor = "text-red-400";
      break;
    case 2:
      label = "Fair";
      color = "bg-orange-500";
      textColor = "text-orange-400";
      break;
    case 3:
      label = "Strong";
      color = "bg-yellow-500";
      textColor = "text-yellow-400";
      break;
    case 4:
      label = "Excellent";
      color = "bg-emerald-500";
      textColor = "text-emerald-400";
      break;
  }

  return {
    score: finalScore,
    label,
    color,
    textColor,
    suggestions: suggestions.length === 0 ? ["Your password is highly secure!"] : suggestions,
  };
}
