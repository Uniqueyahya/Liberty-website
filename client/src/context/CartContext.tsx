import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { CartDTO, CartItemDTO } from '@shared/types';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartDTO | null;
  loading: boolean;
  isAdding: boolean;
  isOpen: boolean;
  isCartDrawerOpen: boolean;
  totalItems: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addItem: (productId: string, quantity?: number, variantId?: string | null) => Promise<void>;
  addToCart: (productId: string, variantId?: string | null, quantity?: number) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const { user } = useAuth();
  const { success, error } = useToast();

  const refreshCart = useCallback(async () => {
    try {
      const res = await api.get('/cart');
      if (res.data.data?.cart) {
        setCart(res.data.data.cart);
      }
    } catch (err: any) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [user, refreshCart]);

  const addToCart = async (productId: string, variantId?: string | null, quantity = 1) => {
    try {
      setIsAdding(true);
      const res = await api.post('/cart/items', {
        productId,
        variantId: variantId || undefined,
        quantity,
      });
      if (res.data.data?.cart) {
        setCart(res.data.data.cart);
        success('Item added to shopping bag');
        setIsCartDrawerOpen(true);
      }
    } catch (err: any) {
      error(err.message || 'Failed to add item to bag');
    } finally {
      setIsAdding(false);
    }
  };

  const addItem = async (productId: string, quantity = 1, variantId?: string | null) => {
    return addToCart(productId, variantId, quantity);
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    try {
      if (quantity <= 0) {
        return removeFromCart(itemId);
      }
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      if (res.data.data?.cart) {
        setCart(res.data.data.cart);
      }
    } catch (err: any) {
      error(err.message || 'Failed to update quantity');
    }
  };

  const updateItemQuantity = async (itemId: string, quantity: number) => {
    return updateQuantity(itemId, quantity);
  };

  const removeFromCart = async (itemId: string) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      if (res.data.data?.cart) {
        setCart(res.data.data.cart);
        success('Item removed from shopping bag');
      }
    } catch (err: any) {
      error(err.message || 'Failed to remove item');
    }
  };

  const removeItem = async (itemId: string) => {
    return removeFromCart(itemId);
  };

  const clearCart = async () => {
    try {
      const res = await api.delete('/cart/clear');
      if (res.data.data?.cart) {
        setCart(res.data.data.cart);
      } else {
        setCart(null);
      }
    } catch (err: any) {
      error(err.message || 'Failed to clear cart');
    }
  };

  const totalItems = cart?.itemCount || (cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        isAdding,
        isOpen: isCartDrawerOpen,
        isCartDrawerOpen,
        totalItems,
        openCart: () => setIsCartDrawerOpen(true),
        closeCart: () => setIsCartDrawerOpen(false),
        toggleCart: () => setIsCartDrawerOpen((prev) => !prev),
        openCartDrawer: () => setIsCartDrawerOpen(true),
        closeCartDrawer: () => setIsCartDrawerOpen(false),
        addItem,
        addToCart,
        updateItemQuantity,
        updateQuantity,
        removeItem,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
