from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models for Zero-Waste Packaging Recommender
class ProductDimensions(BaseModel):
    length: float
    width: float
    height: float

class ProductInput(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    dimensions: ProductDimensions
    weight: float
    fragility: str  # low, medium, high
    category: str
    shipping_distance: str
    quantity: int
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class EnvironmentalImpact(BaseModel):
    co2_saved: float
    waste_reduction: float
    trees_saved: float

class PackagingRecommendation(BaseModel):
    id: str
    name: str
    sustainability_score: int
    cost_per_unit: float
    total_cost: float
    co2_footprint: float
    material: str
    recyclable: bool
    biodegradable: bool
    recycled_content: int
    description: str
    environmental_impact: EnvironmentalImpact

class RecommendationResponse(BaseModel):
    product_id: str
    recommendations: List[PackagingRecommendation]
    total_environmental_impact: EnvironmentalImpact
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str


# Mock packaging materials database
PACKAGING_MATERIALS = [
    {
        "id": "bio_bubble",
        "name": "Biodegradable Bubble Wrap",
        "sustainability_score": 85,
        "cost_per_unit": 0.15,
        "co2_footprint": 0.02,
        "suitable_for": ["high", "medium"],
        "material": "Plant-based polymer",
        "recyclable": True,
        "biodegradable": True,
        "recycled_content": 60,
        "description": "Made from cornstarch and other plant materials, dissolves safely in water"
    },
    {
        "id": "recycled_cardboard",
        "name": "Recycled Corrugated Cardboard",
        "sustainability_score": 78,
        "cost_per_unit": 0.08,
        "co2_footprint": 0.015,
        "suitable_for": ["low", "medium"],
        "material": "Recycled paper fiber",
        "recyclable": True,
        "biodegradable": True,
        "recycled_content": 85,
        "description": "High-strength recycled cardboard with excellent protection"
    },
    {
        "id": "corn_peanuts",
        "name": "Cornstarch Packing Peanuts",
        "sustainability_score": 92,
        "cost_per_unit": 0.12,
        "co2_footprint": 0.008,
        "suitable_for": ["high", "medium", "low"],
        "material": "Cornstarch-based foam",
        "recyclable": False,
        "biodegradable": True,
        "recycled_content": 0,
        "description": "Dissolves in water, completely biodegradable and compostable"
    },
    {
        "id": "hemp_packaging",
        "name": "Hemp-Based Protective Wrap",
        "sustainability_score": 88,
        "cost_per_unit": 0.18,
        "co2_footprint": 0.005,
        "suitable_for": ["medium", "low"],
        "material": "Hemp fiber composite",
        "recyclable": True,
        "biodegradable": True,
        "recycled_content": 30,
        "description": "Strong, lightweight, and naturally antimicrobial properties"
    },
    {
        "id": "recycled_paper",
        "name": "Recycled Paper Padding",
        "sustainability_score": 74,
        "cost_per_unit": 0.06,
        "co2_footprint": 0.012,
        "suitable_for": ["low"],
        "material": "Recycled paper pulp",
        "recyclable": True,
        "biodegradable": True,
        "recycled_content": 90,
        "description": "Cost-effective option for non-fragile items"
    },
    {
        "id": "mushroom_packaging",
        "name": "Mushroom-Based Foam",
        "sustainability_score": 95,
        "cost_per_unit": 0.22,
        "co2_footprint": 0.003,
        "suitable_for": ["high", "medium"],
        "material": "Mycelium composite",
        "recyclable": False,
        "biodegradable": True,
        "recycled_content": 0,
        "description": "Grown from mushroom roots, provides excellent cushioning for fragile items"
    }
]


def calculate_environmental_impact(material, quantity):
    """Calculate environmental impact for a packaging material and quantity"""
    co2_saved = max(0, (0.05 - material["co2_footprint"]) * quantity)
    waste_reduction = quantity * 0.8 if material["biodegradable"] else quantity * 0.3
    trees_saved = max(0, co2_saved * 0.05)
    
    return EnvironmentalImpact(
        co2_saved=co2_saved,
        waste_reduction=waste_reduction,
        trees_saved=trees_saved
    )


def generate_recommendations(product_data: ProductInput) -> List[PackagingRecommendation]:
    """Generate packaging recommendations based on product characteristics"""
    
    # Filter materials suitable for the product's fragility level
    suitable_materials = [
        material for material in PACKAGING_MATERIALS
        if product_data.fragility in material["suitable_for"]
    ]
    
    # Sort by sustainability score and take top 3
    suitable_materials.sort(key=lambda x: x["sustainability_score"], reverse=True)
    top_materials = suitable_materials[:3]
    
    recommendations = []
    for material in top_materials:
        environmental_impact = calculate_environmental_impact(material, product_data.quantity)
        
        recommendation = PackagingRecommendation(
            id=material["id"],
            name=material["name"],
            sustainability_score=material["sustainability_score"],
            cost_per_unit=material["cost_per_unit"],
            total_cost=material["cost_per_unit"] * product_data.quantity,
            co2_footprint=material["co2_footprint"],
            material=material["material"],
            recyclable=material["recyclable"],
            biodegradable=material["biodegradable"],
            recycled_content=material["recycled_content"],
            description=material["description"],
            environmental_impact=environmental_impact
        )
        recommendations.append(recommendation)
    
    return recommendations


# API Routes
@api_router.get("/")
async def root():
    return {"message": "Zero-Waste Packaging Recommender API"}

@api_router.post("/recommendations", response_model=RecommendationResponse)
async def get_packaging_recommendations(product_data: ProductInput):
    """Get sustainable packaging recommendations for a product"""
    try:
        # Validate fragility level
        if product_data.fragility not in ["low", "medium", "high"]:
            raise HTTPException(status_code=404, detail="Invalid fragility level. Must be 'low', 'medium', or 'high'")
            
        # Store product data in database
        await db.products.insert_one(product_data.dict())
        
        # Generate recommendations
        recommendations = generate_recommendations(product_data)
        
        if not recommendations:
            raise HTTPException(status_code=404, detail="No suitable packaging materials found for this product")
        
        # Calculate total environmental impact
        total_impact = EnvironmentalImpact(
            co2_saved=sum(rec.environmental_impact.co2_saved for rec in recommendations),
            waste_reduction=sum(rec.environmental_impact.waste_reduction for rec in recommendations) / len(recommendations),
            trees_saved=sum(rec.environmental_impact.trees_saved for rec in recommendations)
        )
        
        # Create response
        response = RecommendationResponse(
            product_id=product_data.id,
            recommendations=recommendations,
            total_environmental_impact=total_impact
        )
        
        # Store recommendations in database
        await db.recommendations.insert_one(response.dict())
        
        return response
        
    except HTTPException as e:
        # Re-raise HTTP exceptions with their original status code
        logger.error(f"Error generating recommendations: {e.status_code}: {e.detail}")
        raise
    except Exception as e:
        logger.error(f"Error generating recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail="Error generating recommendations")

@api_router.get("/materials", response_model=List[dict])
async def get_all_packaging_materials():
    """Get all available packaging materials"""
    return PACKAGING_MATERIALS

@api_router.get("/products", response_model=List[ProductInput])
async def get_products():
    """Get all analyzed products"""
    try:
        products = await db.products.find().to_list(1000)
        return [ProductInput(**product) for product in products]
    except Exception as e:
        logger.error(f"Error fetching products: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching products")

@api_router.get("/recommendations/history", response_model=List[RecommendationResponse])
async def get_recommendation_history():
    """Get all recommendation history"""
    try:
        recommendations = await db.recommendations.find().to_list(1000)
        return [RecommendationResponse(**rec) for rec in recommendations]
    except Exception as e:
        logger.error(f"Error fetching recommendation history: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching recommendation history")

# Original status check endpoints
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()