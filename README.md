# 🌱 Zero-Waste Packaging Recommender

> **Intelligent sustainable packaging recommendations to reduce environmental impact and promote eco-friendly shipping practices.**

[![React](https://img.shields.io/badge/React-19.0.0-blue?style=for-the-badge&logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.1-green?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.13+-yellow?style=for-the-badge&logo=python)](https://python.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-✓-blue?style=for-the-badge&logo=typescript)](https://typescriptlang.org/)

## ✨ Features

- 🤖 **AI-Powered Recommendations** - Smart suggestions based on product characteristics
- 🌍 **Environmental Impact Analysis** - Real-time CO2 savings and waste reduction calculations
- 📦 **Sustainable Materials Database** - 6+ eco-friendly packaging options
- 🎯 **Fragility Assessment** - Tailored recommendations for different product types
- 💰 **Cost Analysis** - Detailed cost breakdown for sustainable solutions
- ⚡ **Real-time API** - Fast and responsive backend with comprehensive endpoints

## 🛠️ Tech Stack

| Frontend | Backend |
|----------|---------|
| React 19 | FastAPI |
| TypeScript | Python 3.13+ |
| Tailwind CSS | Pydantic |
| Recharts | Motor (MongoDB) |
| Axios | Uvicorn |

## 📦 Supported Materials

| Material | Sustainability Score | Best For |
|----------|-------------------|----------|
| 🌽 Biodegradable Bubble Wrap | 85/100 | High/Medium fragility |
| 📦 Recycled Cardboard | 78/100 | Low/Medium fragility |
| 🥜 Cornstarch Peanuts | 92/100 | All fragility levels |
| 🌿 Hemp-Based Wrap | 88/100 | Medium/Low fragility |
| 📄 Recycled Paper | 74/100 | Low fragility |
| 🍄 Mushroom Foam | 95/100 | High/Medium fragility |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.13+
- MongoDB (optional - uses mock data if unavailable)

### Installation

```bash
# Clone the repository
git clone https://github.com/mohammed-arif-23/ai-zero-waste-management.git
cd ai-zero-waste-management

# Install backend dependencies
cd backend
python -m pip install -r requirements.txt

# Install frontend dependencies
cd ../frontend
npm install

# Start backend server (in backend directory)
python -m uvicorn server:app --reload --host 0.0.0.0 --port 8000

# Start frontend server (in frontend directory)
npm start
```

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api

## 📚 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/` | GET | API health check |
| `/api/recommendations` | POST | Get packaging recommendations |
| `/api/materials` | GET | List all available materials |
| `/api/products` | GET | Get analyzed products history |
| `/api/recommendations/history` | GET | Get recommendation history |

### Example Request
```json
{
  "product_name": "Fragile Glass Vase",
  "dimensions": {
    "length": 20.0,
    "width": 15.0,
    "height": 30.0
  },
  "weight": 2.5,
  "fragility": "high",
  "category": "home_decor",
  "shipping_distance": "domestic",
  "quantity": 1
}
```

## 🌍 Environmental Impact

The application calculates and tracks:
- **CO2 Emissions Saved** - Carbon footprint reduction
- **Waste Reduction** - Materials diverted from landfills
- **Trees Saved** - Environmental impact equivalent

## 🏗️ Project Structure

```
ai-zero-waste-management/
├── frontend/                 # React application
│   ├── src/                 # Source code
│   ├── public/              # Static assets
│   └── package.json         # Frontend dependencies
├── backend/                 # FastAPI server
│   ├── server.py           # Main API server
│   └── requirements.txt    # Python dependencies
└── README.md               # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 👨‍💻 Author

**Mohammed Arif**
- GitHub: [@mohammed-arif-23](https://github.com/mohammed-arif-23)

---

<div align="center">

**Made with ❤️ for a sustainable future**

[![GitHub stars](https://img.shields.io/github/stars/mohammed-arif-23/ai-zero-waste-management?style=social)](https://github.com/mohammed-arif-23/ai-zero-waste-management)
[![GitHub forks](https://img.shields.io/github/forks/mohammed-arif-23/ai-zero-waste-management?style=social)](https://github.com/mohammed-arif-23/ai-zero-waste-management)

</div>
