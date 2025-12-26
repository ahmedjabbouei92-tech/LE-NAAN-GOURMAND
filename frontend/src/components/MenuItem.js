import React from 'react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

const MenuItem = ({ item }) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(item);
    toast.success(`${item.name} ajouté au panier`, {
      style: {
        background: '#1A1A1A',
        color: '#FFFFFF',
        border: '1px solid #333333'
      }
    });
  };

  return (
    <Card 
      className="overflow-hidden card-hover border border-border bg-card"
      data-testid={`menu-item-${item.id}`}
    >
      {item.image_url && (
        <div className="aspect-[4/3] overflow-hidden">
          <img 
            src={item.image_url} 
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            data-testid="menu-item-image"
          />
        </div>
      )}
      <div className="p-6">
        <h3 
          className="text-xl font-heading font-semibold text-white mb-2 tracking-tight"
          data-testid="menu-item-name"
        >
          {item.name}
        </h3>
        {item.description && (
          <p 
            className="text-sm text-muted-foreground mb-4 leading-relaxed"
            data-testid="menu-item-description"
          >
            {item.description}
          </p>
        )}
        <div className="flex items-center justify-between">
          <span 
            className="text-2xl font-heading font-bold text-primary"
            data-testid="menu-item-price"
          >
            {item.price.toFixed(2)}€
          </span>
          <Button 
            onClick={handleAddToCart}
            className="rounded-full btn-hover bg-primary hover:bg-primary/90 text-black font-semibold"
            size="icon"
            data-testid="add-to-cart-button"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default MenuItem;