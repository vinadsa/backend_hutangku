/**
 * Database Migration Runner
 * 
 * This script runs database migrations and seeders for the application.
 * 
 * Usage:
 *   node src/migrations/migrate.js          - Run all migrations
 *   node src/migrations/migrate.js migrate  - Run all migrations
 *   node src/migrations/migrate.js seed     - Run seeders only
 * 
 * Folder Structure:
 *   - schema/   : Contains DDL migrations (CREATE TABLE, ALTER TABLE, etc.)
 *   - seeders/  : Contains DML seeders (INSERT data for testing)
 */

const fs = require("fs");
const path = require("path");
const pool = require("../db");
require("dotenv").config();

async function runMigration() {
  try {
    console.log("🚀 Starting database migration...");

    // Define migration files in order
    const migrationFiles = [
      "001_create_users_table.sql",
      "002_create_loans_table.sql",
      "003_add_password_column.sql",
    ];

    // Run each migration file
    for (const fileName of migrationFiles) {
      console.log(`📝 Running migration: ${fileName}`);
      const migrationPath = path.join(__dirname, "schema", fileName);
      const migrationSQL = fs.readFileSync(migrationPath, "utf8");

      // Execute the migration
      await pool.query(migrationSQL);
      console.log(`✅ ${fileName} completed successfully`);
    }

    console.log("✅ All migrations completed successfully!");
    console.log("📊 Verifying migrations...");

    // Verify tables were created
    const tablesCheck = await pool.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'loans')
            ORDER BY table_name
        `);

    console.log("📋 Tables created:");
    tablesCheck.rows.forEach((row) => {
      console.log(`   ✅ ${row.table_name}`);
    });

    // Check if users table has data
    const userCount = await pool.query("SELECT COUNT(*) as total FROM users");
    if (userCount.rows[0].total > 0) {
      console.log(`📈 Total users in database: ${userCount.rows[0].total}`);

      const recentUsers = await pool.query(`
                SELECT name, email, phone_number, created_at 
                FROM users 
                ORDER BY created_at DESC 
                LIMIT 5
            `);

      console.log("👥 Latest users:");
      recentUsers.rows.forEach((row) => {
        console.log(
          `   - ${row.name} (${row.email}) · ${row.phone_number || "n/a"}`
        );
      });
    } else {
      console.log(
        "ℹ️  No users found. You can add sample users later if needed."
      );
    }

    const loanCount = await pool.query("SELECT COUNT(*) as total FROM loans");
    console.log(`💰 Total loans in database: ${loanCount.rows[0].total}`);

    if (loanCount.rows[0].total > 0) {
      const loanStatus = await pool.query(`
                SELECT status, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total_amount
                FROM loans
                GROUP BY status
                ORDER BY status
            `);

      console.log("📊 Loans by status:");
      loanStatus.rows.forEach((row) => {
        console.log(
          `   - ${row.status}: ${row.count} loans · Rp${Number(row.total_amount).toFixed(2)}`
        );
      });
    }
  } catch (error) {
    console.error("❌ Migration failed:", error.message);
    const dbName = process.env.DB_NAME || "the configured database";
    console.error(`💡 Make sure PostgreSQL is running and database "${dbName}" exists.`);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

async function runSeederOnly() {
  try {
    console.log("🌱 Starting database seeder...");

    // Read the seeder file
    const seederPath = path.join(__dirname, "seeders", "seed_users_loans.sql");
    const seederSQL = fs.readFileSync(seederPath, "utf8");

    // Execute the seeder
    await pool.query(seederSQL);

    console.log("✅ Seeder completed successfully!");

    // Show updated counts
    const userCount = await pool.query("SELECT COUNT(*) as total FROM users");
    console.log(`📈 Total users in database: ${userCount.rows[0].total}`);

    const recentUsers = await pool.query(`
            SELECT name, email, phone_number 
            FROM users 
            ORDER BY created_at DESC 
            LIMIT 5
        `);

    console.log("👥 Latest users:");
    recentUsers.rows.forEach((row) => {
      console.log(`   - ${row.name} (${row.email}) · ${row.phone_number || "n/a"}`);
    });

    const loanCount = await pool.query("SELECT COUNT(*) as total FROM loans");
    console.log(`💰 Total loans in database: ${loanCount.rows[0].total}`);

    if (loanCount.rows[0].total > 0) {
      const loanStatus = await pool.query(`
                SELECT status, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total_amount
                FROM loans
                GROUP BY status
                ORDER BY status
            `);

      console.log("📊 Loans by status:");
      loanStatus.rows.forEach((row) => {
        console.log(
          `   - ${row.status}: ${row.count} loans · Rp${Number(row.total_amount).toFixed(2)}`
        );
      });
    }
  } catch (error) {
    console.error("❌ Seeder failed:", error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Parse command line arguments
const command = process.argv[2];

if (command === "seed") {
  runSeederOnly();
} else if (command === "migrate" || !command) {
  runMigration();
} else {
  console.log("Usage:");
  console.log("  node migrations/migrate.js          # Run full migration");
  console.log("  node migrations/migrate.js migrate  # Run full migration");
  console.log("  node migrations/migrate.js seed     # Run seeder only");
  process.exit(1);
}
