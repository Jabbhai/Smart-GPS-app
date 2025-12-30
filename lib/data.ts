export type Transaction = {
  description: string;
  amount: number;
  currency: string;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed';
  userId?: string;
};

export type GPSSession = {
  id: string;
  userId: string;
  startTime: string;
  endTime: string;
  duration: number;
  earnings: number;
  usersDetected: number;
  users: {
    mobile: number;
    wifi: number;
    vpn: number;
  };
  locationBonus: number;
  enhancement: number;
  status: 'Connected' | 'Offline';
  location: string;
  accuracy: number;
}

export const transactions: Transaction[] = [];

export const earningsData = [
  { month: 'Jan', earnings: 186, users: 80 },
  { month: 'Feb', earnings: 305, users: 90 },
  { month: 'Mar', earnings: 237, users: 120 },
  { month: 'Apr', earnings: 273, users: 150 },
  { month: 'May', earnings: 209, users: 180 },
  { month: 'Jun', earnings: 214, users: 210 },
  { month: 'Jul', earnings: 345, users: 250 },
  { month: 'Aug', earnings: 310, users: 280 },
  { month: 'Sep', earnings: 250, users: 310 },
  { month: 'Oct', earnings: 410, users: 350 },
];

export const dataUsage = {
  gps: 1.2,
  vpn: 25.8,
  wifi: 150.3,
};

export const userStats = {
  total: 350,
  gps: 345,
  vpn: 120,
  wifi: 280,
};

export const dailyUserTrend = [
    { day: 'Mon', users: 230 },
    { day: 'Tue', users: 250 },
    { day: 'Wed', users: 270 },
    { day: 'Thu', users: 260 },
    { day: 'Fri', users: 300 },
    { day: 'Sat', users: 320 },
    { day: 'Sun', users: 310 },
];

export const userTypeDistribution = [
    { name: 'Data Users', value: 30.9 },
    { name: 'VPN Users', value: 13.7 },
    { name: 'WiFi Users', value: 55.4 },
];

