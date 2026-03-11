import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Staff } from '../hooks/useStaffs';
import { useNavigate } from 'react-router-dom';

interface StaffCardProps {
    staff: Staff;
    allocationMode: string;
    onToggle: (id: number) => void;
    onWeightChange: (id: number, weight: number) => void;
}

export default function StaffCard({ staff, allocationMode, onToggle, onWeightChange }: StaffCardProps) {
    const navigate = useNavigate();
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: staff.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const isActive = staff.is_active === 1;
    const isWeightedMode = allocationMode === 'weighted';

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`card flex items-center gap-4 animate-fade-in ${!isActive ? 'opacity-50' : ''
                } ${isDragging ? 'shadow-2xl shadow-primary-500/20 z-50' : ''}`}
        >
            {/* Drag handle */}
            <button
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing text-surface-500 hover:text-surface-300 transition-colors p-1"
                title="ドラッグして並び替え"
            >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                </svg>
            </button>

            {/* Priority badge */}
            <span className="badge-priority">#{staff.priority}</span>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-surface-100 truncate">{staff.name}</h3>
                <p className="text-xs text-surface-400 truncate">{staff.email}</p>
            </div>

            {/* Weight slider */}
            <div className={`flex items-center gap-2 ${isWeightedMode ? '' : 'opacity-30 pointer-events-none'}`}>
                <span className="text-xs text-surface-400 w-8 text-right">{staff.weight}</span>
                <input
                    type="range"
                    min="0"
                    max="200"
                    value={staff.weight}
                    onChange={(e) => onWeightChange(staff.id, parseInt(e.target.value))}
                    className="w-24 h-1.5 bg-surface-600 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
                     [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary-500
                     [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary-500/30
                     [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:hover:scale-125"
                />
            </div>

            {/* Toggle */}
            <button
                onClick={() => onToggle(staff.id)}
                className={`toggle-switch ${isActive ? 'active' : 'inactive'}`}
                title={isActive ? '無効にする' : '有効にする'}
            >
                <span className="toggle-dot" />
            </button>

            {/* Edit button */}
            <button
                onClick={() => navigate(`/staffs/${staff.id}`)}
                className="text-surface-400 hover:text-primary-400 transition-colors p-2"
                title="編集"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
            </button>
        </div>
    );
}
