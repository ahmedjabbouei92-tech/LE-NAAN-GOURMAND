import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Minus, Plus, Trash2, ShoppingBag, Truck, AlertCircle, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Cart = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, updateNotes, removeFromCart, getTotal, clearCart } = useCart();
  const [deliveryType, setDeliveryType] = useState('click_collect');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    postalCode: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetchDeliveryInfo();
    
    // Pre-fill customer info if logged in
    const clientUser = localStorage.getItem('client_user');
    const clientToken = localStorage.getItem('client_token');
    if (clientUser && clientToken) {
      setIsLoggedIn(true);
      const user = JSON.parse(clientUser);
      fetchClientProfile(clientToken, user);
      fetchSavedAddresses(clientToken);
    }
  }, []);

  const fetchClientProfile = async (token, user) => {
    try {
      const res = await axios.get(`${API}/client/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCustomerInfo({
        name: res.data.name || user.name,
        phone: res.data.phone || '',
        email: res.data.email || user.email,
        address: res.data.address || '',
        postalCode: res.data.postal_code || '',
        notes: ''
      });
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const fetchSavedAddresses = async (token) => {
    try {
      const res = await axios.get(`${API}/client/addresses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedAddresses(res.data);
      // Set default address if available
      const defaultAddr = res.data.find(a => a.is_default);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
        setCustomerInfo(prev => ({
          ...prev,
          address: defaultAddr.address,
          postalCode: defaultAddr.postal_code,
          phone: defaultAddr.phone || prev.phone
        }));
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const handleAddressSelect = (addressId) => {
    setSelectedAddressId(addressId);
    if (addressId === 'new') {
      setCustomerInfo(prev => ({
        ...prev,
        address: '',
        postalCode: ''
      }));
    } else {
      const addr = savedAddresses.find(a => a.id === addressId);
      if (addr) {
        setCustomerInfo(prev => ({
          ...prev,
          address: addr.address,
          postalCode: addr.postal_code,
          phone: addr.phone || prev.phone
        }));
      }
    }
  };

  const fetchDeliveryInfo = async () => {
    try {
      const res = await axios.get(`${API}/settings/delivery`);
      setDeliveryInfo(res.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const subtotal = getTotal();
  const deliveryFee = deliveryType === 'delivery' ? (deliveryInfo?.delivery_fee || 3.0) : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Votre panier est vide');
      return;
    }

    if (!customerInfo.name || !customerInfo.phone) {
      toast.error('Veuillez remplir votre nom et téléphone');
      return;
    }

    if (deliveryType === 'delivery') {
      if (!deliveryInfo?.delivery_available) {
        toast.error('La livraison n\'est disponible qu\'entre 18h00 et 00h00');
        return;
      }
      if (!customerInfo.address || !customerInfo.postalCode) {
        toast.error('Veuillez remplir votre adresse et code postal');
        return;
      }
    }

    setLoading(true);
    try {
      // Préparer les items pour la commande (enlever l'ID unique du panier, garder l'original)
      const orderItems = cart.map(item => ({
        menu_item_id: item.original_item_id || item.menu_item_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        notes: item.notes
      }));

      const orderData = {
        items: orderItems,
        delivery_type: deliveryType,
        customer_name: customerInfo.name,
        customer_phone: customerInfo.phone,
        customer_email: customerInfo.email,
        delivery_address: deliveryType === 'delivery' ? customerInfo.address : null,
        postal_code: deliveryType === 'delivery' ? customerInfo.postalCode : null,
        notes: customerInfo.notes
      };

      const orderRes = await axios.post(`${API}/orders`, orderData);
      const orderId = orderRes.data.id;

      // Create checkout session
      const origin = window.location.origin;
      const checkoutRes = await axios.post(
        `${API}/payment/checkout?order_id=${orderId}&origin_url=${origin}`
      );

      // Redirect to Stripe
      window.location.href = checkoutRes.data.url;
    } catch (error) {
      console.error('Erreur:', error);
      toast.error(error.response?.data?.detail || 'Erreur lors de la création de la commande');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-background" data-testid="cart-page">
        <Header restaurantOpen={true} />
        <div className="container mx-auto px-4 py-16 text-center">
          <ShoppingBag className="w-24 h-24 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-3xl font-heading font-bold text-white mb-4">Panier vide</h2>
          <p className="text-muted-foreground mb-8">Ajoutez des articles pour commencer</p>
          <Button 
            onClick={() => navigate('/menu')}
            className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-full"
            data-testid="browse-menu-button"
          >
            Parcourir le menu
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="cart-page">
      <Header restaurantOpen={true} />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-heading font-bold text-white mb-8">Votre panier</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <Card key={item.menu_item_id} className="p-6 bg-card border-border" data-testid={`cart-item-${item.menu_item_id}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white" data-testid="cart-item-name">{item.name}</h3>
                    {item.selectedMeats && (
                      <p className="text-sm text-primary mt-1">🥩 {item.selectedMeats.join(', ')}</p>
                    )}
                    {item.selectedBoisson && (
                      <p className="text-sm text-primary mt-1">🥤 {item.selectedBoisson}</p>
                    )}
                    {item.selectedSupplements && item.selectedSupplements.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs text-muted-foreground font-semibold">Suppléments:</p>
                        {item.selectedSupplements.map((supp, idx) => (
                          <p key={idx} className="text-xs text-primary">
                            + {supp.name} {supp.price > 0 && `(${supp.price.toFixed(2)}€)`}
                          </p>
                        ))}
                      </div>
                    )}
                    <p className="text-primary font-bold mt-2" data-testid="cart-item-price">{item.price.toFixed(2)}€</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFromCart(item.menu_item_id)}
                    className="text-destructive hover:bg-destructive/10"
                    data-testid="remove-item-button"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </div>

                <div className="flex items-center space-x-4 mb-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                    className="border-border hover:bg-primary/10"
                    data-testid="decrease-quantity-button"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="text-white font-semibold w-8 text-center" data-testid="item-quantity">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                    className="border-border hover:bg-primary/10"
                    data-testid="increase-quantity-button"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <Textarea
                  placeholder="Notes spéciales (ex: sans piment, sans fromage...)"
                  value={item.notes}
                  onChange={(e) => updateNotes(item.menu_item_id, e.target.value)}
                  className="bg-background border-border text-white"
                  data-testid="item-notes-input"
                />
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="p-6 bg-card border-border sticky top-24" data-testid="order-summary">
              <h2 className="text-2xl font-heading font-bold text-white mb-6">Résumé</h2>

              {/* Delivery Type */}
              <div className="mb-6">
                <Label className="text-white mb-3 block">Mode de retrait</Label>
                <RadioGroup value={deliveryType} onValueChange={setDeliveryType}>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors" data-testid="click-collect-option">
                    <RadioGroupItem value="click_collect" id="click_collect" className="border-primary text-primary" />
                    <Label htmlFor="click_collect" className="flex items-center cursor-pointer flex-1">
                      <ShoppingBag className="w-5 h-5 mr-2 text-primary" />
                      <span className="text-white">Click & Collect</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors" data-testid="delivery-option">
                    <RadioGroupItem value="delivery" id="delivery" className="border-primary text-primary" disabled={!deliveryInfo?.delivery_available} />
                    <Label htmlFor="delivery" className="flex items-center cursor-pointer flex-1">
                      <Truck className="w-5 h-5 mr-2 text-primary" />
                      <span className="text-white">Livraison</span>
                      {!deliveryInfo?.delivery_available && (
                        <span className="text-xs text-muted-foreground ml-2">(18h-00h)</span>
                      )}
                    </Label>
                  </div>
                </RadioGroup>
                {deliveryType === 'delivery' && !deliveryInfo?.delivery_available && (
                  <div className="mt-3 p-3 bg-muted rounded-lg flex items-start space-x-2" data-testid="delivery-unavailable-message">
                    <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground">
                      La livraison est disponible de <span className="text-primary font-semibold">18h00 à 00h00</span>. 
                      Le Click & Collect reste disponible.
                    </p>
                  </div>
                )}
              </div>

              {/* Customer Info */}
              <div className="space-y-4 mb-6">
                <Input
                  placeholder="Nom *"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                  className="bg-background border-border text-white"
                  data-testid="customer-name-input"
                />
                <Input
                  placeholder="Téléphone *"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                  className="bg-background border-border text-white"
                  data-testid="customer-phone-input"
                />
                <Input
                  placeholder="Email (optionnel)"
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                  className="bg-background border-border text-white"
                  data-testid="customer-email-input"
                />
                {deliveryType === 'delivery' && (
                  <>
                    {/* Address Book Selection */}
                    {isLoggedIn && savedAddresses.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-white flex items-center">
                          <MapPin className="w-4 h-4 mr-2 text-primary" />
                          Choisir une adresse
                        </Label>
                        <Select value={selectedAddressId} onValueChange={handleAddressSelect}>
                          <SelectTrigger className="bg-background border-border text-white">
                            <SelectValue placeholder="Sélectionner une adresse" />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border">
                            {savedAddresses.map(addr => (
                              <SelectItem key={addr.id} value={addr.id} className="text-white">
                                {addr.label} - {addr.address}, {addr.postal_code}
                                {addr.is_default && ' ⭐'}
                              </SelectItem>
                            ))}
                            <SelectItem value="new" className="text-primary">
                              + Nouvelle adresse
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <Input
                      placeholder="Adresse de livraison *"
                      value={customerInfo.address}
                      onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})}
                      className="bg-background border-border text-white"
                      data-testid="customer-address-input"
                    />
                    <Input
                      placeholder="Code postal *"
                      value={customerInfo.postalCode}
                      onChange={(e) => setCustomerInfo({...customerInfo, postalCode: e.target.value})}
                      className="bg-background border-border text-white"
                      data-testid="customer-postal-input"
                    />
                  </>
                )}
                <Textarea
                  placeholder="Notes générales pour la commande (optionnel)"
                  value={customerInfo.notes}
                  onChange={(e) => setCustomerInfo({...customerInfo, notes: e.target.value})}
                  className="bg-background border-border text-white"
                  data-testid="customer-notes-input"
                />
              </div>

              {/* Totals */}
              <div className="space-y-2 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between text-muted-foreground">
                  <span>Sous-total</span>
                  <span data-testid="subtotal">{subtotal.toFixed(2)}€</span>
                </div>
                {deliveryType === 'delivery' && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Frais de livraison</span>
                    <span data-testid="delivery-fee">{deliveryFee.toFixed(2)}€</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold text-white pt-2">
                  <span>Total</span>
                  <span className="text-primary" data-testid="total">{total.toFixed(2)}€</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-black font-bold py-6 rounded-full btn-hover glow-primary"
                data-testid="checkout-button"
              >
                {loading ? 'Traitement...' : 'Passer au paiement'}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;