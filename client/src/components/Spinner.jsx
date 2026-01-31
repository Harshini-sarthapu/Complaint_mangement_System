import { Loader2 } from 'lucide-react';

const Spinner = ({ size = 'md', className = '' }) => {
    const sizes = {
        sm: 'w-4 h-4',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
        xl: 'w-16 h-16'
    };

    return (
        <div className={`flex items-center justify-center ${className}`}>
            <Loader2 className={`${sizes[size]} animate-spin text-indigo-600`} />
        </div>
    );
};

export const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
            <Spinner size="xl" />
            <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
    </div>
);

export default Spinner;
