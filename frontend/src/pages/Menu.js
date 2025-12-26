import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from '@/components/Header';
import MenuItem from '@/components/MenuItem';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Menu = () => {
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, itemsRes] = await Promise.all([
        axios.get(`${API}/menu/categories`),
        axios.get(`${API}/menu/items`)
      ]);
      setCategories(categoriesRes.data);
      setMenuItems(itemsRes.data);
    } catch (error) {
      console.error('Erreur:', error);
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
    <div className="min-h-screen bg-background" data-testid="menu-page">
      <Header restaurantOpen={true} />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-8 text-center">
          Notre Menu
        </h1>

        {/* Categories Filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-3 justify-center mb-12" data-testid="category-filters">
            <Button
              onClick={() => setSelectedCategory(null)}
              variant={selectedCategory === null ? 'default' : 'outline'}
              className={selectedCategory === null 
                ? 'bg-primary hover:bg-primary/90 text-black font-semibold rounded-full' 
                : 'border-border text-white hover:bg-primary/10 rounded-full'
              }
              data-testid="category-all"
            >
              Tout
            </Button>
            {categories.map(category => (
              <Button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                className={selectedCategory === category.id
                  ? 'bg-primary hover:bg-primary/90 text-black font-semibold rounded-full'
                  : 'border-border text-white hover:bg-primary/10 rounded-full'
                }
                data-testid={`category-${category.id}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        )}

        {/* Menu Items */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">Aucun article disponible</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="menu-items-grid">
            {filteredItems.map(item => (
              <MenuItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;