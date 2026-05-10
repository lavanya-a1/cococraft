from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import secrets
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from contextlib import asynccontextmanager


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', 'admin')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')
WHATSAPP_NUMBER = os.environ.get('WHATSAPP_NUMBER', '911234567890')

api_router = APIRouter(prefix="/api")

# -------- Models --------
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    discount_price: Optional[float] = None
    image_url: str
    category: str
    stock: int = 10
    featured: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    discount_price: Optional[float] = None
    image_url: str
    category: str
    stock: int = 10
    featured: bool = False


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    discount_price: Optional[float] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    stock: Optional[int] = None
    featured: Optional[bool] = None


class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image_url: Optional[str] = None


class OrderCreate(BaseModel):
    customer_name: str
    mobile: str
    address: str
    items: List[OrderItem]
    total: float
    notes: Optional[str] = None


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    mobile: str
    address: str
    items: List[OrderItem]
    total: float
    notes: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class LoginRequest(BaseModel):
    username: str
    password: str


# -------- Admin auth (simple token) --------
ACTIVE_TOKENS = set()


def require_admin(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization.replace("Bearer ", "").strip()
    if token not in ACTIVE_TOKENS:
        raise HTTPException(status_code=401, detail="Invalid token")
    return True


# -------- Routes --------
@api_router.get("/")
async def root():
    return {"message": "CocoCraft API", "whatsapp": WHATSAPP_NUMBER}


@api_router.get("/config")
async def get_config():
    return {"whatsapp_number": WHATSAPP_NUMBER}


@api_router.post("/admin/login")
async def admin_login(req: LoginRequest):
    if req.username != ADMIN_USERNAME or req.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = secrets.token_urlsafe(32)
    ACTIVE_TOKENS.add(token)
    return {"token": token, "username": req.username}


@api_router.post("/admin/logout")
async def admin_logout(authorization: Optional[str] = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "").strip()
        ACTIVE_TOKENS.discard(token)
    return {"ok": True}


@api_router.get("/admin/verify")
async def admin_verify(_: bool = Depends(require_admin)):
    return {"ok": True}


# ---- Products (public reads, admin writes) ----
@api_router.get("/products", response_model=List[Product])
async def list_products(category: Optional[str] = None, featured: Optional[bool] = None, q: Optional[str] = None):
    query = {}
    if category and category != "all":
        query["category"] = category
    if featured is not None:
        query["featured"] = featured
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]
    products = await db.products.find(query, {"_id": 0}).to_list(500)
    return products


@api_router.get("/products/categories")
async def list_categories():
    cats = await db.products.distinct("category")
    return {"categories": sorted(cats)}


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@api_router.post("/products", response_model=Product)
async def create_product(data: ProductCreate, _: bool = Depends(require_admin)):
    product = Product(**data.model_dump())
    await db.products.insert_one(product.model_dump())
    return product


