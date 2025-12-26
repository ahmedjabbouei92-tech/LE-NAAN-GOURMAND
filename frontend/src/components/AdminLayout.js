import React, { useEffect } from 'react';
import { useNavigate, Link, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Menu, ShoppingBag, Settings, LogOut } from 'lucide-react';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_23ebfe91-e63f-4f04-be1b-cb33711b5c8c/artifacts/qn3mog58_IMG-20251008-WA0003.jpg';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const { token, logout } = useAuth();

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
    }
  }, [token, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex" data-testid="admin-layout">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border p-6 hidden md:block">
        <div className="mb-8">
          <img 
            src={LOGO_URL} 
            alt="Le Naan Gourmand" 
            className="w-16 h-16 mx-auto mb-3 rounded-full"
          />
          <h2 className="text-xl font-heading font-bold text-white text-center">Admin Panel</h2>
        </div>

        <nav className="space-y-2">
          <Link to="/admin/dashboard" data-testid="nav-dashboard">
            <Button variant="ghost" className="w-full justify-start text-white hover:bg-primary/10 hover:text-primary">
              <LayoutDashboard className="w-5 h-5 mr-3" />
              Dashboard
            </Button>
          </Link>
          <Link to="/admin/menu" data-testid="nav-menu">
            <Button variant="ghost" className="w-full justify-start text-white hover:bg-primary/10 hover:text-primary">
              <Menu className="w-5 h-5 mr-3" />
              Menu
            </Button>
          </Link>
          <Link to="/admin/orders" data-testid="nav-orders">
            <Button variant="ghost" className="w-full justify-start text-white hover:bg-primary/10 hover:text-primary">
              <ShoppingBag className="w-5 h-5 mr-3" />
              Commandes
            </Button>
          </Link>
          <Link to="/admin/settings" data-testid="nav-settings">
            <Button variant="ghost" className="w-full justify-start text-white hover:bg-primary/10 hover:text-primary">
              <Settings className="w-5 h-5 mr-3" />
              Paramètres
            </Button>
          </Link>
        </nav>

        <div className="mt-8">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full border-border text-white hover:bg-destructive/10 hover:text-destructive"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;