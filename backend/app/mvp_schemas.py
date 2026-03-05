from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

DifficultyType = Literal["Easy", "Medium", "Hard"]
CategoryType = Literal["Breakfast", "Lunch", "Dinner", "Dessert"]
OccasionType = Literal["Birthday", "Family Dinner", "Festival", "Gym Diet"]


class IngredientItem(BaseModel):
    quantity: str = Field(min_length=1, max_length=40)
    unit: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=120)

    @field_validator("quantity", "unit", "name")
    @classmethod
    def validate_text(cls, value: str) -> str:
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Field cannot be empty")
        return clean_value


class StepItem(BaseModel):
    order: int = Field(ge=1)
    instruction: str = Field(min_length=1, max_length=800)

    @field_validator("instruction")
    @classmethod
    def validate_instruction(cls, value: str) -> str:
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Instruction cannot be empty")
        return clean_value


class RecipeStructuredFields(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)
    ingredients: list[IngredientItem] = Field(min_length=1, max_length=100)
    steps: list[StepItem] = Field(min_length=1, max_length=200)
    prep_time: int = Field(ge=0, le=1440)
    cook_time: int = Field(ge=0, le=1440)
    difficulty: DifficultyType
    serving_size: int = Field(ge=1, le=100)
    category: CategoryType
    occasion: OccasionType
    cuisine_type: str = Field(min_length=1, max_length=100)
    authenticity_tag: bool | None = None

    @field_validator("title", "description", "cuisine_type")
    @classmethod
    def validate_strings(cls, value: str) -> str:
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Field cannot be empty")
        return clean_value

    @model_validator(mode="after")
    def validate_steps_order(self):
        if not self.steps:
            return self
        orders = [step.order for step in self.steps]
        if len(set(orders)) != len(orders):
            raise ValueError("Step order values must be unique")
        expected = list(range(1, len(orders) + 1))
        if sorted(orders) != expected:
            raise ValueError("Step order must start at 1 and remain contiguous")
        self.steps = sorted(self.steps, key=lambda step: step.order)
        return self


class RecipeBaseOut(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    ingredients: list[IngredientItem]
    steps: list[StepItem]
    image_path: str | None = None
    prep_time: int
    cook_time: int
    difficulty: DifficultyType
    serving_size: int
    category: CategoryType
    occasion: OccasionType
    cuisine_type: str
    likes_count: int
    authenticity_tag: bool | None = None
    created_at: datetime
    author_name: str


class RecipeListOut(RecipeBaseOut):
    pass


class RecipeDetailOut(RecipeBaseOut):
    pass


class UserOut(BaseModel):
    id: int
    username: str
    bio: str
    created_at: datetime


class UserProfileOut(UserOut):
    recipes: list[RecipeListOut] = Field(default_factory=list)


class LikeOut(BaseModel):
    recipe_id: int
    likes_count: int
    message: str


class RecipeCreateIn(RecipeStructuredFields):
    user_id: int = Field(ge=1)


class RecipeIngredientSearchOut(RecipeListOut):
    match_count: int


class CookingModeOut(BaseModel):
    steps: list[StepItem]
    prep_time: int
    cook_time: int
    serving_size: int


class MenuBuilderIn(BaseModel):
    guests: int = Field(ge=1, le=500)
    diet: str = Field(min_length=1, max_length=40)
    occasion: OccasionType | None = None

    @field_validator("diet")
    @classmethod
    def validate_diet(cls, value: str) -> str:
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Diet cannot be empty")
        return clean_value


class MenuBuilderOut(BaseModel):
    starter: RecipeListOut
    main: RecipeListOut
    dessert: RecipeListOut


class RecipeBookCreateIn(BaseModel):
    creator_id: int = Field(ge=1)
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=2000)
    cuisine_or_theme: str = Field(min_length=1, max_length=100)
    cover_image_path: str | None = Field(default=None, max_length=500)

    @field_validator("title", "description", "cuisine_or_theme")
    @classmethod
    def validate_book_strings(cls, value: str) -> str:
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Field cannot be empty")
        return clean_value

    @field_validator("cover_image_path")
    @classmethod
    def validate_cover_image_path(cls, value: str | None) -> str | None:
        if value is None:
            return value
        clean_value = value.strip()
        return clean_value or None


class RecipeBookUpdateIn(BaseModel):
    creator_id: int = Field(ge=1)
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, min_length=1, max_length=2000)
    cuisine_or_theme: str | None = Field(default=None, min_length=1, max_length=100)
    cover_image_path: str | None = Field(default=None, max_length=500)

    @field_validator("title", "description", "cuisine_or_theme")
    @classmethod
    def validate_optional_strings(cls, value: str | None) -> str | None:
        if value is None:
            return value
        clean_value = value.strip()
        if not clean_value:
            raise ValueError("Field cannot be empty")
        return clean_value

    @field_validator("cover_image_path")
    @classmethod
    def validate_optional_cover_image_path(cls, value: str | None) -> str | None:
        if value is None:
            return value
        clean_value = value.strip()
        return clean_value or None


class RecipeBookRecipeAddIn(BaseModel):
    creator_id: int = Field(ge=1)
    recipe_id: int = Field(ge=1)
    position: int | None = Field(default=None, ge=1, le=5000)


class RecipeBookRecipeRemoveIn(BaseModel):
    creator_id: int = Field(ge=1)


class RecipeBookReorderIn(BaseModel):
    creator_id: int = Field(ge=1)
    recipe_ids: list[int] = Field(min_length=1, max_length=5000)


class RecipeBookSaveIn(BaseModel):
    user_id: int = Field(ge=1)


class RecipeBookOut(BaseModel):
    id: int
    creator_id: int
    creator_name: str
    title: str
    description: str
    cuisine_or_theme: str
    cover_image_path: str | None = None
    likes_count: int
    saves_count: int
    total_recipes: int
    created_at: datetime


class RecipeBookRecipeOut(BaseModel):
    position: int
    recipe: RecipeListOut


class RecipeBookDetailOut(RecipeBookOut):
    recipes: list[RecipeBookRecipeOut] = Field(default_factory=list)


class RecipeBookSaveOut(BaseModel):
    recipe_book_id: int
    saves_count: int
    message: str


class RecipeBookLikeOut(BaseModel):
    recipe_book_id: int
    likes_count: int
    message: str