@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, data: ProductUpdate, _: bool = Depends(require_admin)):
    update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_dict:
        raise HTTPException(status_code=400, detail="No fields to update")
    result = await db.products.update_one({"id": product_id}, {"$set": update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return product


@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, _: bool = Depends(require_admin)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"ok": True}


# ---- Orders ----
@api_router.post("/orders", response_model=Order)
async def create_order(data: OrderCreate):
    order = Order(**data.model_dump())
    await db.orders.insert_one(order.model_dump())
    return order


@api_router.get("/orders", response_model=List[Order])
async def list_orders(_: bool = Depends(require_admin)):
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return orders


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


# -------- Seed data --------
SEED_PRODUCTS = [
    {
        "name": "Coconut Shell Bowl Set (4 pcs)",
        "description": "A set of 4 handcrafted coconut shell bowls, naturally polished. Perfect for smoothies, salads, and rustic decor. Each bowl is unique in grain and shape.",
        "price": 1499.0,
        "discount_price": 999.0,
        "image_url": "https://images.pexels.com/photos/34876038/pexels-photo-34876038.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "Kitchenware",
        "stock": 25,
        "featured": True,
    },
    {
        "name": "Carved Owl Decor Figurine",
        "description": "An intricately carved owl from a single coconut shell. A striking natural decor piece that brings warmth to any shelf or desk.",
        "price": 899.0,
        "discount_price": None,
        "image_url": "https://images.unsplash.com/photo-1743669768815-7892ba1b3090?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHw0fHxjb2NvbnV0JTIwc2hlbGwlMjBjcmFmdHxlbnwwfHx8fDE3NzY5NDExOTJ8MA&ixlib=rb-4.1.0&q=85",
        "category": "Home Decor",
        "stock": 15,
        "featured": True,
    },
    {
        "name": "Natural Serving Bowl",
        "description": "A large, deep coconut shell bowl hand-finished with food-safe oil. Great for serving snacks, fruits, or as a centerpiece.",
        "price": 649.0,
        "discount_price": 549.0,
        "image_url": "https://images.pexels.com/photos/4704574/pexels-photo-4704574.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "Kitchenware",
        "stock": 40,
        "featured": True,
    },
    {
        "name": "Monkey Figurine Set",
        "description": "A playful trio of hand-carved coconut shell monkeys — see, hear, speak no evil. A thoughtful traditional gift.",
        "price": 1299.0,
        "discount_price": 1099.0,
        "image_url": "https://images.unsplash.com/photo-1771575520553-a80a2958c60d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwxfHxjb2NvbnV0JTIwc2hlbGwlMjBjcmFmdHxlbnwwfHx8fDE3NzY5NDExOTJ8MA&ixlib=rb-4.1.0&q=85",
        "category": "Home Decor",
        "stock": 10,
        "featured": True,
    },
    {
        "name": "Coconut Shell Tea Cup Pair",
        "description": "A pair of smooth, lightweight tea cups made from coconut shells. Sustainable, unique, and a perfect pair for slow mornings.",
        "price": 599.0,
        "discount_price": 449.0,
        "image_url": "https://images.unsplash.com/photo-1601628402957-1e6a77c55927?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwyfHxjb2NvbnV0JTIwYm93bHxlbnwwfHx8fDE3NzY5NDEyMDh8MA&ixlib=rb-4.1.0&q=85",
        "category": "Kitchenware",
        "stock": 30,
        "featured": True,
    },
    {
        "name": "Hand-Woven Shell Lamp",
        "description": "Ambient table lamp crafted from stitched coconut shell pieces. Casts a warm, textured glow — perfect for reading corners.",
        "price": 2499.0,
        "discount_price": 1999.0,
        "image_url": "https://images.unsplash.com/photo-1743669768648-0c810958fc84?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwzfHxjb2NvbnV0JTIwc2hlbGwlMjBjcmFmdHxlbnwwfHx8fDE3NzY5NDExOTJ8MA&ixlib=rb-4.1.0&q=85",
        "category": "Home Decor",
        "stock": 8,
        "featured": True,
    },
    {
        "name": "Coconut Shell Cutlery Spoons (Set of 6)",
        "description": "A set of 6 hand-carved coconut shell spoons. Smooth, sturdy, and naturally antimicrobial — ideal for daily use.",
        "price": 799.0,
        "discount_price": 649.0,
        "image_url": "https://images.pexels.com/photos/347140/pexels-photo-347140.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "Kitchenware",
        "stock": 50,
        "featured": False,
    },
    {
        "name": "Coconut Shell Wall Hanging",
        "description": "Rustic wall art piece made from segmented coconut shells and natural jute. A beautiful tribute to handmade craft.",
        "price": 1799.0,
        "discount_price": None,
        "image_url": "https://images.pexels.com/photos/3986709/pexels-photo-3986709.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "category": "Home Decor",
        "stock": 12,
        "featured": False,
    },
]


async def seed_products():
    count = await db.products.count_documents({})
    if count == 0:
        docs = [Product(**p).model_dump() for p in SEED_PRODUCTS]
        await db.products.insert_many(docs)
        logger.info(f"Seeded {len(docs)} products")


@asynccontextmanager
async def lifespan(_: FastAPI):
    await seed_products()
    yield
    client.close()


app = FastAPI(lifespan=lifespan)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "server:app",
        host=os.environ.get("HOST", "0.0.0.0"),
        port=int(os.environ.get("PORT", "8000")),
        reload=False,
    )
