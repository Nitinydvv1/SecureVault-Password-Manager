// Switch to application database context
db = db.getSiblingDB("securevault");

// Create application-specific database user with limited readWrite scope
db.createUser({
  user: "securevault_app_user",
  pwd: "securevault_app_password_fallback", // This will be the app login verifier, overridden by env if needed
  roles: [
    {
      role: "readWrite",
      db: "securevault"
    }
  ]
});

console.log("Dedicated database user created successfully.");

// Pre-create indexes on collection fields to ensure optimal lookups
db.users.createIndex({ email: 1 }, { unique: true });
db.vaultentries.createIndex({ userId: 1 });

console.log("Indexes on users.email (unique) and vaultentries.userId created successfully.");
