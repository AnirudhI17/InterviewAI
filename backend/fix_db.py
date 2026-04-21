import asyncio
import sys
from sqlalchemy import text

# Add backend dir to sys.path so we can import internal modules
sys.path.append(r"d:\sdm code night\CODE\backend")
from database import engine

async def run_migration():
    try:
        async with engine.begin() as conn:
            await conn.execute(text("ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS certifications JSON DEFAULT '[]'::json;"))
        print("Migration successful: added 'certifications' column.")
    except Exception as e:
        print(f"Migration error: {e}")
    finally:
        await engine.dispose()

asyncio.run(run_migration())
