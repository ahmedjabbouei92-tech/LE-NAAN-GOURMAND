import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Menu, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';

const Header = ({ restaurantOpen }) => {
  const { getItemCount } = useCart();
  const itemCount = getItemCount();

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
            <Menu className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-heading font-bold text-primary tracking-tight">
                Naan House
              </h1>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  restaurantOpen ? 'bg-green-500' : 'bg-red-500'
                }`} data-testid="status-indicator" />
                <span className="text-xs text-muted-foreground" data-testid="restaurant-status">
                  {restaurantOpen ? 'Ouvert' : 'Fermé'}
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center space-x-4">
            <Link to="/cart" data-testid="cart-link">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
                    data-testid="cart-count"
                  >
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
            <Link to="/admin/login" data-testid="admin-link">
              <Button variant="ghost" size="icon">
                <User className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;