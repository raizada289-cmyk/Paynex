// CoinGecko API integration for real-time crypto prices

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Fetch real-time crypto prices in INR
export const fetchCryptoPrices = async () => {
  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=bitcoin,ethereum,tron,tether&vs_currencies=inr&include_24hr_change=true`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch prices');
    }
    
    const data = await response.json();
    
    return {
      BTC: {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: data.bitcoin?.inr || 0,
        change: data.bitcoin?.inr_24h_change || 0
      },
      ETH: {
        symbol: 'ETH',
        name: 'Ethereum',
        price: data.ethereum?.inr || 0,
        change: data.ethereum?.inr_24h_change || 0
      },
      TRX: {
        symbol: 'TRX',
        name: 'Tron',
        price: data.tron?.inr || 0,
        change: data.tron?.inr_24h_change || 0
      },
      USDT: {
        symbol: 'USDT',
        name: 'Tether',
        price: data.tether?.inr || 0,
        change: data.tether?.inr_24h_change || 0
      }
    };
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    // Return fallback prices
    return {
      BTC: { symbol: 'BTC', name: 'Bitcoin', price: 6200000, change: 2.4 },
      ETH: { symbol: 'ETH', name: 'Ethereum', price: 320000, change: 1.8 },
      TRX: { symbol: 'TRX', name: 'Tron', price: 10.5, change: 0.5 },
      USDT: { symbol: 'USDT', name: 'Tether', price: 115, change: 0 }
    };
  }
};

// Fetch market data for ticker
export const fetchMarketData = async () => {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=inr&ids=bitcoin,ethereum,tron,tether,binancecoin,ripple,cardano,solana&order=market_cap_desc`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch market data');
    }
    
    const data = await response.json();
    
    return data.map(coin => ({
      symbol: coin.symbol.toUpperCase(),
      name: coin.name,
      price: coin.current_price,
      change: coin.price_change_percentage_24h || 0
    }));
  } catch (error) {
    console.error('Error fetching market data:', error);
    return [];
  }
};