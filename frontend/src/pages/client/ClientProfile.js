import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { User, Save, LogOut, ShoppingBag, MapPin, Plus, Edit, Trash2, Star } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ClientProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
    postal_code: ''
  });
  const [loading, setLoading] = useState(true);
  
  // Address dialog state
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressFormData, setAddressFormData] = useState({
    label: '',
    address: '',
    postal_code: '',
    city: '',
    phone: '',
    is_default: false
  });

  useEffect(() => {
    const token = localStorage.getItem('client_token');
    if (!token) {
      navigate('/client/login');
      return;
    }
    fetchProfile();
    fetchOrders();
    fetchAddresses();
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

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('client_token');
      const res = await axios.get(`${API}/client/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAddresses(res.data);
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

  // Address handlers
  const openAddressDialog = (address = null) => {
    if (address) {
      setEditingAddress(address);
      setAddressFormData({
        label: address.label,
        address: address.address,
        postal_code: address.postal_code,
        city: address.city,
        phone: address.phone || '',
        is_default: address.is_default
      });
    } else {
      setEditingAddress(null);
      setAddressFormData({
        label: '',
        address: '',
        postal_code: '',
        city: '',
        phone: '',
        is_default: addresses.length === 0
      });
    }
    setIsAddressDialogOpen(true);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('client_token');
      if (editingAddress) {
        await axios.put(
          `${API}/client/addresses/${editingAddress.id}`,
          addressFormData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Adresse modifiée');
      } else {
        await axios.post(
          `${API}/client/addresses`,
          addressFormData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Adresse ajoutée');
      }
      setIsAddressDialogOpen(false);
      setEditingAddress(null);
      fetchAddresses();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Supprimer cette adresse ?')) return;
    try {
      const token = localStorage.getItem('client_token');
      await axios.delete(`${API}/client/addresses/${addressId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Adresse supprimée');
      fetchAddresses();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const setDefaultAddress = async (addressId) => {
    try {
      const token = localStorage.getItem('client_token');
      await axios.put(
        `${API}/client/addresses/${addressId}/default`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Adresse par défaut mise à jour');
      fetchAddresses();
    } catch (error) {
      toast.error('Erreur');
    }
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
          <div className="lg:col-span-1 space-y-6">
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

            {/* Address Book */}
            <Card className="p-6 bg-card border-border">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-heading font-bold text-white flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-primary" />
                  Carnet d'adresses
                </h2>
                <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      size="sm" 
                      className="bg-primary hover:bg-primary/90 text-black"
                      onClick={() => openAddressDialog()}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Ajouter
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle className="text-white">
                        {editingAddress ? 'Modifier l\'adresse' : 'Nouvelle adresse'}
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddressSubmit} className="space-y-4">
                      <div>
                        <Label className="text-white">Nom de l'adresse</Label>
                        <Input
                          value={addressFormData.label}
                          onChange={(e) => setAddressFormData({...addressFormData, label: e.target.value})}
                          className="bg-background border-border text-white"
                          placeholder="Maison, Bureau, etc."
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-white">Adresse</Label>
                        <Input
                          value={addressFormData.address}
                          onChange={(e) => setAddressFormData({...addressFormData, address: e.target.value})}
                          className="bg-background border-border text-white"
                          placeholder="123 Rue Example"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-white">Code postal</Label>
                          <Input
                            value={addressFormData.postal_code}
                            onChange={(e) => setAddressFormData({...addressFormData, postal_code: e.target.value})}
                            className="bg-background border-border text-white"
                            placeholder="75001"
                            required
                          />
                        </div>
                        <div>
                          <Label className="text-white">Ville</Label>
                          <Input
                            value={addressFormData.city}
                            onChange={(e) => setAddressFormData({...addressFormData, city: e.target.value})}
                            className="bg-background border-border text-white"
                            placeholder="Paris"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-white">Téléphone (optionnel)</Label>
                        <Input
                          value={addressFormData.phone}
                          onChange={(e) => setAddressFormData({...addressFormData, phone: e.target.value})}
                          className="bg-background border-border text-white"
                          placeholder="06 12 34 56 78"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={addressFormData.is_default}
                          onCheckedChange={(checked) => setAddressFormData({...addressFormData, is_default: checked})}
                        />
                        <Label className="text-white">Adresse par défaut</Label>
                      </div>
                      <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-black font-semibold">
                        {editingAddress ? 'Modifier' : 'Ajouter'}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground text-sm">Aucune adresse enregistrée</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map(addr => (
                    <div 
                      key={addr.id} 
                      className={`p-3 rounded-lg border ${addr.is_default ? 'border-primary bg-primary/5' : 'border-border bg-background'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-white font-semibold">{addr.label}</span>
                            {addr.is_default && (
                              <Badge className="bg-primary text-black text-xs">Par défaut</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{addr.address}</p>
                          <p className="text-sm text-muted-foreground">{addr.postal_code} {addr.city}</p>
                          {addr.phone && (
                            <p className="text-sm text-muted-foreground">{addr.phone}</p>
                          )}
                        </div>
                        <div className="flex space-x-1">
                          {!addr.is_default && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDefaultAddress(addr.id)}
                              className="hover:bg-primary/10"
                              title="Définir par défaut"
                            >
                              <Star className="w-4 h-4 text-muted-foreground hover:text-primary" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openAddressDialog(addr)}
                            className="hover:bg-primary/10"
                          >
                            <Edit className="w-4 h-4 text-primary" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
