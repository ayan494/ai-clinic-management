import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';

const SplashScreen: React.FC = () => {
    const [show, setShow] = useState(true);
    const [fading, setFading] = useState(false);

    useEffect(() => {
        // Start fading out after 1.5 seconds
        const timer1 = setTimeout(() => {
            setFading(true);
        }, 1500);

        // Completely unmount after 2 seconds (0.5s fade duration)
        const timer2 = setTimeout(() => {
            setShow(false);
        }, 2000);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, []);

    if (!show) return null;

    return (
        <div
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 transition-opacity duration-500 ease-in-out ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
        >
            <div className="relative flex flex-col items-center animate-pulse-slow">
                <div className="w-24 h-24 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 mb-6 shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/40 to-white/0 animate-shimmer" />
                    <Activity size={48} className="text-white drop-shadow-lg animate-bounce-subtle" />
                </div>
                <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-md">
                    AI Clinic
                </h1>
                <p className="text-blue-200 mt-2 text-sm font-medium tracking-widest uppercase">
                    Smart Management
                </p>
            </div>

            {/* Loading Bar */}
            <div className="absolute bottom-16 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-blue-400 rounded-full animate-progress" />
            </div>
        </div>
    );
};

export default SplashScreen;
