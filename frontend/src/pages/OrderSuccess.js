import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [status, setStatus] = useState('loading');
  const [order, setOrder] = useState(null);
  const [attempts, setAttempts] = useState(0);

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    } else {
      setStatus('error');
    }
  }, [sessionId]);

  const pollPaymentStatus = async () => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const res = await axios.get(`${API}/payment/status/${sessionId}`);
      
      if (res.data.payment_status === 'paid') {
        setStatus('success');
        clearCart();
        // Get order details
        const orderId = res.data.metadata?.order_id;
        if (orderId) {
          const orderRes = await axios.get(`${API}/orders/${orderId}`);
          setOrder(orderRes.data);
        }
      } else if (res.data.status === 'expired') {
        setStatus('expired');
      } else {
        setAttempts(prev => prev + 1);
        setTimeout(pollPaymentStatus, pollInterval);
      }
    } catch (error) {
      console.error('Erreur:', error);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="order-success-page">
      <Header restaurantOpen={true} />
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto p-8 bg-card border-border text-center">
          {status === 'loading' && (
            <div data-testid="loading-state">
              <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin mb-4" />
              <h2 className="text-2xl font-heading font-bold text-white mb-2">Vérification du paiement...</h2>
              <p className="text-muted-foreground">Veuillez patienter</p>
            </div>
          )}

          {status === 'success' && (
            <div data-testid="success-state">
              <CheckCircle className="w-16 h-16 mx-auto text-primary mb-4" />
              <h2 className="text-3xl font-heading font-bold text-white mb-4">Paiement réussi !</h2>
              <p className="text-muted-foreground mb-6">
                Merci pour votre commande. Vous recevrez une confirmation par email.
              </p>
              {order && (
                <div className="bg-background p-6 rounded-lg mb-6 text-left" data-testid="order-details">
                  <h3 className="font-semibold text-white mb-4">Détails de la commande</h3>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      Numéro: <span className="text-white font-mono">{order.id.slice(0, 8)}</span>
                    </p>
                    <p className="text-muted-foreground">
                      Mode: <span className="text-white">{order.delivery_type === 'delivery' ? 'Livraison' : 'Click & Collect'}</span>
                    </p>
                    <p className="text-muted-foreground">
                      Total: <span className="text-primary font-bold text-lg">{order.total.toFixed(2)}€</span>
                    </p>
                  </div>
                </div>
              )}
              <Button
                onClick={() => navigate('/')}
                className="bg-primary hover:bg-primary/90 text-black font-semibold rounded-full px-8"
                data-testid="back-home-button"
              >
                Retour à l'accueil
              </Button>
            </div>
          )}

          {(status === 'error' || status === 'expired' || status === 'timeout') && (
            <div data-testid="error-state">
              <XCircle className="w-16 h-16 mx-auto text-destructive mb-4" />
              <h2 className="text-3xl font-heading font-bold text-white mb-4">Erreur</h2>
              <p className="text-muted-foreground mb-6">
                {status === 'timeout' 
                  ? 'Le délai de vérification a expiré. Veuillez vérifier votre email pour la confirmation.'
                  : 'Une erreur s\'est produite lors de la vérification du paiement.'}
              </p>
              <Button
                onClick={() => navigate('/')}
                variant="outline"
                className="border-border text-white hover:bg-primary/10 rounded-full"
                data-testid="back-home-button-error"
              >
                Retour à l'accueil
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default OrderSuccess;