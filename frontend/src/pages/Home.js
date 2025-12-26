import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import MenuItem from '@/components/MenuItem';
import { Button } from '@/components/ui/button';
import { Loader2, ChevronRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const LOGO_URL = 'https://customer-assets.emergentagent.com/job_23ebfe91-e63f-4f04-be1b-cb33711b5c8c/artifacts/qn3mog58_IMG-20251008-WA0003.jpg';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restaurantOpen, setRestaurantOpen] = useState(true);
  const [deliveryInfo, setDeliveryInfo] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, itemsRes, hoursRes, deliveryRes] = await Promise.all([
        axios.get(`${API}/menu/categories`),
        axios.get(`${API}/menu/items`),
        axios.get(`${API}/settings/hours`),
        axios.get(`${API}/settings/delivery`)
      ]);
      setCategories(categoriesRes.data);
      setMenuItems(itemsRes.data);
      setRestaurantOpen(hoursRes.data.restaurant_open);
      setDeliveryInfo(deliveryRes.data);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = selectedCategory
    ? menuItems.filter(item => item.category_id === selectedCategory)
    : menuItems;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="home-page">
      <Header restaurantOpen={restaurantOpen} />
      
      {/* Hero Section */}
      <section className="relative py-16 px-4 overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto text-center relative z-10">
          <img 
            src={LOGO_URL} 
            alt="Le Naan Gourmand" 
            className="w-32 h-32 mx-auto mb-6 rounded-full glow-primary"
            data-testid="hero-logo"
          />
          <h1 className="text-4xl md:text-6xl font-heading font-bold text-white mb-4 tracking-tight">
            Le Naan Gourmand
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-2">
            Tacos • Cheese Naan • Burger
          </p>
          <p className="text-muted-foreground mb-8">
            Cuisine fraiche et savoureuse
          </p>
          
          {/* Delivery Info */}
          {deliveryInfo && (
            <div className="glass p-4 rounded-xl inline-block mb-8" data-testid="delivery-info">
              <p className="text-sm text-white mb-2">
                <span className="text-primary font-semibold">🕐 Horaires:</span> 11h30 - 01h00
              </p>
              <p className="text-sm text-white">
                {deliveryInfo.delivery_available ? (
                  <span className="text-primary font-semibold">✓ Livraison disponible</span>
                ) : (
                  <span>
                    Livraison disponible de <span className="text-primary font-semibold">18h00 à 00h00</span>
                    <br />
                    <span className="text-primary">Click & Collect disponible</span>
                  </span>
                )}
              </p>
            </div>
          )}

          <Link to="/menu" data-testid="view-menu-button">
            <Button className="bg-primary hover:bg-primary/90 text-black font-semibold px-8 py-6 text-lg rounded-full btn-hover glow-primary">
              Voir le menu
              <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Items Preview */}
      {menuItems.length > 0 && (
        <section className="py-12 px-4" data-testid="featured-items">
          <div className="container mx-auto">
            <h2 className="text-3xl font-heading font-bold text-white mb-8 text-center">
              Nos Spécialités
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.slice(0, 6).map(item => (
                <MenuItem key={item.id} item={item} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link to="/menu" data-testid="see-all-button">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 rounded-full px-6">
                  Voir tout le menu
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;