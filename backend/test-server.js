import assert from "assert";
import server from "./server.js";

const BASE_URL = "http://localhost:5050/api";

const runTests = async () => {
  console.log("\n=== STARTING SECUREVAULT INTEGRATION TESTS ===\n");
  
  // Wait a moment for server to bind & database to attempt connection
  await new Promise((resolve) => setTimeout(resolve, 2000));

  try {
    // 1. Check Health Endpoint
    console.log("Testing Health Endpoint...");
    const healthRes = await fetch("http://localhost:5050/health");
    const healthData = await healthRes.json();
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthData.success, true);
    assert.strictEqual(healthData.status, "healthy");
    console.log("✓ Health Check Passed!\n");

    // We check if MongoDB connected successfully. If not, we skip database integration tests
    // to prevent blockings if MongoDB server isn't running locally.
    const mongoose = (await import("mongoose")).default;
    if (mongoose.connection.readyState !== 1) {
      console.warn("⚠ MongoDB is offline. Skipping DB CRUD integration tests.");
      console.warn("Please make sure MongoDB is running to execute database assertions.");
      shutdown(0);
      return;
    }

    const testEmail = `test_${Date.now()}@securevault.com`;
    const testPassword = "client_derived_auth_verifier_string_value";
    const testSalt = "client_derived_pbkdf2_salt_hex_value";

    // 2. Test Pre-login Salt Retrieval
    console.log(`Testing Salt Retrieval for: ${testEmail}`);
    const saltRes = await fetch(`${BASE_URL}/auth/salt/${testEmail}`);
    const saltData = await saltRes.json();
    assert.strictEqual(saltRes.status, 200);
    assert.strictEqual(saltData.success, true);
    assert.ok(saltData.salt);
    console.log("✓ Pre-login Salt Retrieval Passed (Returned deterministic mock salt)!\n");

    // 3. Test Registration
    console.log(`Registering user: ${testEmail}`);
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "testuser",
        email: testEmail,
        password: testPassword,
        salt: testSalt
      })
    });
    const registerData = await registerRes.json();
    assert.strictEqual(registerRes.status, 201);
    assert.strictEqual(registerData.success, true);
    assert.ok(registerData.token);
    assert.ok(registerData.refreshToken);
    assert.strictEqual(registerData.user.email, testEmail);
    console.log("✓ Registration Endpoint Passed!\n");

    const accessToken = registerData.token;
    const refreshToken = registerData.refreshToken;

    // 4. Test Login
    console.log(`Logging in user: ${testEmail}`);
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword
      })
    });
    const loginData = await loginRes.json();
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginData.success, true);
    assert.ok(loginData.token);
    assert.ok(loginData.refreshToken);
    console.log("✓ Login Endpoint Passed!\n");

    // 5. Test JWT Access Protection & Create Entry
    console.log("Testing Vault Entry Creation...");
    const sampleCiphertext = Array.from(Buffer.from("aes_gcm_encrypted_blob_data"));
    const sampleIv = Array.from(Buffer.from("12bytevector"));

    const createRes = await fetch(`${BASE_URL}/vault/entries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify({
        title: "Test Credential Item",
        category: "Login",
        ciphertext: sampleCiphertext,
        iv: sampleIv,
        tags: ["work", "test"],
        isFavorite: true
      })
    });
    const createData = await createRes.json();
    assert.strictEqual(createRes.status, 201);
    assert.strictEqual(createData.title, "Test Credential Item");
    assert.strictEqual(createData.category, "Login");
    assert.deepStrictEqual(createData.ciphertext, sampleCiphertext);
    assert.deepStrictEqual(createData.iv, sampleIv);
    console.log("✓ Cryptographic Vault Entry Creation Passed!\n");

    const entryId = createData.id;

    // 6. Test Get Entries
    console.log("Testing Fetching Vault Entries...");
    const getRes = await fetch(`${BASE_URL}/vault/entries`, {
      headers: { "Authorization": `Bearer ${accessToken}` }
    });
    const getData = await getRes.json();
    assert.strictEqual(getRes.status, 200);
    assert.ok(Array.isArray(getData));
    assert.ok(getData.length >= 1);
    assert.strictEqual(getData[0].id, entryId);
    console.log("✓ Vault Entries Retrieval Passed!\n");

    // 7. Test Refresh Token Rotation
    console.log("Testing Refresh Token Rotation...");
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken })
    });
    const refreshData = await refreshRes.json();
    assert.strictEqual(refreshRes.status, 200);
    assert.ok(refreshData.token);
    assert.ok(refreshData.refreshToken);
    console.log("✓ Token Rotation Passed!\n");

    // Cleanup - Delete entry
    console.log("Cleaning up Vault Entry...");
    const deleteRes = await fetch(`${BASE_URL}/vault/entries/${entryId}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${accessToken}` }
    });
    assert.strictEqual(deleteRes.status, 200);
    console.log("✓ Entry Cleanup Passed!\n");

    console.log("=== ALL CORE INTEGRATION TESTS PASSED ===");
    shutdown(0);
  } catch (testError) {
    console.error("❌ Integration test failed with error:", testError);
    shutdown(1);
  }
};

const shutdown = (code) => {
  server.close(async () => {
    console.log("Server socket connection closed.");
    const mongoose = (await import("mongoose")).default;
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
    process.exit(code);
  });
};

runTests();
