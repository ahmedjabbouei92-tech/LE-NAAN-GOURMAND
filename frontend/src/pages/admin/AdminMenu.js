import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/AdminLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, Edit, Trash2, Power } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminMenu = () => {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
    available: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, itemsRes] = await Promise.all([
        axios.get(`${API}/admin/categories`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/menu/items`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setCategories(categoriesRes.data);
      setMenuItems(itemsRes.data);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    }
  };

  const filteredItems = selectedCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category_id === selectedCategory);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await axios.put(
          `${API}/admin/menu/items/${editingItem.id}`,
          { ...formData, price: parseFloat(formData.price) },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Article modifié');
      } else {
        await axios.post(
          `${API}/admin/menu/items`,
          { ...formData, price: parseFloat(formData.price) },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success('Article créé');
      }
      setIsDialogOpen(false);
      setEditingItem(null);
      setFormData({ name: '', description: '', price: '', category_id: '', available: true });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Erreur');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      category_id: item.category_id,
      available: item.available
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Supprimer cet article ?')) return;
    try {
      await axios.delete(`${API}/admin/menu/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Article supprimé');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await axios.put(
        `${API}/admin/menu/items/${item.id}`,
        { 
          name: item.name,
          description: item.description || '',
          price: item.price,
          category_id: item.category_id,
          available: !item.available 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(item.available ? 'Article désactivé' : 'Article activé');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  return (
    <AdminLayout>
      <div data-testid="admin-menu-page">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-heading font-bold text-white">Gestion du menu</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-black font-semibold" data-testid="add-item-button">
                <Plus className="w-5 h-5 mr-2" />
                Ajouter un article
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-white">
                  {editingItem ? 'Éditer l\'article' : 'Nouvel article'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-white">Nom</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="bg-background border-border text-white"
                    required
                  />
                </div>
                <div>
                  <Label className="text-white">Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-background border-border text-white"
                  />
                </div>
                <div>
                  <Label className="text-white">Prix (€)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="bg-background border-border text-white"
                    required
                  />
                </div>
                <div>
                  <Label className="text-white">Catégorie</Label>
                  <Select value={formData.category_id} onValueChange={(value) => setFormData({...formData, category_id: value})}>
                    <SelectTrigger className="bg-background border-border text-white">
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id} className="text-white">
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.available}
                    onCheckedChange={(checked) => setFormData({...formData, available: checked})}
                  />
                  <Label className="text-white">Disponible</Label>
                </div>
                <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-black font-semibold">
                  {editingItem ? 'Modifier' : 'Créer'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-64 bg-card border-border text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              <SelectItem value="all" className="text-white">Toutes les catégories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.id} className="text-white">
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Menu Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(item => (
            <Card key={item.id} className={`p-6 bg-card border-border ${!item.available ? 'opacity-60' : ''}`} data-testid={`menu-item-card-${item.id}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-white mb-1">{item.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                  <p className="text-xl font-bold text-primary">{item.price.toFixed(2)}€</p>
                </div>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleAvailability(item)}
                    className={`hover:bg-primary/10 ${item.available ? 'text-primary' : 'text-muted-foreground'}`}
                    title={item.available ? 'Désactiver' : 'Activer'}
                  >
                    <Power className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(item)}
                    className="hover:bg-primary/10"
                  >
                    <Edit className="w-4 h-4 text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(item.id)}
                    className="hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <div 
                className="flex items-center space-x-2 cursor-pointer hover:opacity-80" 
                onClick={() => toggleAvailability(item)}
              >
                <Switch
                  checked={item.available}
                  onCheckedChange={() => toggleAvailability(item)}
                />
                <span className={`text-sm font-medium ${item.available ? 'text-primary' : 'text-muted-foreground'}`}>
                  {item.available ? '✓ Disponible' : '✗ Indisponible'}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminMenu;