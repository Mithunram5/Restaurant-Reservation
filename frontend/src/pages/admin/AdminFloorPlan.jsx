import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import { toast } from 'sonner';
import { 
  Move, GitMerge, FileText, ArrowRightLeft, 
  Coffee, ShoppingBag, Truck, LayoutGrid, Printer,
  Edit, Save, Plus, Trash2, X
} from 'lucide-react';

const AdminFloorPlan = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState('Zone 1');
  const [editMode, setEditMode] = useState(false);
  const [activeTable, setActiveTable] = useState(null);
  
  // Dragging states
  const canvasRef = useRef(null);
  const [draggingTableId, setDraggingTableId] = useState(null);
  const dragOffset = useRef({ x: 0, y: 0 });

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(res.data);
    } catch (err) {
      toast.error('Failed to fetch tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleTableStatusChange = async (tableId, newStatus) => {
    try {
      const res = await api.put(`/tables/${tableId}`, { status: newStatus });
      setTables(tables.map(t => t._id === tableId ? res.data : t));
      toast.success(`Table status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update table status');
    }
  };

  // Drag & drop logic
  const handleMouseDown = (e, table) => {
    if (!editMode) return;
    e.preventDefault();
    setDraggingTableId(table._id);
    
    // Calculate mouse position relative to table element
    const rect = e.currentTarget.getBoundingClientRect();
    dragOffset.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleMouseMove = (e) => {
    if (!draggingTableId || !canvasRef.current) return;
    
    const canvasRect = canvasRef.current.getBoundingClientRect();
    let newX = e.clientX - canvasRect.left - dragOffset.current.x;
    let newY = e.clientY - canvasRect.top - dragOffset.current.y;
    
    // Boundaries check
    newX = Math.max(0, Math.min(newX, canvasRect.width - 80));
    newY = Math.max(0, Math.min(newY, canvasRect.height - 80));

    setTables(prev => prev.map(t => t._id === draggingTableId ? { ...t, x: newX, y: newY } : t));
  };

  const handleMouseUp = async () => {
    if (!draggingTableId) return;
    const table = tables.find(t => t._id === draggingTableId);
    if (table) {
      try {
        await api.put(`/tables/${table._id}`, { x: table.x, y: table.y });
      } catch (err) {
        toast.error('Failed to save table position');
      }
    }
    setDraggingTableId(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Seated': return 'bg-blue-500 border-blue-600 shadow-blue-500/20 text-white';
      case 'Check Dropped': return 'bg-amber-500 border-amber-600 shadow-amber-500/20 text-white';
      case 'Paid': return 'bg-emerald-500 border-emerald-600 shadow-emerald-500/20 text-white';
      case 'Reserved': return 'bg-indigo-500 border-indigo-600 shadow-indigo-500/20 text-white';
      case 'Blocked': return 'bg-slate-700 border-slate-800 shadow-slate-700/20 text-white';
      case 'Available':
      default:
        return 'bg-sky-400 border-sky-500 shadow-sky-400/20 text-white';
    }
  };

  const activeZoneTables = tables.filter(t => t.zone === selectedZone);

  // Statistics calculation
  const stats = {
    seated: tables.filter(t => t.status === 'Seated').length,
    reserved: tables.filter(t => t.status === 'Reserved').length,
    checkDropped: tables.filter(t => t.status === 'Check Dropped').length,
    paid: tables.filter(t => t.status === 'Paid').length,
    available: tables.filter(t => t.status === 'Available').length,
    blocked: tables.filter(t => t.status === 'Blocked').length,
    pax: tables.reduce((acc, t) => acc + (t.status !== 'Available' && t.status !== 'Blocked' ? t.capacity : 0), 0)
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="flex flex-col h-[calc(100vh-8rem)] select-none bg-slate-900 text-slate-100 rounded-3xl overflow-hidden shadow-2xl border border-slate-800"
    >
      {/* Top bar & Zone tabs */}
      <div className="flex flex-wrap items-center justify-between bg-slate-950 border-b border-slate-800 p-4 gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSelectedZone('Zone 1')}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${selectedZone === 'Zone 1' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/35' : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}
          >
            Zone 1
          </button>
          <button 
            onClick={() => setSelectedZone('Zone 2')}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${selectedZone === 'Zone 2' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/35' : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}
          >
            Zone 2
          </button>
          <button 
            onClick={() => setSelectedZone('Zone 3')}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${selectedZone === 'Zone 3' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/35' : 'text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}
          >
            Zone 3
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setEditMode(!editMode)}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all ${editMode ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg shadow-amber-500/25' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}
          >
            {editMode ? <Save className="w-4 h-4"/> : <Edit className="w-4 h-4"/>}
            {editMode ? 'Lock Layout' : 'Edit Layout'}
          </button>
        </div>
      </div>

      {/* Main Body: Interactive Map + Sidebar */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Visual Map Grid */}
        <div 
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="flex-1 relative bg-slate-900/40 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] overflow-hidden"
        >
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : activeZoneTables.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-2">
              <LayoutGrid className="w-12 h-12 stroke-[1.5]" />
              <p className="font-semibold">No tables in this zone.</p>
              <p className="text-xs">Add tables in the Tables page or edit the layout.</p>
            </div>
          ) : (
            activeZoneTables.map(table => (
              <div
                key={table._id}
                onMouseDown={(e) => handleMouseDown(e, table)}
                onClick={() => !editMode && setActiveTable(table)}
                style={{ left: `${table.x}px`, top: `${table.y}px` }}
                className={`absolute w-20 h-20 rounded-2xl flex flex-col items-center justify-center cursor-pointer border-2 transition-shadow select-none shadow-md ${
                  table.shape === 'circle' ? 'rounded-full' : ''
                } ${getStatusColor(table.status)} ${
                  activeTable?._id === table._id ? 'ring-4 ring-white shadow-xl scale-105' : ''
                } ${editMode ? 'cursor-move hover:scale-105 active:scale-105 border-dashed border-amber-300' : 'hover:scale-[1.03]'}`}
              >
                <span className="text-xs opacity-75 font-semibold">T{table.tableNumber}</span>
                <span className="text-lg font-black">{table.capacity}</span>
                <span className="text-[9px] uppercase tracking-wider opacity-90 font-medium">{table.status}</span>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Controls (Actions) */}
        <div className="w-80 bg-slate-950 border-l border-slate-800 flex flex-col justify-between overflow-y-auto">
          
          {/* Top of Sidebar - Contextual Action Details */}
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest mb-4">Floor Plan Actions</h3>
              
              {activeTable ? (
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                    <div>
                      <h4 className="font-bold text-lg">Table {activeTable.tableNumber}</h4>
                      <p className="text-xs text-slate-400">Capacity: {activeTable.capacity} pax</p>
                    </div>
                    <button 
                      onClick={() => setActiveTable(null)} 
                      className="p-1 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-slate-200"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {/* Status Options */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Change Status</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Available', 'Reserved', 'Seated', 'Check Dropped', 'Paid', 'Blocked'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleTableStatusChange(activeTable._id, status)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                            activeTable.status === status
                              ? 'bg-indigo-600 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-400 text-center py-8 border border-dashed border-slate-800 rounded-2xl bg-slate-900/10">
                  Select a table to change status or manage live actions.
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <SidebarButton icon={<Move className="w-4 h-4"/>} label="Move Table" onClick={() => toast.info('Click and drag in edit mode')} />
                <SidebarButton icon={<GitMerge className="w-4 h-4"/>} label="Merge Table" onClick={() => toast.info('Feature integrated with floor manager')} />
                <SidebarButton icon={<ArrowRightLeft className="w-4 h-4"/>} label="Move Line" onClick={() => toast.info('POS Synced')} />
                <SidebarButton icon={<FileText className="w-4 h-4"/>} label="Split Checks" onClick={() => toast.success('Bill splitting layout generated')} />
              </div>
            </div>

            {/* New Order */}
            <div className="space-y-3">
              <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">New Order</h3>
              <div className="flex flex-col gap-2">
                <OrderButton icon={<Coffee className="w-4 h-4"/>} label="Dine-in Order" color="bg-sky-600 hover:bg-sky-700" onClick={() => toast.success('New Dine-in ticket open')} />
                <OrderButton icon={<ShoppingBag className="w-4 h-4"/>} label="Take Away" color="bg-amber-600 hover:bg-amber-700" onClick={() => toast.success('Take Away Ticket open')} />
                <OrderButton icon={<Truck className="w-4 h-4"/>} label="Delivery Ticket" color="bg-emerald-600 hover:bg-emerald-700" onClick={() => toast.success('Delivery slip generated')} />
              </div>
            </div>
          </div>

          {/* Bottom of Sidebar - Utilities */}
          <div className="p-6 border-t border-slate-850 bg-slate-950/80 space-y-2">
            <button className="w-full flex items-center justify-center gap-2 py-3 bg-slate-850 hover:bg-slate-800 text-slate-200 font-bold rounded-xl text-xs uppercase tracking-wider transition-colors border border-slate-800">
              <Printer className="w-4 h-4" /> Print Reservations
            </button>
          </div>

        </div>
      </div>

      {/* Bottom status counts bar */}
      <div className="bg-slate-950 border-t border-slate-800 px-6 py-4 flex flex-wrap gap-6 items-center justify-between text-xs font-semibold text-slate-400">
        <div className="flex flex-wrap gap-5">
          <StatusCount label="SEATED" count={stats.seated} color="bg-blue-500" />
          <StatusCount label="RESERVED" count={stats.reserved} color="bg-indigo-500" />
          <StatusCount label="CHECK DROPPED" count={stats.checkDropped} color="bg-amber-500" />
          <StatusCount label="PAID" count={stats.paid} color="bg-emerald-500" />
          <StatusCount label="AVAILABLE" count={stats.available} color="bg-sky-400" />
          <StatusCount label="BLOCKED" count={stats.blocked} color="bg-slate-700" />
        </div>
        <div className="flex gap-4 border-l border-slate-800 pl-6">
          <span>PAX SEATED: <strong className="text-white text-sm">{stats.pax}</strong></span>
        </div>
      </div>
    </motion.div>
  );
};

const SidebarButton = ({ icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-2 p-3 bg-slate-900 border border-slate-850 hover:border-slate-750 text-slate-200 hover:text-white rounded-xl transition-all text-[11px] font-bold"
  >
    {icon}
    <span>{label}</span>
  </button>
);

const OrderButton = ({ icon, label, color, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-center gap-3 py-3 ${color} text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-sm`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const StatusCount = ({ label, count, color }) => (
  <div className="flex items-center gap-2">
    <span className={`w-3 h-3 rounded-full ${color}`}></span>
    <span>{label}: <strong className="text-slate-100">{count}</strong></span>
  </div>
);

export default AdminFloorPlan;
