import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LayoutDashboard, FolderKanban, Users, CalendarDays, 
  Clock, Bell, StickyNote, Settings, Plus, ChevronDown, 
  ChevronRight, CheckCircle2, Circle, MoreVertical, 
  Sun, Moon, LogOut, Search, Trash2, UserPlus, Lock, Mail, User, X, Menu, Shield, CheckSquare, BarChart, Calendar, FileText, Edit
} from 'lucide-react';
import { 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, onAuthStateChanged,
  updateProfile, createUserWithEmailAndPassword, signInWithEmailAndPassword
} from 'firebase/auth';
import { 
  getFirestore, collection, addDoc, query, onSnapshot, 
  doc, updateDoc, deleteDoc, serverTimestamp, orderBy
} from 'firebase/firestore';
import './index.css'


// --- Firebase Configuration (Local) ---
console.log('Environment variables:', {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
});


// This ID separates your data in the database. 
// You can keep it as 'default-app' or name it 'project-nexus'.
const appId = 'projectmanagement-62ee8';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: "AIzaSyDjzcWfEONLqfuIGlgeJvyBKJgLdxlOBv8",
  authDomain: "projectmanagement-62ee8.firebaseapp.com",
  projectId: "projectmanagement-62ee8",
  storageBucket: "projectmanagement-62ee8.firebasestorage.app",
  messagingSenderId: "446186489287",
  appId: "1:446186489287:web:f8c89ba2660f85112d45e2",
  measurementId: "G-1RVB8JZLL4"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

console.log('Firebase app initialized:', app);
console.log('Auth instance:', auth);
console.log('Firestore instance:', db);
console.log('Using appId:', appId);

// --- Mock Data for Initial Seeding (if needed) ---


// --- Components ---

// 1. Reusable UI Components
const Card = ({ children, className = "" }) => (
  <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-orange-100 dark:border-orange-900/30 transition-all duration-300 hover:shadow-xl hover:border-orange-200 dark:hover:border-orange-800/50 hover:-translate-y-1 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = "primary", className = "", icon: Icon, type = "button", disabled = false }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 hover:from-orange-500 hover:via-orange-600 hover:to-orange-700 text-white shadow-[0_0_20px_rgba(249,115,22,0.5)] hover:shadow-[0_0_30px_rgba(249,115,22,0.8)] transition-all duration-300",
    secondary: "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-red-500/30",
    ghost: "text-slate-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-slate-800",
    glow: "bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/30 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-700 shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:shadow-[0_0_25px_rgba(249,115,22,0.5)] transition-all duration-300"
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
};

const Input = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1 mb-3">
    {label && <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      {Icon && <Icon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-orange-400" />}
      <input 
        className={`w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-slate-800 dark:text-slate-100 placeholder-orange-300 ${Icon ? 'pl-10' : ''}`}
        {...props}
      />
    </div>
  </div>
);

const TextArea = ({ label, icon: Icon, ...props }) => (
  <div className="flex flex-col gap-1 mb-3">
    {label && <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">{label}</label>}
    <div className="relative">
      {Icon && <Icon size={18} className="absolute left-3 top-3 text-orange-400" />}
      <textarea 
        className={`w-full p-3 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-slate-800 dark:text-slate-100 placeholder-orange-300 resize-y min-h-[100px] ${Icon ? 'pl-10' : ''}`}
        {...props}
      />
    </div>
  </div>
);



// 2. Login Selection Component
const LoginSelection = ({ onAdminLogin, onMemberLogin }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Shield className="text-white" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Evai Management System</h1>
          <p className="text-slate-600 dark:text-slate-400">Choose your login type</p>
        </div>
        
        <div className="space-y-4">
          <Button 
            variant="primary" 
            onClick={onAdminLogin}
            className="w-full py-3 text-lg"
            icon={Shield}
          >
            Admin Login
          </Button>
          
          <Button 
            variant="secondary" 
            onClick={onMemberLogin}
            className="w-full py-3 text-lg"
            icon={Users}
          >
            Member Login
          </Button>
        </div>
        
        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          <p>Member: Use your email credentials</p>
        </div>
      </Card>
    </div>
  );
};

// 3. Admin Login Component
const AdminLogin = ({ onLogin, credentials, setCredentials }) => {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        setTimeout(() => {
            const success = onLogin(credentials.username, credentials.password);
            if (!success) {
                setError('Invalid admin credentials');
            }
            setLoading(false);
        }, 1000);
    };
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-8">
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Shield className="text-white" size={40} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Admin Login</h2>
                    <p className="text-slate-600 dark:text-slate-400">Enter administrator credentials</p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                    <Input 
                        label="Username"
                        icon={User}
                        type="text"
                        placeholder="Enter admin username"
                        value={credentials.username}
                        onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                        required
                    />
                    
                    <Input 
                        label="Password"
                        icon={Lock}
                        type="password"
                        placeholder="Enter admin password"
                        value={credentials.password}
                        onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                        required
                    />
                    
                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}
                    
                    <Button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-3 text-lg"
                    >
                        {loading ? 'Signing in...' : 'Sign In as Admin'}
                    </Button>
                </form>
                
                <div className="mt-6 text-center">
                    <button 
                        onClick={() => window.location.reload()}
                        className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                    >
                        ← Back to Login Selection
                    </button>
                </div>
            </Card>
        </div>
    );
};

