import { useState, useCallback } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { useStaffs } from '../hooks/useStaffs';
import { useSettings } from '../hooks/useSettings';
import StaffCard from '../components/StaffCard';
import StaffForm, { StaffFormData } from '../components/StaffForm';
import AllocationToggle from '../components/AllocationToggle';
import api from '../lib/api';

export default function StaffList() {
    const { staffs, loading, toggleStaff, reorderStaffs, createStaff, fetchStaffs } = useStaffs();
    const { settings } = useSettings();
    const [showForm, setShowForm] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const handleDragEnd = useCallback(async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = staffs.findIndex((s) => s.id === active.id);
        const newIndex = staffs.findIndex((s) => s.id === over.id);
        const newOrder = arrayMove(staffs, oldIndex, newIndex);

        const order = newOrder.map((s, i) => ({ id: s.id, priority: i + 1 }));
        await reorderStaffs(order);
    }, [staffs, reorderStaffs]);

    const handleWeightChange = useCallback(async (id: number, weight: number) => {
        try {
            await api.put(`/staffs/${id}`, { weight });
            fetchStaffs();
        } catch (err) {
            console.error('Weight update failed:', err);
        }
    }, [fetchStaffs]);

    const handleCreate = async (data: StaffFormData) => {
        await createStaff(data);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-surface-100">担当者管理</h1>
                    <p className="text-surface-400 text-sm mt-1">ドラッグ&ドロップで優先順位を変更できます</p>
                </div>
                <AllocationToggle />
            </div>

            {/* Staff list */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={staffs.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-3">
                        {staffs.map((staff) => (
                            <StaffCard
                                key={staff.id}
                                staff={staff}
                                allocationMode={settings.allocation_mode}
                                onToggle={toggleStaff}
                                onWeightChange={handleWeightChange}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            {staffs.length === 0 && (
                <div className="text-center py-12 text-surface-400">
                    <p className="text-4xl mb-3">👥</p>
                    <p>担当者が登録されていません</p>
                </div>
            )}

            {/* Add button */}
            <button
                onClick={() => setShowForm(true)}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2"
            >
                <span className="text-lg">+</span>
                <span>担当者を追加</span>
            </button>

            {/* Add modal */}
            {showForm && (
                <StaffForm onSubmit={handleCreate} onClose={() => setShowForm(false)} />
            )}
        </div>
    );
}
