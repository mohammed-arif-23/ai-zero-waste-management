import React, { useState } from 'react';
import './App.css';
import { Package, Leaf, Truck, Award, TreePine, Recycle, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// UI Components
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg shadow-md border border-gray-200 ${className}`}>
    {children}
  </div>
);

const CardHeader = ({ children, className = '' }) => (
  <div className={`p-6 pb-4 ${className}`}>
    {children}
  </div>
);

const CardContent = ({ children, className = '' }) => (
  <div className={`p-6 pt-0 ${className}`}>
    {children}
  </div>
);

const CardTitle = ({ children, className = '' }) => (
  <h3 className={`text-lg font-semibold text-gray-900 ${className}`}>
    {children}
  </h3>
);

const Button = ({ children, onClick, className = '', variant = 'primary', disabled = false }) => {
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2';
  const variantClasses = {
    primary: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900 focus:ring-gray-500'
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, ...props }) => (
  <div className="space-y-2">
    {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
    <input
      {...props}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
    />
  </div>
);

const Select = ({ label, value, onChange, options, ...props }) => (
  <div className="space-y-2">
    {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      {...props}
      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    info: 'bg-blue-100 text-blue-800',
    secondary: 'bg-purple-100 text-purple-800'
  };
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
};

// Mock Data
const packagingMaterials = [
  {
    id: 'bio_bubble',
    name: 'Biodegradable Bubble Wrap',
    sustainabilityScore: 85,
    costPerUnit: 0.15,
    co2Footprint: 0.02,
    suitableFor: ['high', 'medium'],
    material: 'Plant-based polymer',
    recyclable: true,
    biodegradable: true,
    recycledContent: 60,
    description: 'Made from cornstarch and other plant materials, dissolves safely in water'
  },
  {
    id: 'recycled_cardboard',
    name: 'Recycled Corrugated Cardboard',
    sustainabilityScore: 78,
    costPerUnit: 0.08,
    co2Footprint: 0.015,
    suitableFor: ['low', 'medium'],
    material: 'Recycled paper fiber',
    recyclable: true,
    biodegradable: true,
    recycledContent: 85,
    description: 'High-strength recycled cardboard with excellent protection'
  },
  {
    id: 'corn_peanuts',
    name: 'Cornstarch Packing Peanuts',
    sustainabilityScore: 92,
    costPerUnit: 0.12,
    co2Footprint: 0.008,
    suitableFor: ['high', 'medium', 'low'],
    material: 'Cornstarch-based foam',
    recyclable: false,
    biodegradable: true,
    recycledContent: 0,
    description: 'Dissolves in water, completely biodegradable and compostable'
  },
  {
    id: 'hemp_packaging',
    name: 'Hemp-Based Protective Wrap',
    sustainabilityScore: 88,
    costPerUnit: 0.18,
    co2Footprint: 0.005,
    suitableFor: ['medium', 'low'],
    material: 'Hemp fiber composite',
    recyclable: true,
    biodegradable: true,
    recycledContent: 30,
    description: 'Strong, lightweight, and naturally antimicrobial properties'
  },
  {
    id: 'recycled_paper',
    name: 'Recycled Paper Padding',
    sustainabilityScore: 74,
    costPerUnit: 0.06,
    co2Footprint: 0.012,
    suitableFor: ['low'],
    material: 'Recycled paper pulp',
    recyclable: true,
    biodegradable: true,
    recycledContent: 90,
    description: 'Cost-effective option for non-fragile items'
  }
];

// Recommendation Engine
const generateRecommendations = (productData) => {
  const calculateEnvironmentalImpact = (material, quantity) => {
    const co2Saved = Math.max(0, (0.05 - material.co2Footprint) * quantity);
    const wasteReduction = material.biodegradable ? quantity * 0.8 : quantity * 0.3;
    const treesSaved = Math.max(0, co2Saved * 0.05);
    
    return {
      co2Saved,
      wasteReduction,
      treesSaved
    };
  };

  const suitable = packagingMaterials
    .filter(material => material.suitableFor.includes(productData.fragility))
    .sort((a, b) => b.sustainabilityScore - a.sustainabilityScore)
    .slice(0, 3)
    .map(material => ({
      ...material,
      totalCost: material.costPerUnit * productData.quantity,
      environmentalImpact: calculateEnvironmentalImpact(material, productData.quantity)
    }));

  return suitable;
};

// Components
const Header = () => (
  <header className="bg-white shadow-sm border-b border-gray-200">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center space-x-3">
        <div className="bg-green-100 p-2 rounded-lg">
          <Package className="w-8 h-8 text-green-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Zero-Waste Packaging Recommender</h1>
          <p className="text-sm text-gray-600">AI-powered sustainable packaging solutions</p>
        </div>
      </div>
    </div>
  </header>
);

const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600"></div>
    <p className="mt-4 text-gray-600">Analyzing your product and generating eco-friendly recommendations...</p>
    <div className="mt-4 text-sm text-gray-500 max-w-md text-center">
      <p>💡 Tip: Biodegradable materials can reduce packaging waste by up to 80%</p>
    </div>
  </div>
);

const ProductInputForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    productName: '',
    dimensions: { length: '', width: '', height: '' },
    weight: '',
    fragility: 'medium',
    category: 'electronics',
    shippingDistance: 'national',
    quantity: 100
  });

  const categories = [
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing & Apparel' },
    { value: 'food', label: 'Food & Beverages' },
    { value: 'books', label: 'Books & Media' },
    { value: 'cosmetics', label: 'Cosmetics' },
    { value: 'home', label: 'Home & Garden' }
  ];

  const fragilityLevels = [
    { value: 'low', label: 'Low (Robust items)' },
    { value: 'medium', label: 'Medium (Standard care)' },
    { value: 'high', label: 'High (Fragile items)' }
  ];

  const shippingOptions = [
    { value: 'local', label: 'Local (< 50km)' },
    { value: 'regional', label: 'Regional (50-500km)' },
    { value: 'national', label: 'National (500-2000km)' },
    { value: 'international', label: 'International (> 2000km)' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.productName && formData.weight && formData.dimensions.length) {
      onSubmit(formData);
    }
  };

  const handleDimensionChange = (dimension, value) => {
    setFormData(prev => ({
      ...prev,
      dimensions: { ...prev.dimensions, [dimension]: value }
    }));
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5 text-green-600" />
          Product Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Product Name"
            value={formData.productName}
            onChange={(e) => setFormData(prev => ({ ...prev, productName: e.target.value }))}
            placeholder="e.g., Smartphone Case"
            required
          />

          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Length (cm)"
              type="number"
              value={formData.dimensions.length}
              onChange={(e) => handleDimensionChange('length', e.target.value)}
              placeholder="15"
              required
            />
            <Input
              label="Width (cm)"
              type="number"
              value={formData.dimensions.width}
              onChange={(e) => handleDimensionChange('width', e.target.value)}
              placeholder="8"
              required
            />
            <Input
              label="Height (cm)"
              type="number"
              value={formData.dimensions.height}
              onChange={(e) => handleDimensionChange('height', e.target.value)}
              placeholder="2"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Weight (grams)"
              type="number"
              value={formData.weight}
              onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
              placeholder="50"
              required
            />
            <Input
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 100 }))}
              placeholder="100"
              required
            />
          </div>

          <Select
            label="Product Category"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            options={categories}
          />

          <Select
            label="Fragility Level"
            value={formData.fragility}
            onChange={(e) => setFormData(prev => ({ ...prev, fragility: e.target.value }))}
            options={fragilityLevels}
          />

          <Select
            label="Shipping Distance"
            value={formData.shippingDistance}
            onChange={(e) => setFormData(prev => ({ ...prev, shippingDistance: e.target.value }))}
            options={shippingOptions}
          />

          <Button type="submit" className="w-full">
            Get Eco-Friendly Recommendations
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

const RecommendationCard = ({ recommendation, rank }) => {
  const {
    name,
    sustainabilityScore,
    totalCost,
    material,
    recyclable,
    biodegradable,
    recycledContent,
    description,
    environmentalImpact
  } = recommendation;

  const getRankColor = (rank) => {
    switch(rank) {
      case 1: return 'bg-green-500';
      case 2: return 'bg-blue-500';
      case 3: return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
      <div className={`absolute top-0 right-0 ${getRankColor(rank)} text-white px-3 py-1 rounded-bl-lg`}>
        #{rank}
      </div>
      
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-green-600" />
          {name}
        </CardTitle>
        <div className="flex gap-2 mt-2">
          {biodegradable && <Badge variant="success">Biodegradable</Badge>}
          {recyclable && <Badge variant="info">Recyclable</Badge>}
          {recycledContent > 50 && <Badge variant="secondary">High Recycled Content</Badge>}
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Sustainability Score</span>
            <div className="flex items-center gap-2">
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${sustainabilityScore}%` }}
                />
              </div>
              <span className="font-semibold">{sustainabilityScore}/100</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span>Cost: ${totalCost.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Recycle className="w-4 h-4 text-blue-600" />
              <span>{recycledContent}% Recycled</span>
            </div>
          </div>

          <div className="bg-green-50 p-3 rounded-lg">
            <h4 className="font-semibold text-green-800 mb-2">Environmental Impact</h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center">
                <div className="font-semibold text-green-600">
                  {environmentalImpact.co2Saved.toFixed(1)}kg
                </div>
                <div>CO₂ Saved</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-blue-600">
                  {environmentalImpact.wasteReduction.toFixed(0)}%
                </div>
                <div>Waste Reduced</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-green-700">
                  {environmentalImpact.treesSaved.toFixed(1)}
                </div>
                <div>Trees Saved</div>
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
};

