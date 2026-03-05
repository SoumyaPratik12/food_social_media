from app.database import SessionLocal
from app.utils.crud import seed_indian_recipe_books

print("Seeding Indian recipe books...")
db = SessionLocal()
try:
    seed_indian_recipe_books(db)
    print("Recipe books seeded successfully!")
finally:
    db.close()
