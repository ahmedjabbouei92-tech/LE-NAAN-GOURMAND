import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { ShoppingBag, Euro, TrendingUp, Clock } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    todayOrders: 0,
    pendingOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const orders = res.data;
      
      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
      const today = new Date().toDateString();
      const todayOrders = orders.filter(order => 
        new Date(order.created_at).toDateString() === today
      ).length;
      const pendingOrders = orders.filter(order => 
        order.status === 'pending' || order.status === 'paid'
      ).length;
      
      setStats({
        totalOrders: orders.length,
        totalRevenue,
        todayOrders,
        pendingOrders
      });
      
      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  return (
    <AdminLayout>
      <div data-testid="admin-dashboard">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-card border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">Commandes totales</p>
                <p className="text-3xl font-bold text-white">{stats.totalOrders}</p>
              </div>
              <ShoppingBag className="w-12 h-12 text-primary" />
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">Revenu total</p>
                <p className="text-3xl font-bold text-primary">{stats.totalRevenue.toFixed(2)}€</p>
              </div>
              <Euro className="w-12 h-12 text-primary" />
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">Aujourd'hui</p>
                <p className="text-3xl font-bold text-white">{stats.todayOrders}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-primary" />
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm mb-1">En attente</p>
                <p className="text-3xl font-bold text-white">{stats.pendingOrders}</p>
              </div>
              <Clock className="w-12 h-12 text-primary" />
            </div>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card className="p-6 bg-card border-border">
          <h2 className="text-2xl font-heading font-bold text-white mb-6">Dernières commandes</h2>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground">Aucune commande</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
                  <div>
                    <p className="text-white font-semibold">{order.customer_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.delivery_type === 'delivery' ? 'Livraison' : 'Click & Collect'} • {order.items.length} articles
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-primary font-bold">{order.total.toFixed(2)}€</p>
                    <p className="text-sm text-muted-foreground capitalize">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;