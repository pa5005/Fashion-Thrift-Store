import crypto from 'crypto';

const PIXEL_ID = '879644078156849';
const API_VERSION = 'v18.0';

interface EventData {
  event_name: string;
  event_time: number;
  event_id?: string;
  event_source_url?: string;
  user_data: {
    em?: string[];
    ph?: string[];
    client_ip_address?: string;
    client_user_agent?: string;
    fbc?: string;
    fbp?: string;
  };
  custom_data?: {
    value?: number;
    currency?: string;
    content_ids?: string[];
    content_type?: string;
    contents?: Array<{ id: string; quantity: number }>;
    order_id?: string;
    num_items?: number;
  };
  action_source: 'website';
}

function hashData(data: string): string {
  return crypto.createHash('sha256').update(data.toLowerCase().trim()).digest('hex');
}

export async function sendConversionEvent(
  eventName: string,
  options: {
    email?: string;
    phone?: string;
    value?: number;
    currency?: string;
    contentIds?: string[];
    orderId?: string;
    numItems?: number;
    contents?: Array<{ id: string; quantity: number }>;
    clientIp?: string;
    userAgent?: string;
    eventSourceUrl?: string;
  }
): Promise<boolean> {
  const accessToken = process.env.META_CONVERSIONS_API_TOKEN;
  
  if (!accessToken) {
    console.log('Meta Conversions API token not configured');
    return false;
  }

  const eventData: EventData = {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: `${eventName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    event_source_url: options.eventSourceUrl,
    user_data: {
      client_ip_address: options.clientIp,
      client_user_agent: options.userAgent,
    },
    action_source: 'website',
  };

  if (options.email) {
    eventData.user_data.em = [hashData(options.email)];
  }

  if (options.phone) {
    eventData.user_data.ph = [hashData(options.phone.replace(/\D/g, ''))];
  }

  if (options.value || options.contentIds || options.orderId) {
    eventData.custom_data = {};
    
    if (options.value !== undefined) {
      eventData.custom_data.value = options.value;
      eventData.custom_data.currency = options.currency || 'JOD';
    }
    
    if (options.contentIds) {
      eventData.custom_data.content_ids = options.contentIds;
      eventData.custom_data.content_type = 'product';
    }
    
    if (options.orderId) {
      eventData.custom_data.order_id = options.orderId;
    }
    
    if (options.numItems !== undefined) {
      eventData.custom_data.num_items = options.numItems;
    }
    
    if (options.contents) {
      eventData.custom_data.contents = options.contents;
    }
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events?access_token=${accessToken}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: [eventData],
        }),
      }
    );

    const result = await response.json();
    
    if (response.ok) {
      console.log(`Meta Conversions API: ${eventName} event sent successfully`);
      return true;
    } else {
      console.error('Meta Conversions API error:', result);
      return false;
    }
  } catch (error) {
    console.error('Meta Conversions API request failed:', error);
    return false;
  }
}

export async function trackPurchase(
  orderId: string,
  email: string,
  phone: string,
  total: number,
  items: Array<{ id: string; quantity: number }>,
  req?: { ip?: string; headers?: { 'user-agent'?: string } }
) {
  return sendConversionEvent('Purchase', {
    email,
    phone,
    value: total,
    currency: 'JOD',
    orderId,
    contentIds: items.map(i => i.id),
    contents: items,
    numItems: items.reduce((sum, i) => sum + i.quantity, 0),
    clientIp: req?.ip,
    userAgent: req?.headers?.['user-agent'],
  });
}

export async function trackInitiateCheckout(
  email: string,
  total: number,
  items: Array<{ id: string; quantity: number }>,
  req?: { ip?: string; headers?: { 'user-agent'?: string } }
) {
  return sendConversionEvent('InitiateCheckout', {
    email,
    value: total,
    currency: 'JOD',
    contentIds: items.map(i => i.id),
    contents: items,
    numItems: items.reduce((sum, i) => sum + i.quantity, 0),
    clientIp: req?.ip,
    userAgent: req?.headers?.['user-agent'],
  });
}
