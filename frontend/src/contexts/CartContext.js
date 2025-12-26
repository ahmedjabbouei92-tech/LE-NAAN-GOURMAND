import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item) => {
    setCart(prev => {
      // Créer un ID unique basé sur l'item et les viandes sélectionnées
      const cartItemId = item.selectedMeats 
        ? `${item.id}-${item.selectedMeats.sort().join('-')}`
        : item.id;

      const existingItem = prev.find(i => {
        if (item.selectedMeats) {
          return i.menu_item_id === cartItemId;
        }
        return i.menu_item_id === item.id;
      });

      if (existingItem) {
        return prev.map(i => 
          i.menu_item_id === cartItemId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }

      return [...prev, {
        menu_item_id: cartItemId,
        original_item_id: item.id,
        name: item.displayName || item.name,
        price: item.price,
        quantity: 1,
        notes: '',
        selectedMeats: item.selectedMeats || null
      }];
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(i => i.menu_item_id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(i => 
      i.menu_item_id === itemId ? { ...i, quantity } : i
    ));
  };

  const updateNotes = (itemId, notes) => {
    setCart(prev => prev.map(i => 
      i.menu_item_id === itemId ? { ...i, notes } : i
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getItemCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      updateNotes,
      clearCart,
      getTotal,
      getItemCount
    }}>
      {children}
    </CartContext.Provider>
  );
};