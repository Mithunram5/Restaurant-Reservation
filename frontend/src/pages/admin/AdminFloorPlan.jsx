import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../../utils/api';
import { RefreshCw, Map, Armchair, Sparkles, Users, LayoutGrid, Move, Info } from 'lucide-react';

const sampleTables = [
  { _id: '1', tableNumber: '1', capacity: 2, status: 'Available', zone: 'Main Dining', x: 80, y: 80, shape: 'circle' },
  { _id: '2', tableNumber: '3', capacity: 4, status: 'Reserved', zone: 'Main Dining', x: 220, y: 120, shape: 'square' },
  { _id: '3', tableNumber: '8', capacity: 6, status: 'Seated', zone: 'Private Room', x: 420, y: 80, shape: 'circle' },
  { _id: '4', tableNumber: '12', capacity: 8, status: 'Available', zone: 'Patio', x: 560, y: 180, shape: 'square' },
];

const statusClasses = {
  Available: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  Reserved: 'border-indigo-200 bg-indigo-50 text-indigo-900',
  Seated: 'border-sky-200 bg-sky-50 text-sky-900',
  Blocked: 'border-slate-200 bg-slate-100 text-slate-700',
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const AdminFloorPlan = () => {
  const [tables, setTables] = useState(sampleTables);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState(null);
  const [draggingTableId, setDraggingTableId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const boardRef = useRef(null);

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tables');
      if (Array.isArray(response.data) && response.data.length > 0) {
        setTables(response.data.map((table) => ({
          ...table,
          x: table.x ?? 80,
          y: table.y ?? 80,
          shape: table.shape || 'square',
        })));
      } else {
        setTables(sampleTables);
      }
    } catch (error) {
      toast.error('Unable to load tables, using fallback layout.');
      setTables(sampleTables);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const zones = useMemo(
    () => tables.reduce((accumulator, table) => {
      const zone = table.zone || 'Unassigned';
      if (!accumulator[zone]) accumulator[zone] = [];
      accumulator[zone].push(table);
      return accumulator;
    }, {}),
    [tables]
  );

  const moveTable = (id, nextX, nextY) => {
    setTables((current) => current.map((table) => (table._id === id ? { ...table, x: nextX, y: nextY } : table)));
  };

  const saveTablePosition = async (tableId, nextX, nextY) => {
    try {
      await api.put(`/tables/${tableId}`, { x: nextX, y: nextY });
      toast.success('Table layout updated');
    } catch (error) {
      toast.error('Failed to save table position');
    }
  };

  const handleTablePointerDown = (table, event) => {
    if (!boardRef.current) return;
    const boardRect = boardRef.current.getBoundingClientRect();
    const pointerX = event.clientX - boardRect.left;
    const pointerY = event.clientY - boardRect.top;
    setDraggingTableId(table._id);
    setSelectedTable(table);
    setDragOffset({ x: pointerX - table.x, y: pointerY - table.y });
    boardRef.current.setPointerCapture(event.pointerId);
  };

  const handleBoardPointerMove = (event) => {
    if (!draggingTableId || !boardRef.current) return;
    const boardRect = boardRef.current.getBoundingClientRect();
    const nextX = clamp(event.clientX - boardRect.left - dragOffset.x, 20, boardRect.width - 110);
    const nextY = clamp(event.clientY - boardRect.top - dragOffset.y, 20, boardRect.height - 100);
    moveTable(draggingTableId, nextX, nextY);
  };

  const handleBoardPointerUp = async (event) => {
    if (!draggingTableId) return;
    if (boardRef.current?.hasPointerCapture(event.pointerId)) {
      boardRef.current.releasePointerCapture(event.pointerId);
    }
    const moved = tables.find((table) => table._id === draggingTableId);
    if (moved) {
      await saveTablePosition(draggingTableId, moved.x, moved.y);
    }
    setDraggingTableId(null);
  };

  const selectedDetails = selectedTable || tables[0] || { tableNumber: '-', capacity: '-', status: '-', zone: '-' };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Interactive floor plan</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Drag tables to reposition them on the map, then click any table to review capacity and availability. The layout is saved automatically when you finish moving a table.
          </p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_0.9fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              <LayoutGrid className="h-4 w-4" /> Dining room canvas
            </div>
            <div className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm">
              <Move className="h-4 w-4" /> Drag to reposition
            </div>
          </div>

          <div
            ref={boardRef}
            onPointerMove={handleBoardPointerMove}
            onPointerUp={handleBoardPointerUp}
            onPointerLeave={handleBoardPointerUp}
            className="relative min-h-[560px] overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gradient-to-br from-slate-100 via-white to-slate-50 p-4 shadow-inner"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(148,163,184,0.05),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.05),transparent_32%)]" />
            <div className="pointer-events-none absolute inset-0 grid grid-cols-12 gap-x-2 opacity-30">
              {Array.from({ length: 12 }).map((_, index) => (
                <div key={index} className="h-full border-r border-slate-200" />
              ))}
            </div>
            <div className="pointer-events-none absolute inset-0 grid grid-rows-10 gap-y-2 opacity-30">
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="w-full border-b border-slate-200" />
              ))}
            </div>

            {tables.map((table) => {
              const isSelected = selectedTable?._id === table._id;
              return (
                <button
                  key={table._id}
                  type="button"
                  onClick={() => setSelectedTable(table)}
                  onPointerDown={(event) => handleTablePointerDown(table, event)}
                  className={`absolute flex h-24 w-32 cursor-grab flex-col justify-between rounded-[1.5rem] border-2 p-3 text-left shadow-lg transition ${statusClasses[table.status] || statusClasses.Available} ${isSelected ? 'ring-2 ring-primary ring-offset-2 ring-offset-slate-50' : 'hover:-translate-y-0.5 hover:shadow-xl'}`}
                  style={{ left: `${table.x}px`, top: `${table.y}px` }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">Table {table.tableNumber}</span>
                    <span className="rounded-full border border-current px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em]">{table.shape}</span>
                  </div>
                  <div className="space-y-1 text-xs leading-tight">
                    <p className="font-semibold">Cap {table.capacity}</p>
                    <p className="text-slate-600">{table.status}</p>
                    <p className="text-slate-500">{table.zone}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="panel rounded-[2rem] p-6">
            <div className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-slate-600">
              <Info className="h-4 w-4 text-primary" /> Quick controls
            </div>
            <div className="mt-5 space-y-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">Selected table</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">Table {selectedDetails.tableNumber}</p>
                <div className="mt-3 grid gap-3 text-sm text-slate-600">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Capacity</span>
                    <span>{selectedDetails.capacity} guests</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Status</span>
                    <span>{selectedDetails.status}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Zone</span>
                    <span>{selectedDetails.zone}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-800">Floor plan metrics</p>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Available tables</span>
                    <span>{tables.filter((table) => table.status === 'Available').length}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Reserved tables</span>
                    <span>{tables.filter((table) => table.status === 'Reserved').length}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                    <span>Seated tables</span>
                    <span>{tables.filter((table) => table.status === 'Seated').length}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-800">Zones</p>
                <div className="mt-3 space-y-2 text-sm">
                  {Object.entries(zones).map(([zone, zoneTables]) => (
                    <div key={zone} className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2">
                      <span>{zone}</span>
                      <span className="font-semibold text-slate-800">{zoneTables.length}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-600">
              <SparkIcon className="h-4 w-4 text-primary" /> Tips
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Click any table for details, then drag it to a new position. Layout changes are saved automatically, and the board stays responsive for your current floor plan.
            </p>
          </div>
        </aside>
      </div>
    </motion.div>
  );
};

export default AdminFloorPlan;
