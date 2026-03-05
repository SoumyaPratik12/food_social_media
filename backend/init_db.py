from app.database import engine, Base
from app.models import user, recipe, like, comment, follow, recipe_book, recipe_book_entry

print("Creating database tables...")
Base.metadata.create_all(bind=engine)
print("Database tables created successfully!")
