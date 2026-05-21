import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  Timestamp 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, auth } from '../lib/firebase';
import { Inquiry, InquiryStatus } from '../types';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Search, 
  Filter, 
  MoreVertical,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  UserCheck,
  Trash2,
  LogOut,
  Bell,
  Menu,
  X,
  ExternalLink
} from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';

export default function AdminDashboard() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Inquiry[];
      setInquiries(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'inquiries');
    });

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (inquiryId: string, newStatus: InquiryStatus) => {
    try {
      const docRef = doc(db, 'inquiries', inquiryId);
      await updateDoc(docRef, { 
        status: newStatus,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
    }
  };

  const handleDelete = async (inquiryId: string) => {
    if (!window.confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/admin/login');
  };

  const filteredInquiries = inquiries.filter(item => {
    const matchesSearch = item.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (item.phone && item.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          item.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    { label: 'Total Inquiries', value: inquiries.length, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending', value: inquiries.filter(i => i.status === 'pending').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Contacted', value: inquiries.filter(i => i.status === 'contacted').length, icon: UserCheck, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed', value: inquiries.filter(i => i.status === 'completed').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  const getStatusBadge = (status: InquiryStatus) => {
    switch (status) {
      case 'pending': return <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-100">Pending</span>;
      case 'contacted': return <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 border border-indigo-100">Contacted</span>;
      case 'completed': return <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-100">Completed</span>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform bg-brand-navy text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-full flex-col p-6">
          <div className="mb-12 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-gold text-brand-navy">
              <LayoutDashboard className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tighter uppercase">Admin Panel</h2>
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/40">Shaikh Engineering</p>
            </div>
          </div>

          <nav className="flex-1 space-y-2">
            <button className="flex w-full items-center gap-4 rounded-xl bg-white/10 px-4 py-4 text-sm font-bold transition-all hover:bg-white/15">
              <MessageSquare className="h-5 w-5 text-brand-gold" />
              Inquiries
              {inquiries.filter(i => i.status === 'pending').length > 0 && (
                <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold">{inquiries.filter(i => i.status === 'pending').length}</span>
              )}
            </button>
            <button className="flex w-full items-center gap-4 rounded-xl px-4 py-4 text-sm font-bold text-white/50 transition-all hover:bg-white/5 hover:text-white">
              <Users className="h-5 w-5" />
              Users
            </button>
            <button className="flex w-full items-center gap-4 rounded-xl px-4 py-4 text-sm font-bold text-white/50 transition-all hover:bg-white/5 hover:text-white">
              <TrendingUp className="h-5 w-5" />
              Analytics
            </button>
          </nav>

          <button 
            onClick={handleLogout}
            className="mt-auto flex items-center gap-4 rounded-xl px-4 py-4 text-sm font-bold text-red-400 transition-all hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/80 px-8 py-6 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden">
              <Menu className="h-6 w-6 text-slate-600" />
            </button>
            <h1 className="text-2xl font-extrabold text-brand-navy">Dashboard Overview</h1>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative">
              <Bell className="h-6 w-6 text-slate-400" />
              {inquiries.filter(i => i.status === 'pending').length > 0 && (
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white" />
              )}
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="h-10 w-10 rounded-full bg-brand-navy flex items-center justify-center text-white font-bold">A</div>
              <div className="hidden md:block">
                <p className="text-xs font-bold text-brand-navy">{auth.currentUser?.email}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Main Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Stats Grid */}
          <div className="mb-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <div key={i} className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100 transition-all hover:shadow-xl hover:shadow-slate-200/50">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg">+12%</span>
                </div>
                <p className="text-3xl font-black text-brand-navy">{stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Table Controls */}
          <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search inquiries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm focus:border-brand-gold focus:outline-none transition-all"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm focus:border-brand-gold focus:outline-none transition-all appearance-none"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="contacted">Contacted</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <button className="rounded-2xl bg-brand-navy px-8 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-xl shadow-brand-navy/10 hover:bg-slate-800 transition-all">
              Export CSV
            </button>
          </div>

          {/* Table Card */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Inquirer</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Service Type</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Date & Time</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredInquiries.length > 0 ? filteredInquiries.map((inquiry) => (
                    <tr key={inquiry.id} className="group hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => setSelectedInquiry(inquiry)}>
                      <td className="px-8 py-6">
                        <div>
                          <p className="text-sm font-bold text-brand-navy">{inquiry.fullName}</p>
                          <p className="text-[11px] text-slate-400">{inquiry.email}</p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-[10px] font-bold text-brand-navy uppercase tracking-widest border border-slate-200">
                          {inquiry.subject}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-xs text-slate-500 font-medium tracking-tight">
                        {inquiry.createdAt ? format(inquiry.createdAt.toDate(), 'MMM dd, yyyy • HH:mm') : '-'}
                      </td>
                      <td className="px-8 py-6">
                        {getStatusBadge(inquiry.status)}
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(inquiry.id!, 'contacted'); }}
                            title="Mark as Contacted"
                            className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(inquiry.id!, 'completed'); }}
                            title="Mark as Completed"
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDelete(inquiry.id!); }}
                            title="Delete"
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center">
                          <div className="mb-4 rounded-full bg-slate-50 p-6">
                            <Search className="h-10 w-10 text-slate-300" />
                          </div>
                          <h3 className="text-lg font-bold text-slate-400">No inquiries found</h3>
                          <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or search terms.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {filteredInquiries.length > 0 && (
              <div className="flex items-center justify-between px-8 py-6 bg-slate-50/30 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Showing {filteredInquiries.length} results</p>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-50">Prev</button>
                  <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-50">Next</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-navy/60 backdrop-blur-md">
          <div className="w-full max-w-2xl overflow-hidden rounded-[2.5rem] bg-white shadow-2xl transition-all">
            <div className="relative h-48 bg-brand-navy p-10 text-white">
              <button 
                 onClick={() => setSelectedInquiry(null)}
                 className="absolute top-8 right-8 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex items-end gap-3 mb-2">
                <h2 className="text-4xl font-black tracking-tighter uppercase">{selectedInquiry.fullName}</h2>
                <div className="mb-1">{getStatusBadge(selectedInquiry.status)}</div>
              </div>
              <p className="text-brand-gold font-bold tracking-widest text-[10px] uppercase">{selectedInquiry.subject}</p>
            </div>
            
            <div className="p-10">
              <div className="grid grid-cols-2 gap-10 mb-10">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Contact Information</h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 group">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-brand-navy group-hover:bg-brand-navy group-hover:text-white transition-all">
                        <Mail className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-bold text-slate-600">{selectedInquiry.email}</span>
                    </div>
                    <div className="flex items-center gap-4 group">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-brand-navy group-hover:bg-brand-navy group-hover:text-white transition-all">
                        <Phone className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-bold text-slate-600">{selectedInquiry.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-4 group">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-brand-navy group-hover:bg-brand-navy group-hover:text-white transition-all">
                        <Clock className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-bold text-slate-600">
                        {selectedInquiry.createdAt ? format(selectedInquiry.createdAt.toDate(), 'MMMM dd, yyyy • HH:mm:ss') : '-'}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                   <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Inquiry Message</h4>
                   <div className="rounded-2xl bg-slate-50 p-6 border border-slate-100">
                      <p className="text-sm leading-relaxed text-slate-600 italic">"{selectedInquiry.message}"</p>
                   </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-10 border-t border-slate-100">
                 <div className="flex gap-4">
                    <button 
                      onClick={() => handleStatusChange(selectedInquiry.id!, 'pending')}
                      className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${selectedInquiry.status === 'pending' ? 'bg-amber-600 text-white shadow-xl shadow-amber-600/20' : 'bg-slate-50 text-slate-400 border border-slate-100 hover:bg-amber-50 hover:text-amber-600'}`}
                    >
                      Pending
                    </button>
                    <button 
                      onClick={() => handleStatusChange(selectedInquiry.id!, 'contacted')}
                      className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${selectedInquiry.status === 'contacted' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'bg-slate-50 text-slate-400 border border-slate-100 hover:bg-indigo-50 hover:text-indigo-600'}`}
                    >
                      Contacted
                    </button>
                    <button 
                      onClick={() => handleStatusChange(selectedInquiry.id!, 'completed')}
                      className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${selectedInquiry.status === 'completed' ? 'bg-emerald-600 text-white shadow-xl shadow-emerald-600/20' : 'bg-slate-50 text-slate-400 border border-slate-100 hover:bg-emerald-50 hover:text-emerald-600'}`}
                    >
                      Completed
                    </button>
                 </div>
                 <button 
                   onClick={() => handleDelete(selectedInquiry.id!)}
                   className="flex items-center gap-2 rounded-xl bg-red-50 px-6 py-3 text-xs font-bold uppercase tracking-widest text-red-600 transition-all hover:bg-red-600 hover:text-white"
                 >
                   <Trash2 className="h-4 w-4" />
                   Delete
                 </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
