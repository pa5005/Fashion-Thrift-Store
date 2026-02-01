declare global {
  interface Window {
    fbq: (...args: any[]) => void;
    FACEBOOK_PIXEL_ID?: string;
  }
}

export const FB_PIXEL_ID = import.meta.env.VITE_FACEBOOK_PIXEL_ID || '1231448275613074';

export const trackPageView = () => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'PageView');
  }
};

export const trackViewContent = (productId: string | number, productName: string, price: number, category: string) => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'ViewContent', {
      content_ids: [productId.toString()],
      content_name: productName,
      content_type: 'product',
      content_category: category,
      value: price,
      currency: 'JOD',
    });
  }
};

export const trackAddToCart = (productId: string | number, productName: string, price: number, quantity: number = 1) => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'AddToCart', {
      content_ids: [productId.toString()],
      content_name: productName,
      content_type: 'product',
      value: price * quantity,
      currency: 'JOD',
    });
  }
};

export const trackInitiateCheckout = (items: Array<{id: string | number, name: string, price: number, quantity: number}>, total: number) => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'InitiateCheckout', {
      content_ids: items.map(item => item.id.toString()),
      contents: items.map(item => ({
        id: item.id.toString(),
        quantity: item.quantity,
      })),
      content_type: 'product',
      num_items: items.reduce((sum, item) => sum + item.quantity, 0),
      value: total,
      currency: 'JOD',
    });
  }
};

export const trackPurchase = (orderId: string, items: Array<{id: string | number, quantity: number}>, total: number) => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'Purchase', {
      content_ids: items.map(item => item.id.toString()),
      contents: items.map(item => ({
        id: item.id.toString(),
        quantity: item.quantity,
      })),
      content_type: 'product',
      value: total,
      currency: 'JOD',
      order_id: orderId,
    });
  }
};

export const trackSearch = (searchQuery: string) => {
  if (typeof window !== 'undefined' && window.fbq && FB_PIXEL_ID) {
    window.fbq('track', 'Search', {
      search_string: searchQuery,
    });
  }
};

export const initFacebookPixel = () => {
  if (typeof window !== 'undefined' && FB_PIXEL_ID) {
    window.FACEBOOK_PIXEL_ID = FB_PIXEL_ID;
    if (window.fbq) {
      window.fbq('init', FB_PIXEL_ID);
      window.fbq('track', 'PageView');
    }
  }
};