const EnvironmentalImpactChart = ({ recommendations }) => {
  const chartData = recommendations.map((rec, index) => ({
    name: rec.name.split(' ')[0],
    sustainability: rec.sustainabilityScore,
    co2Saved: rec.environmentalImpact.co2Saved,
    cost: rec.totalCost
  }));

  const pieData = [
    { 
      name: 'CO₂ Saved', 
      value: recommendations.reduce((sum, rec) => sum + rec.environmentalImpact.co2Saved, 0),
      color: '#10B981'
    },
    { 
      name: 'Waste Reduced', 
      value: recommendations.reduce((sum, rec) => sum + rec.environmentalImpact.wasteReduction, 0) / 10,
      color: '#3B82F6'
    },
    { 
      name: 'Trees Saved', 
      value: recommendations.reduce((sum, rec) => sum + rec.environmentalImpact.treesSaved, 0) * 10,
      color: '#8B5CF6'
    }
  ];

  const COLORS = ['#10B981', '#3B82F6', '#8B5CF6'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Sustainability Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="sustainability" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Environmental Impact Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

const CostComparisonChart = ({ recommendations }) => {
  const costData = recommendations.map((rec, index) => ({
    name: rec.name.split(' ')[0],
    sustainable: rec.totalCost,
    traditional: rec.totalCost * 0.7, // Traditional packaging assumed 30% cheaper
    savings: rec.totalCost * 0.3
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cost Comparison: Sustainable vs Traditional Packaging</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={costData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip formatter={(value) => [`$${value.toFixed(2)}`, '']} />
            <Bar dataKey="traditional" fill="#EF4444" name="Traditional Packaging" />
            <Bar dataKey="sustainable" fill="#10B981" name="Sustainable Packaging" />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 text-sm text-gray-600">
          <p>* Traditional packaging costs shown for comparison. Sustainable options often provide long-term savings through reduced waste fees and improved brand reputation.</p>
        </div>
      </CardContent>
    </Card>
  );
};

// Main App Component
function App() {
  const [productData, setProductData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleProductSubmit = async (data) => {
    setIsLoading(true);
    setProductData(data);
    
    // Simulate AI processing time
    setTimeout(() => {
      const recs = generateRecommendations(data);
      setRecommendations(recs);
      setIsLoading(false);
      setShowResults(true);
    }, 2000);
  };

  const handleStartOver = () => {
    setProductData(null);
    setRecommendations([]);
    setShowResults(false);
    setIsLoading(false);
  };

  const totalEnvironmentalImpact = recommendations.reduce((acc, rec) => ({
    co2Saved: acc.co2Saved + rec.environmentalImpact.co2Saved,
    wasteReduction: acc.wasteReduction + rec.environmentalImpact.wasteReduction,
    treesSaved: acc.treesSaved + rec.environmentalImpact.treesSaved
  }), { co2Saved: 0, wasteReduction: 0, treesSaved: 0 });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showResults && !isLoading && (
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="text-center py-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Transform Your Packaging Impact
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Get AI-powered recommendations for sustainable packaging materials that reduce environmental impact 
                while maintaining product protection and cost-effectiveness.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
                  <div className="bg-green-100 p-3 rounded-full mb-4">
                    <TreePine className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Eco-Friendly</h3>
                  <p className="text-gray-600 text-center">Reduce CO₂ emissions by up to 80% with biodegradable materials</p>
                </div>
                <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
                  <div className="bg-blue-100 p-3 rounded-full mb-4">
                    <Award className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">AI-Powered</h3>
                  <p className="text-gray-600 text-center">Smart recommendations based on product characteristics</p>
                </div>
                <div className="flex flex-col items-center p-6 bg-white rounded-lg shadow-sm">
                  <div className="bg-purple-100 p-3 rounded-full mb-4">
                    <DollarSign className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">Cost-Effective</h3>
                  <p className="text-gray-600 text-center">Find sustainable solutions that fit your budget</p>
                </div>
              </div>
            </div>

            <ProductInputForm onSubmit={handleProductSubmit} />
          </div>
        )}

        {isLoading && <LoadingSpinner />}

        {showResults && recommendations.length > 0 && (
          <div className="space-y-8">
            {/* Results Header */}
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Sustainable Packaging Recommendations for "{productData.productName}"
              </h2>
              <div className="flex justify-center items-center gap-8 bg-white rounded-lg p-6 shadow-sm">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {totalEnvironmentalImpact.co2Saved.toFixed(1)}kg
                  </div>
                  <div className="text-gray-600">Total CO₂ Saved</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {(totalEnvironmentalImpact.wasteReduction / recommendations.length).toFixed(0)}%
                  </div>
                  <div className="text-gray-600">Waste Reduction</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-700">
                    {totalEnvironmentalImpact.treesSaved.toFixed(1)}
                  </div>
                  <div className="text-gray-600">Trees Saved</div>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {recommendations.map((rec, index) => (
                <RecommendationCard key={rec.id} recommendation={rec} rank={index + 1} />
              ))}
            </div>

            {/* Charts */}
            <EnvironmentalImpactChart recommendations={recommendations} />
            <CostComparisonChart recommendations={recommendations} />

            {/* Action Buttons */}
            <div className="flex justify-center gap-4">
              <Button onClick={handleStartOver} variant="secondary">
                Analyze Another Product
              </Button>
              <Button onClick={() => window.print()}>
                Export Recommendations
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;