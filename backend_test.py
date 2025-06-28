import requests
import json
import unittest
import logging
from typing import Dict, Any

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Get the backend URL from frontend/.env
import os
from dotenv import load_dotenv
load_dotenv('/app/frontend/.env')

# Use the REACT_APP_BACKEND_URL from the frontend .env file
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL')
API_URL = f"{BASE_URL}/api"

class ZeroWastePackagingAPITest(unittest.TestCase):
    """Test suite for the Zero-Waste Packaging Recommender API"""

    def test_api_health(self):
        """Test the root endpoint to ensure basic connectivity"""
        response = requests.get(f"{API_URL}/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["message"], "Zero-Waste Packaging Recommender API")
        logger.info("✅ API health check passed")

    def test_materials_endpoint(self):
        """Test the materials endpoint to verify packaging materials database"""
        response = requests.get(f"{API_URL}/materials")
        self.assertEqual(response.status_code, 200)
        materials = response.json()
        
        # Verify we have at least 5 materials
        self.assertGreaterEqual(len(materials), 5)
        
        # Verify material structure
        for material in materials:
            self.assertIn("id", material)
            self.assertIn("name", material)
            self.assertIn("sustainability_score", material)
            self.assertIn("suitable_for", material)
            self.assertIn("recyclable", material)
            self.assertIn("biodegradable", material)
        
        logger.info(f"✅ Materials endpoint returned {len(materials)} packaging materials")

    def test_recommendations_high_fragility(self):
        """Test recommendations for high fragility products"""
        product_data = {
            "product_name": "Crystal Vase",
            "dimensions": {"length": 20, "width": 20, "height": 30},
            "weight": 1500,
            "fragility": "high",
            "category": "home decor",
            "shipping_distance": "national",
            "quantity": 1
        }
        
        self._test_recommendation_with_data(product_data, "high fragility")

    def test_recommendations_medium_fragility(self):
        """Test recommendations for medium fragility products"""
        product_data = {
            "product_name": "Smartphone Case",
            "dimensions": {"length": 15, "width": 8, "height": 2},
            "weight": 50,
            "fragility": "medium",
            "category": "electronics",
            "shipping_distance": "national",
            "quantity": 100
        }
        
        self._test_recommendation_with_data(product_data, "medium fragility")

    def test_recommendations_low_fragility(self):
        """Test recommendations for low fragility products"""
        product_data = {
            "product_name": "Cotton T-shirt",
            "dimensions": {"length": 30, "width": 20, "height": 2},
            "weight": 150,
            "fragility": "low",
            "category": "clothing",
            "shipping_distance": "international",
            "quantity": 50
        }
        
        self._test_recommendation_with_data(product_data, "low fragility")

    def _test_recommendation_with_data(self, product_data: Dict[str, Any], test_name: str):
        """Helper method to test recommendation endpoint with different product data"""
        response = requests.post(f"{API_URL}/recommendations", json=product_data)
        self.assertEqual(response.status_code, 200)
        
        data = response.json()
        
        # Verify response structure
        self.assertIn("product_id", data)
        self.assertIn("recommendations", data)
        self.assertIn("total_environmental_impact", data)
        
        # Verify we get exactly 3 recommendations
        self.assertEqual(len(data["recommendations"]), 3)
        
        # Verify recommendations are sorted by sustainability score
        scores = [rec["sustainability_score"] for rec in data["recommendations"]]
        self.assertEqual(scores, sorted(scores, reverse=True))
        
        # Verify environmental impact calculations
        for rec in data["recommendations"]:
            self.assertIn("environmental_impact", rec)
            self.assertIn("co2_saved", rec["environmental_impact"])
            self.assertIn("waste_reduction", rec["environmental_impact"])
            self.assertIn("trees_saved", rec["environmental_impact"])
            
            # Verify positive environmental impact values
            self.assertGreaterEqual(rec["environmental_impact"]["co2_saved"], 0)
            self.assertGreaterEqual(rec["environmental_impact"]["waste_reduction"], 0)
            self.assertGreaterEqual(rec["environmental_impact"]["trees_saved"], 0)
        
        # Verify total environmental impact
        total_impact = data["total_environmental_impact"]
        self.assertGreaterEqual(total_impact["co2_saved"], 0)
        self.assertGreaterEqual(total_impact["waste_reduction"], 0)
        self.assertGreaterEqual(total_impact["trees_saved"], 0)
        
        logger.info(f"✅ Recommendations for {test_name} product returned successfully")

    def test_invalid_fragility(self):
        """Test error handling for invalid fragility level"""
        product_data = {
            "product_name": "Test Product",
            "dimensions": {"length": 10, "width": 10, "height": 10},
            "weight": 100,
            "fragility": "invalid_value",  # Invalid fragility level
            "category": "test",
            "shipping_distance": "local",
            "quantity": 10
        }
        
        response = requests.post(f"{API_URL}/recommendations", json=product_data)
        
        # Should return 404 as no suitable materials will be found
        self.assertEqual(response.status_code, 404)
        data = response.json()
        self.assertIn("detail", data)
        logger.info("✅ Invalid fragility level handled correctly")

    def test_data_persistence(self):
        """Test that product submissions and recommendations are stored in MongoDB"""
        # First, submit a product to generate recommendations
        product_data = {
            "product_name": "Data Persistence Test",
            "dimensions": {"length": 25, "width": 15, "height": 5},
            "weight": 200,
            "fragility": "medium",
            "category": "test",
            "shipping_distance": "national",
            "quantity": 25
        }
        
        # Submit the product
        response = requests.post(f"{API_URL}/recommendations", json=product_data)
        self.assertEqual(response.status_code, 200)
        
        # Get the product ID from the response
        product_id = response.json()["product_id"]
        
        # Check if the product is in the products endpoint
        response = requests.get(f"{API_URL}/products")
        self.assertEqual(response.status_code, 200)
        products = response.json()
        
        # Find our test product
        found_product = False
        for product in products:
            if product.get("id") == product_id:
                found_product = True
                break
        
        self.assertTrue(found_product, "Product was not found in the database")
        
        # Check if the recommendation is in the recommendations history
        response = requests.get(f"{API_URL}/recommendations/history")
        self.assertEqual(response.status_code, 200)
        recommendations = response.json()
        
        # Find our test recommendation
        found_recommendation = False
        for rec in recommendations:
            if rec.get("product_id") == product_id:
                found_recommendation = True
                break
        
        self.assertTrue(found_recommendation, "Recommendation was not found in the database")
        logger.info("✅ Data persistence verified - products and recommendations are stored correctly")

if __name__ == "__main__":
    # Run the tests
    unittest.main(verbosity=2)