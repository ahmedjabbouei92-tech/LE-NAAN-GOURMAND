import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User, LogIn } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_23ebfe91-e63f-4f04-be1b-cb33711b5c8c/artifacts/qn3mog58_IMG-20251008-WA0003.jpg';

const Header = ({ restaurantOpen }) => {
  const { getItemCount } = useCart();
  const itemCount = getItemCount();
  const [clientUser, setClientUser] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('client_user');
    if (user) {
      setClientUser(JSON.parse(user));
    }
  }, []);

  return (
    <header className="sticky top-0 z-50 glass" data-testid="header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3" data-testid="logo-link">
            <img 
              src={LOGO_URL} 
              alt="Le Naan Gourmand" 
              className="w-12 h-12 rounded-full"
              data-testid="logo-image"
            />
            <div>
              <h1 className="text-xl font-heading font-bold text-white tracking-tight">
                Le Naan Gourmand
              </h1>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  restaurantOpen ? 'bg-primary' : 'bg-red-500'
                }`} data-testid="status-indicator" />
                <span className="text-xs text-muted-foreground" data-testid="restaurant-status">
                  {restaurantOpen ? 'Ouvert' : 'Fermé'}
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center space-x-4">
            <Link to="/cart" data-testid="cart-link">
              <Button variant="ghost" size="icon" className="relative hover:bg-primary/10">
                <ShoppingCart className="w-5 h-5 text-white" />
                {itemCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 bg-primary text-black text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
                    data-testid="cart-count"
                  >
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>
            
            {/* Client Account Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-primary/10" data-testid="account-button">
                  <User className="w-5 h-5 text-white" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-card border-border" align="end">
                {clientUser ? (
                  <>
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-semibold text-white">{clientUser.name}</p>
                      <p className="text-xs text-muted-foreground">{clientUser.email}</p>
                    </div>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuItem asChild>
                      <Link to="/client/profile" className="text-white cursor-pointer">
                        Mon profil
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuItem asChild>
                      <Link to="/admin/login" className="text-muted-foreground cursor-pointer">
                        Espace Admin
                      </Link>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/client/login" className="text-white cursor-pointer">
                        <LogIn className="w-4 h-4 mr-2" />
                        Se connecter
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/client/register" className="text-white cursor-pointer">
                        <User className="w-4 h-4 mr-2" />
                        S'inscrire
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border" />
                    <DropdownMenuItem asChild>
                      <Link to="/admin/login" className="text-muted-foreground cursor-pointer">
                        Espace Admin
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;