// 4. Member Login Component
const MemberLogin = ({ onLoginSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // For demo purposes, create a simple email/password auth
      // In production, you'd use actual email/password from the form
      const userEmail = `${email.toLowerCase().replace(/\s+/g, '')}@demo.com`;
      
      if (isSignUp) {
        // Create user with email and password
        const userCredential = await createUserWithEmailAndPassword(auth, userEmail, password || 'demo123');
        await updateProfile(userCredential.user, { displayName: name });
        
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
            name: name,
            role: 'Member', 
            avatar: name.substring(0, 2).toUpperCase(),
            email: userEmail,
            uid: userCredential.user.uid,
            createdAt: serverTimestamp()
        });
        
        onLoginSuccess(userCredential.user);
      } else {
        // Sign in with email and password
        const userCredential = await signInWithEmailAndPassword(auth, userEmail, password || 'demo123');
        onLoginSuccess(userCredential.user);
      }

    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Users className="text-white" size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
            {isSignUp ? 'Create Account' : 'Member Login'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            {isSignUp ? 'Join the team' : 'Welcome back to your workspace'}
          </p>
        </div>
        
        <form onSubmit={handleAuth} className="space-y-4">
          {isSignUp && (
            <Input 
              label="Full Name"
              icon={User}
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}
          
          <Input 
            label="Email Username"
            icon={Mail}
            type="text"
            placeholder="Enter email username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          
          <Input 
            label="Password"
            icon={Lock}
            type="password"
            placeholder="Enter password (optional)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          
          <Button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 text-lg"
          >
            {loading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In as Member')}
          </Button>
        </form>
        
        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium mb-3 block"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
          
          <button 
            onClick={() => window.location.reload()}
            className="text-orange-600 hover:text-orange-700 text-sm font-medium"
          >
            ← Back to Login Selection
          </button>
        </div>
      </Card>
    </div>
  );
};

// Gantt Chart View Component
const GanttChartView = ({ projects, tasks, team }) => {
  // Process data for Gantt chart
  const ganttData = useMemo(() => {
    const data = [];
    
    projects.forEach(project => {
      const projectTasks = tasks.filter(task => task.projectId === project.id);
      
      // Add project as main task
      const projectStart = projectTasks.length > 0 
        ? new Date(Math.min(...projectTasks.map(task => new Date(task.createdAt || Date.now()))))
        : new Date(project.createdAt || Date.now());
      
      const projectEnd = projectTasks.length > 0
        ? new Date(Math.max(...projectTasks.map(task => {
            if (task.status === 'Done' && task.completedAt) return new Date(task.completedAt);
            return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now for incomplete tasks
          })))
        : new Date(projectStart.getTime() + 60 * 24 * 60 * 60 * 1000); // 60 days duration for projects without tasks
      
      data.push({
        id: project.id,
        name: project.title,
        type: 'project',
        start: projectStart,
        end: projectEnd,
        progress: project.progress || 0,
        status: project.status,
        color: '#F97316' // Orange for projects
      });
      
      // Add tasks as sub-items
      projectTasks.forEach((task, index) => {
        const taskStart = new Date(task.createdAt || Date.now());
        const taskEnd = task.status === 'Done' && task.completedAt 
          ? new Date(task.completedAt)
          : new Date(taskStart.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days default duration
        
        data.push({
          id: task.id,
          name: task.title,
          type: 'task',
          parent: project.id,
          start: taskStart,
          end: taskEnd,
          progress: task.status === 'Done' ? 100 : task.status === 'In Progress' ? 50 : 0,
          status: task.status,
          assignedTo: task.assignedTo,
          color: task.status === 'Done' ? '#10B981' : task.status === 'In Progress' ? '#F59E0B' : '#EF4444'
        });
      });
    });
    
    return data.sort((a, b) => a.start - b.start);
  }, [projects, tasks]);

  // Calculate date range for the chart
  const dateRange = useMemo(() => {
    if (ganttData.length === 0) return { start: new Date(), end: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) };
    
    const start = new Date(Math.min(...ganttData.map(item => item.start)));
    const end = new Date(Math.max(...ganttData.map(item => item.end)));
    
    // Add padding
    start.setDate(start.getDate() - 7);
    end.setDate(end.getDate() + 7);
    
    return { start, end };
  }, [ganttData]);

  // Generate date headers
  const dateHeaders = useMemo(() => {
    const headers = [];
    const current = new Date(dateRange.start);
    
    while (current <= dateRange.end) {
      headers.push(new Date(current));
      current.setDate(current.getDate() + 7); // Weekly headers
    }
    
    return headers;
  }, [dateRange]);

  // Calculate position and width for each task bar
  const getTaskStyle = (item) => {
    const totalDays = (dateRange.end - dateRange.start) / (24 * 60 * 60 * 1000);
    const startOffset = (item.start - dateRange.start) / (24 * 60 * 60 * 1000);
    const duration = (item.end - item.start) / (24 * 60 * 60 * 1000);
    
    const left = (startOffset / totalDays) * 100;
    const width = (duration / totalDays) * 100;
    
    return {
      left: `${left}%`,
      width: `${width}%`,
      backgroundColor: item.color,
      opacity: item.type === 'task' ? 0.8 : 1
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Gantt Chart</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Visual timeline of projects and tasks</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-orange-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">Projects</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">Completed</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-amber-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">In Progress</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span className="text-slate-600 dark:text-slate-400">To Do</span>
          </div>
        </div>
      </div>

      {/* Gantt Chart */}
      <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
        <div className="overflow-x-auto">
          <div className="min-w-[1200px]">
            {/* Timeline Header */}
            <div className="mb-4">
              <div className="flex border-b-2 border-slate-200 dark:border-slate-700">
                <div className="w-64 flex-shrink-0 p-3 bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
                  <div className="font-semibold text-sm text-slate-700 dark:text-slate-300">Timeline</div>
                </div>
                <div className="flex-1 flex">
                  {dateHeaders.map((date, index) => (
                    <div key={index} className="flex-1 min-w-[100px] border-r border-slate-200 dark:border-slate-700 last:border-r-0">
                      <div className="p-2 text-center bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Week {Math.ceil((date - dateRange.start) / (7 * 24 * 60 * 60 * 1000))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Gantt Grid */}
            <div className="relative">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex">
                <div className="w-64 flex-shrink-0"></div>
                <div className="flex-1 flex">
                  {dateHeaders.map((_, index) => (
                    <div key={index} className="flex-1 border-r border-slate-100 dark:border-slate-800 last:border-r-0"></div>
                  ))}
                </div>
              </div>

              {/* Task Rows */}
              <div className="space-y-1">
                {ganttData.map((item) => (
                  <div key={item.id} className="flex border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <div className="w-64 flex-shrink-0 p-3 border-r border-slate-200 dark:border-slate-700">
                      <div className="flex items-start gap-2">
                        <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
                          item.type === 'project' ? 'bg-orange-500' : 
                          item.status === 'Done' ? 'bg-green-500' : 
                          item.status === 'In Progress' ? 'bg-amber-500' : 'bg-red-500'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm font-medium truncate ${
                            item.type === 'project' ? 'text-slate-800 dark:text-white font-bold' : 'text-slate-600 dark:text-slate-400'
                          }`}>
                            {item.name}
                          </div>
                          {item.type === 'task' && (
                            <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                              {item.assignedTo && `👤 ${item.assignedTo}`}
                              {item.status && ` • ${item.status}`}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 relative h-16 flex items-center">
                      {/* Timeline Background */}
                      <div className="absolute inset-0 flex">
                        {dateHeaders.map((_, index) => (
                          <div key={index} className="flex-1 border-r border-slate-50 dark:border-slate-800 last:border-r-0"></div>
                        ))}
                      </div>
                      
                      {/* Task Bar */}
                      <div
                        className={`absolute h-8 rounded-lg flex items-center px-3 shadow-sm border ${
                          item.type === 'project' 
                            ? 'bg-gradient-to-r from-orange-400 to-orange-500 border-orange-600' 
                            : item.status === 'Done'
                            ? 'bg-gradient-to-r from-green-400 to-green-500 border-green-600'
                            : item.status === 'In Progress'
                            ? 'bg-gradient-to-r from-amber-400 to-amber-500 border-amber-600'
                            : 'bg-gradient-to-r from-red-400 to-red-500 border-red-600'
                        }`}
                        style={getTaskStyle(item)}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xs text-white font-medium truncate">
                            {item.type === 'project' ? '📊' : '📝'}
                          </span>
                          <span className="text-xs text-white font-bold">
                            {item.progress}%
                          </span>
                        </div>
                        
                        {/* Progress Indicator */}
                        <div 
                          className="absolute bottom-0 left-0 h-1 bg-white bg-opacity-50 rounded-b-lg"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                        
                        {/* Milestone marker for completed tasks */}
                        {item.status === 'Done' && (
                          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-green-600 rounded-full border-2 border-white shadow-md">
                            <div className="w-full h-full bg-green-400 rounded-full animate-pulse"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {ganttData.length === 0 && (
              <div className="text-center py-16">
                <Calendar size={64} className="mx-auto mb-6 text-slate-300" />
                <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400 mb-2">No Timeline Data</h3>
                <p className="text-slate-500 dark:text-slate-500 mb-4">Create projects and tasks to see your Gantt chart</p>
                <div className="flex justify-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">Projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">Completed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-amber-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">In Progress</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-slate-600 dark:text-slate-400">To Do</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Projects</div>
          <div className="text-2xl font-bold text-orange-500">{projects.length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Total Tasks</div>
          <div className="text-2xl font-bold text-blue-500">{tasks.length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">Completed Tasks</div>
          <div className="text-2xl font-bold text-green-500">{tasks.filter(t => t.status === 'Done').length}</div>
        </Card>
        <Card className="p-4 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-400">In Progress</div>
          <div className="text-2xl font-bold text-amber-500">{tasks.filter(t => t.status === 'In Progress').length}</div>
        </Card>
      </div>
    </div>
  );
};

// Member Profile View Component
const MemberProfileView = ({ user, team }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    phone: '',
    department: '',
    location: '',
    skills: '',
    reportingTo: '',
    bio: ''
  });

  // Find current user's team data
  const currentUserTeamData = team.find(member => member.uid === user?.uid || member.email === user?.email);

  // Initialize profile data with existing team data
  useEffect(() => {
    if (currentUserTeamData) {
      setProfileData({
        phone: currentUserTeamData.phone || '',
        department: currentUserTeamData.department || '',
        location: currentUserTeamData.location || '',
        skills: currentUserTeamData.skills || '',
        reportingTo: currentUserTeamData.reportingTo || '',
        bio: currentUserTeamData.bio || ''
      });
    }
  }, [currentUserTeamData]);

  const handleSave = async () => {
    if (!currentUserTeamData) return;

    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', currentUserTeamData.id), {
        ...profileData,
        updatedAt: serverTimestamp()
      });
      setIsEditing(false);
      // Show success message
      alert('Profile updated successfully! Changes will be reflected in the team page.');
      console.log('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Please try again.');
    }
  };

  const handleCancel = () => {
    // Reset to original data
    if (currentUserTeamData) {
      setProfileData({
        phone: currentUserTeamData.phone || '',
        department: currentUserTeamData.department || '',
        location: currentUserTeamData.location || '',
        skills: currentUserTeamData.skills || '',
        reportingTo: currentUserTeamData.reportingTo || '',
        bio: currentUserTeamData.bio || ''
      });
    }
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white">My Profile</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your personal information and preferences</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
          >
            <Edit size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Profile Card */}
      <Card className="p-8 border-2 border-orange-100 dark:border-orange-900/30">
        {/* Profile Header */}
        <div className="flex items-center gap-6 mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
            {currentUserTeamData?.avatar || (user?.displayName || user?.email || 'U').substring(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">
              {user?.displayName || currentUserTeamData?.name || 'User'}
            </h3>
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-1">
              {currentUserTeamData?.role || 'Team Member'}
            </p>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentUserTeamData?.status === 'Active' 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
              }`}>
                {currentUserTeamData?.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="space-y-6">
          {/* Basic Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <User size={18} className="text-orange-500" />
              Basic Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Email</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.email}</p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Display Name</p>
                <p className="text-sm font-medium text-slate-800 dark:text-white">{user?.displayName || 'Not set'}</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Mail size={18} className="text-orange-500" />
              Contact Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Phone</p>
                {isEditing ? (
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="+91 XXXXX XXXXX"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.phone || '+91 XXXXX XXXXX'}
                  </p>
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Location</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="City, Country"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.location || 'Not specified'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <StickyNote size={18} className="text-orange-500" />
              Professional Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Department</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.department}
                    onChange={(e) => setProfileData({...profileData, department: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="Engineering, Design, etc."
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.department || 'Not specified'}
                  </p>
                )}
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Reporting To</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={profileData.reportingTo}
                    onChange={(e) => setProfileData({...profileData, reportingTo: e.target.value})}
                    className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-2 py-1"
                    placeholder="Manager name"
                  />
                ) : (
                  <p className="text-sm font-medium text-slate-800 dark:text-white">
                    {profileData.reportingTo || 'Not specified'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Settings size={18} className="text-orange-500" />
              Skills
            </h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              {isEditing ? (
                <textarea
                  value={profileData.skills}
                  onChange={(e) => setProfileData({...profileData, skills: e.target.value})}
                  className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-3 py-2 min-h-[80px]"
                  placeholder="React, JavaScript, Node.js, etc."
                />
              ) : (
                <p className="text-sm font-medium text-slate-800 dark:text-white">
                  {profileData.skills || 'No skills specified'}
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          <div>
            <h4 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <FileText size={18} className="text-orange-500" />
              Bio
            </h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              {isEditing ? (
                <textarea
                  value={profileData.bio}
                  onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                  className="w-full text-sm font-medium text-slate-800 dark:text-white bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded px-3 py-2 min-h-[120px]"
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {profileData.bio || `Experienced ${currentUserTeamData?.role?.toLowerCase() || 'team member'} with a passion for delivering high-quality work.`}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 size={16} />
                Save Changes
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

// 3. Main Application Component
export default function ProjectNexus() {
  const [user, setUser] = useState(null);
  const [appReady, setAppReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(true); // Track auth state loading
  const [loginType, setLoginType] = useState('selection'); // 'selection', 'admin', 'member'
  const [activeTab, setActiveTab] = useState(() => {
    // Get saved tab from localStorage, default to 'dashboard'
    return localStorage.getItem('activeTab') || 'dashboard';
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Default to light mode, but allow system preference detection if needed
    return false;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ username: '', password: '' });
  const [dataLoading, setDataLoading] = useState(true);

  // Global State for Data
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);

  // --- Auth & Data Fetching ---
  useEffect(() => {
    // Ensure light mode is default on app load
    document.documentElement.classList.remove('dark');
    
    const initAuth = async () => {
        // Remove automatic anonymous sign-in to avoid admin-restricted-operation error
        // Let users sign in explicitly through the auth form
    };
    initAuth();

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
       if (currentUser) {
         setUser(currentUser);
         setAppReady(true);
       } else {
         setUser(null);
         setAppReady(false);
       }
       setAuthLoading(false); // Auth check complete
    });
    return () => unsubscribeAuth();
  }, []);

  // Data Sync Effect
  useEffect(() => {
    if (!user || !appReady) return;

    // Defer state update to avoid synchronous setState in effect
    if (dataLoading !== true) {
      setTimeout(() => setDataLoading(true), 0);
    }
    
    let loadedCollections = 0;
    const totalCollections = 5;

    const checkAllLoaded = () => {
      loadedCollections++;
      if (loadedCollections === totalCollections) {
        setDataLoading(false);
      }
    };

    const qProjects = query(collection(db, 'artifacts', appId, 'public', 'data', 'projects'));
    const unsubProjects = onSnapshot(qProjects, (snap) => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading projects:', error);
      checkAllLoaded();
    });

    const qTasks = query(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'));
    const unsubTasks = onSnapshot(qTasks, (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading tasks:', error);
      checkAllLoaded();
    });

    const qTeam = query(collection(db, 'artifacts', appId, 'public', 'data', 'team'));
    const unsubTeam = onSnapshot(qTeam, (snap) => {
      const teamData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      console.log('🔄 Team data updated:', teamData.length, 'members');
      setTeam(teamData);
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading team:', error);
      checkAllLoaded();
    });

    const qAttendance = query(collection(db, 'artifacts', appId, 'public', 'data', 'attendance'), orderBy('date', 'desc'));
    const unsubAttendance = onSnapshot(qAttendance, (snap) => {
      setAttendance(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading attendance:', error);
      checkAllLoaded();
    });

    const qLeaves = query(collection(db, 'artifacts', appId, 'public', 'data', 'leaves'), orderBy('createdAt', 'desc'));
    const unsubLeaves = onSnapshot(qLeaves, (snap) => {
      setLeaves(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      checkAllLoaded();
    }, (error) => {
      console.error('Error loading leaves:', error);
      checkAllLoaded();
    });

    // Add timeout fallback to prevent infinite loading
    const timeoutId = setTimeout(() => {
      console.warn('Data loading timeout - proceeding anyway');
      setDataLoading(false);
      
      // Create some initial data if database is empty
      if (projects.length === 0 && tasks.length === 0 && team.length === 0) {
        console.log('Creating initial sample data...');
        createInitialSampleData();
      }
    }, 10000); // 10 seconds timeout

    return () => { 
      unsubProjects(); 
      unsubTasks(); 
      unsubTeam(); 
      unsubAttendance(); 
      unsubLeaves(); 
      clearTimeout(timeoutId);
    };
    }, [user, appReady, dataLoading]);

  const handleAdminLogin = (username, password) => {
    // Default admin credentials - you can change these
    const validUsername = 'Evaitechnologies';
    const validPassword = 'Evai@2025';
    
    if (username === validUsername && password === validPassword) {
      setIsAdminAuthenticated(true);
      setAppReady(true); // Set appReady to true for admin login
      setLoginType('selection'); // Reset to selection for next login
      setAdminCredentials({ username: '', password: '' });
      return true;
    }
    return false;
  };

  const handleMemberLoginSuccess = (user) => {
    setUser(user);
    setAppReady(true);
    setLoginType('selection'); // Reset to selection for next login
    
    // Note: Test data creation moved to manual button only to prevent timing issues
    // The createTestDataForUser function is still available for manual creation
  };

  const createTestDataForUser = async (user) => {
    const userName = user?.displayName || '';
    
    console.log('createTestDataForUser called for:', userName);
    console.log('Current projects count:', projects.length);
    console.log('Current tasks count:', tasks.length);
    
    // Only create test data for sandy
    if (userName.toLowerCase() === 'sandy') {
      // Check if sandy already has assigned projects or tasks
      const hasExistingData = projects.some(project => 
        tasks.some(task => 
          task.projectId === project.id && 
          task.assignedTo === userName
        )
      );
      
      console.log('Has existing data for sandy:', hasExistingData);
      
      // Only create test data if sandy has no existing assigned projects/tasks
      if (!hasExistingData) {
        console.log('Creating test data for sandy...');
        
        try {
          // Create a test project
          const projectRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), {
            title: 'Test Project for Sandy',
            description: 'A sample project to test member functionality',
            status: 'Active',
            progress: 25,
            priority: 'Medium',
            deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
            projectHead: userName, // Set the user as project head
            createdAt: serverTimestamp(),
            createdBy: user.uid,
            teamMembers: []
          });
          
          console.log('Created project with ID:', projectRef.id);
          
          // Create test tasks assigned to sandy
          const task1Ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
            projectId: projectRef.id,
            title: 'Sample Task for Sandy',
            assignedTo: userName,
            priority: 'Medium',
            status: 'To Do',
            subtasks: [],
            createdAt: serverTimestamp()
          });
          
          const task2Ref = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
            projectId: projectRef.id,
            title: 'Another Task for Sandy',
            assignedTo: userName,
            priority: 'High',
            status: 'In Progress',
            subtasks: [],
            createdAt: serverTimestamp()
          });
          
          console.log('Created tasks with IDs:', task1Ref.id, task2Ref.id);
          console.log('Test data created successfully for sandy');
        } catch (error) {
          console.error('Error creating test data:', error);
        }
      } else {
        console.log('Sandy already has assigned data, skipping test data creation');
      }
    } else {
      console.log('User is not sandy, skipping test data creation');
    }
  };

  const _seedTeam = async () => {
    // INITIAL_TEAM is not defined - this function needs to be implemented with actual team data
    console.log('seedTeam function called but INITIAL_TEAM is not defined');
  };

  const createInitialSampleData = async () => {
    try {
      console.log('Creating initial sample data...');
      
      // Create sample team member
      const teamMember = {
        name: user?.displayName || 'Demo User',
        role: isAdminAuthenticated ? 'Admin' : 'Member',
        avatar: (user?.displayName || 'DU').substring(0, 2).toUpperCase(),
        email: user?.email || 'demo@example.com',
        uid: user?.uid || 'demo-uid',
        status: 'Active',
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), teamMember);
      
      // Create sample project
      const sampleProject = {
        title: 'Welcome Project',
        description: 'A sample project to get you started',
        status: 'Active',
        progress: 0,
        priority: 'Medium',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        projectHead: user?.displayName || 'Demo User',
        createdAt: serverTimestamp(),
        createdBy: user?.uid || 'demo-uid',
        teamMembers: []
      };
      
      const projectRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), sampleProject);
      
      // Create sample task
      const sampleTask = {
        projectId: projectRef.id,
        title: 'Get started with Project Nexus',
        assignedTo: user?.displayName || 'Demo User',
        priority: 'Medium',
        status: 'To Do',
        subtasks: [],
        createdAt: serverTimestamp()
      };
      
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), sampleTask);
      
      console.log('✅ Initial sample data created successfully');
    } catch (error) {
      console.error('❌ Error creating initial sample data:', error);
    }
  };

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  // Save activeTab to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  // Calculate and update project progress based on tasks
  const calculateAndUpdateProjectProgress = useCallback(async () => {
    try {
      console.log('🔄 Calculating project progress...');
      console.log('📊 Total tasks available:', tasks.length);
      
      if (!projects || projects.length === 0) {
        console.log('No projects found');
        return;
      }

      for (const project of projects) {
        const projectTasks = tasks.filter(task => task.projectId === project.id);
        
        if (projectTasks.length === 0) {
          continue;
        }

        const completedTasks = projectTasks.filter(task => task.status === 'Done' || task.status === 'Completed').length;
        const progress = Math.round((completedTasks / projectTasks.length) * 100);
        
        // Update project progress in Firestore
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', project.id), {
          progress: progress
        });
      }
      
      console.log('✅ Project progress calculation completed');
    } catch (error) {
      console.error('❌ Error calculating project progress:', error);
    }
  }, [projects, tasks]);

  const navigationTabs = isAdminAuthenticated ? [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'analytics', label: 'Analytics', icon: BarChart },
    { id: 'gantt', label: 'Gantt Chart', icon: Calendar },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'leaves', label: 'Leave Mgmt', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'admin', label: 'Admin', icon: Shield },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] : [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'My Projects', icon: FolderKanban },
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
    { id: 'leaves', label: 'Leave Mgmt', icon: CalendarDays },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Show loading screen while checking auth state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <Users className="text-white" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Checking authentication...</h2>
          <p className="text-slate-600 dark:text-slate-400">Please wait while we verify your session</p>
        </div>
      </div>
    );
  }

  // Login Flow Rendering
  if (!appReady) {
    if (loginType === 'selection') {
      return <LoginSelection 
        onAdminLogin={() => setLoginType('admin')} 
        onMemberLogin={() => setLoginType('member')} 
      />;
    } else if (loginType === 'admin') {
      return <AdminLogin 
        onLogin={handleAdminLogin} 
        credentials={adminCredentials} 
        setCredentials={setAdminCredentials} 
      />;
    } else if (loginType === 'member') {
      return <MemberLogin onLoginSuccess={handleMemberLoginSuccess} />;
    } else {
      // Fallback to login selection if loginType is invalid
      return <LoginSelection 
        onAdminLogin={() => setLoginType('admin')} 
        onMemberLogin={() => setLoginType('member')} 
      />;
    }
  }

  // Show loading screen while data is loading
  if (dataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <Users className="text-white" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Loading your workspace...</h2>
          <p className="text-slate-600 dark:text-slate-400">Preparing your personalized dashboard</p>
          <div className="mt-4 text-xs text-slate-500">
            <p>User: {user?.displayName || 'Loading...'}</p>
            <p>App Ready: {appReady ? 'Yes' : 'No'}</p>
            <p>Projects: {projects.length}</p>
            <p>Tasks: {tasks.length}</p>
            <p>Team: {team.length}</p>
          </div>
          <button 
            onClick={() => setDataLoading(false)}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm"
          >
            Skip Loading (Debug)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-full overflow-hidden bg-gradient-to-br from-orange-50 via-white to-orange-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-slate-800 dark:text-slate-100 transition-colors duration-300 font-sans`}>
      <aside className={`${sidebarOpen ? 'w-64 sm:w-64' : 'w-16 sm:w-20'} bg-gradient-to-b from-white to-orange-50 dark:from-slate-950 dark:to-slate-900 border-r border-orange-100 dark:border-orange-900/30 flex flex-col transition-all duration-300 z-20 shadow-xl fixed sm:relative h-full z-30 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}`}>
        <div className="h-20 flex items-center justify-center border-b border-orange-100 dark:border-orange-900/50">
           <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 shadow-[0_0_20px_rgba(249,115,22,0.7)] flex items-center justify-center text-white font-bold text-lg sm:text-xl animate-pulse">E</div>
              {sidebarOpen && <span className="text-lg sm:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-orange-600">Evai</span>}
           </div>
        </div>

        <nav className="flex-1 py-4 sm:py-6 px-2 sm:px-3 space-y-1 sm:space-y-2 overflow-y-auto">
          {navigationTabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg sm:rounded-xl transition-all duration-200 group relative overflow-hidden ${activeTab === item.id ? 'bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900/20 dark:to-orange-900/10 text-orange-600 dark:text-orange-400 shadow-lg shadow-orange-500/20 border border-orange-200 dark:border-orange-800' : 'text-slate-500 dark:text-slate-400 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 dark:hover:from-slate-800 dark:hover:to-orange-900/20'}`}
            >
              {activeTab === item.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-400 to-orange-600 rounded-r-full animate-pulse" />}
              <item.icon size={16} className={`${activeTab === item.id ? 'text-orange-500' : ''} group-hover:text-orange-500 transition-colors`} />
              {sidebarOpen && <span className="font-medium text-xs sm:text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-3 sm:p-4 border-t border-orange-100 dark:border-orange-900/50">
           <button onClick={() => setSidebarOpen(!sidebarOpen)} className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/20 text-slate-500 hover:text-orange-500 transition-colors">
              {sidebarOpen ? <ChevronDown className="rotate-90" /> : <ChevronRight />}
           </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        <header className="h-16 sm:h-20 px-4 sm:px-8 flex items-center justify-between bg-gradient-to-r from-white/90 to-orange-50/90 dark:from-slate-900/90 dark:to-orange-900/20 backdrop-blur-md border-b border-orange-100 dark:border-orange-900/30 z-10 shadow-lg">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="sm:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/20 text-slate-500 hover:text-orange-500 transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">{navigationTabs.find(i => i.id === activeTab)?.label}</h2>
              <p className="text-xs sm:text-sm text-orange-500 dark:text-orange-400 hidden sm:block font-medium">Welcome back, {user?.displayName || 'User'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-orange-800/30 text-orange-600 dark:text-orange-400 hover:scale-105 transition-transform shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40">
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-orange-400 to-orange-500 text-white border-2 border-orange-300 dark:border-orange-600 flex items-center justify-center font-bold shadow-lg shadow-orange-500/30 text-sm sm:text-base">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <button onClick={() => { setAppReady(false); }} className="text-slate-400 hover:text-red-500 transition-colors hover:scale-110 hidden sm:block" title="Logout"><LogOut size={20} /></button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
           {activeTab === 'dashboard' && <DashboardView projects={projects} tasks={tasks} team={team} user={user} isAdminAuthenticated={isAdminAuthenticated} onCreateTestData={() => createTestDataForUser(user)} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'projects' && <ProjectsView projects={projects} tasks={tasks} team={team} user={user} isAdminAuthenticated={isAdminAuthenticated} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'tasks' && <MyTasksView projects={projects} tasks={tasks} team={team} user={user} onUpdateProgress={calculateAndUpdateProjectProgress} />}
           {activeTab === 'analytics' && <AnalyticsView projects={projects} tasks={tasks} team={team} />}
           {activeTab === 'gantt' && <GanttChartView projects={projects} tasks={tasks} team={team} />}
           {activeTab === 'team' && <TeamView team={team} />}
           {activeTab === 'leaves' && <LeaveView user={user} leaves={leaves} />}
           {activeTab === 'attendance' && <AttendanceView attendance={attendance} user={user} />}
           {activeTab === 'profile' && <MemberProfileView user={user} team={team} />}
           {activeTab === 'admin' && (
             isAdminAuthenticated ? 
             <AdminView team={team} leaves={leaves} attendance={attendance} projects={projects} tasks={tasks} user={user} onAdminLogout={() => setIsAdminAuthenticated(false)} /> :
             <AdminLogin onLogin={handleAdminLogin} credentials={adminCredentials} setCredentials={setAdminCredentials} />
           )}
           {activeTab === 'notes' && <NotesView user={user} />}
           {activeTab === 'settings' && <SettingsView isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} onLogout={() => setAppReady(false)} />}
        </div>
      </main>
    </div>
  );
}

// --- Sub-Views ---

const AnalyticsView = ({ projects, tasks, team }) => {
  const [timeRange, setTimeRange] = useState('all');
  const [_selectedProject, _setSelectedProject] = useState(null);

  // Calculate analytics data - move useMemo to top to avoid hook order issues
  const analyticsData = useMemo(() => {
    // Error boundary - check if data exists inside useMemo
    if (!projects || !tasks || !team) {
      return {
        projectStats: { total: 0, active: 0, completed: 0, onHold: 0, totalProgress: 0 },
        taskStats: { total: 0, completed: 0, inProgress: 0, todo: 0 },
        teamStats: { total: 0, active: 0 },
        productivityData: [],
        projectDistribution: []
      };
    }
    
    console.log('AnalyticsView - Calculating analytics data...');
    
    try {
      // Ensure we have arrays to work with
      const projectsArray = Array.isArray(projects) ? projects : [];
      const tasksArray = Array.isArray(tasks) ? tasks : [];
      const teamArray = Array.isArray(team) ? team : [];
      
      // Project statistics
      const projectStats = {
        total: projectsArray.length,
        active: projectsArray.filter(p => p.status === 'Active').length,
        completed: projectsArray.filter(p => p.status === 'Completed').length,
        onHold: projectsArray.filter(p => p.status === 'On Hold').length,
        totalProgress: projectsArray.length > 0 ? projectsArray.reduce((sum, p) => sum + (p.progress || 0), 0) / projectsArray.length : 0
      };

      // Task statistics
      const taskStats = {
        total: tasksArray.length,
        todo: tasksArray.filter(t => t.status === 'To Do').length,
        inProgress: tasksArray.filter(t => t.status === 'In Progress').length,
        readyForApproval: tasksArray.filter(t => t.status === 'Ready for Approval').length,
        completed: tasksArray.filter(t => t.status === 'Completed').length
      };

      // Priority distribution
      const priorityData = [
        { name: 'High', value: tasksArray.filter(t => t.priority === 'High').length, color: '#EF4444' },
        { name: 'Medium', value: tasksArray.filter(t => t.priority === 'Medium').length, color: '#F59E0B' },
        { name: 'Low', value: tasksArray.filter(t => t.priority === 'Low').length, color: '#10B981' }
      ];

      // Project progress data
      const projectProgressData = projectsArray.map(project => ({
        name: project.title ? (project.title.length > 15 ? project.title.substring(0, 15) + '...' : project.title) : 'Untitled Project',
        progress: project.progress || 0,
        status: project.status || 'Unknown',
        tasks: tasksArray.filter(t => t.projectId === project.id).length
      }));

      // Team performance data
      const teamPerformance = teamArray.map(member => {
        const memberTasks = tasksArray.filter(t => t.assignedTo === member.name);
        const completedTasks = memberTasks.filter(t => t.status === 'Completed');
        return {
          name: member.name || 'Unknown Member',
          total: memberTasks.length,
          completed: completedTasks.length,
          completionRate: memberTasks.length > 0 ? (completedTasks.length / memberTasks.length * 100).toFixed(1) : 0
        };
      }).filter(member => member.total > 0);

      console.log('AnalyticsView - Data calculated:', { 
        projectStats, 
        taskStats, 
        priorityDataCount: priorityData.length,
        projectProgressCount: projectProgressData.length,
        teamPerformanceCount: teamPerformance.length
      });

      return {
        projectStats,
        taskStats,
        priorityData,
        projectProgressData,
        teamPerformance
      };
    } catch (error) {
      console.error('AnalyticsView - Error calculating data:', error);
      return {
        projectStats: { total: 0, active: 0, completed: 0, onHold: 0, totalProgress: 0 },
        taskStats: { total: 0, todo: 0, inProgress: 0, readyForApproval: 0, completed: 0 },
        priorityData: [
          { name: 'High', value: 0, color: '#EF4444' },
          { name: 'Medium', value: 0, color: '#F59E0B' },
          { name: 'Low', value: 0, color: '#10B981' }
        ],
        projectProgressData: [],
        teamPerformance: []
      };
    }
  }, [projects, tasks, team]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Analytics Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400">Comprehensive insights into project performance and team productivity</p>
        </div>
        <div className="flex gap-3">
          <select 
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
            <option value="365">Last Year</option>
          </select>
        </div>
      </div>

      {/* Stats Cards Section - Using same layout as Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Projects" value={analyticsData.projectStats.total} icon={FolderKanban} color="orange" />
        <StatsCard title="Total Tasks" value={analyticsData.taskStats.total} icon={CheckSquare} color="red" />
        <StatsCard title="Team Members" value={team.length} icon={Users} color="blue" />
        <StatsCard title="Avg Progress" value={`${analyticsData.projectStats.totalProgress.toFixed(1)}%`} icon={BarChart} color="green" />
      </div>

      {/* Charts Section - Using same layout as Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[400px]">
        <Card className="xl:col-span-2 p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Progress Overview</h3>
            <div className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">All Projects</div>
          </div>
          <div className="flex-1 w-full min-h-0">
            {analyticsData.projectProgressData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={analyticsData.projectProgressData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                  <XAxis dataKey="name" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} cursor={{fill: 'transparent'}}/>
                  <Bar dataKey="progress" fill="url(#orangeGradient)" radius={[4, 4, 0, 0]} barSize={40} />
                  <defs>
                    <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F97316" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#EA580C" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                </RechartsBarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <BarChart size={48} className="mx-auto mb-4 text-slate-300" />
                  <p>No project data available</p>
                </div>
              </div>
            )}
          </div>
        </Card>
        
        <Card className="p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Task Priority</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
            {analyticsData.priorityData.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={analyticsData.priorityData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                    {analyticsData.priorityData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-slate-400 text-xl">📊</span>
                  </div>
                  <p>No priority data available</p>
                </div>
              </div>
            )}
          </div>
          <div className="text-center mt-4 text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-full">
            {analyticsData.taskStats.total} Total Tasks
          </div>
        </Card>
      </div>

      {/* Additional Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Team Performance</h3>
          </div>
          {analyticsData.teamPerformance.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <RechartsBarChart data={analyticsData.teamPerformance} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                <XAxis type="number" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="completed" fill="#10B981" radius={[0, 4, 4, 0]} />
                <Bar dataKey="total" fill="#F59E0B" radius={[0, 4, 4, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Users size={48} className="mx-auto mb-4 text-slate-300" />
                <p>No team performance data available</p>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Task Status Breakdown</h3>
          </div>
          {analyticsData.taskStats.total > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">To Do</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.todo}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.todo / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">In Progress</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.inProgress}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.inProgress / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Ready for Approval</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.readyForApproval}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.readyForApproval / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Completed</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-slate-800 dark:text-white">{analyticsData.taskStats.completed}</span>
                  <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${(analyticsData.taskStats.completed / analyticsData.taskStats.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">
              <div className="text-center">
                <CheckSquare size={48} className="mx-auto mb-4 text-slate-300" />
                <p>No task status data available</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Detailed Project Table */}
      <Card className="p-6 border-2 border-orange-100 dark:border-orange-900/30">
        <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent mb-4">Project Details</h3>
        {projects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Project</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Status</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Progress</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Tasks</th>
                  <th className="pb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Project Head</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(project => {
                  const projectTasks = tasks.filter(t => t.projectId === project.id);
                  const completedTasks = projectTasks.filter(t => t.status === 'Completed');
                  
                  return (
                    <tr key={project.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <td className="py-3">
                        <div>
                          <p className="font-medium text-slate-800 dark:text-white">{project.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{project.description?.substring(0, 50)}...</p>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          project.status === 'Active' ? 'bg-green-100 text-green-600' :
                          project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                          'bg-red-100 text-red-600'
                        }`}>
                          {project.status}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                            <div 
                              className="bg-orange-500 h-2 rounded-full" 
                              style={{ width: `${project.progress || 0}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-slate-600 dark:text-slate-400">{project.progress || 0}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {completedTasks.length}/{projectTasks.length}
                        </span>
                      </td>
                      <td className="py-3">
                        {project.projectHead ? (
                          <span className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                            {project.projectHead}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">Not assigned</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <FolderKanban size={48} className="mx-auto mb-4 text-slate-300" />
              <p>No projects available</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

const MyTasksView = ({ projects, tasks, team, user, onUpdateProgress }) => {
  const userName = user?.displayName || '';
  
  // Filter tasks assigned to the member (including subtasks)
  const memberTasks = tasks.filter(task => {
    const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
    const memberName = userName?.toString().trim().toLowerCase();
    const mainTaskMatches = taskAssigned === memberName;
    
    // Also include tasks where member has assigned subtasks
    const hasSubtaskAssignment = task.subtasks?.some(subtask => {
      const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
      return subtaskAssigned === memberName;
    });
    
    return mainTaskMatches || hasSubtaskAssignment;
  });

  // Group tasks by project
  const tasksByProject = memberTasks.reduce((acc, task) => {
    const project = projects.find(p => p.id === task.projectId);
    const projectName = project?.title || 'Unknown Project';
    if (!acc[projectName]) {
      acc[projectName] = {
        project: project,
        tasks: []
      };
    }
    acc[projectName].tasks.push(task);
    return acc;
  }, {});

  // Task status counts
  const taskStats = {
    total: memberTasks.length,
    todo: memberTasks.filter(t => t.status === 'To Do').length,
    inProgress: memberTasks.filter(t => t.status === 'In Progress').length,
    readyForApproval: memberTasks.filter(t => t.status === 'Ready for Approval').length,
    completed: memberTasks.filter(t => t.status === 'Completed').length
  };


  // Update progress when tasks change
  useEffect(() => {
    if (tasks.length > 0 && onUpdateProgress) {
      onUpdateProgress();
    }
  }, [tasks.length, onUpdateProgress]);

  const handleStatusChange = async (taskId, newStatus) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { 
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    
    // Update project progress after task status change
    setTimeout(() => onUpdateProgress(), 500);
  };

  const updateSubtask = async (task, subtaskIndex, newStatus) => {
    const updatedSubtasks = [...(task.subtasks || [])];
    updatedSubtasks[subtaskIndex].done = newStatus;
    const doneCount = updatedSubtasks.filter(s => s.done).length;
    const isTaskDone = doneCount === updatedSubtasks.length && updatedSubtasks.length > 0;
    
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { 
      subtasks: updatedSubtasks, 
      status: isTaskDone ? 'Completed' : 'In Progress' 
    });
    
    // Update project progress after subtask change
    setTimeout(() => onUpdateProgress(), 500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">My Tasks</h1>
        <p className="text-slate-600 dark:text-slate-400">All tasks assigned to you across all projects</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="text-2xl font-bold text-slate-800 dark:text-white">{taskStats.total}</div>
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Tasks</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-xl shadow-sm border border-orange-200 dark:border-orange-800">
          <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{taskStats.todo}</div>
          <div className="text-sm text-orange-600 dark:text-orange-400">To Do</div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl shadow-sm border border-blue-200 dark:border-blue-800">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{taskStats.inProgress}</div>
          <div className="text-sm text-blue-600 dark:text-blue-400">In Progress</div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl shadow-sm border border-yellow-200 dark:border-yellow-800">
          <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{taskStats.readyForApproval}</div>
          <div className="text-sm text-yellow-600 dark:text-yellow-400">Ready for Approval</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl shadow-sm border border-green-200 dark:border-green-800">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{taskStats.completed}</div>
          <div className="text-sm text-green-600 dark:text-green-400">Completed</div>
        </div>
      </div>

      {/* Tasks by Project */}
      {Object.keys(tasksByProject).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(tasksByProject).map(([projectName, projectData]) => (
            <Card key={projectName} className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <FolderKanban className="text-orange-500" size={20} />
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{projectName}</h3>
                <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-medium">
                  {projectData.tasks.length} tasks
                </span>
              </div>
              
              <div className="space-y-4">
                {projectData.tasks.map(task => {
                  const project = projects.find(p => p.id === task.projectId);
                  const _assignee = team.find(m => m.name === task.assignedTo);
                  const canChangeStatus = task.assignedTo === userName;
                  
                  return (
                    <Card key={task.id} className={`border-l-4 ${
                      task.status === 'Completed' ? 'border-l-green-500' :
                      task.status === 'Ready for Approval' ? 'border-l-yellow-500' :
                      'border-l-orange-500'
                    }`}>
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-semibold text-slate-800 dark:text-white mb-2 ${
                              task.status === 'Completed' ? 'line-through text-slate-400' : ''
                            }`}>
                              {task.title}
                            </h4>
                            
                            <div className="flex items-center gap-3 mb-3 text-xs text-slate-500">
                              <span className={`px-2 py-1 rounded-full font-medium ${
                                task.status === 'Completed' ? 'bg-green-100 text-green-600' :
                                task.status === 'Ready for Approval' ? 'bg-yellow-100 text-yellow-600' :
                                task.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                                task.status === 'To Do' ? 'bg-orange-100 text-orange-600' :
                                'bg-slate-100 text-slate-600'
                              }`}>
                                {task.status}
                              </span>
                              <span className={`px-2 py-1 rounded-full ${
                                task.priority === 'High' ? 'bg-red-100 text-red-600' :
                                task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                                'bg-green-100 text-green-600'
                              }`}>
                                {task.priority}
                              </span>
                              {project?.deadline && (
                                <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>
                              )}
                            </div>

                            {/* Subtasks */}
                            {task.subtasks && task.subtasks.length > 0 && (
                              <div className="space-y-2 mb-3">
                                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">Subtasks:</div>
                                {task.subtasks.map((subtask, idx) => {
                                  const subMember = team.find(m => m.name === subtask.assignedTo);
                                  const isMySubtask = subtask.assignedTo === userName;
                                  
                                  return (
                                    <div key={subtask.id} className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 p-2 rounded">
                                      <div className="flex items-center gap-2 text-sm">
                                        {isMySubtask && (
                                          <button 
                                            onClick={() => updateSubtask(task, idx, !subtask.done)}
                                            className={`w-4 h-4 rounded border flex items-center justify-center ${
                                              subtask.done ? 'bg-orange-500 border-orange-500' : 'border-slate-300'
                                            }`}
                                          >
                                            {subtask.done && <CheckCircle2 size={12} className="text-white" />}
                                          </button>
                                        )}
                                        <span className={subtask.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>
                                          {subtask.title}
                                        </span>
                                      </div>
                                      {subMember && (
                                        <div className="flex items-center gap-1 text-xs text-slate-400">
                                          <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px]">
                                            {subMember.avatar}
                                          </div>
                                          <span>{subMember.name.split(' ')[0]}</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Status Change Buttons */}
                            {canChangeStatus && (
                              <div className="flex gap-2">
                                {task.status === 'To Do' && (
                                  <button 
                                    onClick={() => handleStatusChange(task.id, 'In Progress')}
                                    className="text-xs bg-blue-100 text-blue-600 px-3 py-1 rounded hover:bg-blue-200 transition-colors"
                                  >
                                    Start Task
                                  </button>
                                )}
                                {task.status === 'In Progress' && (
                                  <button 
                                    onClick={() => handleStatusChange(task.id, 'Ready for Approval')}
                                    className="text-xs bg-yellow-100 text-yellow-600 px-3 py-1 rounded hover:bg-yellow-200 transition-colors"
                                  >
                                    Mark Ready
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <CheckSquare size={48} className="mx-auto mb-4 text-slate-300" />
          <h3 className="text-xl font-semibold text-slate-600 dark:text-slate-400 mb-2">No tasks assigned</h3>
          <p className="text-slate-500 dark:text-slate-500">You don't have any tasks assigned to you yet.</p>
        </div>
      )}
    </div>
  );
};

const DashboardView = ({ projects, tasks, team, user, isAdminAuthenticated, onUpdateProgress }) => {
  // Filter data based on user role
  const isMember = !isAdminAuthenticated;
  const userName = user?.displayName || '';
  
  // For members, filter projects where they are assigned via tasks or subtasks
  const memberProjects = isMember ? 
    projects.filter(project => 
      tasks.some(task => {
        // Check main task assignment
        const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
        const memberName = userName?.toString().trim().toLowerCase();
        const mainTaskMatches = taskAssigned === memberName;
        
        // Check subtask assignments
        const hasSubtaskAssignment = task.subtasks?.some(subtask => {
          const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
          return subtaskAssigned === memberName;
        });
        
        return (mainTaskMatches || hasSubtaskAssignment) && task.projectId === project.id;
      })
    ) : projects;
  
  // For members, filter only their assigned tasks (including tasks with assigned subtasks)
  const memberTasks = isMember ? 
    tasks.filter(task => {
      const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
      const memberName = userName?.toString().trim().toLowerCase();
      const mainTaskMatches = taskAssigned === memberName;
      
      // Also include tasks where member has assigned subtasks
      const hasSubtaskAssignment = task.subtasks?.some(subtask => {
        const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
        return subtaskAssigned === memberName;
      });
      
      return mainTaskMatches || hasSubtaskAssignment;
    }) : tasks;
  
  const activeProjects = memberProjects.filter(p => p.status !== 'Completed').length;
  const completedProjects = memberProjects.filter(p => p.status === 'Completed').length;
  const pendingTasks = memberTasks.filter(t => t.status !== 'Done' && t.status !== 'Completed').length;
  const projectStatusData = [{ name: 'Active', value: activeProjects, color: '#F97316' }, { name: 'Completed', value: completedProjects, color: '#22C55E' }];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{isMember ? 'My Dashboard' : 'Dashboard'}</h1>
          <p className="text-slate-600 dark:text-slate-400">{isMember ? 'Your personal project and task overview' : 'Complete overview of all projects and tasks'}</p>
        </div>
        {!isMember && (
          <button 
            onClick={onUpdateProgress}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
          >
            <BarChart size={16} />
            Update Progress
          </button>
        )}
      </div>
      
      {/* Stats Cards Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title={isMember ? "My Projects" : "Total Projects"} value={memberProjects.length} icon={FolderKanban} color="orange" />
        <StatsCard title={isMember ? "My Tasks" : "Pending Tasks"} value={pendingTasks} icon={CheckCircle2} color="red" />
        {!isMember && <StatsCard title="Team Members" value={team.length} icon={Users} color="blue" />}
        <StatsCard title="Efficiency" value={`${tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'Done' || t.status === 'Completed').length / tasks.length) * 100) : 0}%`} icon={BarChart} color="green" />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[400px]">
        <Card className="xl:col-span-2 p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Project Analytics</h3>
            <div className="text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-full">Top 5 Projects</div>
          </div>
          <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%">
               <RechartsBarChart data={memberProjects.slice(0, 5)} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#F97316" />
                 <XAxis dataKey="title" stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#F97316" fontSize={12} tickLine={false} axisLine={false} />
                 <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} cursor={{fill: 'transparent'}}/>
                 <Bar dataKey="progress" fill="url(#orangeGradient)" radius={[4, 4, 0, 0]} barSize={40} />
                 <defs>
                   <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="0%" stopColor="#F97316" stopOpacity={1}/>
                     <stop offset="100%" stopColor="#EA580C" stopOpacity={0.8}/>
                   </linearGradient>
                 </defs>
               </RechartsBarChart>
             </ResponsiveContainer>
          </div>
        </Card>
        
        <Card className="p-6 flex flex-col border-2 border-orange-100 dark:border-orange-900/30">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-orange-600 dark:from-white dark:to-orange-400 bg-clip-text text-transparent">Status Distribution</h3>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={projectStatusData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" cx="50%" cy="50%">
                   {projectStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                 </Pie>
                 <RechartsTooltip />
                 <Legend verticalAlign="bottom" height={36}/>
               </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="text-center mt-4 text-sm text-orange-500 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-full">
            {activeProjects} Active / {projects.length} Total
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatsCard = ({ title, value, color, icon: Icon }) => {
  const colorMap = {
    orange: "bg-gradient-to-r from-orange-100 to-orange-200 text-orange-700 dark:from-orange-900/40 dark:to-orange-800/40 dark:text-orange-300 shadow-lg shadow-orange-500/20",
    red: "bg-gradient-to-r from-red-100 to-red-200 text-red-700 dark:from-red-900/40 dark:to-red-800/40 dark:text-red-300 shadow-lg shadow-red-500/20",
    blue: "bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 dark:from-blue-900/40 dark:to-blue-800/40 dark:text-blue-300 shadow-lg shadow-blue-500/20",
    green: "bg-gradient-to-r from-green-100 to-green-200 text-green-700 dark:from-green-900/40 dark:to-green-800/40 dark:text-green-300 shadow-lg shadow-green-500/20",
  };
  return (
    <Card className="p-4 sm:p-6 flex flex-col justify-between hover:-translate-y-2 transition-transform cursor-pointer group border-2 border-transparent hover:border-orange-200 dark:hover:border-orange-800">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex-1">
          <h3 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors mb-2 sm:mb-3">{title}</h3>
          <h3 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white group-hover:text-orange-500 transition-colors">{value}</h3>
        </div>
        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${colorMap[color]} group-hover:scale-110 transition-transform shadow-xl`}>
          {Icon ? (
            <div className="text-white flex items-center justify-center">
              <Icon size={24} strokeWidth={2} />
            </div>
          ) : (
            <div className="text-white font-bold text-lg">📊</div>
          )}
        </div>
      </div>
    </Card>
  );
};

const ProjectsView = ({ projects, tasks, team, user, isAdminAuthenticated, onUpdateProgress }) => {
  // All React hooks must be called before any early returns
  const [viewMode, setViewMode] = useState('grid');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
  const [isEditMode, setIsEditMode] = useState(false);
  const [editProject, setEditProject] = useState({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
  const [newTask, setNewTask] = useState({ title: '', assignedTo: '', priority: 'Medium' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');

  // Handle project completion/rejection
  const handleProjectCompletion = async (projectId, action) => {
    try {
      const status = action === 'approve' ? 'Completed' : 'Rejected';
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', projectId), {
        status: status,
        completedAt: action === 'approve' ? serverTimestamp() : null,
        completedBy: user?.displayName || user?.email || 'Admin',
        updatedAt: serverTimestamp()
      });
      
      console.log(`Project ${action}d successfully`);
    } catch (error) {
      console.error('Error updating project status:', error);
    }
  };

  // Check if user can approve/reject project (admin or project head)
  const canManageProject = (project) => {
    if (isAdminAuthenticated) return true;
    return project.projectHead === user?.displayName || project.projectHead === user?.email;
  };

  // Handle project editing
  const handleEditProject = () => {
    console.log('Edit Project clicked');
    console.log('Selected Project:', selectedProject);
    console.log('Is Admin:', isAdminAuthenticated);
    console.log('User:', user?.displayName);
    
    if (selectedProject) {
      console.log('Setting edit project data...');
      setEditProject({
        title: selectedProject.title || '',
        desc: selectedProject.description || '',
        priority: selectedProject.priority || 'Medium',
        deadline: selectedProject.deadline || '',
        projectHead: selectedProject.projectHead || ''
      });
      console.log('Setting edit mode to true...');
      setIsEditMode(true);
    } else {
      console.log('No selected project found');
    }
  };

  // Handle project update
  const handleUpdateProject = async () => {
    if (!selectedProject || !editProject.title) return;
    
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'projects', selectedProject.id), {
        title: editProject.title,
        description: editProject.desc,
        priority: editProject.priority,
        deadline: editProject.deadline,
        projectHead: editProject.projectHead,
        updatedAt: serverTimestamp()
      });
      
      setIsEditMode(false);
      console.log('Project updated successfully');
    } catch (error) {
      console.error('Error updating project:', error);
    }
  };

  // Handle project export to Excel/CSV
  const handleExportProject = () => {
    if (!selectedProject) return;
    
    const projectTasks = tasks.filter(task => task.projectId === selectedProject.id);
    const completedTasks = projectTasks.filter(task => task.status === 'Done' || task.status === 'Completed').length;
    
    // Create CSV content
    let csvContent = '\ufeff'; // UTF-8 BOM for Excel
    
    // Project Information Section
    csvContent += 'PROJECT REPORT\n';
    csvContent += `Project Name,${selectedProject.title || 'N/A'}\n`;
    csvContent += `Description,"${(selectedProject.description || 'N/A').replace(/"/g, '""')}"\n`;
    csvContent += `Status,${selectedProject.status || 'N/A'}\n`;
    csvContent += `Priority,${selectedProject.priority || 'N/A'}\n`;
    csvContent += `Deadline,${selectedProject.deadline || 'N/A'}\n`;
    csvContent += `Project Head,${selectedProject.projectHead || 'N/A'}\n`;
    csvContent += `Progress,${selectedProject.progress || 0}%\n`;
    csvContent += `Created Date,${selectedProject.createdAt?.toDate?.().toLocaleDateString() || 'N/A'}\n`;
    csvContent += `Completed Date,${selectedProject.completedAt?.toDate?.().toLocaleDateString() || 'N/A'}\n\n`;
    
    // Task Statistics Section
    csvContent += 'TASK STATISTICS\n';
    csvContent += `Total Tasks,${projectTasks.length}\n`;
    csvContent += `Completed Tasks,${completedTasks}\n`;
    csvContent += `In Progress Tasks,${projectTasks.filter(task => task.status === 'In Progress').length}\n`;
    csvContent += `To Do Tasks,${projectTasks.filter(task => task.status === 'To Do').length}\n`;
    csvContent += `Completion Rate,${projectTasks.length > 0 ? Math.round((completedTasks / projectTasks.length) * 100) : 0}%\n\n`;
    
    // Task List Section
    csvContent += 'TASK LIST\n';
    csvContent += 'Task Title,Status,Priority,Assigned To,Created Date,Completed Date\n';
    
    projectTasks.forEach(task => {
      const taskTitle = (task.title || '').replace(/"/g, '""');
      const assignedTo = (task.assignedTo || '').replace(/"/g, '""');
      csvContent += `"${taskTitle}",${task.status || 'N/A'},${task.priority || 'N/A'},"${assignedTo}",${task.createdAt?.toDate?.().toLocaleDateString() || 'N/A'},${task.completedAt?.toDate?.().toLocaleDateString() || 'N/A'}\n`;
    });
    
    // Create and download CSV file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `project-report-${selectedProject.title.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('Project exported to Excel successfully');
  };

  // Filter data based on user role
  const isMember = !isAdminAuthenticated;
  const userName = user?.displayName || '';

  // For members, filter projects where they are assigned via tasks or subtasks
  const memberProjects = useMemo(() => isMember ? 
    projects.filter(project => 
      tasks.some(task => {
        // Check main task assignment
        const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
        const memberName = userName?.toString().trim().toLowerCase();
        const mainTaskMatches = taskAssigned === memberName;
        
        // Check subtask assignments
        const hasSubtaskAssignment = task.subtasks?.some(subtask => {
          const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
          return subtaskAssigned === memberName;
        });
        
        return (mainTaskMatches || hasSubtaskAssignment) && task.projectId === project.id;
      })
    ) : projects, [projects, tasks, isMember, userName]);

  const filteredProjects = useMemo(() => {
    let filtered = memberProjects;
    
    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'All') {
      filtered = filtered.filter(p => p.status === filterStatus);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch(sortBy) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'progress':
          return b.progress - a.progress;
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return new Date(b.createdAt?.toDate?.() || b.createdAt) - new Date(a.createdAt?.toDate?.() || a.createdAt);
      }
    });
    
    return filtered;
  }, [memberProjects, searchTerm, filterStatus, sortBy]);

    // Error boundary - if data is not loaded yet
    if (!projects || !tasks || !team) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <FolderKanban className="text-orange-500" size={24} />
            </div>
            <p className="text-slate-600">Loading projects data...</p>
          </div>
        </div>
      );
    }

  const handleCreateProject = async () => {
    if (!newProject.title) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'projects'), {
      title: newProject.title, 
      description: newProject.desc, 
      status: 'Active', 
      progress: 0, 
      priority: newProject.priority,
      deadline: newProject.deadline,
      projectHead: newProject.projectHead,
      createdAt: serverTimestamp(), 
      createdBy: user.uid,
      teamMembers: []
    });
    setNewProject({ title: '', desc: '', priority: 'Medium', deadline: '', projectHead: '' });
    setViewMode('grid');
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !selectedProject) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tasks'), {
      projectId: selectedProject.id, 
      title: newTask.title, 
      assignedTo: newTask.assignedTo, 
      priority: newTask.priority, 
      status: 'To Do', 
      subtasks: [], 
      createdAt: serverTimestamp()
    });
    setIsTaskModalOpen(false);
    setNewTask({ title: '', assignedTo: '', priority: 'Medium' });
    
    // Update project progress after adding task
    setTimeout(() => onUpdateProgress(), 500);
  };

  const updateSubtask = async (task, subtaskIndex, newStatus) => {
    const updatedSubtasks = [...task.subtasks];
    updatedSubtasks[subtaskIndex].done = newStatus;
    const doneCount = updatedSubtasks.filter(s => s.done).length;
    const isTaskDone = doneCount === updatedSubtasks.length && updatedSubtasks.length > 0;
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { subtasks: updatedSubtasks, status: isTaskDone ? 'Done' : 'In Progress' });
    
    // Update project progress after subtask change
    setTimeout(() => onUpdateProgress(), 500);
  };
  
  const addSubtask = async (task, subtaskTitle, assignee) => {
      const _assignee = assignee || null;
      const newSub = { id: crypto.randomUUID(), title: subtaskTitle, done: false, assignedTo: _assignee };
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id), { subtasks: [...(task.subtasks || []), newSub] });
      
      // Update project progress after adding subtask
      setTimeout(() => onUpdateProgress(), 500);
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', taskId), { 
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    
    // Update project progress after task status change
    setTimeout(() => onUpdateProgress(), 500);
  };

  const projectTasks = selectedProject ? tasks.filter(t => t.projectId === selectedProject.id) : [];
  const memberProjectTasks = isMember ? 
    projectTasks.filter(task => {
      const taskAssigned = task.assignedTo?.toString().trim().toLowerCase();
      const memberName = userName?.toString().trim().toLowerCase();
      const mainTaskMatches = taskAssigned === memberName;
      
      // Also include tasks where member has assigned subtasks
      const hasSubtaskAssignment = task.subtasks?.some(subtask => {
        const subtaskAssigned = subtask.assignedTo?.toString().trim().toLowerCase();
        return subtaskAssigned === memberName;
      });
      
      return mainTaskMatches || hasSubtaskAssignment;
    }) : projectTasks;
  
  const projectStats = {
    total: memberProjects.length,
    active: memberProjects.filter(p => p.status === 'Active').length,
    completed: memberProjects.filter(p => p.status === 'Completed').length,
    onHold: memberProjects.filter(p => p.status === 'On Hold').length
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header with Stats */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {viewMode === 'detail' ? (
              <span className="flex items-center gap-2 cursor-pointer" onClick={() => setViewMode('grid')}>
                <span className="text-slate-400 hover:text-orange-500">Projects</span> <ChevronRight size={16} className="text-slate-400"/> {selectedProject.title}
              </span>
            ) : "Projects"}
          </h2>
          {viewMode === 'grid' && isAdminAuthenticated && <Button onClick={() => setViewMode('create')} icon={Plus}>New Project</Button>}
        </div>
      </div>

      {viewMode === 'create' && (
        <Card className="max-w-2xl mx-auto p-8 w-full">
            <h3 className="text-xl font-bold mb-6">Create New Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Project Title" value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} placeholder="e.g. Website Redesign" />
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={newProject.priority} onChange={e => setNewProject({...newProject, priority: e.target.value})}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <TextArea 
              label="Project Description" 
              value={newProject.desc} 
              onChange={e => setNewProject({...newProject, desc: e.target.value})} 
              placeholder="Provide a detailed description of the project, goals, scope, and requirements..." 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Project Head</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={newProject.projectHead} onChange={e => setNewProject({...newProject, projectHead: e.target.value})}>
                  <option value="">Select Project Head (Optional)</option>
                  {team.map(member => (
                    <option key={member.id} value={member.name || member.email || `User-${member.id?.slice(-4)}`}>
                      {member.name || member.email || `Unknown User (${member.id?.slice(-4)})`} {member.status !== 'Active' ? `(${member.status})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <Input label="Deadline" type="date" value={newProject.deadline} onChange={e => setNewProject({...newProject, deadline: e.target.value})} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleCreateProject}>Create Project</Button>
              <Button variant="ghost" onClick={() => setViewMode('grid')}>Cancel</Button>
            </div>
        </Card>
      )}

      {viewMode === 'grid' && (
        <div className="space-y-6">
          {/* Stats Cards - Dashboard Style */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <StatsCard title={isMember ? "My Projects" : "Total Projects"} value={projectStats.total} icon={FolderKanban} color="blue" />
            <StatsCard title="Active" value={projectStats.active} icon={CheckCircle2} color="green" />
            <StatsCard title="Completed" value={projectStats.completed} icon={CheckCircle2} color="orange" />
            <StatsCard title="On Hold" value={projectStats.onHold} icon={Clock} color="red" />
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search projects..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <select 
              className="px-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
            <select 
              className="px-4 py-2 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="createdAt">Created Date</option>
              <option value="title">Title</option>
              <option value="progress">Progress</option>
              <option value="status">Status</option>
            </select>
            <div className="flex gap-2">
              <Button 
                variant={viewMode === 'grid' ? 'primary' : 'ghost'} 
                onClick={() => setViewMode('grid')}
                className="px-3"
              >
                Grid
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'primary' : 'ghost'} 
                onClick={() => setViewMode('list')}
                className="px-3"
              >
                List
              </Button>
            </div>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProjects.length > 0 ? (
              filteredProjects.map(project => (
                <Card key={project.id} className="group relative overflow-hidden hover:shadow-[0_0_20px_rgba(249,115,22,0.15)] transition-all cursor-pointer">
                  <div onClick={() => { setSelectedProject(project); setViewMode('detail'); }} className="p-6">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-2">
                          <div className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${
                            project.status === 'Active' ? 'bg-green-100 text-green-600' :
                            project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {project.status}
                          </div>
                          {project.priority && (
                            <div className={`px-2 py-1 rounded text-xs font-medium ${
                              project.priority === 'High' ? 'bg-red-100 text-red-600' :
                              project.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-green-100 text-green-600'
                            }`}>
                              {project.priority}
                            </div>
                          )}
                        </div>
                        <MoreVertical size={16} className="text-slate-400" />
                     </div>
                     <h3 className="text-xl font-bold mb-2 group-hover:text-orange-500 transition-colors">{project.title}</h3>
                     <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2">{project.description || "No description provided."}</p>
                     
                     {project.projectHead && (
                       <div className="flex items-center gap-2 mb-3">
                         <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                           <User size={12} className="text-orange-600 dark:text-orange-400" />
                         </div>
                         <div className="flex items-center gap-1">
                           <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Project Head:</span>
                           <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">{project.projectHead}</span>
                         </div>
                       </div>
                     )}
                     
                     <div className="space-y-3">
                        <div className="flex justify-between text-xs text-slate-500 font-medium">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-500" style={{width: `${project.progress}%`}}></div>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Tasks: {tasks.filter(t => t.projectId === project.id).length}</span>
                          {project.deadline && <span>Due: {new Date(project.deadline).toLocaleDateString()}</span>}
                        </div>
                        
                        {/* Project Completion Buttons */}
                        {canManageProject(project) && project.status === 'Active' && (
                          <div className="flex gap-2 mt-4">
                            <button
                              onClick={() => handleProjectCompletion(project.id, 'approve')}
                              className="flex-1 px-3 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-1"
                            >
                              <CheckCircle2 size={14} />
                              Complete
                            </button>
                            <button
                              onClick={() => handleProjectCompletion(project.id, 'reject')}
                              className="flex-1 px-3 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1"
                            >
                              <X size={14} />
                              Reject
                            </button>
                          </div>
                        )}
                        
                        {/* Project Status Badge */}
                        {project.status !== 'Active' && (
                          <div className="mt-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              project.status === 'Completed' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : project.status === 'Rejected'
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
                            }`}>
                              {project.status === 'Completed' && '✅ Completed'}
                              {project.status === 'Rejected' && '❌ Rejected'}
                              {project.status !== 'Completed' && project.status !== 'Rejected' && project.status}
                            </span>
                            {project.completedBy && (
                              <p className="text-xs text-slate-500 mt-1">
                                by {project.completedBy} on {project.completedAt?.toDate?.().toLocaleDateString() || 'Recently'}
                              </p>
                            )}
                          </div>
                        )}
                     </div>
                  </div>
                  <div className="px-6 pb-4">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="w-full text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20"
                      onClick={(e) => { e.stopPropagation(); setSelectedProject(project); setViewMode('detail'); }}
                    >
                      View Tasks & Details →
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <FolderKanban size={48} className="mb-4 opacity-50" />
                <p>{isMember ? "No projects assigned to you yet." : "No projects found matching your criteria."}</p>
                <p className="text-sm mt-2">{isMember ? "Ask your admin to assign you to some projects." : "Try adjusting your search or filters"}</p>
              </div>
            )}
          </div>
          
          {/* Recent Tasks Overview */}
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">{isMember ? "My Recent Tasks" : "Recent Tasks Across All Projects"}</h3>
            <div className="space-y-3">
              {memberProjectTasks.slice(0, 5).map(task => {
                const project = projects.find(p => p.id === task.projectId);
                const assignee = team.find(m => m.name === task.assignedTo);
                return (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        task.status === 'Completed' ? 'bg-green-500' :
                        task.status === 'Ready for Approval' ? 'bg-yellow-500' :
                        task.status === 'In Progress' ? 'bg-blue-500' :
                        task.status === 'To Do' ? 'bg-orange-500' :
                        'bg-slate-500'
                      }`}></div>
                      <div>
                        <h4 className="font-medium text-sm">{task.title}</h4>
                        <p className="text-xs text-slate-500">{project?.title}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {assignee && !isMember && (
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px]">{assignee.avatar}</div>
                          {assignee.name.split(' ')[0]}
                        </div>
                      )}
                      <span className={`px-2 py-1 rounded text-xs ${
                        task.priority === 'High' ? 'bg-red-100 text-red-600' :
                        task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-green-100 text-green-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                );
              })}
              {memberProjectTasks.length === 0 && (
                <p className="text-center text-slate-400 py-4">{isMember ? "No tasks assigned to you in this project yet." : "No tasks in this project yet."}</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Project</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Progress</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Tasks</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Deadline</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredProjects.map(project => {
                const projectTasksCount = isMember ? 
                  tasks.filter(t => t.projectId === project.id && t.assignedTo === userName).length :
                  tasks.filter(t => t.projectId === project.id).length;
                return (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="p-4">
                      <div>
                        <h4 className="font-semibold">{project.title}</h4>
                        <p className="text-sm text-slate-500 line-clamp-1">{project.description}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        project.status === 'Active' ? 'bg-green-100 text-green-600' :
                        project.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full" style={{width: `${project.progress}%`}}></div>
                        </div>
                        <span className="text-sm">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm">{projectTasksCount}</td>
                    <td className="p-4 text-sm text-slate-500">
                      {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline'}
                    </td>
                    <td className="p-4">
                      <Button size="sm" onClick={() => { setSelectedProject(project); setViewMode('detail'); }}>
                        View
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {filteredProjects.length === 0 && (
                <tr><td colSpan="6" className="p-4 text-center text-slate-400">No projects found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {isEditMode && (
        <Card className="max-w-2xl mx-auto p-8 w-full">
            <h3 className="text-xl font-bold mb-6">Edit Project</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Project Title" value={editProject.title} onChange={e => setEditProject({...editProject, title: e.target.value})} placeholder="e.g. Website Redesign" />
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={editProject.priority} onChange={e => setEditProject({...editProject, priority: e.target.value})}>
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>
            <TextArea 
              label="Project Description" 
              value={editProject.desc} 
              onChange={e => setEditProject({...editProject, desc: e.target.value})} 
              placeholder="Provide a detailed description of the project, goals, scope, and requirements..." 
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="mb-3">
                <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Project Head</label>
                <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500" value={editProject.projectHead} onChange={e => setEditProject({...editProject, projectHead: e.target.value})}>
                  <option value="">Select Project Head (Optional)</option>
                  {team.map(member => (
                    <option key={member.id} value={member.name || member.email || `User-${member.id?.slice(-4)}`}>
                      {member.name || member.email || `Unknown User (${member.id?.slice(-4)})`} {member.status !== 'Active' ? `(${member.status})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <Input label="Deadline" type="date" value={editProject.deadline} onChange={e => setEditProject({...editProject, deadline: e.target.value})} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleUpdateProject}>Update Project</Button>
              <Button variant="ghost" onClick={() => setIsEditMode(false)}>Cancel</Button>
            </div>
        </Card>
      )}

      {viewMode === 'detail' && (selectedProject && (
          <div className="space-y-6">
              {/* Project Header with Stats */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <Card className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{selectedProject.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-4">{selectedProject.description || 'No description provided'}</p>
                        {selectedProject.projectHead && (
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                              <User size={12} className="text-orange-600 dark:text-orange-400" />
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Project Head:</span>
                              <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">{selectedProject.projectHead}</span>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-4 text-sm">
                          <span className={`px-3 py-1 rounded-full font-medium ${
                            selectedProject.status === 'Active' ? 'bg-green-100 text-green-600' :
                            selectedProject.status === 'Completed' ? 'bg-blue-100 text-blue-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {selectedProject.status}
                          </span>
                          {selectedProject.priority && (
                            <span className={`px-3 py-1 rounded-full font-medium ${
                              selectedProject.priority === 'High' ? 'bg-red-100 text-red-600' :
                              selectedProject.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-green-100 text-green-600'
                            }`}>
                              {selectedProject.priority} Priority
                            </span>
                          )}
                          {selectedProject.deadline && (
                            <span className="text-slate-500">
                              Due: {new Date(selectedProject.deadline).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" onClick={() => setViewMode('grid')}>
                        <X size={20} />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-500">{selectedProject.progress}%</div>
                        <div className="text-sm text-slate-500">Progress</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-500">{memberProjectTasks.length}</div>
                        <div className="text-sm text-slate-500">Total Tasks</div>
                      </div>
                      <div className="text-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
                        <div className="text-2xl font-bold text-green-500">{memberProjectTasks.filter(t => t.status === 'Completed').length}</div>
                        <div className="text-sm text-slate-500">Completed</div>
                      </div>
                    </div>
                  </Card>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-4">
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Quick Actions</h4>
                    <div className="space-y-2">
                      <Button variant="primary" icon={Plus} onClick={() => setIsTaskModalOpen(true)} className="w-full">
                        Add New Task
                      </Button>
                      <Button variant="ghost" className="w-full" onClick={handleEditProject}>
                        Edit Project
                      </Button>
                      <Button variant="ghost" className="w-full" onClick={handleExportProject}>
                        Export Report
                      </Button>
                    </div>
                  </Card>
                  
                  <Card className="p-6">
                    <h4 className="font-semibold mb-4">Task Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>To Do</span>
                        <span className="font-medium">{memberProjectTasks.filter(t => t.status === 'To Do').length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>In Progress</span>
                        <span className="font-medium">{memberProjectTasks.filter(t => t.status === 'In Progress').length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Ready for Approval</span>
                        <span className="font-medium">{memberProjectTasks.filter(t => t.status === 'Ready for Approval').length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Completed</span>
                        <span className="font-medium">{memberProjectTasks.filter(t => t.status === 'Completed').length}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Tasks Section */}
              <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                          <h3 className="text-lg font-bold">Tasks ({memberProjectTasks.length})</h3>
                          <div className="flex gap-2">
                              <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'To Do').length} To Do
                              </span>
                              <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'In Progress').length} In Progress
                              </span>
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'Ready for Approval').length} Ready
                              </span>
                              <span className="px-2 py-1 bg-green-100 text-green-600 rounded text-xs font-medium">
                                {memberProjectTasks.filter(t => t.status === 'Completed').length} Completed
                              </span>
                          </div>
                      </div>
                      {!isMember && <Button variant="primary" icon={Plus} onClick={() => setIsTaskModalOpen(true)}>Add Task</Button>}
                  </div>
                  <div className="space-y-4">
                      {memberProjectTasks.map(task => (<TaskItem 
                        key={task.id} 
                        task={task} 
                        team={team} 
                        onAddSubtask={(title, assignee) => addSubtask(task, title, assignee)} 
                        onToggleSubtask={(idx, status) => updateSubtask(task, idx, status)} 
                        onDelete={async () => await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tasks', task.id))}
                        onUpdateTaskStatus={updateTaskStatus}
                        isAdminAuthenticated={isAdminAuthenticated}
                        user={user}
                    />))}
                      {memberProjectTasks.length === 0 && <p className="text-center text-slate-400 py-10">{isMember ? "No tasks assigned to you in this project yet." : "No tasks in this project yet."}</p>}
                  </div>
              </Card>
          </div>
      ))}

      {isTaskModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
              <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg sm:text-xl font-bold">Add New Task</h3>
                      <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                  </div>
                  <Input label="Task Title" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="What needs to be done?" />
                  <div className="mb-3">
                    <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Assign To</label>
                    <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 focus:ring-2 focus:ring-orange-500 text-sm sm:text-base" value={newTask.assignedTo} onChange={e => setNewTask({...newTask, assignedTo: e.target.value})}>
                        <option value="">Unassigned</option>
                        {team.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                    </select>
                  </div>
                  <div className="mb-6">
                    <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Priority</label>
                    <div className="flex gap-2 mt-1">
                        {['Low', 'Medium', 'High'].map(p => (<button key={p} onClick={() => setNewTask({...newTask, priority: p})} className={`flex-1 py-2 rounded-lg text-xs sm:text-sm border ${newTask.priority === p ? 'border-orange-500 text-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-orange-200 dark:border-orange-700 text-slate-500'}`}>{p}</button>))}
                    </div>
                  </div>
                  <div className="flex gap-2"><Button className="flex-1 text-sm" onClick={handleCreateTask}>Add Task</Button><Button className="flex-1 text-sm" variant="ghost" onClick={() => setIsTaskModalOpen(false)}>Cancel</Button></div>
              </Card>
          </div>
      )}
    </div>
  );
};

const TaskItem = ({ task, team, onAddSubtask, onToggleSubtask, onDelete, onUpdateTaskStatus, isAdminAuthenticated, user }) => {
    const [expanded, setExpanded] = useState(false);
    const [subInput, setSubInput] = useState('');
    const [subAssignee, setSubAssignee] = useState('');
    const assignee = team.find(m => m.name === task.assignedTo);
    const handleAddSub = () => { if(!subInput) return; onAddSubtask(subInput, subAssignee); setSubInput(''); setSubAssignee(''); };

    const handleStatusChange = async (newStatus) => {
        if (onUpdateTaskStatus) {
            await onUpdateTaskStatus(task.id, newStatus);
        }
    };

    const canApprove = isAdminAuthenticated || user?.displayName === task.assignedTo;
    const needsApproval = task.status === 'Ready for Approval';
    const isCompleted = task.status === 'Completed';

    return (
        <Card className={`border-l-4 ${isCompleted ? 'border-l-green-500' : needsApproval ? 'border-l-yellow-500' : 'border-l-orange-500'}`}>
            <div className="p-4 flex items-center gap-4">
                <button onClick={() => setExpanded(!expanded)} className="text-slate-400 hover:text-orange-500">{expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}</button>
                <div className="flex-1">
                    <h4 className={`font-semibold text-slate-800 dark:text-white ${isCompleted ? 'line-through text-slate-400' : ''}`}>{task.title}</h4>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span className={`px-2 py-0.5 rounded-full font-medium ${
                            task.status === 'Completed' ? 'bg-green-100 text-green-600' :
                            task.status === 'Ready for Approval' ? 'bg-yellow-100 text-yellow-600' :
                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-600' :
                            task.status === 'To Do' ? 'bg-orange-100 text-orange-600' :
                            'bg-slate-100 text-slate-600'
                        }`}>
                            {task.status}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full ${task.priority === 'High' ? 'bg-red-100 text-red-600' : task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>{task.priority}</span>
                        {assignee && <span className="flex items-center gap-1"><div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[10px]">{assignee.avatar}</div>{assignee.name}</span>}
                        <span>{task.subtasks?.length || 0} Subtasks</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Status change buttons */}
                    {canApprove && (
                        <div className="flex gap-1">
                            {task.status === 'To Do' && (
                                <button 
                                    onClick={() => handleStatusChange('In Progress')}
                                    className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                                >
                                    Start
                                </button>
                            )}
                            {task.status === 'In Progress' && (
                                <button 
                                    onClick={() => handleStatusChange('Ready for Approval')}
                                    className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded hover:bg-yellow-200 transition-colors"
                                >
                                    Ready
                                </button>
                            )}
                            {needsApproval && (
                                <>
                                    <button 
                                        onClick={() => handleStatusChange('Completed')}
                                        className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 transition-colors"
                                    >
                                        Approve
                                    </button>
                                    <button 
                                        onClick={() => handleStatusChange('In Progress')}
                                        className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                                    >
                                        Reject
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    <button onClick={onDelete} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                </div>
            </div>
            {expanded && (
                <div className="px-10 pb-4 space-y-2 border-t border-slate-100 dark:border-slate-700/50 pt-3">
                    {task.subtasks?.map((sub, idx) => {
                        const subMember = team.find(m => m.name === sub.assignedTo);
                        return (
                            <div key={sub.id} className="flex items-center justify-between group/sub">
                                <div className="flex items-center gap-3 text-sm">
                                    <button onClick={() => onToggleSubtask(idx, !sub.done)} className={`w-4 h-4 rounded border flex items-center justify-center ${sub.done ? 'bg-orange-500 border-orange-500' : 'border-slate-300'}`}>{sub.done && <CheckCircle2 size={12} className="text-white" />}</button>
                                    <span className={sub.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>{sub.title}</span>
                                </div>
                                {subMember && <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-0.5 rounded-full"><div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-600">{subMember.avatar}</div><span>{subMember.name.split(' ')[0]}</span></div>}
                            </div>
                        );
                    })}
                    <div className="flex gap-2 mt-3 items-center">
                        <input className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500" placeholder="Add a subtask..." value={subInput} onChange={e => setSubInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSub()} />
                        <select className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-orange-500 w-32" value={subAssignee} onChange={e => setSubAssignee(e.target.value)}>
                            <option value="">Assignee</option>{team.map(m => <option key={m.id} value={m.name}>{m.name.split(' ')[0]}</option>)}
                        </select>
                        <button onClick={handleAddSub} className="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400 px-3 py-1.5 rounded text-sm font-medium hover:bg-orange-200 transition-colors">Add</button>
                    </div>
                </div>
            )}
        </Card>
    );
};

const TeamView = ({ team }) => {
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteData, setInviteData] = useState({ name: '', email: '', role: 'Member' });
    const [selectedMember, setSelectedMember] = useState(null);

    const handleInvite = async () => {
        if(!inviteData.name || !inviteData.email) return;
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'team'), {
            name: inviteData.name,
            email: inviteData.email,
            role: inviteData.role,
            avatar: inviteData.name.substring(0, 2).toUpperCase(),
            status: 'Invited',
            createdAt: serverTimestamp()
        });
        setIsInviteOpen(false);
        setInviteData({ name: '', email: '', role: 'Member' });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Team Members</h2>
                <Button icon={UserPlus} onClick={() => setIsInviteOpen(true)}>Invite Member</Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {team.map(member => (
                    <Card key={member.id} className="p-6 flex items-center gap-4 hover:border-orange-300 transition-colors cursor-pointer group">
                        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl font-bold text-slate-500 dark:text-slate-300 group-hover:bg-orange-100 group-hover:text-orange-600 transition-colors">
                            {member.avatar}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-lg">{member.name}</h3>
                            <p className="text-slate-500 text-sm">{member.role}</p>
                            <p className="text-xs text-slate-400">{member.email}</p>
                            {member.status === 'Invited' && <span className="mt-2 inline-block px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">Invited</span>}
                        </div>
                        <button
                            onClick={() => setSelectedMember(member)}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-orange-100 dark:hover:bg-orange-900/30 text-slate-600 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                            title="View Profile"
                        >
                            <User size={16} />
                        </button>
                    </Card>
                ))}
            </div>

            {isInviteOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md mx-4 sm:mx-auto p-4 sm:p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg sm:text-xl font-bold">Invite New Member</h3>
                            <button onClick={() => setIsInviteOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                        </div>
                        <Input label="Name" value={inviteData.name} onChange={e => setInviteData({...inviteData, name: e.target.value})} placeholder="Jane Doe" />
                        <Input label="Email" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} placeholder="jane@example.com" />
                        <div className="mb-4">
                            <label className="text-xs font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Role</label>
                            <select className="w-full p-2.5 rounded-lg bg-orange-50 dark:bg-slate-900 border border-orange-200 dark:border-orange-700 mt-1 text-sm sm:text-base" value={inviteData.role} onChange={e => setInviteData({...inviteData, role: e.target.value})}>
                                <option>Product Manager</option>
                                <option>Frontend Dev</option>
                                <option>Backend Dev</option>
                                <option>Designer</option>
                                <option>Member</option>
                            </select>
                        </div>
                        <Button className="w-full text-sm" onClick={handleInvite}>Send Invitation</Button>
                    </Card>
                </div>
            )}

            {/* Profile Modal */}
            {selectedMember && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                    <Card className="w-full max-w-2xl mx-4 sm:mx-auto p-6 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold">Team Member Profile</h3>
                            <button 
                                onClick={() => setSelectedMember(null)}
                                className="text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Profile Header */}
                            <div className="flex items-center gap-6 p-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                                    {selectedMember.avatar}
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{selectedMember.name}</h2>
                                    <p className="text-lg text-slate-600 dark:text-slate-400 mb-1">{selectedMember.role}</p>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                            selectedMember.status === 'Active' 
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                : selectedMember.status === 'Invited'
                                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                : 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400'
                                        }`}>
                                            {selectedMember.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                        <Mail size={18} className="text-orange-500" />
                                        Contact Information
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <Mail size={16} className="text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Email</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">{selectedMember.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <div className="w-4 h-4 bg-slate-300 dark:bg-slate-600 rounded-full"></div>
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Phone</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.phone || '+91 XXXXX XXXXX'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                        <Calendar size={18} className="text-orange-500" />
                                        Employment Details
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <Calendar size={16} className="text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Joined Date</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.joinedDate || new Date(selectedMember.createdAt?.toDate?.() || Date.now()).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                            <div className="w-4 h-4 bg-slate-300 dark:bg-slate-600 rounded-full"></div>
                                            <div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">Employee ID</p>
                                                <p className="text-sm font-medium text-slate-800 dark:text-white">
                                                    {selectedMember.employeeId || `EMP${String(selectedMember.id || '000').slice(-4).toUpperCase()}`}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Additional Details */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                    <StickyNote size={18} className="text-orange-500" />
                                    Additional Information
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Department</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.department || 'Engineering'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Location</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.location || 'Chennai, India'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Skills</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.skills || 'React, JavaScript, Node.js'}
                                        </p>
                                    </div>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Reporting To</p>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                                            {selectedMember.reportingTo || 'Project Manager'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Bio */}
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                    <FileText size={18} className="text-orange-500" />
                                    Bio
                                </h4>
                                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                        {selectedMember.bio || `Experienced ${selectedMember.role?.toLowerCase() || 'team member'} with a passion for delivering high-quality work. Collaborative team player dedicated to achieving project goals and maintaining excellent communication with stakeholders.`}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <button className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2">
                                    <Mail size={16} />
                                    Send Message
                                </button>
                                <button className="flex-1 px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2">
                                    <Edit size={16} />
                                    Edit Profile
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

const AttendanceView = ({ attendance, user }) => {
    const today = new Date().toLocaleDateString();
    // Check for an active session for this user today (no checkout time)
    const activeSession = attendance.find(a => a.userId === user?.uid && a.date === today && !a.checkOutTime);
    // Determine if user has checked in at all today (for UI feedback)
    const _hasCheckedInToday = attendance.some(a => a.userId === user?.uid && a.date === today);

    const handleAttendanceToggle = async () => {
        if (!user) return;

        if (activeSession) {
            // Check Out Logic
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'attendance', activeSession.id), {
                checkOutTime: new Date().toLocaleTimeString(),
                status: 'Completed'
            });
        } else {
            // Check In Logic - Allow multiple check-ins if previous ones are closed (or restrict to one per day if preferred, currently allows multiple sessions)
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'attendance'), {
                userId: user.uid,
                userName: user.displayName || "User",
                date: today,
                checkInTime: new Date().toLocaleTimeString(),
                checkOutTime: null,
                createdAt: serverTimestamp(),
                status: 'Working'
            });
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <Card className="p-8 text-center bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border-orange-100 dark:border-orange-900/20">
                <h2 className="text-3xl font-bold mb-2">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</h2>
                <p className="text-slate-500 mb-8">{new Date().toDateString()}</p>
                
                <button 
                    onClick={handleAttendanceToggle}
                    className={`
                        w-48 h-48 rounded-full border-8 text-xl font-bold shadow-[0_0_40px_rgba(249,115,22,0.3)] transition-all transform hover:scale-105 flex flex-col items-center justify-center
                        ${activeSession
                            ? 'border-red-500 bg-red-50 text-red-600' 
                            : 'border-green-500 bg-green-50 text-green-600'
                        }
                    `}
                >
                    <span>{activeSession ? "Check Out" : "Check In"}</span>
                    {activeSession && <span className="text-xs font-normal mt-2">Since {activeSession.checkInTime}</span>}
                </button>
                <p className="mt-4 text-slate-500">
                    {activeSession ? "You are currently working." : "You are not checked in."}
                </p>
            </Card>

            <div>
                <h3 className="text-xl font-bold mb-4">Team Attendance Log</h3>
                <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50">
                            <tr>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">User</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">In</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Out</th>
                                <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {attendance.map(log => (
                                <tr key={log.id}>
                                    <td className="p-4 text-sm">{log.date}</td>
                                    <td className="p-4 text-sm font-medium">{log.userName}</td>
                                    <td className="p-4 text-sm text-slate-500">{log.checkInTime}</td>
                                    <td className="p-4 text-sm text-slate-500">{log.checkOutTime || '--:--'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs ${log.checkOutTime ? 'bg-slate-100 text-slate-600' : 'bg-green-100 text-green-600'}`}>
                                            {log.checkOutTime ? 'Completed' : 'Working'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {attendance.length === 0 && (
                                <tr><td colSpan="5" className="p-4 text-center text-slate-400">No attendance records yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const LeaveView = ({ user, leaves }) => {
    const [request, setRequest] = useState({ type: '', from: '', to: '', reason: '' });
    
    const handleSubmit = async () => {
        if(!request.type || !request.from || !request.to) return;
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'leaves'), {
            userId: user.uid,
            userName: user.displayName,
            ...request,
            status: 'Pending',
            createdAt: serverTimestamp()
        });
        setRequest({ type: '', from: '', to: '', reason: '' });
    };

    const myLeaves = leaves.filter(l => l.userId === user?.uid);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="p-6 lg:col-span-1 h-fit">
                <h3 className="text-lg font-bold mb-4">Request Leave</h3>
                <Input label="Leave Type" value={request.type} onChange={e => setRequest({...request, type: e.target.value})} placeholder="e.g. Sick, Casual, Vacation" />
                <div className="grid grid-cols-2 gap-4">
                    <Input label="From" type="date" value={request.from} onChange={e => setRequest({...request, from: e.target.value})} />
                    <Input label="To" type="date" value={request.to} onChange={e => setRequest({...request, to: e.target.value})} />
                </div>
                <Input label="Reason" value={request.reason} onChange={e => setRequest({...request, reason: e.target.value})} placeholder="Brief explanation..." />
                <Button className="w-full mt-2" onClick={handleSubmit}>Submit Request</Button>
            </Card>

            <Card className="p-6 lg:col-span-2">
                <h3 className="text-lg font-bold mb-4">My Leave History</h3>
                <div className="space-y-4">
                    {myLeaves.map(leave => (
                        <div key={leave.id} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-800">
                            <div>
                                <h4 className="font-semibold">{leave.type}</h4>
                                <p className="text-sm text-slate-500">{leave.from} - {leave.to}</p>
                                <p className="text-xs text-slate-400 mt-1">{leave.reason}</p>
                            </div>
                            <span className={`px-3 py-1 text-sm font-medium rounded-full ${leave.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{leave.status}</span>
                        </div>
                    ))}
                    {myLeaves.length === 0 && <p className="text-center text-slate-400 text-sm py-4">No recent leave history.</p>}
                </div>
            </Card>
        </div>
    );
};

const NotesView = ({ user }) => {
    const [notes, setNotes] = useState([]);
    const [input, setInput] = useState('');
    useEffect(() => {
        if(!user) return;
        const q = query(collection(db, 'artifacts', appId, 'users', user.uid, 'notes'), orderBy('createdAt', 'desc'));
        const unsub = onSnapshot(q, snap => setNotes(snap.docs.map(d => ({id: d.id, ...d.data()}))));
        return unsub;
    }, [user]);
    const addNote = async () => {
        if(!input.trim()) return;
        await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'notes'), { content: input, createdAt: serverTimestamp() });
        setInput('');
    };
    const deleteNote = async (id) => { await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'notes', id)); };

    return (
        <div className="h-full flex flex-col max-w-3xl mx-auto">
            <Card className="p-4 mb-6">
                <textarea className="w-full bg-transparent resize-none focus:outline-none min-h-[100px] text-lg placeholder-slate-400" placeholder="Type a note here..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => {if(e.ctrlKey && e.key === 'Enter') addNote()}} />
                <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100 dark:border-slate-700"><span className="text-xs text-slate-400">Ctrl + Enter to save</span><Button onClick={addNote} size="sm">Save Note</Button></div>
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pb-4">
                {notes.map(note => (
                    <div key={note.id} className="group relative bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
                         <p className="whitespace-pre-wrap text-slate-800 dark:text-slate-200">{note.content}</p>
                         <button onClick={() => deleteNote(note.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"><Trash2 size={16} /></button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SettingsView = ({ isDarkMode, setIsDarkMode, onLogout }) => (
    <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold mb-6">Settings</h2>
        <Card className="p-6 flex items-center justify-between">
            <div><h3 className="font-semibold">Appearance</h3><p className="text-sm text-slate-500">Switch between light and dark themes</p></div>
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${isDarkMode ? 'bg-orange-500' : 'bg-slate-200'}`}><div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`} /></button>
        </Card>
        <Card className="p-6">
            <h3 className="font-semibold mb-4 text-red-500">Danger Zone</h3><p className="text-sm text-slate-500 mb-4">Logout of your session.</p><Button variant="danger" icon={LogOut} onClick={onLogout}>Logout</Button>
        </Card>
    </div>
);


const AdminView = ({ team, leaves, attendance, projects, tasks, user, onAdminLogout }) => {
    const [activeAdminTab, setActiveAdminTab] = useState('overview');
    const [_selectedMember, _setSelectedMember] = useState(null);
    
    const pendingLeaves = leaves.filter(l => l.status === 'Pending');
    const unverifiedMembers = team.filter(m => m.status === 'Invited');
    const _todayAttendance = attendance.filter(a => a.date === new Date().toLocaleDateString());
    
    const adminTabs = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'members', label: 'Member Verification', icon: Users },
        { id: 'leaves', label: 'Leave Approval', icon: CalendarDays },
        { id: 'attendance', label: 'Attendance Mgmt', icon: Clock },
        { id: 'activity', label: 'Activity Logs', icon: StickyNote }
    ];

    const handleApproveMember = async (memberId) => {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId), {
            status: 'Active',
            verifiedAt: serverTimestamp(),
            verifiedBy: user.displayName
        });
    };

    const handleRejectMember = async (memberId) => {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'team', memberId));
    };

    const handleLeaveAction = async (leaveId, action) => {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaves', leaveId), {
            status: action,
            approvedBy: user.displayName,
            approvedAt: serverTimestamp()
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold">Admin Panel</h2>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Shield size={16} />
                        <span>Administrator Access</span>
                    </div>
                    <Button variant="ghost" icon={LogOut} onClick={onAdminLogout}>
                        Logout Admin
                    </Button>
                </div>
            </div>

            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
                {adminTabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveAdminTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                            activeAdminTab === tab.id
                                ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                                : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeAdminTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatsCard title="Total Members" value={team.length} icon={Users} color="blue" />
                    <StatsCard title="Pending Verifications" value={unverifiedMembers.length} icon={Shield} color="orange" />
                    <StatsCard title="Pending Leaves" value={pendingLeaves.length} icon={CalendarDays} color="yellow" />
                    <StatsCard title="Active Projects" value={projects.filter(p => p.status === 'Active').length} icon={FolderKanban} color="green" />
                </div>
            )}

            {activeAdminTab === 'members' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Member Verification</h3>
                    <div className="space-y-4">
                        {team.map(member => (
                            <div key={member.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold">
                                        {member.avatar}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">{member.name}</h4>
                                        <p className="text-sm text-slate-500">{member.email}</p>
                                        <p className="text-xs text-slate-400">Role: {member.role}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        member.status === 'Active' 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {member.status}
                                    </span>
                                    {member.status === 'Invited' && (
                                        <>
                                            <Button 
                                                size="sm" 
                                                onClick={() => handleApproveMember(member.id)}
                                                className="bg-green-500 hover:bg-green-600"
                                            >
                                                Approve
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="danger"
                                                onClick={() => handleRejectMember(member.id)}
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        {team.length === 0 && (
                            <p className="text-center text-slate-400 py-8">No members found.</p>
                        )}
                    </div>
                </Card>
            )}

            {activeAdminTab === 'leaves' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Leave Approval</h3>
                    <div className="space-y-4">
                        {leaves.map(leave => (
                            <div key={leave.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                                <div>
                                    <h4 className="font-semibold">{leave.type} - {leave.userName}</h4>
                                    <p className="text-sm text-slate-500">{leave.from} to {leave.to}</p>
                                    <p className="text-xs text-slate-400 mt-1">{leave.reason}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        leave.status === 'Approved' 
                                            ? 'bg-green-100 text-green-700'
                                            : leave.status === 'Rejected'
                                            ? 'bg-red-100 text-red-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {leave.status}
                                    </span>
                                    {leave.status === 'Pending' && (
                                        <>
                                            <Button 
                                                size="sm" 
                                                onClick={() => handleLeaveAction(leave.id, 'Approved')}
                                                className="bg-green-500 hover:bg-green-600"
                                            >
                                                Approve
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant="danger"
                                                onClick={() => handleLeaveAction(leave.id, 'Rejected')}
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        {leaves.length === 0 && (
                            <p className="text-center text-slate-400 py-8">No leave requests found.</p>
                        )}
                    </div>
                </Card>
            )}

            {activeAdminTab === 'attendance' && (
                <Card className="p-6">
                    <h3 className="text-xl font-bold mb-4">Attendance Management</h3>
                    <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">User</th>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Check In</th>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Check Out</th>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
                                    <th className="p-4 text-xs font-semibold text-slate-500 uppercase">Duration</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {attendance.map(log => {
                                    const duration = log.checkOutTime 
                                        ? `${Math.round((new Date(`2000/01/01 ${log.checkOutTime}`) - new Date(`2000/01/01 ${log.checkInTime}`)) / 3600000)}h`
                                        : 'Active';
                                    return (
                                        <tr key={log.id}>
                                            <td className="p-4 text-sm">{log.date}</td>
                                            <td className="p-4 text-sm font-medium">{log.userName}</td>
                                            <td className="p-4 text-sm text-slate-500">{log.checkInTime}</td>
                                            <td className="p-4 text-sm text-slate-500">{log.checkOutTime || '--:--'}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded text-xs ${
                                                    log.checkOutTime 
                                                        ? 'bg-slate-100 text-slate-600' 
                                                        : 'bg-green-100 text-green-600'
                                                }`}>
                                                    {log.checkOutTime ? 'Completed' : 'Working'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-sm">{duration}</td>
                                        </tr>
                                    );
                                })}
                                {attendance.length === 0 && (
                                    <tr><td colSpan="6" className="p-4 text-center text-slate-400">No attendance records found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {activeAdminTab === 'activity' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-4">Recent Project Activity</h3>
                        <div className="space-y-3">
                            {projects.slice(0, 5).map(project => (
                                <div key={project.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{project.title}</span>
                                    <span className="text-slate-500">{project.status}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-4">Recent Task Activity</h3>
                        <div className="space-y-3">
                            {tasks.slice(0, 5).map(task => (
                                <div key={task.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium">{task.title}</span>
                                    <span className="text-slate-500">{task.status}</span>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};