import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Header from '@/components/Header';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { LogIn } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ClientLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API}/client/login`, {
        email,
        password
      });
      
      localStorage.setItem('client_token', res.data.token);
      localStorage.setItem('client_user', JSON.stringify(res.data.user));
      
      toast.success('Connexion réussie !');
      navigate('/client/profile');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background" data-testid="client-login-page">
      <Header restaurantOpen={true} />
      <div className="container mx-auto px-4 py-16">
        <Card className="max-w-md mx-auto p-8 bg-card border-border">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-heading font-bold text-white mb-2">Connexion</h1>
            <p className="text-muted-foreground">Accédez à votre compte</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-white mb-2 block">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-background border-border text-white"
                placeholder="email@example.com"
                data-testid="email-input"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-white mb-2 block">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-background border-border text-white"
                placeholder="••••••••"
                data-testid="password-input"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-black font-bold py-6 rounded-full btn-hover"
              data-testid="login-button"
            >
              {loading ? 'Connexion...' : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Se connecter
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground">
              Pas encore de compte ?{' '}
              <Link to="/client/register" className="text-primary hover:underline">
                S'inscrire
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClientLogin;