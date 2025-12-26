import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminSettings = () => {
  const { token } = useAuth();
  const [settings, setSettings] = useState({
    restaurant_open: true,
    delivery_start_hour: 18,
    delivery_end_hour: 0,
    delivery_zones: [],
    delivery_fee: 3.0,
    delivery_radius_km: 5.0
  });
  const [deliveryZonesText, setDeliveryZonesText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await axios.get(`${API}/admin/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings(res.data);
      setDeliveryZonesText(res.data.delivery_zones?.join(', ') || '');
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const zones = deliveryZonesText
        .split(',')
        .map(z => z.trim())
        .filter(z => z.length > 0);
      
      await axios.put(
        `${API}/admin/settings`,
        { ...settings, delivery_zones: zones },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Paramètres sauvegardés');
      fetchSettings();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-white">Chargement...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div data-testid="admin-settings-page">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Paramètres</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Restaurant Status */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Statut du restaurant</h2>
            <div className="flex items-center justify-between">
              <Label className="text-white">Restaurant ouvert</Label>
              <Switch
                checked={settings.restaurant_open}
                onCheckedChange={(checked) => setSettings({...settings, restaurant_open: checked})}
              />
            </div>
          </Card>

          {/* Delivery Hours */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Horaires de livraison</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-white">Heure de début (18h par défaut)</Label>
                <Input
                  type="number"
                  min="0"
                  max="23"
                  value={settings.delivery_start_hour}
                  onChange={(e) => setSettings({...settings, delivery_start_hour: parseInt(e.target.value)})}
                  className="bg-background border-border text-white"
                />
              </div>
              <div>
                <Label className="text-white">Heure de fin (0h = minuit)</Label>
                <Input
                  type="number"
                  min="0"
                  max="23"
                  value={settings.delivery_end_hour}
                  onChange={(e) => setSettings({...settings, delivery_end_hour: parseInt(e.target.value)})}
                  className="bg-background border-border text-white"
                />
              </div>
            </div>
          </Card>

          {/* Delivery Zones */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Zones de livraison</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-white">Codes postaux (séparés par des virgules)</Label>
                <Input
                  value={deliveryZonesText}
                  onChange={(e) => setDeliveryZonesText(e.target.value)}
                  placeholder="75001, 75002, 75003..."
                  className="bg-background border-border text-white"
                />
              </div>
              <div>
                <Label className="text-white">Rayon de livraison (km)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={settings.delivery_radius_km}
                  onChange={(e) => setSettings({...settings, delivery_radius_km: parseFloat(e.target.value)})}
                  className="bg-background border-border text-white"
                />
              </div>
            </div>
          </Card>

          {/* Delivery Fee */}
          <Card className="p-6 bg-card border-border">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Frais de livraison</h2>
            <div>
              <Label className="text-white">Montant (€)</Label>
              <Input
                type="number"
                step="0.01"
                value={settings.delivery_fee}
                onChange={(e) => setSettings({...settings, delivery_fee: parseFloat(e.target.value)})}
                className="bg-background border-border text-white"
              />
            </div>
          </Card>
        </div>

        {/* Save Button */}
        <div className="mt-8">
          <Button
            onClick={handleSave}
            className="bg-primary hover:bg-primary/90 text-black font-bold px-8 py-6 rounded-full btn-hover"
            data-testid="save-settings-button"
          >
            <Save className="w-5 h-5 mr-2" />
            Sauvegarder les paramètres
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;