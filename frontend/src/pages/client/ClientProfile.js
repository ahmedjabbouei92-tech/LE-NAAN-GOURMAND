import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { User, Save, LogOut, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ClientProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
    postal_code: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('client_token');
    if (!token) {
      navigate('/client/login');
      return;
    }
    fetchProfile();
    fetchOrders();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('client_token');
      const res = await axios.get(`${API}/client/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data);
      setFormData({
        phone: res.data.phone || '',
        address: res.data.address || '',
        postal_code: res.data.postal_code || ''
      });
    } catch (error) {
      console.error('Erreur:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('client_token');
      const res = await axios.get(`${API}/client/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('client_token');
      await axios.put(
        `${API}/client/profile`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Profil mis à jour');
      setEditMode(false);
      fetchProfile();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('client_token');
    localStorage.removeItem('client_user');
    navigate('/');
    toast.success('Déconnexion réussie');
  };

  const statusLabels = {
    pending: 'En attente',
    paid: 'Payé',
    preparing: 'En préparation',
    ready: 'Prêt',
    completed: 'Terminé',
    cancelled: 'Annulé'
  };

  const statusColors = {
    pending: 'bg-yellow-500',
    paid: 'bg-blue-500',
    preparing: 'bg-orange-500',
    ready: 'bg-green-500',
    completed: 'bg-primary',
    cancelled: 'bg-destructive'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header restaurantOpen={true} />
        <div className="container mx-auto px-4 py-16 text-center">
          <p className="text-white">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="client-profile-page">
      <Header restaurantOpen={true} />
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-heading font-bold text-white">Mon Profil</h1>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-border text-white hover:bg-destructive/10 hover:text-destructive"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Déconnexion
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card className="p-6 bg-card border-border">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-white">{profile?.name}</h2>
                <p className="text-muted-foreground">{profile?.email}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-white mb-2 block">Téléphone</Label>
                  {editMode ? (
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="bg-background border-border text-white"
                      placeholder="06 12 34 56 78"
                    />
                  ) : (
                    <p className="text-muted-foreground">{profile?.phone || 'Non renseigné'}</p>
                  )}
                </div>

                <div>
                  <Label className="text-white mb-2 block">Adresse</Label>
                  {editMode ? (
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="bg-background border-border text-white"
                      placeholder="123 Rue Example"
                    />
                  ) : (
                    <p className="text-muted-foreground">{profile?.address || 'Non renseigné'}</p>
                  )}
                </div>

                <div>
                  <Label className="text-white mb-2 block">Code postal</Label>
                  {editMode ? (
                    <Input
                      value={formData.postal_code}
                      onChange={(e) => setFormData({...formData, postal_code: e.target.value})}
                      className="bg-background border-border text-white"
                      placeholder="75001"
                    />
                  ) : (
                    <p className="text-muted-foreground">{profile?.postal_code || 'Non renseigné'}</p>
                  )}
                </div>

                {editMode ? (
                  <div className="flex space-x-2">
                    <Button
                      onClick={handleSave}
                      className="flex-1 bg-primary hover:bg-primary/90 text-black font-semibold"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Sauvegarder
                    </Button>
                    <Button
                      onClick={() => setEditMode(false)}
                      variant="outline"
                      className="flex-1 border-border text-white"
                    >
                      Annuler
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={() => setEditMode(true)}
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary/10"
                  >
                    Modifier mes informations
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Orders History */}
          <div className="lg:col-span-2">
            <Card className="p-6 bg-card border-border">
              <h2 className="text-2xl font-heading font-bold text-white mb-6 flex items-center">
                <ShoppingBag className="w-6 h-6 mr-2 text-primary" />
                Historique des commandes
              </h2>

              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Aucune commande</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-white font-semibold">Commande #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString('fr-FR')} à {new Date(order.created_at).toLocaleTimeString('fr-FR')}
                          </p>
                        </div>
                        <Badge className={`${statusColors[order.status]} text-white`}>
                          {statusLabels[order.status]}
                        </Badge>
                      </div>

                      <div className="space-y-1 mb-3">
                        {order.items.map((item, idx) => (
                          <p key={idx} className="text-sm text-muted-foreground">
                            {item.quantity}x {item.name}
                          </p>
                        ))}
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-border">
                        <span className="text-sm text-muted-foreground">
                          {order.delivery_type === 'delivery' ? '🚚 Livraison' : '🎉 Click & Collect'}
                        </span>
                        <span className="text-primary font-bold">{order.total.toFixed(2)}€</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientProfile;