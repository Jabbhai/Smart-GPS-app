'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useUser, useFirestore, useMemoFirebase, useCollection, useDoc, addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, WithId } from '@/firebase';
import { doc, onSnapshot, DocumentData, collection, query, orderBy, limit, addDoc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/firebase';
import { User, updateEmail, verifyBeforeUpdateEmail } from 'firebase/auth';
import type { GPSSession, Transaction } from '@/lib/data';
import { addBankAccount, removeBankAccount } from '@/lib/banks-api';


type LocationData = {
  name: string;
  accuracy: number;
  bonus: number; // as a multiplier, e.g., 0.25 for 25%
};

type UserProfile = {
  username: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
}

type BankStatus = 'Verified' | 'Pending';

export interface Bank {
  id: string;
  name:string;
  holderName: string;
  number: string;
  currency: string;
  type: 'Traditional' | 'Digital';
  status: BankStatus;
  userId?: string;
}

export type MailSettings = {
  marketingEmails: boolean;
  transactionEmails: boolean;
  securityEmails: boolean;
  userId?: string;
};

export type BankSettings = {
    preferredBank: string | null;
    userId?: string;
};

type SendMoneyPayload = {
  recipientName: string;
  accountNumber: string;
  amount: number;
};


type CurrentGPSSession = {
  startTime: string | null;
  earnings: {
    base: number;
    enhancement: number;
    locationBonus: number;
  };
  users: {
    mobile: number;
    wifi: number;
    vpn: number;
  };
  location: LocationData | null;
};

type ChartData = {
  time: string;
  users: number;
}

type AppContextType = {
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<Omit<UserProfile, 'email'>>) => void;
  updateUserEmail: (newEmail: string) => Promise<void>;
  isGpsOn: boolean;
  toggleGps: () => void;
  balance: number;
  transactions: WithId<Transaction>[];
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date' | 'status' | 'userId'>) => Promise<WithId<Transaction> | null>;
  sendMoney: (payload: SendMoneyPayload) => Promise<void>;
  currentSession: CurrentGPSSession;
  recentSessions: WithId<GPSSession>[];
  chartData: ChartData[];
  totalGpsEarned: number;
  totalWithdrawn: number;
  banks: WithId<Bank>[];
  addBank: (bank: Omit<Bank, 'id' | 'status' | 'userId'>, verified?: boolean) => Promise<void>;
  removeBank: (id: string) => Promise<void>;
  mailSettings: MailSettings;
  updateMailSettings: (settings: Partial<MailSettings>) => void;
  bankSettings: BankSettings;
  updateBankSettings: (settings: Partial<BankSettings>) => void;
  isUserLoading: boolean;
  user: User | null;
  isTransactionsLoading: boolean;
  isSessionsLoading: boolean;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// Adjusted rates for more realistic passive income earnings
const BASE_EARNING_RATES = {
  mobile: 0.005,
  wifi: 0.002,
  vpn: 0.015,
};

const initialSessionState: CurrentGPSSession = {
    startTime: null,
    earnings: { base: 0, enhancement: 0, locationBonus: 0 },
    users: { mobile: 0, wifi: 0, vpn: 0 },
    location: null,
};

const locations: LocationData[] = [
    { name: "Punakha, Bhutan", accuracy: 5, bonus: 0.25 },
    { name: "Phuentsholing, Bhutan", accuracy: 12, bonus: 0.15 },
    { name: "Thimphu, Bhutan", accuracy: 8, bonus: 0.35 },
];

const defaultUserProfile: UserProfile = {
  username: '',
  email: '',
  bio: '',
  avatarUrl: '',
};

const defaultMailSettings: MailSettings = {
  marketingEmails: true,
  transactionEmails: true,
  securityEmails: true,
};

const defaultBankSettings: BankSettings = {
  preferredBank: null,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const [userProfile, setUserProfile] = useState<UserProfile>(defaultUserProfile);

  const [isGpsOn, setIsGpsOn] = useState(false);
  
  const [currentSession, setCurrentSession] = useState<CurrentGPSSession>(initialSessionState);
  const [chartData, setChartData] = useState<ChartData[]>([]);

  // --- Firestore Queries ---
  const userProfileDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const userBanksQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return collection(firestore, 'users', user.uid, 'bank_accounts');
  }, [firestore, user]);

  const userMailSettingsDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    // Using user ID as doc ID for a 1:1 relationship
    return doc(firestore, 'users', user.uid, 'mail_settings', user.uid);
  }, [firestore, user]);

  const userBankSettingsDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    // Using user ID as doc ID for a 1:1 relationship
    return doc(firestore, 'users', user.uid, 'bank_settings', user.uid);
    }, [firestore, user]);
  
  const userTransactionsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'users', user.uid, 'transactions'), orderBy('date', 'desc'));
  }, [firestore, user]);

  const userSessionsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return query(collection(firestore, 'users', user.uid, 'gps_sessions'), orderBy('endTime', 'desc'), limit(5));
  }, [firestore, user]);

  // --- Firestore Data Hooks ---
  const { data: banks = [] } = useCollection<Bank>(userBanksQuery);
  const { data: transactions } = useCollection<Transaction>(userTransactionsQuery);
  const { data: recentSessions, isLoading: isSessionsLoading } = useCollection<GPSSession>(userSessionsQuery);
  const { data: mailSettingsData } = useDoc<MailSettings>(userMailSettingsDocRef);
  const { data: bankSettingsData } = useDoc<BankSettings>(userBankSettingsDocRef);

  // --- Derived State and Calculations ---
  const balance = useMemo(() => (transactions ?? []).reduce((acc, t) => acc + t.amount, 0), [transactions]);
  const totalGpsEarned = useMemo(() => (transactions ?? []).filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0), [transactions]);
  const totalWithdrawn = useMemo(() => (transactions ?? []).filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0), [transactions]);

  const mailSettings = useMemo(() => mailSettingsData ?? defaultMailSettings, [mailSettingsData]);
  const bankSettings = useMemo(() => bankSettingsData ?? defaultBankSettings, [bankSettingsData]);
  const isTransactionsLoading = transactions === null;


  useEffect(() => {
    if (!userProfileDocRef) {
      setUserProfile(defaultUserProfile);
      return;
    }
    
    const unsubscribe = onSnapshot(userProfileDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as DocumentData;
        const profile : UserProfile = {
          username: data.username || user?.displayName || '',
          email: data.email || user?.email || '',
          bio: data.bio || '',
          avatarUrl: data.avatarUrl || '',
        }
        setUserProfile(profile);
      } else {
        if (user) {
            const newProfileData = {
              id: user.uid,
              username: user.displayName || '',
              email: user.email || '',
              registrationDate: new Date().toISOString(),
            };
            setDocumentNonBlocking(userProfileDocRef, newProfileData, { merge: true });
            setUserProfile({
              username: newProfileData.username,
              email: newProfileData.email,
            });
        } else {
          setUserProfile(defaultUserProfile);
        }
      }
    }, (error) => {
      console.error("Error fetching user profile:", error);
      setUserProfile(defaultUserProfile);
    });

    return () => unsubscribe();
  }, [userProfileDocRef, user]);


  const updateUserProfile = (profileUpdate: Partial<Omit<UserProfile, 'email'>>) => {
    if (!userProfileDocRef) return;
    setDocumentNonBlocking(userProfileDocRef, profileUpdate, { merge: true });
  };
  
  const updateUserEmail = async (newEmail: string) => {
    if (!user || !userProfileDocRef || !firestore) {
      throw new Error('User not authenticated.');
    }
    await verifyBeforeUpdateEmail(user, newEmail);
    const userDocRef = doc(firestore, 'users', user.uid);
    await updateDoc(userDocRef, { email: newEmail });
  };


  const addBank = async (bank: Omit<Bank, 'id' | 'status' | 'userId'>, verified = false) => {
    if (!firestore || !user?.uid) return;
    await addBankAccount(firestore, user.uid, bank, verified);
  };

  const removeBank = async (id: string) => {
    if (!firestore || !user?.uid) return;
    await removeBankAccount(firestore, user.uid, id);
  };
  

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'date' | 'status' | 'userId'>): Promise<WithId<Transaction> | null> => {
    if (!userTransactionsQuery || !user?.uid || !firestore) return null;

    const newTransaction = {
      ...transaction,
      userId: user.uid,
      date: new Date().toISOString(),
      status: transaction.amount > 0 ? 'Completed' : 'Pending',
    } as const;

    const collectionRef = collection(firestore, 'users', user.uid, 'transactions');
    const docRef = await addDoc(collectionRef, newTransaction);
    
    const docId = docRef.id;

    if (newTransaction.amount < 0 && docId) { // It's a withdrawal or send
        setTimeout(() => {
            if (!firestore || !user.uid) return;
            const transDocRef = doc(firestore, 'users', user.uid, 'transactions', docId);
            setDocumentNonBlocking(transDocRef, { status: 'Completed' }, { merge: true });
        }, 3000); // Simulate 3-second processing time
    }
    return { ...newTransaction, id: docId };
  };

  const sendMoney = async (payload: SendMoneyPayload) => {
    await addTransaction({
      description: `Sent to ${payload.recipientName} (${payload.accountNumber})`,
      amount: -payload.amount,
      currency: 'BTN',
    });
  };

  const updateMailSettings = (settingsUpdate: Partial<MailSettings>) => {
    if (!userMailSettingsDocRef || !user?.uid) return;
    const dataToSet: MailSettings = {
        ...defaultMailSettings,
        ...mailSettings,
        ...settingsUpdate,
        userId: user.uid,
    };
    setDocumentNonBlocking(userMailSettingsDocRef, dataToSet, { merge: true });
  };

  const updateBankSettings = (settingsUpdate: Partial<BankSettings>) => {
    if (!userBankSettingsDocRef || !user?.uid) return;
     const dataToSet: BankSettings = {
        ...defaultBankSettings,
        ...bankSettings,
        ...settingsUpdate,
        userId: user.uid,
    };
    setDocumentNonBlocking(userBankSettingsDocRef, dataToSet, { merge: true });
    };

  useEffect(() => {
    let intervalId: NodeJS.Timeout | undefined;

    if (isGpsOn) {
      intervalId = setInterval(() => {
        const mobileUsersFound = Math.floor(Math.random() * 20);
        const wifiUsersFound = Math.floor(Math.random() * 40);
        const vpnUsersFound = Math.floor(Math.random() * 8);
        
        const usersThisInterval = mobileUsersFound + wifiUsersFound + vpnUsersFound;
        const earningMultiplier = 1 + (usersThisInterval / 1.5);
        
        const mobileEarning = mobileUsersFound * BASE_EARNING_RATES.mobile * earningMultiplier;
        const wifiEarning = wifiUsersFound * BASE_EARNING_RATES.wifi * earningMultiplier;
        const vpnEarning = vpnUsersFound * BASE_EARNING_RATES.vpn * earningMultiplier;
        
        const baseEarningsThisTick = mobileEarning + wifiEarning + vpnEarning;

        setCurrentSession(prev => {
          const newBaseEarnings = prev.earnings.base + baseEarningsThisTick;
          const newEnhancement = newBaseEarnings * 0.4;
          const newLocationBonus = prev.location ? (newBaseEarnings + newEnhancement) * prev.location.bonus : 0;
            
          return {
              ...prev,
              earnings: {
                  base: newBaseEarnings,
                  enhancement: newEnhancement,
                  locationBonus: newLocationBonus,
              },
              users: {
                  mobile: prev.users.mobile + mobileUsersFound,
                  wifi: prev.users.wifi + wifiUsersFound,
                  vpn: prev.users.vpn + vpnUsersFound,
              },
          };
        });

        const now = new Date();
        const newDataPoint = { time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), users: usersThisInterval };

        setChartData(prev => {
          const newChartData = [...prev, newDataPoint];
          if (newChartData.length > 20) {
            return newChartData.slice(newChartData.length - 20);
          }
          return newChartData;
        });

      }, 250);
    }

    return () => {
        if (intervalId) {
            clearInterval(intervalId);
        }
    }
  }, [isGpsOn]);

  const toggleGps = () => {
    setIsGpsOn((prevIsOn) => {
        const newIsOn = !prevIsOn;
        if (newIsOn) {
            // Turning ON
            const randomLocation = locations[Math.floor(Math.random() * locations.length)];
            setCurrentSession({
                ...initialSessionState,
                startTime: new Date().toISOString(),
                location: randomLocation,
            });
            setChartData([]);
        } else {
            // Turning OFF
            if (!currentSession.startTime || !currentSession.location || !userSessionsQuery || !user?.uid || !firestore) return newIsOn;
            
            const totalSessionEarnings = currentSession.earnings.base + currentSession.earnings.enhancement + currentSession.earnings.locationBonus;

            if (totalSessionEarnings > 0) {
              addTransaction({
                  description: `GPS Session Earning`,
                  amount: totalSessionEarnings,
                  currency: 'BTN'
              });
            }

            const endTime = new Date();
            const startTime = new Date(currentSession.startTime!);
            const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

            const totalUsersDetected = currentSession.users.mobile + currentSession.users.wifi + currentSession.users.vpn;
            
            const finalSession: Omit<GPSSession, 'id'> = {
                userId: user.uid,
                startTime: currentSession.startTime!,
                endTime: endTime.toISOString(),
                duration,
                earnings: totalSessionEarnings,
                usersDetected: totalUsersDetected,
                users: currentSession.users,
                locationBonus: currentSession.earnings.locationBonus,
                enhancement: currentSession.earnings.enhancement,
                status: 'Connected',
                location: currentSession.location.name,
                accuracy: currentSession.location.accuracy + Math.floor(Math.random() * 5) - 2,
            };
            
            const sessionsCollectionRef = collection(firestore, 'users', user.uid, 'gps_sessions');
            addDocumentNonBlocking(sessionsCollectionRef, finalSession);

            setCurrentSession(initialSessionState);
        }
        return newIsOn;
    });
  };

  const contextValue: AppContextType = { 
    userProfile, 
    updateUserProfile, 
    updateUserEmail,
    isGpsOn, 
    toggleGps, 
    balance, 
    transactions: transactions ?? [], 
    addTransaction, 
    sendMoney,
    currentSession, 
    recentSessions: recentSessions ?? [], 
    chartData, 
    totalGpsEarned, 
    totalWithdrawn, 
    banks: banks ?? [], 
    addBank, 
    removeBank, 
    mailSettings,
    updateMailSettings,
    bankSettings,
    updateBankSettings,
    isUserLoading,
    user,
    isTransactionsLoading,
    isSessionsLoading,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
