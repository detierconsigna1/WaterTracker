package ph.watertrack.ai.data

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

/**
 * Small, dependency-free SQLite store for chat history and saved safety checks.
 * Data survives app restarts, which satisfies the local-persistence requirement.
 */
class DbHelper(context: Context) : SQLiteOpenHelper(context, DB_NAME, null, DB_VERSION) {

    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL(
            """
            CREATE TABLE chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                role TEXT NOT NULL,
                text TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                is_demo INTEGER NOT NULL DEFAULT 0
            )
            """.trimIndent()
        )
        db.execSQL(
            """
            CREATE TABLE safety_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                household_size INTEGER NOT NULL,
                water_source TEXT NOT NULL,
                risk_zone TEXT NOT NULL,
                medical_needs TEXT NOT NULL,
                plan_json TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                is_demo INTEGER NOT NULL DEFAULT 0
            )
            """.trimIndent()
        )
    }

    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("DROP TABLE IF EXISTS chat_messages")
        db.execSQL("DROP TABLE IF EXISTS safety_records")
        onCreate(db)
    }

    companion object {
        private const val DB_NAME = "watertrack_ai.db"
        private const val DB_VERSION = 1
    }
}
