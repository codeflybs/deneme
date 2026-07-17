import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      couponCode: '',
      couponDiscount: 0,

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product, quantity = 1, selectedColor = null) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id && item.selectedColor === selectedColor
          );
          if (existingIndex > -1) {
            const newItems = [...state.items];
            newItems[existingIndex].quantity += quantity;
            return { items: newItems };
          }
          return {
            items: [...state.items, { product, quantity, selectedColor, addedAt: new Date().toISOString() }],
          };
        });
      },

      removeItem: (productId, selectedColor = null) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && item.selectedColor === selectedColor)
          ),
        }));
      },

      updateQuantity: (productId, quantity, selectedColor = null) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.selectedColor === selectedColor
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [], couponCode: '', couponDiscount: 0 }),

      applyCoupon: (code) => {
        const discounts = { VOLTRIDE10: 10, SUMMER20: 20, WELCOME15: 15, SWISS25: 25 };
        const discount = discounts[code.toUpperCase()] || 0;
        set({ couponCode: code.toUpperCase(), couponDiscount: discount });
        return discount > 0;
      },

      removeCoupon: () => set({ couponCode: '', couponDiscount: 0 }),

      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      get subtotal() {
        return get().items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      },

      get discount() {
        return Math.round(get().subtotal * (get().couponDiscount / 100));
      },

      get shipping() {
        const sub = get().subtotal;
        if (sub === 0) return 0;
        return sub >= 500 ? 0 : 29;
      },

      get tax() {
        return Math.round((get().subtotal - get().discount) * 0.081);
      },

      get total() {
        return get().subtotal - get().discount + get().shipping + get().tax;
      },
    }),
    {
      name: 'voltride-cart',
      partialize: (state) => ({ items: state.items, couponCode: state.couponCode, couponDiscount: state.couponDiscount }),
    }
  )
);
