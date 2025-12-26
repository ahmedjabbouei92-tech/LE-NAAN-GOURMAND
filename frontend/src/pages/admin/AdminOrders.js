import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Package, MapPin, Phone, Mail } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const statusColors = {
  pending: 'bg-yellow-500',
  paid: 'bg-blue-500',
  preparing: 'bg-orange-500',
  ready: 'bg-green-500',
  completed: 'bg-primary',
  cancelled: 'bg-destructive'
};

const statusLabels = {
  pending: 'En attente',
  paid: 'Payé',
  preparing: 'En préparation',
  ready: 'Prêt',
  completed: 'Terminé',
  cancelled: 'Annulé'
};

const AdminOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus) => {
    try {
      await axios.put(
        `${API}/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Statut mis à jour');
      fetchOrders();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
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
      <div data-testid="admin-orders-page">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Commandes</h1>

        {orders.length === 0 ? (
          <Card className="p-12 bg-card border-border text-center">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Aucune commande</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Card key={order.id} className="p-6 bg-card border-border" data-testid={`order-card-${order.id}`}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Order Info */}
                  <div className="lg:col-span-2">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-1">
                          Commande #{order.id.slice(0, 8)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(order.created_at).toLocaleString('fr-FR')}
                        </p>
                      </div>
                      <Badge className={`${statusColors[order.status]} text-white`}>
                        {statusLabels[order.status]}
                      </Badge>
                    </div>

                    {/* Customer Info */}
                    <div className="mb-4 space-y-2">
                      <p className="text-white font-semibold flex items-center">
                        <Package className="w-4 h-4 mr-2 text-primary" />
                        {order.customer_name}
                      </p>
                      <p className="text-muted-foreground flex items-center">
                        <Phone className="w-4 h-4 mr-2 text-primary" />
                        {order.customer_phone}
                      </p>
                      {order.customer_email && (
                        <p className="text-muted-foreground flex items-center">
                          <Mail className="w-4 h-4 mr-2 text-primary" />
                          {order.customer_email}
                        </p>
                      )}
                      {order.delivery_type === 'delivery' && order.delivery_address && (
                        <p className="text-muted-foreground flex items-center">
                          <MapPin className="w-4 h-4 mr-2 text-primary" />
                          {order.delivery_address}, {order.postal_code}
                        </p>
                      )}
                    </div>

                    {/* Items */}
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-white">Articles:</p>
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm p-2 bg-background rounded">
                          <span className="text-white">
                            {item.quantity}x {item.name}
                            {item.notes && <span className="text-muted-foreground italic"> ({item.notes})</span>}
                          </span>
                          <span className="text-primary">{(item.price * item.quantity).toFixed(2)}€</span>
                        </div>
                      ))}
                    </div>

                    {order.notes && (
                      <div className="mt-4 p-3 bg-background rounded">
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold text-white">Notes:</span> {order.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Order Summary & Actions */}
                  <div className="space-y-4">
                    <div className="p-4 bg-background rounded-lg">
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Sous-total:</span>
                          <span className="text-white">{order.subtotal.toFixed(2)}€</span>
                        </div>
                        {order.delivery_fee > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Livraison:</span>
                            <span className="text-white">{order.delivery_fee.toFixed(2)}€</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-border">
                          <span className="text-white font-bold">Total:</span>
                          <span className="text-primary font-bold text-lg">{order.total.toFixed(2)}€</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm text-white font-semibold">Changer le statut:</p>
                      <Select value={order.status} onValueChange={(value) => updateStatus(order.id, value)}>
                        <SelectTrigger className="bg-background border-border text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {Object.keys(statusLabels).map(status => (
                            <SelectItem key={status} value={status} className="text-white">
                              {statusLabels[status]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="p-3 bg-background rounded text-center">
                      <p className="text-xs text-muted-foreground mb-1">Mode de retrait</p>
                      <p className="text-sm font-semibold text-primary">
                        {order.delivery_type === 'delivery' ? '🚚 Livraison' : '🎉 Click & Collect'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;