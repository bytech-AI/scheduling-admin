import { useSettings } from '../hooks/useSettings';

export default function AllocationToggle() {
    const { settings, updateSettings } = useSettings();
    const isWaterfall = settings.allocation_mode === 'waterfall';

    const handleToggle = async () => {
        const newMode = isWaterfall ? 'weighted' : 'waterfall';
        await updateSettings({ allocation_mode: newMode });
    };

    return (
        <div className="flex items-center gap-4">
            <span className="text-sm text-surface-400">振り分けモード:</span>
            <button
                onClick={handleToggle}
                className="flex items-center gap-2 bg-surface-800 border border-surface-600/50 rounded-full px-1 py-1"
            >
                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${isWaterfall
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                            : 'text-surface-400 hover:text-surface-200'
                        }`}
                >
                    滝落とし
                </span>
                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${!isWaterfall
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                            : 'text-surface-400 hover:text-surface-200'
                        }`}
                >
                    重み比率
                </span>
            </button>
        </div>
    );
}
