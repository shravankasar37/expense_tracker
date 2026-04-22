"use client";

import { useState, useEffect } from 'react';
import { auth, db, googleProvider } from '@/lib/firebase';
import { signInWithPopup, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { generatePDF, Entry } from '@/lib/pdfGenerator';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Wallet, LogOut, ArrowRight, Activity, DollarSign, Text, ArrowUpCircle, ArrowDownCircle, Plus } from 'lucide-react';
import styles from './page.module.css';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [entries, setEntries] = useState<Entry[]>([]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Expenses
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, `users/${user.uid}/expenses`),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const exps: Entry[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        exps.push({ 
          id: doc.id, 
          ...data,
          // Fallback type for previous entries if any
          type: data.type || 'expense'
        } as Entry);
      });
      setEntries(exps);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
      alert("Failed to login. Please try again.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleAddEntry = async (e: React.FormEvent, type: 'income' | 'expense') => {
    e.preventDefault();
    if (!amount || !description || !user || isNaN(Number(amount))) return;
    
    setIsAdding(true);
    try {
      await addDoc(collection(db, `users/${user.uid}/expenses`), {
        amount: Number(amount),
        description,
        type,
        timestamp: serverTimestamp(),
        userId: user.uid
      });
      setAmount('');
      setDescription('');
    } catch (error) {
      console.error("Error adding document: ", error);
      alert("Failed to add entry.");
    } finally {
      setIsAdding(false);
    }
  };

  const downloadPDF = () => {
    generatePDF(entries, totalBalance);
  };

  const totalBalance = entries.reduce((acc, curr) => {
    return curr.type === 'income' ? acc + curr.amount : acc - curr.amount;
  }, 0);

  if (loading) {
    return (
      <div className={styles.loginContainer}>
        <Activity className={`text-accent ${styles.pulseIcon}`} size={48} color="#66fcf1" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.loginContainer}>
        <motion.div 
          className={`glass-panel ${styles.loginCard}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Wallet size={48} color="#66fcf1" style={{ marginBottom: '1rem', display: 'inline-block' }} />
          <h1 className={styles.loginTitle}>Aura Tracker</h1>
          <p className={styles.loginSubtitle}>Track your personal finances with style and ease. Securely powered by Firebase.</p>
          <button className={`glow-button ${styles.loginBtn}`} onClick={handleLogin}>
            Sign In with Google
            <ArrowRight size={20} />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div 
      className={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <header className={styles.header}>
        <h1 className={styles.title}>
          <Wallet className={styles.titleIcon} size={28} />
          Aura
        </h1>
        <button onClick={handleLogout} className={styles.logoutBtn} title="Sign Out">
          <LogOut size={18} />
        </button>
      </header>

      <motion.div 
        className={`glass-panel ${styles.balanceCard}`}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <p className={styles.balanceLabel}>Remaining Balance</p>
        <h2 className={styles.balanceAmount} style={{ color: totalBalance < 0 ? 'var(--danger)' : 'var(--text-light)' }}>
          ₹{totalBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </h2>
      </motion.div>

      <motion.div 
        className="glass-panel"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <form className={styles.addForm}>
          <div className={styles.formHeader}>
            <Plus size={20} className={styles.titleIcon} />
            <h2>Add Entry</h2>
          </div>
          
          <div className={styles.inputGroup}>
            <DollarSign className={styles.inputIcon} size={20} />
            <input 
              type="number" 
              placeholder="Amount (e.g. 500)" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={`glass-input ${styles.inputField}`}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <Text className={styles.inputIcon} size={20} />
            <input 
              type="text" 
              placeholder="Description (e.g. Salary, Groceries)" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`glass-input ${styles.inputField}`}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button 
              type="button" 
              className={`glow-button ${styles.submitBtn}`} 
              style={{ flex: 1, background: 'linear-gradient(135deg, #1f4037, #3be282)', color: '#000' }}
              disabled={isAdding || !amount || !description}
              onClick={(e) => handleAddEntry(e, 'income')}
            >
              <ArrowUpCircle size={18} />
              {isAdding ? 'Adding...' : 'Add Income'}
            </button>

            <button 
              type="button" 
              className={`glow-button ${styles.submitBtn}`} 
              style={{ flex: 1, background: 'linear-gradient(135deg, #8a2387, #e94057)', color: '#fff' }}
              disabled={isAdding || !amount || !description}
              onClick={(e) => handleAddEntry(e, 'expense')}
            >
              <ArrowDownCircle size={18} />
              {isAdding ? 'Adding...' : 'Add Spend'}
            </button>
          </div>
        </form>
      </motion.div>

      <motion.div 
        className={styles.expenseListContainer}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className={styles.header} style={{ marginBottom: '1rem' }}>
          <h3 className={styles.formHeader}>Recent Activity</h3>
          {entries.length > 0 && (
            <button onClick={downloadPDF} className={styles.exportBtn}>
              <Download size={16} /> PDF
            </button>
          )}
        </div>

        <div className={styles.expenseList}>
          <AnimatePresence>
            {entries.length === 0 ? (
              <motion.div 
                className={styles.emptyState}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                No activity yet. Start tracking!
              </motion.div>
            ) : (
              entries.map((entry, i) => (
                <motion.div 
                  key={entry.id}
                  className={styles.expenseItem}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ borderLeft: `4px solid ${entry.type === 'income' ? 'var(--success)' : 'var(--danger)'}` }}
                >
                  <div className={styles.expenseInfo}>
                    <span className={styles.expenseDesc}>{entry.description}</span>
                    <span className={styles.expenseDate}>
                      {entry.timestamp?.toDate ? entry.timestamp.toDate().toLocaleString('en-IN') : 'Just now'} 
                      &nbsp;•&nbsp; <span style={{ textTransform: 'capitalize', color: 'var(--text-main)' }}>{entry.type}</span>
                    </span>
                  </div>
                  <div className={entry.type === 'income' ? styles.incomeAmount : styles.expenseAmount}>
                    {entry.type === 'income' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
